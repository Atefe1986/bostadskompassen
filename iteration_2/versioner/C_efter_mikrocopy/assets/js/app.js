// Delat beteende för alla sex skärmar i Bostadskompassen-prototypen.
// Inga nätverksanrop. Allt som inte är byggt visar ett ärligt meddelande i stället för att låtsas fungera.
// Kräver i18n.js (laddas före den här filen).

const STORAGE_QUESTION = 'bk-question';
const STORAGE_COPY = 'bk-copy-result';
const DEFAULT_QUESTION = {
  sv: 'Hur ser föreningens plan ut för att hantera sina lån, och finns det något som kan påverka månadsavgiften?',
  en: 'How does the association plan to manage its loans, and is there anything that could affect the monthly fee?'
};
const isDefaultQuestion = v => Object.values(DEFAULT_QUESTION).includes(v.trim());

// Aktuellt språk (i18n.js) och text för meddelanden som skapas här.
const lang = () => window.bkI18n.lang;
const L = (sv, en) => (lang() === 'en' ? en : sv);

// ---------- Toast (kort meddelande längst ned) ----------
let toastTimer;
function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.className = 'fixed left-1/2 -translate-x-1/2 bottom-20 z-50 w-[calc(100%-40px)] max-w-[390px] flex items-start gap-2.5 bg-ink text-white text-body-sm rounded px-4 py-3 shadow-[0_8px_24px_rgba(30,36,33,0.18)] transition-opacity duration-200 opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }
  toast.innerHTML = '<span class="material-symbols-outlined text-[18px] text-brand-mint shrink-0" aria-hidden="true">info</span><span></span>';
  toast.lastElementChild.textContent = message;
  toast.classList.remove('opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('opacity-0'), 3200);
}

// ---------- Segmenterade val ----------
function setPressed(btn, on) {
  btn.setAttribute('aria-pressed', String(on));
  btn.classList.toggle('bg-brand', on);
  btn.classList.toggle('text-white', on);
  btn.classList.toggle('text-muted', !on);
}

// ---------- Språk: ett enda val, SV / EN i sidhuvudet ----------
// Gäller hela skärmen, förklaringen och rutan "Förklara med AI", och följer med till nästa skärm.
// Texten byts på plats, så läsaren står kvar på samma ställe på sidan.
const langButtons = document.querySelectorAll('[data-lang-group="app"] button');
const showLangState = () => langButtons.forEach(b => setPressed(b, b.dataset.lang === lang()));

// Elementet läsaren tittar på: en öppen förklaringsruta hör till sitt textblock, annars det
// som ligger överst under sidhuvudet.
function readingAnchor() {
  const pop = document.getElementById('term-pop');
  const block = pop && pop.previousElementSibling;
  if (block && block.getClientRects().length) return block;
  const y = document.querySelector('header').getBoundingClientRect().bottom + 1;
  let el = document.querySelector('main');
  for (;;) {
    const kids = [...el.children].filter(k => k.id !== 'term-pop' && k.getClientRects().length);
    const hit = kids.find(k => k.getBoundingClientRect().bottom > y);
    if (!hit) return el;
    if (hit.getBoundingClientRect().top >= y || !hit.children.length) return hit;
    el = hit;
  }
}

function setLang(next) {
  if (next === lang()) return;
  const anchor = readingAnchor();
  const before = anchor.getBoundingClientRect().top;
  window.bkI18n.lang = next;
  sessionStorage.setItem(window.bkI18n.STORAGE_LANG, next);
  window.bkI18n.apply(next);
  showLangState();
  const moved = anchor.getBoundingClientRect().top - before;
  if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: 'instant' });
  document.dispatchEvent(new CustomEvent('bk:langchange', { detail: { lang: next } }));
}

window.bkI18n.apply(lang());
showLangState();
langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.lang)));

// Filterchips på sökskärmen (bara visuellt läge)
document.querySelectorAll('[data-chip]').forEach(chip => {
  chip.addEventListener('click', () => {
    const on = chip.getAttribute('aria-pressed') !== 'true';
    chip.setAttribute('aria-pressed', String(on));
    chip.classList.toggle('bg-brand', on);
    chip.classList.toggle('text-white', on);
    chip.classList.toggle('bg-badge', !on);
    chip.classList.toggle('text-ink', !on);
  });
});

