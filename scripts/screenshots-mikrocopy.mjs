// Full-page screenshots of the latest iteration_2 (after the chosen microcopy), mobile 390 px @2x,
// via Chrome DevTools Protocol. Also writes rects.json: where each microcopy text sits in each image (CSS px).
// Usage: node scripts/screenshots-mikrocopy.mjs <outDir>   (server must run on :5174)
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const BASE = 'http://localhost:5174/iteration_2';
const OUT = process.argv[2];
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9334;

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'bkshots-'))}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let target;
for (let i = 0; i < 50 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find(t => t.type === 'page'); } catch { await sleep(200); }
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const waiters = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method) waiters.filter(w => w.method === m.method).forEach(w => { w.resolve(); waiters.splice(waiters.indexOf(w), 1); });
});
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const once = method => new Promise(resolve => waiters.push({ method, resolve }));
const evalJs = async expr => {
  const r = await send('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};
const go = async url => { const l = once('Page.loadEventFired'); await send('Page.navigate', { url }); await l; await sleep(500); };
const metrics = h => send('Emulation.setDeviceMetricsOverride', { width: 390, height: h, deviceScaleFactor: 2, mobile: true });

await send('Page.enable');
await send('Runtime.enable');

// Where the three chosen microcopy texts are, per screen (selector → union of rects).
const marks = {
  '2_Bostaden.html': `[...document.querySelectorAll('a,button')].filter(e => /Se ekonomin i tre steg|See the finances in three steps/.test(e.textContent))`,
  '3_Ekonomi.html': `[document.getElementById('term-hint')]`,
  '4_Lan_per_kvm.html': `[document.getElementById('term-hint')]`,
  '6_Kopierad.html': `[...document.querySelectorAll('[data-copy="ok"]')].filter(e => e.getClientRects().length)`
};

const screens = ['1_Sokresultat.html', '2_Bostaden.html', '3_Ekonomi.html', '4_Lan_per_kvm.html', '5_Fraga.html', '6_Kopierad.html'];
const name = (lang, s) => `${lang.toUpperCase()}${s[0]}_${s.replace('.html', '')}.png`;
// Optional 2nd argument: only these shots, e.g. "sv:3_Ekonomi.html,en:3_Ekonomi.html".
const only = process.argv[3]?.split(',').map(p => p.split(':'));
const shots = only ? only.map(([lang, s]) => [lang, s, name(lang, s)]) : [
  ...screens.map(s => ['sv', s, name('sv', s)]),
  ...['2_Bostaden.html', '4_Lan_per_kvm.html', '6_Kopierad.html'].map(s => ['en', s, name('en', s)])
];

const dir = join(OUT, 'skarmbilder');
mkdirSync(dir, { recursive: true });
const rects = {};
for (const [lang, screen, file] of shots) {
  await metrics(844);
  const url = `${BASE}/${screen}`;
  await go(url);
  await evalJs(`sessionStorage.setItem('bk-lang','${lang}');`);
  await go(url);
  const h = await evalJs(`return Math.ceil(document.documentElement.scrollHeight);`);
  await metrics(h);
  await sleep(500);
  const info = await evalJs(`scrollTo(0,0); await new Promise(r=>setTimeout(r,100));
    const els = ${marks[screen] || '[]'};
    const rs = els.map(e => e.getBoundingClientRect());
    const u = rs.length ? { x: Math.min(...rs.map(r=>r.left)), y: Math.min(...rs.map(r=>r.top)), r: Math.max(...rs.map(r=>r.right)), b: Math.max(...rs.map(r=>r.bottom)) } : null;
    return { lang: document.documentElement.lang, w: innerWidth, h: document.documentElement.scrollHeight, mark: u, text: els.map(e=>e.textContent.replace(/\\s+/g,' ').trim()) };`);
  const { result } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  writeFileSync(join(dir, file), Buffer.from(result.data, 'base64'));
  rects[file] = info;
  console.log('saved', file, JSON.stringify(info));
}
writeFileSync(join(OUT, 'rects.json'), JSON.stringify(rects, null, 2));
ws.close();
chrome.kill();
