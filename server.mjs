// Minimal dev server for the prototype: static files + an optional server-side AI endpoint.
// Usage: npm run dev  →  http://localhost:5173/
//
// Live AI for "Förklara med AI" is OFF unless the server is started with ANTHROPIC_API_KEY set
// (e.g. `npm run dev:ai`, which reads .env.local). The key is only ever read here, on the server;
// the browser calls POST /api/explain and never sees it. Without a key the endpoint answers
// 503 { error: "not_configured" } and the page shows its pre-written prototype answers instead.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
// Samma påhittade exempeldata som sidorna använder (iteration_2/assets/js/data.js).
await import(pathToFileURL(join(root, 'iteration_2/assets/js/data.js')).href);
const { PROPERTIES, fmt } = globalThis.bkData;
const port = Number(process.env.PORT) || 5173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

// ---------- Live AI (server side only) ----------
const API_KEY = process.env.ANTHROPIC_API_KEY || '';
const MODEL = 'claude-opus-5-5';
let client = null;
async function getClient() {
  if (!API_KEY) return null;
  if (!client) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    // Explicit key and base URL: never pick up other credentials or proxies from the environment.
    client = new Anthropic({ apiKey: API_KEY, baseURL: 'https://api.anthropic.com', timeout: 20_000, maxRetries: 1 });
  }
  return client;
}

// What each screen shows, for the invented property the page is about. Built here from the
// prototype's own example data, so the model gets trusted context, not only page text.
const SCREENS = {
  overview: p => `Screen "Föreningens ekonomi": an overview of the invented housing association ${p.brf}, based on an invented annual report for 2025 ("Påhittad årsredovisning 2025"). It lists ${p.flats} flats, built ${p.built}, and four key figures; only "lån per m²" (${fmt.perSqm(p.debtPerSqm)}) has a value.`,
  explain: p => `Screen "Lån per m²": explains the key figure debt per square metre for the invented association ${p.brf} (${fmt.perSqm(p.debtPerSqm)}, reported for 2025), with the worked example ${fmt.kr(p.loans)} ÷ ${fmt.sqm(p.totalArea)} = ${fmt.perSqm(p.debtPerSqm)}, and a list of what the figure does not show (planned renovations, interest rate changes and the fee, savings for maintenance, whether the level suits this association).`
};

const SYSTEM = `You explain difficult Swedish housing words to first-time buyers in a prototype app called Bostadskompassen.
The user selected a word or short phrase on a screen and asked what it means.
Rules:
- Answer in the requested language only (sv = Swedish, en = English), in plain, friendly language at about B1 level.
- "title": the selected text, cleaned up (fix case, keep the user's words).
- "general": 1–3 short sentences on what the word or phrase means in general, in the Swedish housing/BRF context when relevant.
- "context": 1–2 short sentences on what it means on this screen, or an empty string if the screen adds nothing.
- Every figure and name on these screens (the association, its address, all amounts and areas, the number of flats, the year built, the 2025 annual report) is invented for the prototype. When you mention one, say it is an invented example. Never present it as a fact about a real association.
- Do not give financial advice, do not judge whether the association or a purchase is good or bad, and do not invent new figures or sources.
- If the selection is not a meaningful word or phrase, say briefly that you could not find a meaning and suggest selecting a single word.`;

const SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    general: { type: 'string' },
    context: { type: 'string' }
  },
  required: ['title', 'general', 'context'],
  additionalProperties: false
};

// Small in-memory rate limit: 20 requests per minute per client address.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 20;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readBody(req, limit = 4096) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('too_large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function handleExplain(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'method_not_allowed' });
  // Same-origin only: the browser sends Origin on POST.
  const origin = req.headers.origin;
  if (origin && origin !== `http://localhost:${port}` && origin !== `http://127.0.0.1:${port}`) {
    return sendJson(res, 403, { error: 'forbidden' });
  }
  const ai = await getClient();
  if (!ai) return sendJson(res, 503, { error: 'not_configured' });
  if (rateLimited(req.socket.remoteAddress || 'local')) return sendJson(res, 429, { error: 'rate_limited' });

  let input;
  try {
    input = JSON.parse(await readBody(req));
  } catch {
    return sendJson(res, 400, { error: 'bad_request' });
  }
  const text = String(input.text || '').replace(/\s+/g, ' ').trim();
  const context = String(input.context || '').replace(/\s+/g, ' ').trim().slice(0, 600);
  const lang = input.lang === 'en' ? 'en' : 'sv';
  const screen = SCREENS[input.screen] ? input.screen : null;
  const property = PROPERTIES.find(p => p.id === input.property) || PROPERTIES[0];
  if (!text || text.length > 80 || text.split(' ').length > 8 || !screen) {
    return sendJson(res, 400, { error: 'bad_request' });
  }

  try {
    const response = await ai.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: `Language: ${lang}\n${SCREENS[screen](property)}\nText block around the selection: """${context}"""\nSelected text: """${text}"""`
      }]
    });
    if (response.stop_reason === 'refusal') return sendJson(res, 422, { error: 'refused' });
    if (response.stop_reason === 'max_tokens') return sendJson(res, 502, { error: 'incomplete' });
    const block = response.content.find(b => b.type === 'text');
    const parsed = block ? JSON.parse(block.text) : null;
    if (!parsed) return sendJson(res, 502, { error: 'empty' });
    return sendJson(res, 200, { source: 'ai', model: response.model, title: parsed.title, general: parsed.general, context: parsed.context });
  } catch (err) {
    const status = typeof err?.status === 'number' ? err.status : 0;
    console.error('explain failed:', status || '', err?.message || err);
    if (status === 429) return sendJson(res, 429, { error: 'rate_limited' });
    if (status === 401 || status === 403) return sendJson(res, 502, { error: 'auth' });
    return sendJson(res, 502, { error: 'upstream' });
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/') {
    res.writeHead(302, { Location: '/iteration_2/0_Start.html' });
    return res.end();
  }
  if (url.pathname === '/api/explain') return handleExplain(req, res);

  const file = normalize(join(root, decodeURIComponent(url.pathname)));
  // Never serve dotfiles (.env.local holds the key) or node_modules.
  const hidden = file.slice(root.length).split(sep).some(part => part.startsWith('.'));
  if (!file.startsWith(root + sep) || hidden || file.includes(`${sep}node_modules${sep}`)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`404 – hittades inte: ${url.pathname}`);
  }
}).listen(port, () => console.log(`Bostadskompassen prototype: http://localhost:${port}/  (live AI: ${API_KEY ? 'on' : 'off, no ANTHROPIC_API_KEY'})`));
