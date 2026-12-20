/** ComicFlip storage — localStorage meta + helpers */
const Storage = (() => {
  const KEYS = {
    comics: 'cf_comics',
    shelves: 'cf_shelves',
    recent: 'cf_recent',
    settings: 'cf_settings',
    onboarding: 'cf_onboarded',
  };

  const defaultSettings = {
    theme: 'dark',
    themePreset: 'crimson',
    accent: '#ef4444',
    newYear: false,
    halloween: false,
    summer: false,
    coverStyle: 'shadow',
    radius: 'md',
    gridCols: 3,
    sortMode: 'recent',
    readingDirection: 'ltr',
    scrollMode: 'page',
    warmFilter: false,
    saveProgress: true,
    keepAwake: true,
    showPageNumber: true,
    readingBrightness: 1,
    aiKey: '',
    aiBase: 'https://api.openai.com/v1',
    aiModel: 'gpt-4o-mini',
    syncUrl: '',
    syncToken: '',
  };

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

  function getComics() {
    return load(KEYS.comics, []);
  }
  function getComic(id) {
    return getComics().find((c) => c.id === id) || null;
  }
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
    const shelves = getShelves().map((s) => ({
      ...s,
      comicIds: (s.comicIds || []).filter((x) => x !== id),
    }));
    save(KEYS.shelves, shelves);
    if (window.CFDB) {
      try { await CFDB.deleteComicData(id); } catch (_) {}
    }
  }
  function toggleFavorite(id) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, favorite: !c.favorite });
  }
  function setProgress(id, page, total) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({
      ...c,
      pageCount: total || c.pageCount,
      progress: { page, total, updatedAt: Date.now() },
    });
  }
  function setTags(id, tags) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, tags: tags.filter(Boolean) });
  }
  function setSeries(id, series) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, series: series || '' });
  }
  function setBookmarks(id, bookmarks) {
    const c = getComic(id);
    if (!c) return;
    upsertComic({ ...c, bookmarks: bookmarks || [] });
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

  function getShelves() {
    return load(KEYS.shelves, []);
  }
  function createShelf({ title, description }) {
    const shelf = {
      id: 'sh_' + Date.now().toString(36),
      title,
      description: description || '',
      comicIds: [],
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

  function getRecent() {
    return load(KEYS.recent, []);
  }
  function touchRecent(id) {
    let list = getRecent().filter((r) => r.id !== id);
    list.unshift({ id, at: Date.now() });
    save(KEYS.recent, list.slice(0, 40));
  }

  function getSettings() {
    return { ...defaultSettings, ...load(KEYS.settings, {}) };
  }
  function saveSettings(partial) {
    save(KEYS.settings, { ...getSettings(), ...partial });
  }

  function isOnboarded() {
    return localStorage.getItem(KEYS.onboarding) === '1';
  }
  function setOnboarded() {
    localStorage.setItem(KEYS.onboarding, '1');
  }

  function smartLists() {
    const comics = getComics();
    return {
      unfinished: comics.filter((c) => c.progress && c.progress.page < c.progress.total),
      notStarted: comics.filter((c) => !c.progress || c.progress.page <= 1),
      recentAdd: comics.slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 20),
      favorites: comics.filter((c) => c.favorite),
    };
  }

  function allTags() {
    const set = new Set();
    getComics().forEach((c) => (c.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }

  function exportAll() {
    return {
      version: 2,
      exportedAt: new Date().toISOString(),
      comics: getComics().map((c) => {
        const { coverDataUrl, ...rest } = c;
        return {
          ...rest,
          hasCover: !!coverDataUrl,
          coverDataUrl: coverDataUrl && coverDataUrl.length < 200000 ? coverDataUrl : undefined,
        };
      }),
      shelves: getShelves(),
      recent: getRecent(),
      settings: getSettings(),
    };
  }
  function importAll(data) {
    if (!data || !Array.isArray(data.comics)) throw new Error('bad package');
    save(KEYS.comics, data.comics);
    if (data.shelves) save(KEYS.shelves, data.shelves);
    if (data.recent) save(KEYS.recent, data.recent);
    if (data.settings) save(KEYS.settings, { ...defaultSettings, ...data.settings });
  }

  async function clearAll() {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    if (window.CFDB) {
      try { await CFDB.clearAll(); } catch (_) {}
    }
  }

  function seedIfEmpty() {
    if (getComics().length) return;
    // no demo comics — clean shelf
  }

  return {
    getComics, getComic, upsertComic, deleteComic, toggleFavorite,
    setProgress, setTags, setSeries, setBookmarks, addBookmark,
    getShelves, createShelf, deleteShelf, addComicToShelf,
    getRecent, touchRecent, getSettings, saveSettings,
    isOnboarded, setOnboarded, smartLists, allTags,
    exportAll, importAll, clearAll, seedIfEmpty,
  };
})();
