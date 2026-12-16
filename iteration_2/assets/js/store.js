// Lagring för prototypen: demoinloggning, sparade frågor, sparade bostäder och var man var.
//
// Det finns ingen server som sparar något. Allt ligger i webbläsarens localStorage på den här
// enheten, en post per profil, så att en profils frågor aldrig visas för en annan profil.
//  - Inloggning (demo):  bk:v1:session          → { id, method, label, email, since }
//  - Profilens data:     bk:v1:profile:<id>     → { questions: [], homes: [], progress }
//  - Utan inloggning:    sessionStorage bk:v1:guest  → { progress } (bara den här fliken)
//  - Utkast till frågor: sessionStorage bk:v1:drafts → { "<bostad>|<ämne>": { text, savedId } }
// Vid utloggning töms flikens utkast, så att nästa person inte ser dem.
(() => {
  const PREFIX = 'bk:v1';
  const SESSION = `${PREFIX}:session`;
  const GUEST = `${PREFIX}:guest`;
  const DRAFTS = `${PREFIX}:drafts`;
  const { TOPICS } = window.bkData;

  class StorageError extends Error {}

  function read(area, key, fallback) {
    try {
      const raw = area.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function write(area, key, value) {
    try {
      area.setItem(key, JSON.stringify(value));
    } catch (e) {
      throw new StorageError(e && e.message || 'storage');
    }
  }

  // ---------- Inloggning (demo) ----------
  const session = () => read(localStorage, SESSION, null);

  function signIn({ method, id, label, email = null }) {
    write(localStorage, SESSION, { id, method, label, email, since: new Date().toISOString() });
  }
  function signOut() {
    try { localStorage.removeItem(SESSION); } catch { /* inget att göra */ }
    try { sessionStorage.removeItem(DRAFTS); sessionStorage.removeItem(GUEST); } catch { /* inget att göra */ }
  }

  const profileKey = id => `${PREFIX}:profile:${encodeURIComponent(id)}`;
  const emptyProfile = () => ({ questions: [], homes: [], progress: null });
  function load() {
    const s = session();
    if (!s) return null;
    const data = read(localStorage, profileKey(s.id), null);
    return { ...emptyProfile(), ...(data || {}) };
  }
  function save(data) {
    const s = session();
    if (!s) throw new StorageError('signed_out');
    write(localStorage, profileKey(s.id), data);
  }

  // ---------- Frågor ----------
  const norm = t => String(t || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  // Ett oförändrat förslag sparas som förslag, så att det kan visas på det valda språket.
  function suggestionFor(text, topic) {
    const s = TOPICS[topic]?.suggestion;
    if (!s) return null;
    return Object.values(s).some(v => norm(v) === norm(text)) ? topic : null;
  }
  const displayText = (q, lang) => q.suggestion ? TOPICS[q.suggestion].suggestion[lang] : q.text;
  const sameQuestion = (a, b) => a.propertyId === b.propertyId &&
    (a.suggestion || b.suggestion ? a.suggestion === b.suggestion && !!a.suggestion : norm(a.text) === norm(b.text));

  const newId = () => 'q-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);

  const questions = {
    list() {
      const p = load();
      return p ? [...p.questions].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
    },
    get(id) {
      return this.list().find(q => q.id === id) || null;
    },
    // Svar: { ok: true, q } eller { ok: false, reason: 'signed_out' | 'empty' | 'duplicate', existing }
    add({ text, propertyId, topic }) {
      const p = load();
      if (!p) return { ok: false, reason: 'signed_out' };
      const clean = String(text || '').trim();
      if (!clean) return { ok: false, reason: 'empty' };
      const q = {
        id: newId(), text: clean, suggestion: suggestionFor(clean, topic), propertyId,
        topic: TOPICS[topic] ? topic : 'annat', status: 'to-ask',
        createdAt: new Date().toISOString(), updatedAt: null
      };
      const existing = p.questions.find(o => sameQuestion(o, q));
      if (existing) return { ok: false, reason: 'duplicate', existing };
      p.questions.push(q);
      save(p);
      return { ok: true, q };
    },
    update(id, patch) {
      const p = load();
      if (!p) return { ok: false, reason: 'signed_out' };
      const q = p.questions.find(o => o.id === id);
      if (!q) return { ok: false, reason: 'missing' };
      const next = { ...q };
      if ('topic' in patch) next.topic = TOPICS[patch.topic] ? patch.topic : 'annat';
      if ('text' in patch) {
        const clean = String(patch.text || '').trim();
        if (!clean) return { ok: false, reason: 'empty' };
        next.text = clean;
        next.suggestion = suggestionFor(clean, next.topic);
      }
      if ('status' in patch) next.status = patch.status;
      const existing = p.questions.find(o => o.id !== id && sameQuestion(o, next));
      if (existing) return { ok: false, reason: 'duplicate', existing };
      if ('text' in patch || 'topic' in patch) next.updatedAt = new Date().toISOString();
      Object.assign(q, next);
      save(p);
      return { ok: true, q };
    },
    remove(id) {
      const p = load();
      if (!p) return false;
      const before = p.questions.length;
      p.questions = p.questions.filter(q => q.id !== id);
      save(p);
      return p.questions.length < before;
    },
    removeAll() {
      const p = load();
      if (!p) return;
      p.questions = [];
      save(p);
    }
  };

  // ---------- Sparade bostäder ----------
  const homes = {
    list() { return load()?.homes || []; },
    has(id) { return this.list().includes(id); },
    toggle(id) {
      const p = load();
      if (!p) return null;
      const on = !p.homes.includes(id);
      p.homes = on ? [...p.homes, id] : p.homes.filter(h => h !== id);
      save(p);
      return on;
    },
    // Tar bort flera bokmärken på en gång (t.ex. bostäder från en tidigare version av demon).
    remove(ids) {
      const p = load();
      if (!p) return;
      p.homes = p.homes.filter(h => !ids.includes(h));
      save(p);
    }
  };

  // ---------- Var användaren var (för "Fortsätt där du slutade") ----------
  const progress = {
    get() {
      const p = load();
      return p ? p.progress : read(sessionStorage, GUEST, {}).progress || null;
    },
    set(value) {
      const entry = { ...value, at: new Date().toISOString() };
      try {
        const p = load();
        if (p) { p.progress = entry; save(p); }
        else write(sessionStorage, GUEST, { ...read(sessionStorage, GUEST, {}), progress: entry });
      } catch { /* framsteg är inte viktigt nog för ett felmeddelande */ }
    }
  };

  // ---------- Utkast (den här fliken) ----------
  const draftKey = (propertyId, topic) => `${propertyId}|${topic}`;
  const drafts = {
    get(propertyId, topic) { return read(sessionStorage, DRAFTS, {})[draftKey(propertyId, topic)] || null; },
    set(propertyId, topic, value) {
      const all = read(sessionStorage, DRAFTS, {});
      all[draftKey(propertyId, topic)] = { ...(all[draftKey(propertyId, topic)] || {}), ...value };
      try { write(sessionStorage, DRAFTS, all); } catch { /* utkast är bara en bekvämlighet */ }
    },
    // Senaste utkastet som användaren arbetade med (för skärm 6 och skärm 5 utan parametrar).
    current() { return read(sessionStorage, `${PREFIX}:draft-current`, null); },
    setCurrent(value) { try { write(sessionStorage, `${PREFIX}:draft-current`, value); } catch { /* se ovan */ } }
  };

  window.bkStore = { StorageError, session, signIn, signOut, questions, homes, progress, drafts, displayText, suggestionFor };
})();