// Spara-knappen (bara visuellt läge)
document.querySelectorAll('[data-save]').forEach(btn => {
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('.material-symbols-outlined').classList.toggle('fill', on);
    showToast(on
      ? L('Markerad som sparad. Listan Sparade ingår inte i prototypen ännu.', 'Marked as saved. The Saved list is not part of the prototype yet.')
      : L('Inte längre markerad som sparad.', 'No longer marked as saved.'));
  });
});

// Allt som inte är byggt i prototypen (meddelandet i attributet översätts av i18n.js)
document.querySelectorAll('[data-not-in-prototype]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    showToast(el.dataset.notInPrototype || L('Det här ingår inte i prototypen ännu.', 'This is not part of the prototype yet.'));
  });
});

// Visa mer / visa mindre (även "Visa svensk originaltext" på skärm 4)
document.querySelectorAll('[data-disclosure]').forEach(btn => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('hidden', !open);
    btn.querySelector('[data-chevron]').textContent = open ? 'expand_less' : 'expand_more';
  });
});

// ---------- Skärm 5: redigera och kopiera frågan ----------
const question = document.getElementById('question');
if (question) {
  // Ett oförändrat förslag följer språket. Text som användaren har skrivit rörs aldrig.
  const saved = sessionStorage.getItem(STORAGE_QUESTION);
  question.value = saved !== null && !isDefaultQuestion(saved) ? saved : DEFAULT_QUESTION[lang()];
  const counter = document.getElementById('counter');
  const copyBtn = document.getElementById('copy');
  const emptyHint = document.getElementById('empty-hint');
  const update = () => {
    counter.textContent = question.value.length + L(' tecken', ' characters');
    const empty = question.value.trim() === '';
    copyBtn.disabled = empty;
    emptyHint.classList.toggle('hidden', !empty);
    sessionStorage.setItem(STORAGE_QUESTION, question.value);
  };
  question.addEventListener('input', update);
  update();

  document.addEventListener('bk:langchange', () => {
    if (isDefaultQuestion(question.value)) question.value = DEFAULT_QUESTION[lang()];
    update();
  });

  document.getElementById('reset').addEventListener('click', () => {
    question.value = DEFAULT_QUESTION[lang()];
    update();
    showToast(L('Förslaget är återställt.', 'The suggestion has been reset.'));
    question.focus();
  });

  copyBtn.addEventListener('click', async () => {
    const text = question.value.trim();
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      question.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    sessionStorage.setItem(STORAGE_QUESTION, question.value);
    sessionStorage.setItem(STORAGE_COPY, ok ? 'ok' : 'failed');
    location.href = copyBtn.dataset.next;
  });
}

// ---------- Skärm 6: bekräftelse ----------
const copied = document.getElementById('copied-question');
if (copied) {
  const stored = (sessionStorage.getItem(STORAGE_QUESTION) ?? '').trim();
  // Ett oförändrat förslag visas på det valda språket; egen text visas som den skrevs.
  const questionText = () => (!stored || isDefaultQuestion(stored) ? DEFAULT_QUESTION[lang()] : stored);
  copied.textContent = questionText();
  document.addEventListener('bk:langchange', () => { copied.textContent = questionText(); });
  if (sessionStorage.getItem(STORAGE_COPY) === 'failed') {
    document.querySelectorAll('[data-copy="ok"]').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('[data-copy="failed"]').forEach(el => el.classList.remove('hidden'));
  }
  const again = document.getElementById('copy-again');
  again.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(questionText());
      showToast(L('Frågan är kopierad igen.', 'The question has been copied again.'));
    } catch {
      const range = document.createRange();
      range.selectNodeContents(copied);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      const ok = (() => { try { return document.execCommand('copy'); } catch { return false; } })();
      showToast(ok
        ? L('Frågan är kopierad igen.', 'The question has been copied again.')
        : L('Det gick inte att kopiera. Texten är markerad – kopiera den själv.', 'Copying did not work. The text is selected – copy it yourself.'));
    }
  });
}
