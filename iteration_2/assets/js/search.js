// Skärm 1: sök och filtrera bland de påhittade exempelbostäderna (data.js).
// Filtren sparas i fliken (sessionStorage), så att de finns kvar när man går tillbaka eller laddar om.
(() => {
  const { bkData, bkStore, bk } = window;
  const { L, esc, showToast, lang } = bk;
  const { fmt } = bkData;
  const KEY = 'bk:v1:filters';

  const defaults = { q: 'Teststad', rooms2: true, stable: false, maxPrice: '' };
  let state = { ...defaults };
  try { state = { ...defaults, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') }; } catch { /* standard */ }
  const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ingen lagring */ } };

  const input = document.getElementById('search');
  const results = document.getElementById('results');
  const heading = document.getElementById('result-heading');
  const stableNote = document.getElementById('stable-note');
  const priceToggle = document.getElementById('price-toggle');
  const priceMenu = document.getElementById('price-menu');
  const priceLabel = document.getElementById('price-label');

  const norm = s => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  function matches(p) {
    const q = norm(state.q);
    if (q) {
      const hay = norm([p.street, p.city, p.brf, p.district.sv, p.district.en].join(' '));
      if (!q.split(' ').every(w => hay.includes(w))) return false;
    }
    if (state.rooms2 && p.rooms < 2) return false;
    if (state.stable && p.debtPerSqm >= bkData.STABLE_MAX_DEBT) return false;
    if (state.maxPrice && p.price > Number(state.maxPrice)) return false;
    return true;
  }

  function chipLook(btn, on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('bg-brand', on);
    btn.classList.toggle('text-white', on);
    btn.classList.toggle('bg-badge', !on);
    btn.classList.toggle('text-ink', !on);
  }

  function card(p, l) {
    const saved = bkStore.homes.has(p.id);
    const photo = p.photo
      ? `<img class="w-full h-full object-cover" alt="${esc(p.alt.list[l])}" src="${p.photo.list}"/>`
      : `<div class="w-full h-full flex flex-col items-center justify-center gap-1 text-muted"><span class="material-symbols-outlined text-[36px] text-sage" aria-hidden="true">image_not_supported</span><span class="text-label-sm">${L('Ingen bild', 'No photo')}</span></div>`;
    const debtLine = state.stable
      ? `<p class="inline-flex items-center gap-1.5 text-body-sm text-ink"><span class="material-symbols-outlined text-[16px] text-brand" aria-hidden="true">balance</span>${L('Lån per m²', 'Debt per m²')}: <span class="font-semibold">${fmt.perSqm(p.debtPerSqm)}</span></p>`
      : '';
    return `<article class="bg-white border border-line rounded-lg overflow-hidden" aria-labelledby="h-${p.id}">
      <div class="relative h-44 bg-badge">
        ${photo}
        <span class="absolute top-3 left-3 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 rounded-full text-label-sm font-semibold text-ink">
          <span class="material-symbols-outlined text-[15px] text-brand" aria-hidden="true">location_on</span>${esc(p.district[l])}
        </span>
        <button type="button" data-save-home="${p.id}" aria-pressed="${saved}" aria-label="${esc(L(`Spara ${p.street}`, `Save ${p.street}`))}" class="absolute top-2 right-2 w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-brand">
          <span class="material-symbols-outlined text-[22px] ${saved ? 'fill' : ''}" aria-hidden="true">bookmark</span>
        </button>
      </div>
      <div class="p-4 flex flex-col gap-4">
        <div>
          <p class="inline-flex items-center gap-1 text-label text-brand">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">domain</span>${esc(p.brf)}
          </p>
          <h3 id="h-${p.id}" class="text-h2 tracking-tight mt-1">${esc(p.street)}, ${esc(p.city)}</h3>
          <p class="text-body text-muted mt-0.5">${L('Bostadsrätt', 'Co-op flat')} · ${fmt.rooms(p.rooms, l)} · ${fmt.sqm(p.size)} · ${L('våning', 'floor')} ${p.floor}</p>
        </div>
        <dl class="grid grid-cols-2 gap-2">
          <div class="bg-sand rounded p-3">
            <dt class="text-label-sm text-muted">${L('Utgångspris', 'Asking price')}</dt>
            <dd class="text-h3 text-ink mt-0.5">${fmt.kr(p.price)}</dd>
          </div>
          <div class="bg-sand rounded p-3">
            <dt class="text-label-sm text-muted">${L('Månadsavgift', 'Monthly fee')}</dt>
            <dd class="text-h3 text-ink mt-0.5">${fmt.fee(p.fee, l)}</dd>
          </div>
        </dl>
        ${debtLine}
        <a href="2_Bostaden.html?p=${encodeURIComponent(p.id)}" class="flex items-center gap-3 w-full min-h-[56px] px-4 py-3 rounded bg-brand hover:bg-brand-dark text-white transition-colors">
          <span class="flex-1">
            <span class="block text-label-lg">${L('Se bostaden och föreningen', 'See the home and the association')}</span>
            <span class="block text-label-sm text-white/80 mt-0.5">${L('Fakta, avgift och föreningens ekonomi', 'Facts, fee and the association’s finances')}</span>
          </span>
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">arrow_forward</span>
        </a>
      </div>
    </article>`;
  }

  function render() {
    const l = lang();
    const list = bkData.PROPERTIES.filter(matches);
    const n = list.length;
    heading.textContent = l === 'en'
      ? `${n} ${n === 1 ? 'home' : 'homes'} in Teststad`
      : `${n} ${n === 1 ? 'bostad' : 'bostäder'} i Teststad`;
    results.innerHTML = n ? list.map(p => card(p, l)).join('') : `
      <div class="bg-white border border-dashed border-sage rounded-lg p-5 flex flex-col items-center text-center gap-3">
        <span class="material-symbols-outlined text-[32px] text-sage" aria-hidden="true">search_off</span>
        <p class="text-h3 text-ink">${L('Inga bostäder matchar', 'No homes match')}</p>
        <p class="text-body text-muted">${L('Ta bort ett filter eller ändra sökningen.', 'Remove a filter or change the search.')}</p>
        <button type="button" id="reset-filters" class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">filter_alt_off</span>${L('Visa alla bostäder', 'Show all homes')}</button>
      </div>`;
    stableNote.classList.toggle('hidden', !state.stable);
    document.querySelectorAll('[data-filter]').forEach(b => chipLook(b, !!state[b.dataset.filter]));
    const price = state.maxPrice;
    priceLabel.textContent = price ? L(`Högst ${fmt.kr(+price)}`, `Up to ${fmt.kr(+price)}`) : L('Alla priser', 'All prices');
    priceToggle.classList.toggle('bg-brand', !!price);
    priceToggle.classList.toggle('text-white', !!price);
    priceToggle.classList.toggle('bg-badge', !price);
    priceToggle.querySelectorAll('.text-muted, .text-white\\/80').forEach(i => { i.classList.toggle('text-muted', !price); i.classList.toggle('text-white/80', !!price); });
    priceMenu.querySelectorAll('input').forEach(r => { r.checked = r.value === price; });
    persist();
  }

  // Sök
  input.value = state.q;
  input.addEventListener('input', () => { state.q = input.value; render(); });
  document.getElementById('search-clear').addEventListener('click', () => {
    state.q = '';
    input.value = '';
    render();
    input.focus();
  });

  // Filter
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    state[btn.dataset.filter] = !state[btn.dataset.filter];
    render();
  }));
  document.querySelector('[data-fixed-chip]').addEventListener('click', () =>
    showToast(L('Bostadskompassen visar bara bostadsrätter, så det här filtret är alltid på.', 'Bostadskompassen only shows co-op flats, so this filter is always on.')));

  // Pris: en liten meny med radioknappar
  function setPriceMenu(open, { focus = false } = {}) {
    priceToggle.setAttribute('aria-expanded', String(open));
    priceMenu.classList.toggle('hidden', !open);
    priceToggle.querySelector('[data-chevron]').textContent = open ? 'expand_less' : 'expand_more';
    if (open && focus) priceMenu.querySelector('input:checked').focus();
  }
  priceToggle.addEventListener('click', () => setPriceMenu(priceToggle.getAttribute('aria-expanded') !== 'true', { focus: true }));
  priceMenu.addEventListener('change', e => {
    state.maxPrice = e.target.value;
    render();
  });
  priceMenu.addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); setPriceMenu(false); priceToggle.focus(); }
  });

  results.addEventListener('click', e => {
    if (e.target.closest('#reset-filters')) {
      state = { ...defaults, q: '', rooms2: false };
      input.value = '';
      render();
      results.querySelector('a')?.focus();
      return;
    }
    const save = e.target.closest('[data-save-home]');
    if (!save) return;
    if (!bkStore.session()) {
      showToast(L('Logga in för att spara bostäder. Gå till Konto.', 'Sign in to save homes. Go to Account.'), { icon: 'lock' });
      return;
    }
    try {
      const on = bkStore.homes.toggle(save.dataset.saveHome);
      save.setAttribute('aria-pressed', String(on));
      save.querySelector('.material-symbols-outlined').classList.toggle('fill', on);
      showToast(on
        ? L('Bostaden är sparad. Du hittar den i Mina frågor.', 'The home is saved. You will find it in My questions.')
        : L('Bostaden är inte längre sparad.', 'The home is no longer saved.'), { icon: on ? 'bookmark_added' : 'bookmark_remove' });
    } catch {
      showToast(L('Det gick inte att spara. Webbläsaren tillåter kanske inte lagring här.', 'Saving did not work. The browser may not allow storage here.'), { tone: 'error' });
    }
  });

  // Fortsätt där du slutade
  const STEP_NAMES = {
    2: { sv: 'Bostaden', en: 'The home' },
    3: { sv: 'Steg 1 · Översikt', en: 'Step 1 · Overview' },
    4: { sv: 'Steg 2 · Förklaring', en: 'Step 2 · Explanation' },
    5: { sv: 'Steg 3 · Fråga', en: 'Step 3 · Question' },
    6: { sv: 'Steg 3 · Fråga', en: 'Step 3 · Question' }
  };
  const resume = document.getElementById('resume');
  function renderResume() {
    const pr = bkStore.progress.get();
    const p = pr && bkData.byId(pr.p);
    if (!p || !STEP_NAMES[pr.page]) { resume.classList.add('hidden'); return; }
    const l = lang();
    const file = pr.page === '6' ? '6_Kopierad.html' : (pr.file || '2_Bostaden.html');
    resume.classList.remove('hidden');
    resume.innerHTML = `<a href="${esc(file)}?p=${encodeURIComponent(p.id)}" class="flex items-center gap-3 bg-white border border-line rounded-lg p-4 hover:bg-white/70">
        <span class="w-10 h-10 rounded-full bg-sage-soft flex items-center justify-center shrink-0" aria-hidden="true"><span class="material-symbols-outlined text-brand text-[22px]">history</span></span>
        <span class="flex-1 min-w-0">
          <span class="block text-label-lg text-ink">${L('Fortsätt där du slutade', 'Continue where you left off')}</span>
          <span class="block text-body-sm text-muted">${esc(STEP_NAMES[pr.page][l])} · ${esc(p.street)}</span>
        </span>
        <span class="material-symbols-outlined text-[22px] text-brand" aria-hidden="true">arrow_forward</span>
      </a>`;
  }

  render();
  renderResume();
  document.addEventListener('bk:langchange', () => { render(); renderResume(); });
})();
