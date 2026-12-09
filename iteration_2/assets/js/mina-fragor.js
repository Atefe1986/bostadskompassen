// Mina frågor: visa, ändra, kopiera, ändra status och ta bort sparade frågor för den inloggade
// (demo)profilen. Frågorna ligger i webbläsaren (store.js). Ingenting skickas någonstans.
(() => {
  const { bkData, bkStore, bk } = window;
  const { L, esc, showToast, lang } = bk;
  const { TOPICS, STATUSES, fmt } = bkData;

  const listEl = document.getElementById('questions');
  const homesEl = document.getElementById('homes');
  const accountLine = document.getElementById('account-line');

  let editing = null;   // id för frågan som ändras
  let editDraft = null; // { text, topic, error }
  let confirming = null; // id för frågan som ska tas bort

  const btn = 'inline-flex items-center gap-1 min-h-[44px] px-3 rounded text-label-lg';
  const loginLinks = () => `
    <span class="flex flex-col gap-2">
      <a href="0_Logga_in.html?m=email&amp;next=7_Mina_fragor.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">mail</span>${L('Fortsätt med e-post', 'Continue with email')}</a>
      <a href="0_Logga_in.html?m=bankid&amp;next=7_Mina_fragor.html" class="flex items-center justify-center gap-2 w-full min-h-[48px] rounded bg-white border-[1.5px] border-brand text-brand text-label-lg hover:bg-sand"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">verified_user</span>${L('Fortsätt med BankID', 'Continue with BankID')}</a>
    </span>`;

  function topicOptions(selected) {
    return Object.entries(TOPICS).map(([k, t]) => `<option value="${k}" ${k === selected ? 'selected' : ''}>${esc(t.label[lang()])}</option>`).join('');
  }

  function questionCard(q) {
    const l = lang();
    const text = bkStore.displayText(q, l);
    const meta = L(`Sparad ${fmt.date(q.createdAt, l)}`, `Saved ${fmt.date(q.createdAt, l)}`) +
      (q.updatedAt ? ' · ' + L(`ändrad ${fmt.date(q.updatedAt, l)}`, `edited ${fmt.date(q.updatedAt, l)}`) : '');
    const statusTone = { 'to-ask': 'bg-birch-soft text-birch-ink', asked: 'bg-sage-soft text-brand-dark', answered: 'bg-brand text-white' }[q.status] || 'bg-badge text-muted';

    if (editing === q.id) {
      const d = editDraft;
      return `<article id="${q.id}" tabindex="-1" class="bg-white border-[1.5px] border-brand rounded-lg p-4 flex flex-col gap-3" aria-label="${esc(L('Ändra frågan', 'Edit the question'))}">
        <div class="flex flex-col gap-1">
          <label for="et-${q.id}" class="text-label-lg text-ink">${L('Ämne', 'Topic')}</label>
          <select id="et-${q.id}" data-edit-topic class="w-full min-h-[48px] bg-white border-[1.5px] border-sage rounded px-3 text-body text-ink outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/15">${topicOptions(d.topic)}</select>
        </div>
        <div class="flex flex-col gap-1">
          <label for="ex-${q.id}" class="text-label-lg text-ink">${L('Frågan', 'The question')}</label>
          <textarea id="ex-${q.id}" data-edit-text rows="5" maxlength="500" aria-describedby="ee-${q.id}" ${d.error ? 'aria-invalid="true"' : ''} class="w-full bg-white border-[1.5px] border-sage rounded p-3 text-body-lg text-ink resize-y outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/15">${esc(d.text)}</textarea>
          <p id="ee-${q.id}" role="alert" class="${d.error ? 'inline-flex' : 'hidden'} items-center gap-1.5 text-body-sm text-birch-ink">${d.error ? `<span class="material-symbols-outlined text-[16px]" aria-hidden="true">error</span>${esc(d.error)}` : ''}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-act="save-edit" class="${btn} bg-brand hover:bg-brand-dark text-white"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">check</span>${L('Spara ändringarna', 'Save the changes')}</button>
          <button type="button" data-act="cancel-edit" class="${btn} border-[1.5px] border-brand text-brand">${L('Avbryt', 'Cancel')}</button>
        </div>
      </article>`;
    }

    const confirm = confirming === q.id ? `
      <div class="bg-birch-soft rounded p-3 flex flex-col gap-2" role="group" aria-labelledby="cd-${q.id}">
        <p id="cd-${q.id}" class="text-body-sm text-ink font-semibold">${L('Ta bort frågan? Det går inte att ångra.', 'Delete the question? This cannot be undone.')}</p>
        <div class="flex flex-wrap gap-2">
          <button type="button" data-act="confirm-delete" class="${btn} bg-ink text-white"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>${L('Ja, ta bort', 'Yes, delete')}</button>
          <button type="button" data-act="cancel-delete" class="${btn} border-[1.5px] border-brand text-brand bg-white">${L('Avbryt', 'Cancel')}</button>
        </div>
      </div>` : '';

    return `<article id="${q.id}" tabindex="-1" class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3 outline-none focus:ring-[3px] focus:ring-brand/30" aria-labelledby="qt-${q.id}">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1 text-label-sm text-ink bg-badge px-2.5 py-1 rounded-full"><span class="material-symbols-outlined text-[14px] text-brand" aria-hidden="true">sell</span>${esc(TOPICS[q.topic]?.label[l] || TOPICS.annat.label[l])}</span>
        <span class="inline-flex items-center text-label-sm px-2.5 py-1 rounded-full ${statusTone}">${esc(STATUSES[q.status]?.[l] || '')}</span>
      </div>
      <p id="qt-${q.id}" data-qtext class="border-l-[3px] border-brand pl-3 text-body-lg text-ink break-words">${esc(text)}</p>
      <p class="text-label-sm text-muted">${esc(meta)}</p>
      <div class="flex flex-col gap-1">
        <label for="st-${q.id}" class="text-label-sm text-muted">${L('Status – du ändrar den själv', 'Status – you change it yourself')}</label>
        <select id="st-${q.id}" data-status class="w-full min-h-[44px] bg-white border-[1.5px] border-sage rounded px-3 text-body text-ink outline-none focus:border-brand focus:ring-[3px] focus:ring-brand/15">
          ${Object.entries(STATUSES).map(([k, s]) => `<option value="${k}" ${k === q.status ? 'selected' : ''}>${esc(s[l])}</option>`).join('')}
        </select>
      </div>
      <div class="flex flex-wrap gap-1 -ml-3">
        <button type="button" data-act="copy" class="${btn} text-brand hover:bg-sand"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">content_copy</span>${L('Kopiera', 'Copy')}<span class="sr-only"> ${esc(text)}</span></button>
        <button type="button" data-act="edit" class="${btn} text-brand hover:bg-sand"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>${L('Ändra', 'Edit')}<span class="sr-only"> ${esc(text)}</span></button>
        <button type="button" data-act="delete" class="${btn} text-birch-ink hover:bg-sand"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>${L('Ta bort', 'Delete')}<span class="sr-only"> ${esc(text)}</span></button>
      </div>
      ${confirm}
    </article>`;
  }

  function render() {
    const s = bkStore.session();
    const l = lang();
    if (!s) {
      accountLine.textContent = '';
      listEl.innerHTML = `<section class="bg-white border border-line rounded-lg p-4 flex flex-col gap-3" aria-labelledby="need-login">
          <span class="w-11 h-11 rounded-full bg-sage-soft flex items-center justify-center" aria-hidden="true"><span class="material-symbols-outlined text-brand text-[24px]">lock</span></span>
          <h2 id="need-login" class="text-h3 text-ink">${L('Logga in för att se dina sparade frågor', 'Sign in to see your saved questions')}</h2>
          <p class="text-body text-muted">${L('Frågor sparas per profil, så att ingen annan som använder webbläsaren ser dem.', 'Questions are saved per profile, so that nobody else using the browser sees them.')}</p>
          ${loginLinks()}
        </section>`;
      homesEl.classList.add('hidden');
      return;
    }
    accountLine.innerHTML = `${L('Inloggad som', 'Signed in as')} <span class="font-semibold text-ink break-all">${esc(bk.accountName(s))}</span> · <a href="8_Konto.html" class="text-brand underline underline-offset-4">${L('Konto', 'Account')}</a>`;

    const qs = bkStore.questions.list();
    if (!qs.length) {
      const p = bk.property;
      listEl.innerHTML = `<section class="bg-white border border-dashed border-sage rounded-lg p-5 flex flex-col items-center text-center gap-3" aria-labelledby="empty-heading">
          <span class="material-symbols-outlined text-[32px] text-sage" aria-hidden="true">bookmarks</span>
          <h2 id="empty-heading" class="text-h3 text-ink">${L('Du har inga sparade frågor än', 'You have no saved questions yet')}</h2>
          <p class="text-body text-muted">${L('Öppna en bostad, läs en förklaring och tryck på Spara fråga.', 'Open a home, read an explanation and tap Save question.')}</p>
          <a href="1_Sokresultat.html" class="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded bg-brand hover:bg-brand-dark text-white text-label-lg"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">search</span>${L('Hitta en bostad', 'Find a home')}</a>
          <a href="5_Fraga.html?p=${encodeURIComponent(p.id)}&amp;topic=annat&amp;from=2" class="inline-flex items-center min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L(`Skriv en egen fråga om ${p.street}`, `Write your own question about ${p.street}`)}</a>
        </section>`;
    } else {
      // Gruppera per bostad, i den ordning frågorna sparades (nyast först).
      const groups = [];
      qs.forEach(q => {
        let g = groups.find(x => x.id === q.propertyId);
        if (!g) groups.push(g = { id: q.propertyId, items: [] });
        g.items.push(q);
      });
      const count = qs.length;
      listEl.innerHTML = `<p class="text-label-lg text-ink" aria-live="polite">${L(`${count} sparad${count === 1 ? '' : 'e'} ${count === 1 ? 'fråga' : 'frågor'}`, `${count} saved ${count === 1 ? 'question' : 'questions'}`)}</p>` +
        groups.map(g => {
          const p = bkData.byId(g.id);
          const name = p ? `${p.street} · ${p.brf}` : L('Okänd bostad', 'Unknown home');
          return `<section class="flex flex-col gap-3" aria-labelledby="g-${esc(g.id)}">
            <div class="flex flex-wrap items-baseline justify-between gap-x-3">
              <h2 id="g-${esc(g.id)}" class="text-h3 text-ink">${esc(name)}</h2>
              ${p ? `<a href="2_Bostaden.html?p=${encodeURIComponent(p.id)}" class="inline-flex items-center gap-0.5 min-h-[44px] text-label-lg text-brand">${L('Öppna bostaden', 'Open the home')}<span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span></a>` : ''}
            </div>
            ${g.items.map(questionCard).join('')}
            ${p ? `<a href="5_Fraga.html?p=${encodeURIComponent(p.id)}&amp;topic=annat&amp;from=2" class="self-start inline-flex items-center gap-1 min-h-[44px] text-label-lg text-brand"><span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>${L('Ny fråga om den här bostaden', 'New question about this home')}</a>` : ''}
          </section>`;
        }).join('');
    }

    // Sparade bostäder
    const homes = bkStore.homes.list().map(bkData.byId).filter(Boolean);
    homesEl.classList.toggle('hidden', !homes.length);
    homesEl.innerHTML = homes.length ? `<h2 id="homes-heading" class="text-h3 text-ink">${L('Sparade bostäder', 'Saved homes')}</h2>
      <ul class="flex flex-col gap-2">${homes.map(p => `<li class="bg-white border border-line rounded-lg pl-4 pr-2 py-2 flex items-center gap-3">
          <a href="2_Bostaden.html?p=${encodeURIComponent(p.id)}" class="flex-1 min-w-0 min-h-[44px] flex flex-col justify-center">
            <span class="text-label-lg text-ink">${esc(p.street)}</span><span class="text-body-sm text-muted">${esc(p.brf)} · ${fmt.fee(p.fee, l)}</span></a>
          <button type="button" data-unsave="${p.id}" aria-label="${esc(L(`Sluta spara ${p.street}`, `Stop saving ${p.street}`))}" class="w-11 h-11 rounded-full flex items-center justify-center text-brand hover:bg-sand"><span class="material-symbols-outlined fill text-[22px]" aria-hidden="true">bookmark</span></button>
        </li>`).join('')}</ul>` : '';
  }

  function focusCard(id, selector) {
    const card = document.getElementById(id);
    if (!card) return;
    (selector ? card.querySelector(selector) : card)?.focus();
  }

  async function copy(q, card) {
    const text = bkStore.displayText(q, lang());
    try {
      await navigator.clipboard.writeText(text);
      showToast(L('Frågan är kopierad. Ingenting har skickats.', 'The question is copied. Nothing has been sent.'), { icon: 'content_copy' });
    } catch {
      const el = card.querySelector('[data-qtext]');
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      showToast(ok
        ? L('Frågan är kopierad. Ingenting har skickats.', 'The question is copied. Nothing has been sent.')
        : L('Webbläsaren tillät inte kopiering. Texten är markerad – kopiera den själv.', 'The browser did not allow copying. The text is selected – copy it yourself.'),
        { tone: ok ? 'info' : 'error', icon: ok ? 'content_copy' : undefined });
    }
  }

  const storageError = () => showToast(L('Ändringen kunde inte sparas. Webbläsaren tillåter kanske inte lagring här.', 'The change could not be saved. The browser may not allow storage here.'), { tone: 'error' });

  listEl.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const card = b.closest('article');
    const id = card.id;
    const q = bkStore.questions.get(id);
    if (!q) { render(); return; }
    switch (b.dataset.act) {
      case 'copy': copy(q, card); break;
      case 'edit':
        editing = id; confirming = null;
        editDraft = { text: bkStore.displayText(q, lang()), topic: q.topic, error: '' };
        render();
        focusCard(id, '[data-edit-text]');
        break;
      case 'cancel-edit':
        editing = null; editDraft = null;
        render();
        focusCard(id, '[data-act="edit"]');
        break;
      case 'save-edit': {
        const text = card.querySelector('[data-edit-text]').value;
        const topic = card.querySelector('[data-edit-topic]').value;
        let res;
        try { res = bkStore.questions.update(id, { text, topic }); } catch { storageError(); return; }
        if (!res.ok) {
          editDraft = { text, topic, error: res.reason === 'empty'
            ? L('Skriv en fråga innan du sparar.', 'Write a question before you save.')
            : res.reason === 'duplicate' ? L('Du har redan sparat en likadan fråga för den här bostaden.', 'You have already saved the same question for this home.')
              : L('Frågan kunde inte sparas.', 'The question could not be saved.') };
          render();
          focusCard(id, '[data-edit-text]');
          return;
        }
        editing = null; editDraft = null;
        render();
        focusCard(id);
        showToast(L('Ändringarna är sparade.', 'The changes are saved.'), { icon: 'check_circle' });
        break;
      }
      case 'delete':
        confirming = id; editing = null;
        render();
        focusCard(id, '[data-act="confirm-delete"]');
        break;
      case 'cancel-delete':
        confirming = null;
        render();
        focusCard(id, '[data-act="delete"]');
        break;
      case 'confirm-delete':
        try { bkStore.questions.remove(id); } catch { storageError(); return; }
        confirming = null;
        render();
        document.querySelector('main h1').setAttribute('tabindex', '-1');
        document.querySelector('main h1').focus();
        showToast(L('Frågan är borttagen.', 'The question is deleted.'), { icon: 'delete' });
        break;
    }
  });

  listEl.addEventListener('change', e => {
    const sel = e.target.closest('[data-status]');
    if (!sel) return;
    const id = sel.closest('article').id;
    try { bkStore.questions.update(id, { status: sel.value }); } catch { storageError(); return; }
    render();
    focusCard(id, '[data-status]');
    showToast(L(`Status: ${STATUSES[sel.value].sv}`, `Status: ${STATUSES[sel.value].en}`), { icon: 'check_circle' });
  });

  // Håll ändringar som inte är sparade kvar vid språkbyte.
  listEl.addEventListener('input', e => {
    if (!editDraft) return;
    if (e.target.matches('[data-edit-text]')) editDraft.text = e.target.value;
  });
  listEl.addEventListener('change', e => {
    if (editDraft && e.target.matches('[data-edit-topic]')) editDraft.topic = e.target.value;
  });

  homesEl.addEventListener('click', e => {
    const b = e.target.closest('[data-unsave]');
    if (!b) return;
    try { bkStore.homes.toggle(b.dataset.unsave); } catch { storageError(); return; }
    render();
    showToast(L('Bostaden är inte längre sparad.', 'The home is no longer saved.'), { icon: 'bookmark_remove' });
  });

  render();
  document.addEventListener('bk:langchange', render);
  // Ändringar i en annan flik (t.ex. en fråga som sparas där) syns här.
  window.addEventListener('storage', e => { if (e.key && e.key.startsWith('bk:v1') && !editing) render(); });

  // Länk till en viss fråga (#q-…): visa och markera den.
  if (location.hash) {
    const card = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (card && card.tagName === 'ARTICLE') {
      card.scrollIntoView({ block: 'center' });
      card.focus({ preventScroll: true });
    }
  }
})();
