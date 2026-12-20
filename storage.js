/** ComicFlip storage — library meta, stats, vault, backups */
const Storage = (() => {
  const KEYS = {
    comics: 'cf_comics',
    shelves: 'cf_shelves',
    recent: 'cf_recent',
    settings: 'cf_settings',
    onboarding: 'cf_onboarded',
    stats: 'cf_stats',
    vault: 'cf_vault_pin',
    backups: 'cf_backups',
    searchHist: 'cf_search_hist',
    sources: 'cf_sources',
  };

  const defaultSettings = {
    theme: 'dark',
    themePreset: 'crimson',
    accent: '#ef4444',
    newYear: false,
    halloween: false,
    summer: false,
    glass: true,
    reduceMotion: false,
    haptics: true,
    coverStyle: 'shadow',
    coverFrame: 'none',
    shelfBg: 'default',
    radius: 'md',
    gridCols: 3,
    density: 'cozy',
    uiFont: 'system',
    largeText: false,
    highContrast: false,
    sortMode: 'recent',
    readingDirection: 'ltr',
    scrollMode: 'page',
    fitMode: 'contain',
    dualPage: true,
    invertSwipe: false,
    tapZones: 'default',
    oneHand: false,
    eveningMode: false,
    pureBlack: false,
    calmMode: false,
    monthlyGoal: 500,
    slideshowMs: 4000,
    warmFilter: false,
    saveProgress: true,
    keepAwake: true,
    showPageNumber: true,
    readingBrightness: 1,
    wifiOnly: false,
    autoBackupDays: 7,
    profile: 'comic',
    aiKey: '',
    aiBase: 'https://api.openai.com/v1',
    aiModel: 'gpt-4o-mini',
    syncUrl: '',
    syncToken: '',
    proxy: 'corsproxy',
  };

  const SHELF_TEMPLATES = [
    { title: 'Marvel reading order', description: 'По порядку вселенной', tags: ['marvel'] },
    { title: 'DC essentials', description: 'База DC', tags: ['dc'] },
    { title: 'Манга в очереди', description: 'RTL / манга', tags: ['manga'] },
    { title: 'Зимнее чтиво', description: 'Сезонная коллекция', seasonal: 'winter' },
    { title: 'Летний отпуск', description: 'Лёгкое чтиво', seasonal: 'summer' },
    { title: 'Хеллоуин', description: 'Ужасы и нуар', seasonal: 'halloween' },
  ];

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getComics() { return load(KEYS.comics, []); }
  function getComic(id) { return getComics().find((c) => c.id === id) || null; }
  function upsertComic(comic) {
    const list = getComics();
    const i = list.findIndex((c) => c.id === comic.id);
    if (i >= 0) list[i] = { ...list[i], ...comic };
    else list.unshift(comic);
    save(KEYS.comics, list);
    return comic;
  }
  async function deleteComic(id) {
    save(KEYS.comics, getComics().filter((c) => c.id !== id));
    save(KEYS.recent, getRecent().filter((r) => r.id !== id));
    save(KEYS.shelves, getShelves().map((s) => ({ ...s, comicIds: (s.comicIds || []).filter((x) => x !== id) })));
    if (window.CFDB) { try { await CFDB.deleteComicData(id); } catch (_) {} }
  }
  async function deleteFileKeepCard(id) {
    if (window.CFDB) { try { await CFDB.deleteComicData(id); } catch (_) {} }
    const c = getComic(id);
    if (c) upsertComic({ ...c, storage: 'none', fileMissing: true });
  }
  function toggleFavorite(id) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, favorite: !c.favorite });
  }
  function setProgress(id, page, total) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, pageCount: total || c.pageCount, progress: { page, total, updatedAt: Date.now() } });
  }
  function setTags(id, tags) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, tags: tags.filter(Boolean) });
  }
  function addBookmark(id, page, note) {
    const c = getComic(id);
    if (!c) return;
    const bm = Array.isArray(c.bookmarks) ? c.bookmarks.slice() : [];
    if (!bm.some((b) => b.page === page)) {
      bm.push({ page, note: note || '', at: Date.now() });
      bm.sort((a, b) => a.page - b.page);
    }
    upsertComic({ ...c, bookmarks: bm });
  }

  function getShelves() { return load(KEYS.shelves, []); }
  function createShelf({ title, description, hidden, seasonal, template }) {
    const shelf = {
      id: 'sh_' + Date.now().toString(36),
      title, description: description || '', comicIds: [],
      hidden: !!hidden, seasonal: seasonal || '', template: template || '',
      createdAt: Date.now(),
    };
    const list = getShelves();
    list.unshift(shelf);
    save(KEYS.shelves, list);
    return shelf;
  }
  function deleteShelf(id) {
    save(KEYS.shelves, getShelves().filter((s) => s.id !== id));
  }
  function addComicToShelf(shelfId, comicId) {
    const list = getShelves();
    const s = list.find((x) => x.id === shelfId);
    if (!s) return;
    if (!s.comicIds.includes(comicId)) s.comicIds.push(comicId);
    save(KEYS.shelves, list);
  }
  function applyShelfTemplate(tpl) {
    return createShelf({
      title: tpl.title,
      description: tpl.description,
      seasonal: tpl.seasonal || '',
      template: tpl.title,
    });
  }

  function getRecent() { return load(KEYS.recent, []); }
  function touchRecent(id) {
    let list = getRecent().filter((r) => r.id !== id);
    list.unshift({ id, at: Date.now() });
    save(KEYS.recent, list.slice(0, 50));
  }

  function getSettings() { return { ...defaultSettings, ...load(KEYS.settings, {}) }; }
  function saveSettings(partial) { save(KEYS.settings, { ...getSettings(), ...partial }); }

  function isOnboarded() { return localStorage.getItem(KEYS.onboarding) === '1'; }
  function setOnboarded() { localStorage.setItem(KEYS.onboarding, '1'); }

  function smartLists() {
    const comics = getComics().filter((c) => !c.hidden);
    return {
      unfinished: comics.filter((c) => c.progress && c.progress.page < c.progress.total),
      notStarted: comics.filter((c) => !c.progress || c.progress.page <= 1),
      recentAdd: comics.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 20),
      favorites: comics.filter((c) => c.favorite),
      reading: comics.filter((c) => c.status === 'reading'),
      queue: comics.filter((c) => c.status === 'queue'),
      dueSoon: comics.filter((c) => c.dueDate && new Date(c.dueDate) - Date.now() < 7 * 86400000),
    };
  }

  function allTags() {
    const set = new Set();
    getComics().forEach((c) => (c.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }

  function findDuplicates() {
    const map = {};
    getComics().forEach((c) => {
      const key = (c.title || '').toLowerCase().replace(/[^a-zа-я0-9]+/gi, '');
      if (!key) return;
      (map[key] = map[key] || []).push(c);
    });
    return Object.values(map).filter((g) => g.length > 1);
  }

  function mergeOmnibus(ids, title) {
    const comics = ids.map(getComic).filter(Boolean);
    if (comics.length < 2) return null;
    const id = 'omnibus_' + Date.now().toString(36);
    const total = comics.reduce((s, c) => s + (c.pageCount || 0), 0);
    const card = {
      id,
      title: title || ('Omnibus: ' + comics[0].title),
      description: 'Объединено: ' + comics.map((c) => c.title).join(', '),
      coverDataUrl: comics[0].coverDataUrl || '',
      favorite: false,
      source: 'omnibus',
      storage: 'none',
      pageCount: total,
      tags: Array.from(new Set(comics.flatMap((c) => c.tags || []))),
      series: comics[0].series || '',
      omnibusIds: ids.slice(),
      status: 'queue',
      createdAt: Date.now(),
      progress: { page: 1, total: total || 1, updatedAt: Date.now() },
    };
    upsertComic(card);
    return card;
  }

  function trackRead(pages) {
    let st = load(KEYS.stats, { totalPages: 0, byDay: {}, streak: 0, lastDay: '', badges: [] });
    const day = new Date().toISOString().slice(0, 10);
    st.totalPages = (st.totalPages || 0) + (pages || 1);
    st.byDay = st.byDay || {};
    st.byDay[day] = (st.byDay[day] || 0) + (pages || 1);
    if (st.lastDay) {
      const diff = Math.round((new Date(day) - new Date(st.lastDay)) / 86400000);
      if (diff === 1) st.streak = (st.streak || 0) + 1;
      else if (diff > 1) st.streak = 1;
    } else st.streak = 1;
    st.lastDay = day;
    st.badges = st.badges || [];
    if (st.totalPages >= 1000 && !st.badges.includes('pages_1000')) st.badges.push('pages_1000');
    if (st.streak >= 7 && !st.badges.includes('streak_7')) st.badges.push('streak_7');
    save(KEYS.stats, st);
    return st;
  }
  function getStats() {
    return load(KEYS.stats, { totalPages: 0, byDay: {}, streak: 0, lastDay: '', badges: [] });
  }
  function pagesToday() {
    const day = new Date().toISOString().slice(0, 10);
    return (getStats().byDay || {})[day] || 0;
  }

  function parseFilename(name) {
    const base = String(name || '').replace(/\.(pdf|cbz|cbr|zip)$/i, '');
    let series = '', number = '', title = base.replace(/[._]/g, ' ').trim();
    const m = base.match(/^(.*?)[\s._-]+(?:v(?:ol)?[.\s-]*)?(\d{1,4})(?:\s|$)/i);
    if (m) {
      series = m[1].replace(/[._]/g, ' ').trim();
      number = m[2];
      title = base.replace(/[._]/g, ' ').trim();
    }
    return { title: title || base, series, number };
  }

  function simpleHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i) | 0;
    return String(h);
  }

  function findByChecksum(sum) {
    return getComics().find((c) => c.checksum === sum) || null;
  }

  // PIN vault (WebAuthn/FaceID not reliable cross-browser on GH Pages)
  function setVaultPin(pin) {
    localStorage.setItem(KEYS.vault, simpleHash('cf:' + pin));
  }
  function hasVaultPin() { return !!localStorage.getItem(KEYS.vault); }
  function checkVaultPin(pin) {
    return localStorage.getItem(KEYS.vault) === simpleHash('cf:' + pin);
  }

  function pushBackupSnapshot() {
    const snaps = load(KEYS.backups, []);
    snaps.unshift({ at: Date.now(), data: exportAll() });
    save(KEYS.backups, snaps.slice(0, 5));
  }
  function getBackups() { return load(KEYS.backups, []); }
  function maybeAutoBackup() {
    const s = getSettings();
    const days = s.autoBackupDays || 7;
    const snaps = getBackups();
    if (!snaps.length || Date.now() - snaps[0].at > days * 86400000) pushBackupSnapshot();
  }

  function searchHistory() { return load(KEYS.searchHist, []); }
  function pushSearch(q) {
    if (!q) return;
    let h = searchHistory().filter((x) => x !== q);
    h.unshift(q);
    save(KEYS.searchHist, h.slice(0, 12));
  }

  function getSources() { return load(KEYS.sources, []); }
  function saveSources(list) { save(KEYS.sources, list); }

  function exportAll() {
    return {
      version: 3,
      exportedAt: new Date().toISOString(),
      comics: getComics().map((c) => {
        const copy = { ...c };
        if (copy.coverDataUrl && copy.coverDataUrl.length > 180000) delete copy.coverDataUrl;
        return copy;
      }),
      shelves: getShelves(),
      recent: getRecent(),
      settings: getSettings(),
      stats: getStats(),
    };
  }
  function importAll(data) {
    if (!data || !Array.isArray(data.comics)) throw new Error('bad package');
    save(KEYS.comics, data.comics);
    if (data.shelves) save(KEYS.shelves, data.shelves);
    if (data.recent) save(KEYS.recent, data.recent);
    if (data.settings) save(KEYS.settings, { ...defaultSettings, ...data.settings });
    if (data.stats) save(KEYS.stats, data.stats);
  }

  async function clearAll() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    if (window.CFDB) { try { await CFDB.clearAll(); } catch (_) {} }
  }
  function seedIfEmpty() {}

  return {
    SHELF_TEMPLATES,
    getComics, getComic, upsertComic, deleteComic, deleteFileKeepCard, toggleFavorite,
    setProgress, setTags, addBookmark,
    getShelves, createShelf, deleteShelf, addComicToShelf, applyShelfTemplate,
    getRecent, touchRecent, getSettings, saveSettings,
    isOnboarded, setOnboarded, smartLists, allTags, findDuplicates, mergeOmnibus,
    trackRead, getStats, pagesToday, parseFilename, simpleHash, findByChecksum,
    setVaultPin, hasVaultPin, checkVaultPin,
    pushBackupSnapshot, getBackups, maybeAutoBackup,
    searchHistory, pushSearch, getSources, saveSources,
    exportAll, importAll, clearAll, seedIfEmpty,
  };
})();
