// Delat beteende för alla skärmar i Bostadskompassen-prototypen.
// Kräver i18n.js, data.js och store.js (laddas före den här filen).
// Inga nätverksanrop. Det som inte är byggt visar ett ärligt meddelande i stället för att låtsas fungera.

(() => {
  const { bkI18n, bkData, bkStore } = window;
  const lang = () => bkI18n.lang;
  const L = (sv, en) => (lang() === 'en' ? en : sv);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const params = new URLSearchParams(location.search);
  const page = document.body.dataset.page || '';

  // ---------- Toast (kort meddelande längst ned) ----------
  // tone: 'info' (role=status) eller 'error' (role=alert, läses upp direkt).
  let toastTimer;
  function showToast(message, { tone = 'info', icon } = {}) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'fixed left-1/2 -translate-x-1/2 bottom-24 z-50 w-[calc(100%-40px)] max-w-[390px] flex items-start gap-2.5 bg-ink text-white text-body-sm rounded px-4 py-3 shadow-[0_8px_24px_rgba(30,36,33,0.18)] transition-opacity duration-200 opacity-0 pointer-events-none';
      document.body.appendChild(toast);
    }
    toast.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    toast.setAttribute('aria-live', tone === 'error' ? 'assertive' : 'polite');
    const sym = icon || (tone === 'error' ? 'error' : 'info');
    toast.innerHTML = `<span class="material-symbols-outlined text-[18px] ${tone === 'error' ? 'text-birch' : 'text-brand-mint'} shrink-0" aria-hidden="true">${sym}</span><span></span>`;
    toast.lastElementChild.textContent = message;
    toast.classList.remove('opacity-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('opacity-0'), tone === 'error' ? 6000 : 3600);
  }

  // Meddelande som visas på nästa sida (t.ex. efter inloggning).
  const FLASH = 'bk:v1:flash';
  const flash = (sv, en, icon) => { try { sessionStorage.setItem(FLASH, JSON.stringify({ sv, en, icon })); } catch { /* ingen fara */ } };

  // ---------- Segmenterade val ----------
  function setPressed(btn, on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('bg-brand', on);
    btn.classList.toggle('text-white', on);
    btn.classList.toggle('text-muted', !on);
  }

  // ---------- Aktuell bostad ----------
  const CURRENT = 'bk:v1:property';
  function currentProperty() {
    const fromUrl = bkData.byId(params.get('p'));
    if (fromUrl) return fromUrl;
    let id = null;
    try { id = sessionStorage.getItem(CURRENT); } catch { /* ingen lagring */ }
    return bkData.byId(id) || bkData.byId(bkStore.progress.get()?.p) || bkData.PROPERTIES[0];
  }
  const property = currentProperty();
  if (['2', '3', '4', '5', '6'].includes(page)) {
    try { sessionStorage.setItem(CURRENT, property.id); } catch { /* ingen lagring */ }
  }
  const withP = (file, p = property) => `${file}?p=${encodeURIComponent(p.id)}`;

  // Svensk genitiv: "BRF Exempelgläntans", men "… Hus" → "… Hus".
  const genitive = name => /[sxz]$/i.test(name) ? name : name + 's';

  // Text som hänger på vilken bostad som visas. Elementen har [data-bind] och hoppas över av
  // i18n.js; här skrivs de på det valda språket, och skrivs om när språket byts.
  const BINDS = {
    street: p => p.street,
    'street-city': p => `${p.street}, ${p.city}`,
    brf: p => p.brf,
    'brf-finances': (p, l) => l === 'en' ? `${p.brf}’s finances` : `${genitive(p.brf)} ekonomi`,
    'chip-address': p => `${p.street} · ${p.brf}`,
    'district-line': (p, l) => `${l === 'en' ? 'Co-op flat' : 'Bostadsrätt'} · ${p.district[l]}`,
    price: p => bkData.fmt.kr(p.price),
    fee: (p, l) => bkData.fmt.fee(p.fee, l),
    size: (p, l) => `${bkData.fmt.rooms(p.rooms, l)} · ${bkData.fmt.sqm(p.size)}`,
    floor: (p, l) => l === 'en'
      ? `${p.floor} of ${p.floors} · ${p.lift ? 'lift' : 'no lift'}`
      : `${p.floor} av ${p.floors} · ${p.lift ? 'hiss' : 'ingen hiss'}`,
    'fee-text': (p, l) => l === 'en'
      ? `You pay the monthly fee (${bkData.fmt.fee(p.fee, l)}) to the association every month. The association’s costs, such as loans and maintenance, can affect how high the fee is.`
      : `Månadsavgiften (${bkData.fmt.fee(p.fee, l)}) betalar du varje månad till föreningen. Föreningens kostnader, till exempel lån och underhåll, kan påverka hur stor avgiften blir.`,
    built: p => String(p.built),
    flats: p => String(p.flats),
    heating: (p, l) => bkData.HEATING[p.heating][l],
    land: (p, l) => bkData.LAND[p.land][l],
    debt: p => bkData.fmt.perSqm(p.debtPerSqm),
    loans: p => bkData.fmt.kr(p.loans),
    'total-area': p => bkData.fmt.sqm(p.totalArea),
    'calc-sr': (p, l) => l === 'en'
      ? `Worked example: the association’s loans, ${bkData.fmt.num(p.loans)} kronor, divided by the building’s total living area, ${bkData.fmt.num(p.totalArea)} square metres, gives ${bkData.fmt.num(p.debtPerSqm)} kronor per square metre.`
      : `Räkneexempel: föreningens lån, ${bkData.fmt.num(p.loans)} kronor, delat med husets totala boyta, ${bkData.fmt.num(p.totalArea)} kvadratmeter, blir ${bkData.fmt.num(p.debtPerSqm)} kronor per kvadratmeter.`
  };

  function photoBlock(p, l) {
    const tag = `<span class="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 rounded-full text-label-sm font-semibold text-ink">
        <span class="material-symbols-outlined text-[15px] text-brand" aria-hidden="true">apartment</span>${l === 'en' ? 'Co-op flat' : 'Bostadsrätt'}</span>`;
    if (!p.photo) {
      return `<div class="w-full h-full flex flex-col items-center justify-center gap-1 text-muted bg-badge">
          <span class="material-symbols-outlined text-[36px] text-sage" aria-hidden="true">image_not_supported</span>
          <span class="text-label-sm">${l === 'en' ? 'No photo for this home' : 'Ingen bild för den här bostaden'}</span></div>${tag}`;
    }
    const gallery = l === 'en' ? 'More photos are coming soon.' : 'Fler bilder kommer snart.';
    return `<img class="w-full h-full object-cover" alt="${esc(p.alt.detail[l])}" src="${p.photo.detail}"/>${tag}
      <button type="button" data-not-in-prototype="${esc(gallery)}" class="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-ink/75 text-white px-2.5 py-1 rounded-full text-label-sm">
        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">photo_camera</span>${l === 'en' ? `Photo 1 of ${p.photo.count}` : `Bild 1 av ${p.photo.count}`}</button>`;
  }

  function renderBinds() {
    const l = lang();
    document.querySelectorAll('[data-bind]').forEach(el => {
      const key = el.dataset.bind;
      if (key === 'photo') { el.innerHTML = photoBlock(property, l); return; }
      if (key === 'back-property') {
        el.href = withP('2_Bostaden.html');
        el.setAttribute('aria-label', L(`Tillbaka till ${property.street}`, `Back to ${property.street}`));
        return;
      }
      const fn = BINDS[key];
      if (fn) el.textContent = fn(property, l);
      // Understrukna ord som beror på bostaden (uppvärmning, tomt) pekar på rätt förklaring.
      if (key === 'heating' && el.hasAttribute('data-term')) el.dataset.term = property.heating;
      if (key === 'land' && el.hasAttribute('data-term')) el.dataset.term = property.land;
    });
  }

  // Länkar till skärmar som hör till bostaden: [data-link-p="fil.html"] (+ data-query="topic=…").
  document.querySelectorAll('[data-link-p]').forEach(a => {
    a.href = withP(a.dataset.linkP) + (a.dataset.query ? '&' + a.dataset.query : '');
  });

  // Sidtiteln måste vara satt innan i18n.js läser den första gången.
  if (document.body.dataset.titleProperty !== undefined) document.title = `Bostadskompassen – ${property.street}`;
  renderBinds();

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
    stopReading();
    const anchor = readingAnchor();
    const before = anchor.getBoundingClientRect().top;
    bkI18n.lang = next;
    try { sessionStorage.setItem(bkI18n.STORAGE_LANG, next); localStorage.setItem(bkI18n.STORAGE_LANG, next); } catch { /* ingen lagring */ }
    bkI18n.apply(next);
    renderBinds();
    document.querySelectorAll('[data-read]').forEach(b => readLabel(b, false));
    showLangState();
    const moved = anchor.getBoundingClientRect().top - before;
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: 'instant' });
    document.dispatchEvent(new CustomEvent('bk:langchange', { detail: { lang: next } }));
  }

  bkI18n.apply(lang());
  showLangState();
  langButtons.forEach(btn => btn.addEventListener('click', () => setLang(btn.dataset.lang)));

  // ---------- Allt som inte är byggt i prototypen ----------
  // Delegerat, så att det fungerar även för innehåll som ritas om (meddelandet översätts av i18n.js).
  document.addEventListener('click', e => {
    const el = e.target.closest?.('[data-not-in-prototype]');
    if (!el) return;
    e.preventDefault();
    showToast(el.dataset.notInPrototype || L('Det här kommer snart.', 'This is coming soon.'));
  });

  // ---------- Visa mer / visa mindre ----------
  document.querySelectorAll('[data-disclosure]').forEach(btn => {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('hidden', !open);
      btn.querySelector('[data-chevron]').textContent = open ? 'expand_less' : 'expand_more';
    });
  });

  // ---------- Läs upp ----------
  // Webbläsarens egen talsyntes (Web Speech API). Ingen text skickas någonstans av prototypen.
  // Knappen: [data-read="#id, #id2"]. Den läser de elementen på det språk skärmen visar.
  const synth = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
  let reading = null; // knappen som läser just nu

  function readLabel(btn, on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('[data-read-icon]').textContent = on ? 'stop_circle' : 'volume_up';
    btn.querySelector('[data-read-label]').textContent = on ? L('Stoppa uppläsningen', 'Stop reading') : L('Läs upp', 'Read aloud');
  }

  function stopReading() {
    if (!reading) return;
    const btn = reading;
    reading = null;
    synth?.cancel();
    readLabel(btn, false);
  }

  function textOf(el) {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('.material-symbols-outlined, [aria-hidden="true"], #term-pop').forEach(n => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }

  function pickVoice(code) {
    const voices = synth.getVoices();
    return voices.find(v => v.lang.replace('_', '-').toLowerCase() === code.toLowerCase())
      || voices.find(v => v.lang.toLowerCase().startsWith(code.slice(0, 2)));
  }

  function startReading(btn) {
    const parts = btn.dataset.read.split(',').map(s => document.querySelector(s.trim()))
      .filter(el => el && el.getClientRects().length).map(textOf).filter(Boolean);
    if (!parts.length) return;
    const code = lang() === 'en' ? 'en-GB' : 'sv-SE';
    const voice = pickVoice(code);
    // Dela upp i meningar: långa yttranden avbryts annars i vissa webbläsare.
    const sentences = parts.join(' ').match(/[^.!?]+[.!?]*/g).map(s => s.trim()).filter(Boolean);
    synth.cancel();
    reading = btn;
    readLabel(btn, true);
    sentences.forEach((s, i) => {
      const u = new SpeechSynthesisUtterance(s);
      u.lang = code;
      if (voice) u.voice = voice;
      u.rate = 0.95;
      if (i === sentences.length - 1) u.onend = () => { if (reading === btn) stopReading(); };
      u.onerror = e => {
        if (reading !== btn) return;
        if (e.error === 'canceled' || e.error === 'interrupted') {
          // Avbrutet utifrån (t.ex. av en annan flik): återställ knappen om inget mer läses.
          setTimeout(() => { if (reading === btn && !synth.speaking && !synth.pending) stopReading(); }, 300);
          return;
        }
        stopReading();
        showToast(L('Uppläsningen avbröts. Prova igen, eller använd enhetens egen skärmläsare.', 'Reading stopped. Try again, or use your device’s own screen reader.'), { tone: 'error' });
      };
      synth.speak(u);
    });
    if (!voice) showToast(L('Ingen svensk röst hittades på enheten. Uppläsningen kan låta annorlunda.', 'No English voice was found on this device. The reading may sound different.'), { icon: 'volume_up' });
  }

  document.querySelectorAll('[data-read]').forEach(btn => {
    readLabel(btn, false);
    btn.addEventListener('click', () => {
      if (!synth) {
        showToast(L('Uppläsning stöds inte i den här webbläsaren. Prova webbläsarens eget läsläge eller enhetens skärmläsare.', 'Reading aloud is not supported in this browser. Try the browser’s own reader mode or your device’s screen reader.'), { tone: 'error' });
        return;
      }
      if (reading === btn) stopReading(); else startReading(btn);
    });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && reading && !document.getElementById('term-pop')) stopReading(); });
  window.addEventListener('pagehide', () => synth?.cancel());
  // Rösterna laddas ibland först efter en stund i Chrome.
  synth?.addEventListener?.('voiceschanged', () => {});

  // ---------- Var användaren är i flödet ----------
  const STEP_PAGES = { 2: 'bostaden', 3: 'oversikt', 4: 'forklaring', 5: 'fraga', 6: 'klar' };
  if (STEP_PAGES[page]) {
    const file = location.pathname.split('/').pop();
    bkStore.progress.set({ p: property.id, page, file });
  }

  // ---------- Meddelande från förra sidan ----------
  try {
    const f = JSON.parse(sessionStorage.getItem(FLASH) || 'null');
    if (f) {
      sessionStorage.removeItem(FLASH);
      setTimeout(() => showToast(L(f.sv, f.en), { icon: f.icon || 'check_circle' }), 150);
    }
  } catch { /* ingen fara */ }

  // Namnet som visas för den inloggade demoprofilen.
  const accountName = s => !s ? '' : s.method === 'bankid-demo'
    ? L('BankID-användare', 'BankID user') : s.email || s.label;
  const methodName = s => !s ? '' : s.method === 'bankid-demo'
    ? L('BankID (testinloggning)', 'BankID (test sign-in)')
    : L('E-post (testinloggning)', 'Email (test sign-in)');

  window.bk = { accountName, methodName, lang, L, esc, showToast, flash, setPressed, property, currentProperty, withP, genitive, params, page, renderBinds };
})();
