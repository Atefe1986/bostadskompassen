// Skärm 5 (skriv, spara och kopiera frågan) och skärm 6 (frågan är kopierad).
//
// - Ett förslag fylls i utifrån ämnet. Användaren kan ändra texten fritt; ett oförändrat förslag
//   följer språkvalet, egen text rörs aldrig.
// - Utkastet sparas i fliken per bostad och ämne, så att det finns kvar vid omladdning.
// - "Spara fråga" sparar i Mina frågor för den inloggade (demo)profilen, i den här webbläsaren.
//   Samma fråga för samma bostad sparas bara en gång.
// - Bostadskompassen skickar ingenting: varken spara eller kopiera skickar frågan till någon.
(() => {
  const { bkData, bkStore, bk } = window;
  const { L, esc, showToast, lang, params } = bk;
  const p = bk.property;
  const { TOPICS } = bkData;
  const COPY = 'bk-copy-result';

  // ---------- Vilken fråga (bostad + ämne) ----------
  const cur = bkStore.drafts.current();
  const sameP = cur && cur.p === p.id;
  let topic = TOPICS[params.get('topic')] ? params.get('topic') : (sameP && TOPICS[cur.topic] ? cur.topic : 'lan-per-kvm');
  const fromParam = params.get('from');
  let from = ['2', '4'].includes(fromParam) ? fromParam : (sameP && cur.from) || (topic === 'lan-per-kvm' ? '4' : '2');
  const remember = () => bkStore.drafts.setCurrent({ p: p.id, topic, from });
  remember();

  const norm = t => String(t || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  const suggestion = (t = topic) => TOPICS[t].suggestion?.[lang()] || '';
  const isSuggestion = (text, t = topic) => !!bkStore.suggestionFor(text, t);
  function draftText(t = topic) {
    const d = bkStore.drafts.get(p.id, t);
    return d && typeof d.text === 'string' && !isSuggestion(d.text, t) ? d.text : suggestion(t);
  }
  const query = () => `p=${encodeURIComponent(p.id)}&topic=${encodeURIComponent(topic)}&from=${from}`;

  // Finns frågan redan sparad för den här bostaden?
  function savedMatch(text) {
    const s = bkStore.suggestionFor(text, topic);
    return bkStore.questions.list().find(q => q.propertyId === p.id &&
      (s || q.suggestion ? !!s && q.suggestion === s : norm(q.text) === norm(text))) || null;
  }

  // ---------- Spara (delas av skärm 5 och 6) ----------
  const saveBtn = document.getElementById('save');
  const statusEl = document.getElementById('save-status');
  let justSaved = null; // frågan som sparades nyss (för kvittot)
  let failed = false;

  const box = (tone, icon, html) => {
    const tones = { ok: 'bg-sage-soft text-ink', info: 'bg-white border border-line text-ink', warn: 'bg-birch-soft text-ink' };
    const iconTone = { ok: 'text-brand', info: 'text-brand', warn: 'text-birch-ink' }[tone];
    return `<div class="flex items-start gap-2.5 rounded p-3 ${tones[tone]}"><span class="material-symbols-outlined text-[20px] ${iconTone} shrink-0" aria-hidden="true">${icon}</span><div class="flex flex-col gap-1.5 text-body-sm">${html}</div></div>`;
  };
  const listLink = q => `<a href="7_Mina_fragor.html#${esc(q.id)}" class="self-start inline-flex items-center gap-1 min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Visa i Mina frågor', 'Show in My questions')}<span class="material-symbols-outlined text-[18px] no-underline" aria-hidden="true">arrow_forward</span></a>`;

  function renderSave(text) {
    if (!saveBtn) return;
    const empty = !text.trim();
    const match = empty ? null : savedMatch(text);
    const signedIn = !!bkStore.session();
    saveBtn.disabled = empty || !!match;
    saveBtn.classList.toggle('is-saved', !!match);
    saveBtn.querySelector('[data-save-icon]').textContent = match ? 'bookmark_added' : 'bookmark_add';
    saveBtn.querySelector('[data-save-label]').textContent = match ? L('Sparad i Mina frågor', 'Saved in My questions') : L('Spara fråga', 'Save question');

    let html = '';
    if (failed) {
      html = `<div role="alert">${box('warn', 'error', `<p>${L('Frågan kunde inte sparas. Webbläsaren tillåter kanske inte lagring, till exempel i privat läge. Kopiera frågan i stället, så har du den kvar.', 'The question could not be saved. The browser may not allow storage, for example in private mode. Copy the question instead so that you keep it.')}</p>`)}</div>`;
    } else if (match && justSaved && match.id === justSaved) {
      html = box('ok', 'check_circle', `<p class="font-semibold">${L('Frågan är sparad i Mina frågor.', 'The question is saved in My questions.')}</p><p>${L('Den finns kvar i den här webbläsaren tills du tar bort den. Ingenting har skickats.', 'It stays in this browser until you delete it. Nothing has been sent.')}</p>${listLink(match)}`);
    } else if (match) {
      html = box('info', 'bookmark_added', `<p>${L('Den här frågan finns redan i Mina frågor för den här bostaden.', 'This question is already in My questions for this home.')}</p>${listLink(match)}`);
    } else if (!signedIn && statusEl.dataset.askedSignIn) {
      const next = encodeURIComponent(`${location.pathname.split('/').pop()}?${query()}`);
      html = box('warn', 'lock', `<p class="font-semibold">${L('Logga in för att spara frågan.', 'Sign in to save the question.')}</p><p>${L('Det du har skrivit finns kvar.', 'What you have written is kept.')}</p>
        <span class="flex flex-wrap gap-x-4">
          <a href="0_Logga_in.html?m=email&amp;next=${next}" class="inline-flex items-center min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Logga in med e-post', 'Sign in with email')}</a>
          <a href="0_Logga_in.html?m=bankid&amp;next=${next}" class="inline-flex items-center min-h-[44px] text-label-lg text-brand underline underline-offset-4">${L('Logga in med BankID', 'Sign in with BankID')}</a>
        </span>`);
    }
    statusEl.innerHTML = html;
  }

  function save(text) {
    failed = false;
    if (!bkStore.session()) {
      statusEl.dataset.askedSignIn = '1';
      renderSave(text);
      statusEl.querySelector('a')?.focus();
      return;
    }
    saveBtn.disabled = true; // hindrar dubbelklick
    let res;
    try {
      res = bkStore.questions.add({ text, propertyId: p.id, topic });
    } catch {
      failed = true;
      renderSave(text);
      return;
    }
    if (res.ok) {
      justSaved = res.q.id;
      bkStore.drafts.set(p.id, topic, { savedId: res.q.id });
    } else if (res.reason === 'empty') {
      showToast(L('Skriv en fråga innan du sparar.', 'Write a question before you save.'), { tone: 'error' });
    }
    renderSave(text);
  }

  // ---------- Kopiera (med reserv om urklipp inte är tillåtet) ----------
  async function copyText(text, fallbackEl) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      if (fallbackEl.select) fallbackEl.select();
      else {
        const range = document.createRange();
        range.selectNodeContents(fallbackEl);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      try { return document.execCommand('copy'); } catch { return false; }
    }
  }

  // ---------- Skärm 5 ----------
  const ta = document.getElementById('question');
  if (ta) {
    const topicSel = document.getElementById('topic');
    const counter = document.getElementById('counter');
    const copyBtn = document.getElementById('copy');
    const emptyHint = document.getElementById('empty-hint');
    const resetBtn = document.getElementById('reset');
    const back = document.getElementById('back');
    const intro = document.getElementById('intro');
    const qLabel = document.getElementById('q-label');

    // Stegvisaren hör till trestegsflödet (Översikt → Förklaring → Fråga), som når frågan från
    // skärm 4 (from=4). Öppnas frågan direkt, t.ex. från bostadssidan, döljs den: annars ser det
    // ut som om användaren gått igenom två steg som den inte har sett. Vägen avgör, inte ämnet.
    document.getElementById('steps').classList.toggle('hidden', from !== '4');

    function renderTexts() {
      topicSel.innerHTML = Object.entries(TOPICS)
        .map(([k, t]) => `<option value="${k}" ${k === topic ? 'selected' : ''}>${esc(t.label[lang()])}</option>`).join('');
      intro.textContent = topic === 'lan-per-kvm'
        ? L('Ett förslag på fråga om det som lån per m² inte visar. Ändra gärna texten så att den låter som du.', 'A suggested question about what debt per m² does not show. Feel free to change the text so that it sounds like you.')
        : TOPICS[topic].suggestion
          ? L(`Ett förslag på fråga om ${TOPICS[topic].about.sv}. Ändra gärna texten så att den låter som du.`, `A suggested question about ${TOPICS[topic].about.en}. Feel free to change the text so that it sounds like you.`)
          : L('Skriv din egen fråga om bostaden eller föreningen.', 'Write your own question about the home or the association.');
      qLabel.textContent = TOPICS[topic].suggestion ? L('Förslag på fråga', 'Suggested question') : L('Din fråga', 'Your question');
      resetBtn.classList.toggle('hidden', !TOPICS[topic].suggestion);
      if (from === '2') {
        back.href = `2_Bostaden.html?p=${encodeURIComponent(p.id)}`;
        back.setAttribute('aria-label', L('Tillbaka till bostaden', 'Back to the home'));
      } else {
        back.href = `4_Lan_per_kvm.html?p=${encodeURIComponent(p.id)}`;
        back.setAttribute('aria-label', L('Tillbaka till förklaringen av lån per m²', 'Back to the explanation of debt per m²'));
      }
    }

    function update({ fromTyping = false } = {}) {
      const text = ta.value;
      counter.textContent = `${text.length} / ${ta.maxLength} ${L('tecken', 'characters')}`;
      const empty = text.trim() === '';
      copyBtn.disabled = empty;
      emptyHint.classList.toggle('hidden', !empty);
      ta.setAttribute('aria-invalid', String(empty));
      bkStore.drafts.set(p.id, topic, { text });
      if (fromTyping) { justSaved = null; failed = false; }
      renderSave(text);
    }

    ta.value = draftText();
    renderTexts();
    update();
    ta.addEventListener('input', () => update({ fromTyping: true }));

    topicSel.addEventListener('change', () => {
      const text = ta.value;
      const untouched = !text.trim() || isSuggestion(text);
      topic = topicSel.value;
      remember();
      if (untouched) ta.value = draftText();
      justSaved = null;
      renderTexts();
      update();
    });

    document.addEventListener('bk:langchange', () => {
      if (isSuggestion(ta.value)) ta.value = suggestion();
      renderTexts();
      update();
    });

    resetBtn.addEventListener('click', () => {
      ta.value = suggestion();
      update({ fromTyping: true });
      showToast(L('Förslaget är återställt.', 'The suggestion has been reset.'));
      ta.focus();
    });

    saveBtn.addEventListener('click', () => save(ta.value));

    copyBtn.addEventListener('click', async () => {
      const text = ta.value.trim();
      if (!text) return;
      const ok = await copyText(text, ta);
      bkStore.drafts.set(p.id, topic, { text: ta.value });
      try { sessionStorage.setItem(COPY, ok ? 'ok' : 'failed'); } catch { /* ingen lagring */ }
      location.href = `${copyBtn.dataset.next}?${query()}`;
    });
  }

  // ---------- Skärm 6 ----------
  const copied = document.getElementById('copied-question');
  if (copied) {
    const text = () => draftText();
    const topicLine = document.getElementById('copied-topic');
    const note = document.getElementById('storage-note');
    const edit = document.getElementById('edit-link');
    const back = document.getElementById('back');
    edit.href = back.href = `5_Fraga.html?${query()}`;

    function renderNote() {
      const t = text();
      const match = t.trim() && savedMatch(t);
      note.textContent = match
        ? L('Frågan är sparad i Mina frågor i den här webbläsaren. Bostadskompassen skickar ingenting.', 'The question is saved in My questions in this browser. Bostadskompassen sends nothing.')
        : L('Frågan är inte sparad än. Spara den om du vill hitta den i Mina frågor. Bostadskompassen skickar ingenting.', 'The question is not saved yet. Save it if you want to find it in My questions. Bostadskompassen sends nothing.');
    }
    function render() {
      const t = text();
      copied.textContent = t || L('(Ingen text)', '(No text)');
      topicLine.textContent = `${L('Ämne', 'Topic')}: ${TOPICS[topic].label[lang()]}`;
      renderSave(t);
      renderNote();
    }
    render();
    document.addEventListener('bk:langchange', render);

    let result = null;
    try { result = sessionStorage.getItem(COPY); } catch { /* ingen lagring */ }
    if (result === 'failed') {
      document.querySelectorAll('[data-copy="ok"]').forEach(el => el.classList.add('hidden'));
      document.querySelectorAll('[data-copy="failed"]').forEach(el => el.classList.remove('hidden'));
    }

    saveBtn.addEventListener('click', () => { save(text()); renderNote(); });

    document.getElementById('copy-again').addEventListener('click', async () => {
      const ok = await copyText(text(), copied);
      showToast(ok
        ? L('Frågan är kopierad igen.', 'The question has been copied again.')
        : L('Det gick inte att kopiera. Texten är markerad – kopiera den själv.', 'Copying did not work. The text is selected – copy it yourself.'),
        { tone: ok ? 'info' : 'error', icon: ok ? 'content_copy' : undefined });
    });
  }
})();
