// Screenshots of screen 4, version A (före) and B (efter), mobile 390×844 @2x, via Chrome DevTools Protocol.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const BASE = 'http://localhost:5174/iteration_2/versioner';
const OUT = process.argv[2];
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9333;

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
const go = async url => { const l = once('Page.loadEventFired'); await send('Page.navigate', { url }); await l; await sleep(400); };

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

const toCard = `document.getElementById('plain-heading').scrollIntoView({block:'start'}); scrollBy(0,-84);`;
const toTerm = `document.querySelector('[data-term="boyta"]').scrollIntoView({block:'center'}); scrollBy(0,120);`;
const openBoyta = `${toTerm} await new Promise(r=>setTimeout(r,100)); const t=document.querySelector('[data-term="boyta"]:not(#explain-en *)'); const vis=[...document.querySelectorAll('[data-term="boyta"]')].find(e=>e.getClientRects().length); vis.click(); await new Promise(r=>setTimeout(r,100)); document.querySelector('#term-pop [data-ask]').click();`;
const clickHeader = lang => `const b=document.querySelector('[data-lang-group="app"] [data-lang="${lang}"]'); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); b.click();`;

const shots = [
  ['A_fore_sprakval', 'A1_sv_tva_sprakval.png', 'sv', toCard],
  ['A_fore_sprakval', 'A2_sidhuvud_EN_bara_meddelande.png', 'sv', `${toCard} ${clickHeader('en')} await new Promise(r=>setTimeout(r,450));`],
  ['A_fore_sprakval', 'A3_kortet_English_sidhuvud_SV.png', 'sv', `${toCard} document.querySelector('[data-lang-group="explain"] [data-lang="en"]').click();`],
  ['A_fore_sprakval', 'A4_popup_English_via_kortet.png', 'sv', `document.querySelector('[data-lang-group="explain"] [data-lang="en"]').click(); ${openBoyta}`],
  ['B_efter_sprakval', 'B1_sv_ett_sprakval.png', 'sv', toCard],
  ['B_efter_sprakval', 'B2_EN_oversattning_med_lank.png', 'sv', `${toCard} ${clickHeader('en')}`],
  ['B_efter_sprakval', 'B3_EN_svensk_originaltext_visas.png', 'en', `${toCard} document.querySelector('[aria-controls="explain-original"]').click();`],
  ['B_efter_sprakval', 'B4_popup_SV.png', 'sv', openBoyta],
  ['B_efter_sprakval', 'B5_popup_efter_byte_till_EN.png', 'sv', `${openBoyta} await new Promise(r=>setTimeout(r,150)); ${clickHeader('en')}`]
];

for (const [version, file, lang, setup] of shots) {
  const url = `${BASE}/${version}/4_Lan_per_kvm.html`;
  await go(url);
  await evalJs(`sessionStorage.clear(); sessionStorage.setItem('bk-lang','${lang}');`);
  await go(url);
  await evalJs(setup);
  await sleep(300);
  const { result } = await send('Page.captureScreenshot', { format: 'png' });
  const dir = join(OUT, version, 'skarmbilder');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, file), Buffer.from(result.data, 'base64'));
  console.log('saved', version, file);
}
ws.close();
chrome.kill();
