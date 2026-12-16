// Skärm 1: sök och filtrera bland demons fyra påhittade bostäder (data.js). Inga riktiga annonser hämtas.
// Filtren sparas i fliken (sessionStorage), så att de finns kvar när man går tillbaka eller laddar om.
(() => {
  const { bkData, bkStore, bk } = window;
  const { L, esc, showToast, lang } = bk;
  const { fmt } = bkData;
  // Ny nyckel: filter som sparades i fliken med den tidigare demon (sökordet "Teststad") används inte.
  const KEY = 'bk:v1:search';

  // "Fler filter" (dialogen): månadsavgift, boarea, byggår, uppvärmning, hiss och friköpt tomt.
  const MORE_DEFAULTS = { maxFee: '', minSize: '', builtFrom: '', heating: '', lift: false, frikopt: false };
  const defaults = { q: '', coop: true, rooms2: false, stable: false, maxPrice: '', ...MORE_DEFAULTS };
  let state = { ...defaults };
  try { state = { ...defaults, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') }; } catch { /* standard */ }
  const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ingen lagring */ } };

  const input = document.getElementById('search');
  const results = document.getElementById('results');
  const heading = document.getElementById('result-heading');
  const stableNote = document.getElementById('stable-note');
  const coopNote = document.getElementById('coop-note');
  const priceToggle = document.getElementById('price-toggle');
  const priceMenu = document.getElementById('price-menu');
  const priceLabel = document.getElementById('price-label');

  const norm = s => String(s).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  function matchesQuery(p, query) {
    const q = norm(query);
    if (!q) return true;
    const hay = norm([p.street, p.city, p.brf, p.district.sv, p.district.en, ...(p.aliases || [])].join(' '));
    return q.split(' ').every(w => hay.includes(w));
  }
  function matches(p, s = state) {
    if (!matchesQuery(p, s.q)) return false;
    if (s.coop && p.tenure !== 'bostadsratt') return false;
    if (s.rooms2 && p.rooms < 2) return false;
    if (s.stable && p.debtPerSqm >= bkData.STABLE_MAX_DEBT) return false;
    if (s.maxPrice && p.price > Number(s.maxPrice)) return false;
    if (s.maxFee && p.fee > Number(s.maxFee)) return false;
    if (s.minSize && p.size < Number(s.minSize)) return false;
    if (s.builtFrom && p.built < Number(s.builtFrom)) return false;
    if (s.heating && p.heating !== s.heating) return false;
    if (s.lift && !p.lift) return false;
    if (s.frikopt && p.land !== 'frikopt') return false;
    return true;
  }
  const homesText = (n, l) => l === 'en' ? `${n} ${n === 1 ? 'home' : 'homes'}` : `${n} ${n === 1 ? 'bostad' : 'bostäder'}`;

  // Korta namn på de aktiva extra filtren, för knappen och sammanfattningen.
  function moreLabels(s = state) {
    const out = [];
    if (s.maxFee) out.push(L(`Högst ${fmt.fee(+s.maxFee, 'sv')}`, `Up to ${fmt.fee(+s.maxFee, 'en')}`));
    if (s.minSize) out.push(L(`Minst ${fmt.sqm(+s.minSize)}`, `At least ${fmt.sqm(+s.minSize)}`));
    if (s.builtFrom) out.push(L(`Byggt ${s.builtFrom} eller senare`, `Built ${s.builtFrom} or later`));
    if (s.heating) out.push(bkData.HEATING[s.heating][lang()]);
    if (s.lift) out.push(L('Hiss', 'Lift'));
    if (s.frikopt) out.push(L('Friköpt tomt', 'Land owned by the association'));
    return out;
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
    const list = bkData.PROPERTIES.filter(p => matches(p));
    const n = list.length;
    const q = state.q.trim();
    heading.textContent = q ? L(`${homesText(n, 'sv')} för ”${q}”`, `${homesText(n, 'en')} for “${q}”`) : homesText(n, l);
    // Inga träffar på själva sökordet: säg vad demon innehåller. Annars är det filtren som tar bort allt.
    const noQueryMatch = q && !bkData.PROPERTIES.some(p => matchesQuery(p, q));
    const places = [...new Set(bkData.PROPERTIES.map(p => p.city))];
    const placeList = l === 'en' ? places.slice(0, -1).join(', ') + ' and ' + places.at(-1) : places.slice(0, -1).join(', ') + ' och ' + places.at(-1);
    results.innerHTML = n ? list.map(p => card(p, l)).join('') : noQueryMatch ? `
      <div class="bg-white border border-dashed border-sage rounded-lg p-5 flex flex-col items-center text-center gap-3">
        <span class="material-symbols-outlined text-[32px] text-sage" aria-hidden="true">search_off</span>
        <p class="text-h3 text-ink break-words">${esc(L(`Ingen bostad matchar ”${q}”`, `No home matches “${q}”`))}</p>
        <p class="text-body text-muted">${L(`Demon har fyra påhittade bostäder, i ${placeList}. Sök på en ort, ett område, en gata eller en förening.`, `The demo has four fictional homes, in ${placeList}. Search for a town, an area, a street or an association.`)}</p>
        <button type="button" id="reset-filters" class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">filter_alt_off</span>${L('Visa alla bostäder', 'Show all homes')}</button>
      </div>` : `
      <div class="bg-white border border-dashed border-sage rounded-lg p-5 flex flex-col items-center text-center gap-3">
        <span class="material-symbols-outlined text-[32px] text-sage" aria-hidden="true">search_off</span>
        <p class="text-h3 text-ink">${L('Inga bostäder matchar', 'No homes match')}</p>
        <p class="text-body text-muted">${L('Ta bort ett filter eller ändra sökningen.', 'Remove a filter or change the search.')}</p>
        <button type="button" id="reset-filters" class="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">filter_alt_off</span>${L('Visa alla bostäder', 'Show all homes')}</button>
      </div>`;
    stableNote.classList.toggle('hidden', !state.stable);
    coopNote.classList.toggle('hidden', state.coop);
    document.querySelectorAll('[data-filter]').forEach(b => chipLook(b, !!state[b.dataset.filter]));
    const price = state.maxPrice;
    priceLabel.textContent = price ? L(`Högst ${fmt.kr(+price)}`, `Up to ${fmt.kr(+price)}`) : L('Alla priser', 'All prices');
    priceToggle.classList.toggle('bg-brand', !!price);
    priceToggle.classList.toggle('text-white', !!price);
    priceToggle.classList.toggle('bg-badge', !price);
    priceToggle.querySelectorAll('.text-muted, .text-white\\/80').forEach(i => { i.classList.toggle('text-muted', !price); i.classList.toggle('text-white/80', !!price); });
    priceMenu.querySelectorAll('input').forEach(r => { r.checked = r.value === price; });
    renderMore();
    persist();
  }

  // ---------- Fler filter ----------
  const moreToggle = document.getElementById('more-toggle');
  const moreCount = document.getElementById('more-count');
  const moreSummary = document.getElementById('more-summary');
  const dlg = document.getElementById('more-filters');
  const form = document.getElementById('more-form');
  const applyBtn = document.getElementById('more-apply');

  function renderMore() {
    const labels = moreLabels();
    const on = labels.length > 0;
    chipLook(moreToggle, on);
    moreToggle.removeAttribute('aria-pressed');
    moreToggle.querySelectorAll('.material-symbols-outlined').forEach(i => { i.classList.toggle('text-muted', !on); i.classList.toggle('text-white/80', on); });
    moreCount.innerHTML = on
      ? `<span aria-hidden="true" class="ml-0.5 min-w-[1.375rem] h-[1.375rem] px-1 rounded-full bg-white text-brand text-label-sm inline-flex items-center justify-center">${labels.length}</span><span class="sr-only">${L(`, ${labels.length} valda`, `, ${labels.length} selected`)}</span>`
      : '';
    moreSummary.classList.toggle('hidden', !on);
    moreSummary.innerHTML = on ? `<div class="flex flex-wrap items-center gap-x-3 gap-y-1 bg-white border border-line rounded p-3">
        <p class="flex-1 min-w-[12rem] text-body-sm text-ink"><span class="font-semibold">${L('Fler filter', 'More filters')}:</span> ${esc(labels.join(' · '))}</p>
        <button type="button" id="more-clear" class="min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Rensa fler filter', 'Clear more filters')}</button>
      </div>` : '';
  }

  // Formuläret i dialogen <-> ett utkast av filtren. Utkastet gäller först när man trycker på "Visa …".
  function formToDraft() {
    const fd = new FormData(form);
    return {
      maxFee: fd.get('maxFee') || '', minSize: fd.get('minSize') || '', builtFrom: fd.get('builtFrom') || '',
      heating: fd.get('heating') || '', lift: fd.has('lift'), frikopt: fd.has('frikopt')
    };
  }
  function draftToForm(d) {
    for (const name of ['maxFee', 'minSize', 'builtFrom', 'heating']) {
      form.querySelectorAll(`input[name="${name}"]`).forEach(r => { r.checked = r.value === d[name]; });
    }
    form.elements.lift.checked = d.lift;
    form.elements.frikopt.checked = d.frikopt;
  }
  function renderApply() {
    const n = bkData.PROPERTIES.filter(p => matches(p, { ...state, ...formToDraft() })).length;
    applyBtn.textContent = n ? L(`Visa ${homesText(n, 'sv')}`, `Show ${homesText(n, 'en')}`) : L('Visa 0 bostäder – inga matchar', 'Show 0 homes – none match');
  }
  function openMore() {
    draftToForm(state);
    renderApply();
    dlg.showModal();
    dlg.querySelector('input:checked, input').focus();
  }
  function closeMore() {
    dlg.close();
    moreToggle.focus();
  }

  moreToggle.addEventListener('click', openMore);
  form.addEventListener('change', renderApply);
  document.getElementById('more-close').addEventListener('click', closeMore);
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeMore(); });   // Esc: stäng utan att ändra
  dlg.addEventListener('click', e => { if (e.target === dlg) closeMore(); });  // tryck utanför arket
  document.getElementById('more-reset').addEventListener('click', () => {
    draftToForm(MORE_DEFAULTS);
    renderApply();
    form.querySelector('input').focus();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    state = { ...state, ...formToDraft() };
    render();
    closeMore();
  });
  moreSummary.addEventListener('click', e => {
    if (!e.target.closest('#more-clear')) return;
    state = { ...state, ...MORE_DEFAULTS };
    render();
    moreToggle.focus();
    showToast(L('Fler filter är rensade.', 'More filters are cleared.'), { icon: 'filter_alt_off' });
  });

  // ---------- Förslag i sökrutan (combobox) ----------
  const list = document.getElementById('search-list');
  const searchStatus = document.getElementById('search-status');
  let options = [];
  let active = -1;

  const KINDS = {
    city: { icon: 'location_city', sv: 'Ort', en: 'Town' },
    district: { icon: 'map', sv: 'Område', en: 'Area' },
    street: { icon: 'signpost', sv: 'Gata', en: 'Street' },
    brf: { icon: 'domain', sv: 'Förening', en: 'Association' }
  };
  function suggestions(query) {
    const l = lang();
    const seen = new Set();
    const all = [];
    const add = (kind, label) => { if (!seen.has(label)) { seen.add(label); all.push({ kind, label }); } };
    for (const p of bkData.PROPERTIES) add('city', p.city);
    for (const p of bkData.PROPERTIES) add('district', p.district[l]);
    for (const p of bkData.PROPERTIES) add('street', p.street);
    for (const p of bkData.PROPERTIES) add('brf', p.brf);
    const q = norm(query);
    const words = q ? q.split(' ') : [];
    return all
      // Tom sökruta: visa orterna. Annars allt som innehåller orden.
      .filter(o => q ? words.every(w => norm(o.label).includes(w)) : o.kind === 'city')
      // Antalet räknas med de andra filtren som är valda, så att det stämmer med resultatet.
      .map(o => ({ ...o, count: bkData.PROPERTIES.filter(p => matches(p, { ...state, q: o.label })).length, starts: q && norm(o.label).startsWith(q) }))
      .sort((a, b) => (b.starts ? 1 : 0) - (a.starts ? 1 : 0))
      .slice(0, 6);
  }
  function renderList() {
    const l = lang();
    list.innerHTML = options.map((o, i) => `<li id="opt-${i}" role="option" aria-selected="${i === active}" data-i="${i}"
        class="flex items-center gap-3 px-3 min-h-[52px] py-1.5 cursor-pointer hover:bg-sand aria-selected:bg-sage-soft">
        <span class="w-9 h-9 rounded-full bg-sage-soft flex items-center justify-center shrink-0" aria-hidden="true"><span class="material-symbols-outlined text-brand text-[20px]">${KINDS[o.kind].icon}</span></span>
        <span class="flex-1 min-w-0"><span class="block text-body text-ink font-semibold">${esc(o.label)}</span>
          <span class="block text-label-sm text-muted">${KINDS[o.kind][l]} · ${homesText(o.count, l)}</span></span>
      </li>`).join('');
    if (active >= 0) {
      input.setAttribute('aria-activedescendant', `opt-${active}`);
      document.getElementById(`opt-${active}`).scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  }
  function openList() {
    options = suggestions(input.value);
    active = -1;
    const open = options.length > 0;
    list.classList.toggle('hidden', !open);
    input.setAttribute('aria-expanded', String(open));
    renderList();
    if (open) fitList();
    searchStatus.textContent = open
      ? L(`${options.length} förslag. Välj med pilarna och Enter.`, `${options.length} suggestions. Choose with the arrow keys and Enter.`)
      : L('Inga förslag.', 'No suggestions.');
  }
  // Förslagen får inte hamna under bottenmenyn: flytta upp sökrutan (men inte under sidhuvudet)
  // och låt listan bara bli så hög som platsen räcker till.
  function fitList() {
    const headerH = document.querySelector('header')?.getBoundingClientRect().height || 0;
    const navH = document.querySelector('nav.bottom-0')?.getBoundingClientRect().height || 0;
    const box = list.parentElement.getBoundingClientRect();
    const bottomLimit = window.innerHeight - navH - 8;
    list.style.maxHeight = '';
    const overflow = list.getBoundingClientRect().bottom - bottomLimit;
    if (overflow > 0) window.scrollBy({ top: Math.min(overflow, Math.max(0, box.top - headerH - 8)), behavior: 'auto' });
    const space = bottomLimit - list.getBoundingClientRect().top;
    if (list.getBoundingClientRect().bottom > bottomLimit) list.style.maxHeight = `${Math.max(120, space)}px`;
  }
  function closeList() {
    list.classList.add('hidden');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }
  const listOpen = () => input.getAttribute('aria-expanded') === 'true';
  function choose(i) {
    const o = options[i];
    if (!o) return;
    input.value = o.label;
    state.q = o.label;
    closeList();
    render();
    searchStatus.textContent = L(`${o.label} vald.`, `${o.label} selected.`);
  }

  input.addEventListener('focus', openList);
  input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) closeList(); }, 0));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!listOpen()) { openList(); if (!options.length) return; }
      const n = options.length;
      active = e.key === 'ArrowDown' ? (active + 1) % n : (active <= 0 ? n - 1 : active - 1);
      renderList();
    } else if (e.key === 'Enter') {
      if (listOpen() && active >= 0) { e.preventDefault(); choose(active); }
      else closeList();
    } else if (e.key === 'Escape' && listOpen()) {
      e.preventDefault();   // stäng förslagen, men töm inte sökrutan
      closeList();
    }
  });
  list.addEventListener('mousedown', e => e.preventDefault());   // sökrutan behåller fokus
  list.addEventListener('click', e => {
    const li = e.target.closest('[role="option"]');
    if (li) choose(Number(li.dataset.i));
  });

  // Sök
  input.value = state.q;
  input.addEventListener('input', () => { state.q = input.value; render(); openList(); });
  document.getElementById('search-clear').addEventListener('click', () => {
    state.q = '';
    input.value = '';
    render();
    input.focus();
    openList();
  });

  // Filter
  document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
    state[btn.dataset.filter] = !state[btn.dataset.filter];
    render();
  }));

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
      state = { ...defaults };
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
        ? L('Bostaden är sparad. Du hittar den i Sparade bostäder.', 'The home is saved. You will find it in Saved homes.')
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
