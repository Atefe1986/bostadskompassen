// Delat beteende för alla sex skärmar i Bostadskompassen-prototypen.
// Inga nätverksanrop. Allt som inte är byggt visar ett ärligt meddelande i stället för att låtsas fungera.

const STORAGE_QUESTION = 'bk-question';
const STORAGE_COPY = 'bk-copy-result';
const DEFAULT_QUESTION = 'Hur ser föreningens plan ut för att hantera sina lån, och finns det något som kan påverka månadsavgiften?';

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

// Språkvalet i sidhuvudet: samma på alla skärmar. Engelska för hela appen finns inte än,
// så vi säger det i stället för att byta knappläge utan att något händer.
document.querySelectorAll('[data-lang-group="app"] button').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.lang === 'en') {
      showToast('Hela appen på engelska ingår inte i prototypen ännu. Förklaringen av lån per m² finns på engelska.');
    }
  });
});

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
    showToast(on ? 'Markerad som sparad. Listan Sparade ingår inte i prototypen ännu.' : 'Inte längre markerad som sparad.');
  });
});

// Allt som inte är byggt i prototypen
document.querySelectorAll('[data-not-in-prototype]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    showToast(el.dataset.notInPrototype || 'Det här ingår inte i prototypen ännu.');
  });
});

// Visa mer / visa mindre
document.querySelectorAll('[data-disclosure]').forEach(btn => {
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('hidden', !open);
    btn.querySelector('[data-chevron]').textContent = open ? 'expand_less' : 'expand_more';
  });
});

// ---------- Skärm 4: förklaringens språk ----------
document.querySelectorAll('[data-lang-group="explain"] button').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.parentElement.querySelectorAll('button').forEach(x => setPressed(x, x === btn));
    const en = btn.dataset.lang === 'en';
    document.getElementById('explain-sv').classList.toggle('hidden', en);
    const enBox = document.getElementById('explain-en');
    enBox.classList.toggle('hidden', !en);
    enBox.classList.toggle('flex', en);
  });
});

// ---------- Skärm 5: redigera och kopiera frågan ----------
const question = document.getElementById('question');
if (question) {
  const saved = sessionStorage.getItem(STORAGE_QUESTION);
  question.value = saved !== null ? saved : DEFAULT_QUESTION;
  const counter = document.getElementById('counter');
  const copyBtn = document.getElementById('copy');
  const emptyHint = document.getElementById('empty-hint');
  const update = () => {
    counter.textContent = question.value.length + ' tecken';
    const empty = question.value.trim() === '';
    copyBtn.disabled = empty;
    emptyHint.classList.toggle('hidden', !empty);
    sessionStorage.setItem(STORAGE_QUESTION, question.value);
  };
  question.addEventListener('input', update);
  update();

  document.getElementById('reset').addEventListener('click', () => {
    question.value = DEFAULT_QUESTION;
    update();
    showToast('Förslaget är återställt.');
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
  const text = (sessionStorage.getItem(STORAGE_QUESTION) ?? DEFAULT_QUESTION).trim() || DEFAULT_QUESTION;
  copied.textContent = text;
  if (sessionStorage.getItem(STORAGE_COPY) === 'failed') {
    document.querySelectorAll('[data-copy="ok"]').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('[data-copy="failed"]').forEach(el => el.classList.remove('hidden'));
  }
  const again = document.getElementById('copy-again');
  again.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Frågan är kopierad igen.');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(copied);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      const ok = (() => { try { return document.execCommand('copy'); } catch { return false; } })();
      showToast(ok ? 'Frågan är kopierad igen.' : 'Det gick inte att kopiera. Texten är markerad – kopiera den själv.');
    }
  });
}
