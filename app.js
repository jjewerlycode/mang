/** ComicFlip app — flat deploy, iPhone 11 */
const App = (() => {
  let activeTag = '';

  const PRESETS = [
    { id: 'crimson', name: 'Crimson', desc: 'Классика', p1: '#ef4444', p2: '#f97316', light: false },
    { id: 'midnight', name: 'Midnight', desc: 'Синяя ночь', p1: '#60a5fa', p2: '#818cf8', light: false },
    { id: 'forest', name: 'Forest', desc: 'Изумруд', p1: '#34d399', p2: '#10b981', light: false },
    { id: 'gold', name: 'Gold', desc: 'Золото', p1: '#eab308', p2: '#f59e0b', light: false },
    { id: 'violet', name: 'Violet', desc: 'Фиолет', p1: '#a78bfa', p2: '#c084fc', light: false },
    { id: 'ocean', name: 'Ocean', desc: 'Океан', p1: '#22d3ee', p2: '#2dd4bf', light: false },
    { id: 'paper', name: 'Paper', desc: 'Бумага', p1: '#b45309', p2: '#c2410c', light: true },
    { id: 'neon', name: 'Neon', desc: 'Неон', p1: '#f0abfc', p2: '#22d3ee', light: false },
  ];

  function esc(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function applyTheme() {
    const s = Storage.getSettings();
    const preset = s.themePreset || 'crimson';
    const meta = PRESETS.find((p) => p.id === preset);
    const isLight = preset === 'paper' || s.theme === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    document.documentElement.setAttribute('data-preset', preset);
    document.documentElement.setAttribute('data-radius', s.radius || 'md');
    document.documentElement.setAttribute('data-cover', s.coverStyle || 'shadow');
    document.documentElement.setAttribute('data-cols', String(s.gridCols || 3));
    document.documentElement.setAttribute('data-glass', s.glass === false ? '0' : '1');
    document.documentElement.setAttribute('data-reduce-motion', s.reduceMotion ? '1' : '0');
    document.documentElement.setAttribute('data-density', s.density || 'cozy');
    document.documentElement.setAttribute('data-font', s.uiFont || 'system');
    document.documentElement.setAttribute('data-large-text', s.largeText ? '1' : '0');
    document.documentElement.setAttribute('data-contrast', s.highContrast ? '1' : '0');
    document.documentElement.setAttribute('data-frame', s.coverFrame || 'none');
    document.documentElement.setAttribute('data-shelf-bg', s.shelfBg || 'default');
    document.documentElement.setAttribute('data-one-hand', s.oneHand ? '1' : '0');
    document.documentElement.setAttribute('data-pure-black', s.pureBlack ? '1' : '0');

    if (s.accent) document.documentElement.style.setProperty('--accent', s.accent);
    else document.documentElement.style.removeProperty('--accent');

    const ac = document.getElementById('accent-color');
    if (ac) ac.value = s.accent || (meta ? meta.p1 : '#ef4444');
    document.querySelectorAll('#radius-seg button').forEach((b) => b.classList.toggle('on', b.dataset.radius === (s.radius || 'md')));
    document.querySelectorAll('#cover-seg button').forEach((b) => b.classList.toggle('on', b.dataset.cover === (s.coverStyle || 'shadow')));
    document.querySelectorAll('#cols-seg button').forEach((b) => b.classList.toggle('on', b.dataset.cols === String(s.gridCols || 3)));
    document.querySelectorAll('#dir-seg button').forEach((b) => b.classList.toggle('on', b.dataset.dir === (s.readingDirection || 'ltr')));
    document.querySelectorAll('#scroll-seg button').forEach((b) => b.classList.toggle('on', b.dataset.scroll === (s.scrollMode || 'page')));

    ['new-year','halloween','summer','warm-filter','save-progress','keep-awake','glass-mode','reduce-motion','haptics'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const map = {
        'new-year': 'newYear', halloween: 'halloween', summer: 'summer', 'warm-filter': 'warmFilter',
        'save-progress': 'saveProgress', 'keep-awake': 'keepAwake', 'glass-mode': 'glass',
        'reduce-motion': 'reduceMotion', haptics: 'haptics'
      };
      const key = map[id];
      if (key === 'saveProgress' || key === 'keepAwake' || key === 'glass' || key === 'haptics') el.checked = s[key] !== false;
      else el.checked = !!s[key];
    });
    document.querySelectorAll('#fit-seg button').forEach((b) => b.classList.toggle('on', b.dataset.fit === (s.fitMode || 'contain')));
    document.querySelectorAll('#font-seg button').forEach((b) => b.classList.toggle('on', b.dataset.font === (s.uiFont || 'system')));
    document.querySelectorAll('#density-seg button').forEach((b) => b.classList.toggle('on', b.dataset.density === (s.density || 'cozy')));
    document.querySelectorAll('#frame-seg button').forEach((b) => b.classList.toggle('on', b.dataset.frame === (s.coverFrame || 'none')));
    document.querySelectorAll('#shelfbg-seg button').forEach((b) => b.classList.toggle('on', b.dataset.shelfbg === (s.shelfBg || 'default')));
    document.querySelectorAll('#profile-seg button').forEach((b) => b.classList.toggle('on', b.dataset.profile === (s.profile || 'comic')));
    ['large-text','high-contrast','one-hand','evening-mode','pure-black','calm-mode','invert-swipe','dual-page','wifi-only'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const map = {
        'large-text':'largeText','high-contrast':'highContrast','one-hand':'oneHand','evening-mode':'eveningMode',
        'pure-black':'pureBlack','calm-mode':'calmMode','invert-swipe':'invertSwipe','dual-page':'dualPage','wifi-only':'wifiOnly'
      };
      const k = map[id];
      if (k === 'dualPage') el.checked = s.dualPage !== false;
      else el.checked = !!s[k];
    });
    const mg = document.getElementById('monthly-goal');
    if (mg) mg.value = s.monthlyGoal || 500;

    const br = document.getElementById('reading-brightness');
    if (br) br.value = s.readingBrightness || 1;
    const su = document.getElementById('sync-url'); if (su) su.value = s.syncUrl || '';
    const st = document.getElementById('sync-token'); if (st) st.value = s.syncToken || '';

    applySeasonal(s);
    renderPresetGrid();
    const mt = document.querySelector('meta[name="theme-color"]');
    if (mt) mt.setAttribute('content', isLight ? '#f3efe6' : '#09090b');
  }

  function applySeasonal(s) {
    document.body.classList.toggle('ny-on', !!s.newYear);
    const root = document.getElementById('ny-root');
    if (!root) return;
    if (!s.newYear) { root.classList.add('hidden'); root.innerHTML = ''; root.dataset.ready = ''; return; }
    root.classList.remove('hidden');
    if (root.dataset.ready === '1') return;
    let html = '<div class="ny-garland"></div>';
    for (let i = 0; i < 24; i++) {
      html += '<span class="ny-flake" style="left:' + (Math.random()*100) + '%;font-size:' + (10+Math.random()*12) +
        'px;animation-delay:' + (Math.random()*8) + 's;animation-duration:' + (7+Math.random()*8) + 's">❄</span>';
    }
    root.innerHTML = html;
    root.dataset.ready = '1';
  }

  function renderPresetGrid() {
    const grid = document.getElementById('preset-grid');
    if (!grid) return;
    const cur = Storage.getSettings().themePreset || 'crimson';
    grid.innerHTML = PRESETS.map((p) =>
      '<button type="button" class="preset-card' + (p.id === cur ? ' on' : '') + '" data-preset="' + p.id + '">' +
      '<div class="preset-swatch" style="--p1:' + p.p1 + ';--p2:' + p.p2 + '"></div>' +
      '<strong>' + p.name + '</strong><span>' + p.desc + '</span></button>'
    ).join('');
    grid.querySelectorAll('.preset-card').forEach((btn) => {
      btn.onclick = () => {
        const m = PRESETS.find((x) => x.id === btn.dataset.preset);
        Storage.saveSettings({ themePreset: btn.dataset.preset, theme: m && m.light ? 'light' : 'dark', accent: m ? m.p1 : '#ef4444' });
        applyTheme();
      };
    });
  }

  function showView(name) {
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById('view-' + name)?.classList.add('active');
    document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('on', b.dataset.view === name));
    document.getElementById('fab-import')?.classList.toggle('hidden', name === 'settings' || name === 'reader');
    if (name === 'home') renderHome();
    if (name === 'shelf') renderShelf();
    if (name === 'favorites') renderFavorites();
    if (name === 'recent') renderRecent();
    if (name === 'settings') { applyTheme(); updateStorageInfo(); }
  }

  function coverHTML(c) {
    const prog = c.progress;
    const pct = prog?.total ? Math.round((prog.page / prog.total) * 100) : 0;
    const art = c.coverDataUrl ? '<img src="' + c.coverDataUrl + '" alt="" loading="lazy"/>' : '<div class="placeholder">📖</div>';
    return '<div class="cover-card" data-id="' + c.id + '"><div class="cover-art">' + art +
      (prog ? '<div class="cover-progress"><i style="width:' + pct + '%"></i></div>' : '') +
      '<button type="button" class="fav-dot" data-fav="' + c.id + '">' + (c.favorite ? '★' : '☆') + '</button></div>' +
      '<div class="cover-info"><p class="cover-title">' + esc(c.title) + '</p>' +
      '<p class="cover-meta">' +
      (c.status ? '<span class="status-dot ' + c.status + '"></span>' : '') +
      esc(c.series || '') + (c.series ? ' · ' : '') +
      (c.rating ? ('★' + c.rating + ' · ') : '') +
      (prog ? prog.page + '/' + prog.total : (c.pageCount ? c.pageCount + ' стр.' : '')) + '</p></div></div>';
  }

  function bindCovers(root) {
    root.querySelectorAll('.cover-card').forEach((card) => {
      card.onclick = (e) => { if (e.target.closest('[data-fav]')) return; openDetail(card.dataset.id); };
    });
    root.querySelectorAll('[data-fav]').forEach((btn) => {
      btn.onclick = (e) => { e.stopPropagation(); Storage.toggleFavorite(btn.dataset.fav); refreshAll(); };
    });
  }

  function renderHome() {
    const comics = Storage.getComics();
    const recent = Storage.getRecent().map((r) => comics.find((c) => c.id === r.id)).filter(Boolean).slice(0, 12);
    const favs = comics.filter((c) => c.favorite).slice(0, 12);
    const smart = Storage.smartLists();
    const st = Storage.getStats();
    const hs = document.getElementById('home-stats');
    if (hs) {
      const today = Storage.pagesToday();
      const goal = Storage.getSettings().monthlyGoal || 500;
      const month = Object.entries(st.byDay || {}).filter(([d]) => d.slice(0,7) === new Date().toISOString().slice(0,7)).reduce((s, [,v]) => s+v, 0);
      hs.innerHTML =
        '<div class="stat-pill"><b>' + today + '</b><span>сегодня</span></div>' +
        '<div class="stat-pill"><b>' + (st.streak || 0) + '</b><span>стрик</span></div>' +
        '<div class="stat-pill"><b>' + month + '/' + goal + '</b><span>месяц</span></div>';
      if (!Storage.getSettings().calmMode && (st.badges || []).length) {
        hs.insertAdjacentHTML('afterend', '<div class="badge-row" id="badge-row">' + st.badges.map(b => '<span class="badge">' + b + '</span>').join('') + '</div>');
      } else {
        document.getElementById('badge-row')?.remove();
      }
    }
    // now reading
    const nr = document.getElementById('now-reading');
    if (nr) {
      const reading = comics.find(c => c.status === 'reading') || recent[0];
      if (reading) {
        nr.classList.remove('hidden');
        const pct = reading.progress?.total ? Math.round(reading.progress.page/reading.progress.total*100) : 0;
        nr.innerHTML = (reading.coverDataUrl ? '<img src="'+reading.coverDataUrl+'" alt=""/>' : '<div class="ph">📖</div>') +
          '<div><h4>Сейчас · ' + esc(reading.title) + '</h4><p>' +
          (reading.progress ? ('Стр. ' + reading.progress.page + '/' + reading.progress.total + ' · ' + pct + '%') : 'Начать') +
          '</p></div>';
        nr.onclick = () => openDetail(reading.id);
      } else nr.classList.add('hidden');
    }

    const re = document.getElementById('home-recent');
    re.innerHTML = recent.length ? recent.map(coverHTML).join('') : '<p class="cover-meta">Открой комикс — появится здесь</p>';
    bindCovers(re);

    const sm = document.getElementById('home-smart');
    sm.innerHTML =
      '<button type="button" class="chip" data-smart="unfinished">Не закончено (' + smart.unfinished.length + ')</button>' +
      '<button type="button" class="chip" data-smart="notStarted">Не начато (' + smart.notStarted.length + ')</button>' +
      '<button type="button" class="chip" data-smart="recentAdd">Новые (' + smart.recentAdd.length + ')</button>';
    sm.querySelectorAll('[data-smart]').forEach((btn) => {
      btn.onclick = () => showSmart(btn.dataset.smart);
    });

    const fe = document.getElementById('home-favorites');
    fe.innerHTML = favs.length ? favs.map(coverHTML).join('') : '<p class="cover-meta">Отметь звёздой</p>';
    bindCovers(fe);

    const se = document.getElementById('home-shelves');
    const shelves = Storage.getShelves();
    se.innerHTML = shelves.length ? shelves.map((s) =>
      '<div class="shelf-item" data-shelf="' + s.id + '"><h4>' + esc(s.title) + '</h4><p>' +
      esc(s.description || (s.comicIds.length + ' комиксов')) + '</p></div>'
    ).join('') : '<p class="cover-meta">Создай полку</p>';
    se.querySelectorAll('.shelf-item').forEach((el) => { el.onclick = () => openShelf(el.dataset.shelf); });
  }

  function showSmart(key) {
    const list = Storage.smartLists()[key] || [];
    openModal('<h3>Подборка</h3><div class="cover-grid" id="smart-grid">' +
      (list.length ? list.map(coverHTML).join('') : '<p class="sub">Пусто</p>') +
      '</div><button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
    document.getElementById('m-close').onclick = closeModal;
    const g = document.getElementById('smart-grid');
    if (g) bindCovers(g);
  }

  function renderShelf() {
    const q = (document.getElementById('shelf-search')?.value || '').toLowerCase();
    const sort = document.getElementById('shelf-sort')?.value || Storage.getSettings().sortMode || 'recent';
    Storage.saveSettings({ sortMode: sort });
    let list = Storage.getComics().filter((c) => {
      if (activeTag && !(c.tags || []).includes(activeTag)) return false;
      if (!q) return true;
      return c.title.toLowerCase().includes(q) || (c.series || '').toLowerCase().includes(q) ||
        (c.tags || []).some((t) => t.toLowerCase().includes(q));
    });
    if (sort === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    else if (sort === 'series') list.sort((a, b) => (a.series || '').localeCompare(b.series || '', 'ru'));
    else if (sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (sort === 'author') list.sort((a, b) => (a.author || '').localeCompare(b.author || '', 'ru'));
    else if (sort === 'year') list.sort((a, b) => (b.year || 0) - (a.year || 0));
    else if (sort === 'publisher') list.sort((a, b) => (a.publisher || '').localeCompare(b.publisher || '', 'ru'));
    else if (sort === 'progress') {
      list.sort((a, b) => {
        const pa = a.progress ? a.progress.page / (a.progress.total || 1) : 0;
        const pb = b.progress ? b.progress.page / (b.progress.total || 1) : 0;
        return pb - pa;
      });
    } else list.sort((a, b) => (b.progress?.updatedAt || b.createdAt || 0) - (a.progress?.updatedAt || a.createdAt || 0));

    const tags = Storage.allTags();
    const tf = document.getElementById('tag-filters');
    tf.innerHTML = tags.length ? ('<button type="button" class="chip' + (!activeTag ? ' on' : '') + '" data-tag="">Все</button>' +
      tags.map((t) => '<button type="button" class="chip' + (activeTag === t ? ' on' : '') + '" data-tag="' + esc(t) + '">' + esc(t) + '</button>').join('')) : '';
    tf.querySelectorAll('[data-tag]').forEach((btn) => {
      btn.onclick = () => { activeTag = btn.dataset.tag || ''; renderShelf(); };
    });

    const grid = document.getElementById('shelf-list');
    const empty = document.getElementById('shelf-empty');
    if (!list.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); }
    else { empty.classList.add('hidden'); grid.innerHTML = list.map(coverHTML).join(''); bindCovers(grid); }
  }

  function renderFavorites() {
    const list = Storage.getComics().filter((c) => c.favorite);
    const grid = document.getElementById('favorites-list');
    const empty = document.getElementById('favorites-empty');
    if (!list.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); }
    else { empty.classList.add('hidden'); grid.innerHTML = list.map(coverHTML).join(''); bindCovers(grid); }
  }

  function renderRecent() {
    const comics = Storage.getComics();
    const list = Storage.getRecent().map((r) => comics.find((c) => c.id === r.id)).filter(Boolean);
    const el = document.getElementById('recent-list');
    const empty = document.getElementById('recent-empty');
    if (!list.length) { el.innerHTML = ''; empty.classList.remove('hidden'); }
    else {
      empty.classList.add('hidden');
      el.innerHTML = list.map((c) => {
        const art = c.coverDataUrl ? '<img src="' + c.coverDataUrl + '" alt=""/>' : '📖';
        const prog = c.progress;
        return '<div class="list-row" data-id="' + c.id + '"><div class="list-thumb">' + art + '</div><div class="list-body"><h4>' +
          esc(c.title) + '</h4><p>' + (prog ? 'Стр. ' + prog.page + ' из ' + prog.total : 'Не начато') + '</p></div></div>';
      }).join('');
      el.querySelectorAll('.list-row').forEach((row) => { row.onclick = () => openDetail(row.dataset.id); });
    }
  }

  function openDetail(id) {
    const c = Storage.getComic(id);
    if (!c) return;
    const prog = c.progress;
    const pct = prog?.total ? Math.round((prog.page / prog.total) * 100) : 0;
    const cover = c.coverDataUrl
      ? '<div class="detail-cover"><img src="' + c.coverDataUrl + '" alt=""/></div>'
      : '<div class="detail-cover" style="display:grid;place-items:center;font-size:48px">📖</div>';
    openModal(
      cover +
      '<h3 class="detail-title" style="text-transform:none;font-family:var(--font)">' + esc(c.title) + '</h3>' +
      '<p class="detail-sub">' + esc(c.series || c.source || c.storage || '') +
      (c.pageCount ? ' · ' + c.pageCount + ' стр.' : '') + '</p>' +
      (prog ? '<div class="progress-bar"><i style="width:' + pct + '%"></i></div><p class="detail-sub">Прогресс ' + prog.page + '/' + prog.total + ' (' + pct + '%)</p>' : '') +
      ((c.tags || []).length ? '<div class="chip-row" style="justify-content:center">' + c.tags.map((t) => '<span class="chip on">' + esc(t) + '</span>').join('') + '</div>' : '') +
      ((c.bookmarks || []).length ? '<p class="sub">Закладки: ' + c.bookmarks.map((b) => b.page).join(', ') + '</p>' : '') +
      '<div class="status-row">' +
        ['reading','queue','completed','dropped','reread'].map((stt) => {
          const labels = { reading: 'Читаю', queue: 'В очереди', completed: 'Прочитано', dropped: 'Бросил', reread: 'Перечитаю' };
          return '<button type="button" class="chip status-chip' + ((c.status||'')===stt?' on':'') + '" data-status="' + stt + '">' + labels[stt] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="star-rate" id="star-rate">' +
        [1,2,3,4,5,6,7,8,9,10].map((n) => '<button type="button" data-rate="' + n + '" class="' + ((c.rating||0)>=n?'on':'') + '" style="font-size:16px">★</button>').join('') +
      '</div>' +
      '<button class="btn btn-primary btn-block" type="button" id="m-read">Продолжить</button>' +
      '<button class="btn btn-secondary btn-block" type="button" id="m-edit" style="margin-top:8px">Редактировать</button>' +
      '<button class="btn btn-secondary btn-block" type="button" id="m-shelf" style="margin-top:8px">На полку</button>' +
      '<button class="btn btn-secondary btn-block" type="button" id="m-fav" style="margin-top:8px">' + (c.favorite ? 'Убрать из избранного' : 'В избранное') + '</button>' +
      '<button class="btn btn-secondary btn-block" type="button" id="m-accent" style="margin-top:8px">Акцент с обложки</button>' +
      '<button class="btn btn-secondary btn-block" type="button" id="m-delfile" style="margin-top:8px">Удалить файл (карточка останется)</button>' +
      '<button class="btn btn-danger btn-block" type="button" id="m-del" style="margin-top:8px">Удалить всё</button>' +
      '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:10px">Закрыть</button>'
    );
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-read').onclick = () => { closeModal(); openComic(id); };
    document.getElementById('m-fav').onclick = () => { Storage.toggleFavorite(id); closeModal(); refreshAll(); };
    document.getElementById('m-del').onclick = async () => {
      if (!confirm('Удалить комикс?')) return;
      await Storage.deleteComic(id);
      closeModal(); refreshAll(); Reader.toast('Удалено');
    };
    document.getElementById('m-edit').onclick = () => { closeModal(); editComic(id); };
    document.getElementById('m-shelf').onclick = () => { closeModal(); addToShelf(id); };
    document.getElementById('m-delfile').onclick = async () => {
      await Storage.deleteFileKeepCard(id); closeModal(); refreshAll(); Reader.toast('Файл удалён');
    };
    document.getElementById('m-accent').onclick = () => {
      const comic = Storage.getComic(id);
      if (!comic?.coverDataUrl) { Reader.toast('Нет обложки'); return; }
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
        const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, 16, 16);
        const d = ctx.getImageData(0,0,16,16).data;
        let r=0,g=0,b=0,n=0;
        for (let i=0;i<d.length;i+=4){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; n++; }
        r=Math.round(r/n); g=Math.round(g/n); b=Math.round(b/n);
        const hex = '#' + [r,g,b].map(x => x.toString(16).padStart(2,'0')).join('');
        Storage.saveSettings({ accent: hex }); applyTheme(); Reader.toast('Акцент ' + hex);
      };
      img.src = comic.coverDataUrl;
    };
    document.querySelectorAll('.status-chip').forEach((btn) => {
      btn.onclick = () => {
        const comic = Storage.getComic(id);
        Storage.upsertComic({ ...comic, status: btn.dataset.status });
        closeModal(); openDetail(id);
      };
    });
    document.querySelectorAll('#star-rate button').forEach((btn) => {
      btn.onclick = () => {
        const comic = Storage.getComic(id);
        const n = parseInt(btn.dataset.rate, 10);
        Storage.upsertComic({ ...comic, rating: comic.rating === n ? 0 : n });
        closeModal(); openDetail(id);
      };
    });
  }

  function openComic(id) {
    const c = Storage.getComic(id);
    if (!c) return;
    Storage.touchRecent(id);
    Reader.open(c);
  }

  function editComic(id) {
    const c = Storage.getComic(id);
    openModal(
      '<h3>Редактировать</h3>' +
      '<div class="field"><label>Название</label><input type="text" id="ed-title" value="' + esc(c.title) + '"/></div>' +
      '<div class="field"><label>Серия</label><input type="text" id="ed-series" value="' + esc(c.series || '') + '" placeholder="например Marvel"/></div>' +
      '<div class="field"><label>Автор</label><input type="text" id="ed-author" value="' + esc(c.author || '') + '"/></div>' +
      '<div class="field"><label>Издательство</label><input type="text" id="ed-publisher" value="' + esc(c.publisher || '') + '"/></div>' +
      '<div class="field"><label>Год</label><input type="number" id="ed-year" value="' + esc(c.year || '') + '"/></div>' +
      '<div class="field"><label>Дочитать до</label><input type="date" id="ed-due" value="' + esc(c.dueDate || '') + '"/></div>' +
      '<div class="field"><label>Теги через запятую</label><input type="text" id="ed-tags" value="' + esc((c.tags || []).join(', ')) + '"/></div>' +
      '<div class="field"><label>Описание</label><textarea id="ed-desc">' + esc(c.description || '') + '</textarea></div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" type="button" id="m-close">Отмена</button>' +
      '<button class="btn btn-primary" type="button" id="m-ok">Сохранить</button></div>'
    );
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = () => {
      const title = document.getElementById('ed-title').value.trim();
      if (!title) return;
      const tags = document.getElementById('ed-tags').value.split(',').map((t) => t.trim()).filter(Boolean);
      Storage.upsertComic({
        ...c, title,
        series: document.getElementById('ed-series').value.trim(),
        author: document.getElementById('ed-author').value.trim(),
        publisher: document.getElementById('ed-publisher').value.trim(),
        year: parseInt(document.getElementById('ed-year').value, 10) || '',
        dueDate: document.getElementById('ed-due').value || '',
        tags,
        description: document.getElementById('ed-desc').value.trim(),
      });
      closeModal(); refreshAll();
    };
  }

  function addToShelf(comicId) {
    const shelves = Storage.getShelves();
    if (!shelves.length) { Reader.toast('Сначала создай полку'); newShelf(); return; }
    openModal('<h3>На полку</h3>' + shelves.map((s) =>
      '<button class="btn btn-secondary btn-block shelf-pick" type="button" data-sid="' + s.id + '" style="margin-top:8px;text-align:left"><strong>' + esc(s.title) + '</strong></button>'
    ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
    document.getElementById('m-close').onclick = closeModal;
    document.querySelectorAll('.shelf-pick').forEach((btn) => {
      btn.onclick = () => { Storage.addComicToShelf(btn.dataset.sid, comicId); closeModal(); refreshAll(); Reader.toast('Добавлено'); };
    });
  }

  function newShelf() {
    openModal('<h3>Новая полка</h3>' +
      '<div class="field"><label>Название</label><input type="text" id="sh-title" placeholder="Marvel"/></div>' +
      '<div class="field"><label>Описание</label><textarea id="sh-desc"></textarea></div>' +
      '<div class="modal-actions"><button class="btn btn-ghost" type="button" id="m-close">Отмена</button>' +
      '<button class="btn btn-primary" type="button" id="m-ok">Создать</button></div>');
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-ok').onclick = () => {
      const title = document.getElementById('sh-title').value.trim();
      if (!title) return;
      Storage.createShelf({ title, description: document.getElementById('sh-desc').value.trim() });
      closeModal(); refreshAll();
    };
  }

  function openShelf(id) {
    const shelf = Storage.getShelves().find((s) => s.id === id);
    if (!shelf) return;
    const comics = Storage.getComics().filter((c) => shelf.comicIds.includes(c.id));
    openModal('<h3>' + esc(shelf.title) + '</h3><p class="sub">' + esc(shelf.description || '') + '</p>' +
      '<div class="cover-grid" id="shelf-modal-grid">' + (comics.length ? comics.map(coverHTML).join('') : '<p class="sub">Пусто</p>') + '</div>' +
      '<button class="btn btn-danger btn-block" type="button" id="m-del" style="margin-top:12px">Удалить полку</button>' +
      '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:8px">Закрыть</button>');
    document.getElementById('m-close').onclick = closeModal;
    document.getElementById('m-del').onclick = () => { Storage.deleteShelf(id); closeModal(); refreshAll(); };
    const g = document.getElementById('shelf-modal-grid');
    if (g) bindCovers(g);
  }

  /* ——— Import ——— */
  function setImportProgress(on, label, pct) {
    const box = document.getElementById('import-progress');
    if (!box) return;
    box.classList.toggle('hidden', !on);
    if (label) document.getElementById('import-label').textContent = label;
    const bar = document.getElementById('import-bar');
    if (bar) bar.style.width = Math.max(0, Math.min(100, pct || 0)) + '%';
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const images = [];
    setImportProgress(true, 'Импорт…', 5);
    let done = 0;
    for (const file of files) {
      const name = (file.name || '').toLowerCase();
      try {
        if (name.endsWith('.pdf') || file.type === 'application/pdf') await importPdf(file);
        else if (name.endsWith('.cbr') || name.endsWith('.rar') || (file.type || '').includes('rar')) await importCbr(file);
        else if (name.endsWith('.cbz') || name.endsWith('.zip') || (file.type || '').includes('zip')) await importCbz(file);
        else if ((file.type || '').startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(name)) images.push(file);
        else if (files.length === 1) {
          // unknown single file — try as zip then pdf
          try { await importCbz(file); }
          catch (_) { try { await importPdf(file); } catch (e2) { Reader.toast('Формат не распознан: ' + (file.name || '')); } }
        } else {
          Reader.toast('Пропуск: ' + (file.name || 'файл'));
        }
      } catch (e) {
        console.error(e);
        Reader.toast('Ошибка: ' + (e.message || file.name));
      }
      done++;
      setImportProgress(true, 'Импорт ' + done + '/' + files.length, (done / files.length) * 100);
    }
    if (images.length) {
      try { await importImages(images); } catch (e) { Reader.toast(e.message || 'Ошибка картинок'); }
    }
    setImportProgress(false);
    refreshAll();
    showView('shelf');
  }

  async function importPdf(file) {
    setImportProgress(true, 'PDF…', 10);
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const id = 'pdf_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    if (typeof pdfjsLib === 'undefined') throw new Error('PDF.js не загрузился');
    const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
    const total = pdf.numPages;
    let coverDataUrl = '';
    try {
      const page = await pdf.getPage(1);
      const vp = page.getViewport({ scale: 0.35 });
      const c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      coverDataUrl = c.toDataURL('image/jpeg', 0.72);
    } catch (_) {}
    setImportProgress(true, 'Сохранение PDF…', 70);
    await CFDB.putFile(id, blob, { name: file.name });
    const meta = Storage.parseFilename(file.name);
    const checksum = Storage.simpleHash(file.name + ':' + file.size);
    if (Storage.findByChecksum(checksum)) { Reader.toast('Уже есть: ' + meta.title); return; }
    Storage.upsertComic({
      id, title: meta.title, coverDataUrl, favorite: false,
      source: 'pdf', storage: 'pdf', pageCount: total, tags: [], series: meta.series || '', checksum,
      progress: { page: 1, total, updatedAt: Date.now() }, createdAt: Date.now(),
    });
    Reader.toast('PDF: ' + total + ' стр.');
  }

  async function importImages(files) {
    files = files.slice().sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const id = 'img_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    let coverDataUrl = '';
    for (let i = 0; i < files.length; i++) {
      await CFDB.putPage(id, i, files[i]);
      if (i === 0) coverDataUrl = await thumb(files[i]);
      setImportProgress(true, 'Картинки ' + (i + 1) + '/' + files.length, ((i + 1) / files.length) * 100);
    }
    Storage.upsertComic({
      id, title: files[0].name.replace(/\.[^.]+$/, '') || 'Комикс', coverDataUrl, favorite: false,
      source: 'images', storage: 'images', pageCount: files.length, tags: [], series: '',
      progress: { page: 1, total: files.length, updatedAt: Date.now() }, createdAt: Date.now(),
    });
    Reader.toast('Готово: ' + files.length + ' стр.');
  }

  async function importCbz(file) {
    if (typeof JSZip === 'undefined') throw new Error('JSZip не загрузился');
    setImportProgress(true, 'Распаковка ZIP/CBZ…', 15);
    const zip = await JSZip.loadAsync(file);
    const names = Object.keys(zip.files)
      .filter((n) => !zip.files[n].dir && /\.(jpe?g|png|webp|gif)$/i.test(n))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (!names.length) throw new Error('В архиве нет картинок');
    const id = 'cbz_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    let coverDataUrl = '';
    for (let i = 0; i < names.length; i++) {
      const blob = await zip.files[names[i]].async('blob');
      await CFDB.putPage(id, i, blob);
      if (i === 0) coverDataUrl = await thumb(blob);
      setImportProgress(true, 'CBZ ' + (i + 1) + '/' + names.length, ((i + 1) / names.length) * 100);
    }
    const meta = Storage.parseFilename(file.name);
    Storage.upsertComic({
      id, title: meta.title, coverDataUrl, favorite: false,
      source: 'cbz', storage: 'images', pageCount: names.length, tags: [], series: meta.series || '',
      progress: { page: 1, total: names.length, updatedAt: Date.now() }, createdAt: Date.now(),
    });
    Reader.toast('CBZ: ' + names.length + ' стр.');
  }

  async function ensureLibarchive() {
    if (window.__cfArchiveReady && window.Archive) return true;
    await new Promise((resolve, reject) => {
      if (window.Archive) { resolve(); return; }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/libarchive.js@1.3.0/dist/libarchive.js';
      s.onload = resolve;
      s.onerror = () => reject(new Error('libarchive.js не загрузился — нужен интернет'));
      document.head.appendChild(s);
    });
    if (window.Archive && Archive.init) {
      Archive.init({ workerUrl: 'https://cdn.jsdelivr.net/npm/libarchive.js@1.3.0/dist/worker-bundle.js' });
    }
    window.__cfArchiveReady = true;
  }

  async function importCbr(file) {
    setImportProgress(true, 'CBR/RAR…', 10);
    await ensureLibarchive();
    if (!window.Archive) throw new Error('CBR: модуль Archive недоступен');
    const archive = await Archive.open(file);
    let filesObj = {};
    try { filesObj = await archive.getFilesObject(); }
    catch (_) {
      try { filesObj = await archive.extractFiles(); }
      catch (e2) { throw new Error('Не удалось открыть CBR. Конвертируй в CBZ.'); }
    }
    const entries = [];
    const walk = async (obj, prefix) => {
      for (const key of Object.keys(obj || {})) {
        const val = obj[key];
        const path = prefix ? prefix + '/' + key : key;
        if (val instanceof Blob || val instanceof File) entries.push({ name: path, blob: val });
        else if (val && typeof val === 'object' && val.file) {
          const f = await val.file;
          entries.push({ name: path, blob: f });
        } else if (val && typeof val === 'object') await walk(val, path);
      }
    };
    await walk(filesObj, '');
    if (!entries.length && typeof archive.extractFiles === 'function') {
      await walk(await archive.extractFiles(), '');
    }
    const images = entries.filter((e) => /\.(jpe?g|png|webp|gif)$/i.test(e.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!images.length) throw new Error('В CBR нет картинок');
    const id = 'cbr_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    let coverDataUrl = '';
    for (let i = 0; i < images.length; i++) {
      await CFDB.putPage(id, i, images[i].blob);
      if (i === 0) coverDataUrl = await thumb(images[i].blob);
      setImportProgress(true, 'CBR ' + (i + 1) + '/' + images.length, ((i + 1) / images.length) * 100);
    }
    const meta = Storage.parseFilename(file.name);
    Storage.upsertComic({
      id, title: meta.title, coverDataUrl, favorite: false,
      source: 'cbr', storage: 'images', pageCount: images.length, tags: [], series: meta.series || '',
      progress: { page: 1, total: images.length, updatedAt: Date.now() }, createdAt: Date.now(),
    });
    Reader.toast('CBR: ' + images.length + ' стр.');
  }

  function thumb(blob) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        const scale = 0.35;
        c.width = Math.max(1, img.width * scale);
        c.height = Math.max(1, img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.55));
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(''); };
      img.src = url;
    });
  }

  async function importLink() {
    const url = prompt('Прямая ссылка на PDF / CBZ / ZIP / CBR');
    if (!url || !/^https?:\/\//i.test(url)) return;
    setImportProgress(true, 'Скачивание…', 20);
    try {
      const file = await Parsers.importFromUrl(url.trim());
      await handleFiles([file]);
    } catch (e) {
      setImportProgress(false);
      Reader.toast('Ссылка не скачалась (CORS): ' + (e.message || e));
    }
  }

  function openModal(html) {
    document.getElementById('modal-content').innerHTML = html;
    document.getElementById('modal-root').classList.remove('hidden');
  }
  function closeModal() { document.getElementById('modal-root').classList.add('hidden'); }

  async function updateStorageInfo() {
    const el = document.getElementById('storage-info');
    if (!el || !window.CFDB) return;
    try {
      const est = await CFDB.estimateUsage();
      el.textContent = 'На устройстве ~' + ((est.usage || 0) / 1048576).toFixed(1) + ' МБ · комиксов: ' + Storage.getComics().length;
    } catch (_) { el.textContent = ''; }
  }

  function saveReadingSettings() {
    Storage.saveSettings({
      saveProgress: document.getElementById('save-progress')?.checked !== false,
      keepAwake: document.getElementById('keep-awake')?.checked !== false,
      warmFilter: !!document.getElementById('warm-filter')?.checked,
      readingBrightness: parseFloat(document.getElementById('reading-brightness')?.value || '1') || 1,
      syncUrl: document.getElementById('sync-url')?.value.trim() || '',
      syncToken: document.getElementById('sync-token')?.value.trim() || '',
    });
    Reader.applyFilters();
  }

  function refreshAll() {
    renderHome();
    if (document.getElementById('view-shelf')?.classList.contains('active')) renderShelf();
    if (document.getElementById('view-favorites')?.classList.contains('active')) renderFavorites();
    if (document.getElementById('view-recent')?.classList.contains('active')) renderRecent();
  }

  async function clearSw() {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      Reader.toast('Кэш сброшен — обнови страницу');
      setTimeout(() => location.reload(), 600);
    } catch (e) {
      Reader.toast('Не удалось сбросить кэш');
    }
  }

  function init() {
    try {
      if (typeof pdfjsLib !== 'undefined') {
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }
    } catch (_) {}

    Storage.seedIfEmpty();
    applyTheme();

    if (!Storage.isOnboarded()) {
      document.getElementById('onboard')?.classList.remove('hidden');
    }
    document.getElementById('onboard-go')?.addEventListener('click', () => {
      Storage.setOnboarded();
      document.getElementById('onboard')?.classList.add('hidden');
    });

    showView('home');
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    document.querySelectorAll('.nav-item').forEach((btn) => btn.addEventListener('click', () => showView(btn.dataset.view)));
    document.querySelectorAll('[data-goto]').forEach((btn) => btn.addEventListener('click', () => showView(btn.dataset.goto)));
    document.getElementById('btn-settings').onclick = () => showView('settings');
    document.getElementById('btn-theme').onclick = () => {
      const s = Storage.getSettings();
      const ids = PRESETS.map((p) => p.id);
      const i = Math.max(0, ids.indexOf(s.themePreset || 'crimson'));
      const next = PRESETS[(i + 1) % PRESETS.length];
      Storage.saveSettings({ themePreset: next.id, theme: next.light ? 'light' : 'dark', accent: next.p1 });
      applyTheme();
      Reader.toast('Стиль: ' + next.name);
    };
    document.getElementById('btn-grid').onclick = () => {
      const s = Storage.getSettings();
      const cols = s.gridCols === 2 ? 3 : 2;
      Storage.saveSettings({ gridCols: cols });
      applyTheme();
      renderShelf();
      Reader.toast(cols + ' колонки');
    };

    const pick = () => document.getElementById('file-import').click();
    document.getElementById('qa-import').onclick = pick;
    document.getElementById('fab-import').onclick = pick;
    document.getElementById('empty-import').onclick = pick;
    document.getElementById('qa-shelf-new').onclick = newShelf;
    document.getElementById('qa-link').onclick = importLink;
    document.getElementById('qa-random').onclick = () => {
      const list = Storage.getComics();
      if (!list.length) { Reader.toast('Полка пуста'); return; }
      const c = list[Math.floor(Math.random() * list.length)];
      openDetail(c.id);
    };
    document.getElementById('file-import').onchange = (e) => { handleFiles(e.target.files); e.target.value = ''; };

    document.getElementById('shelf-search').oninput = () => renderShelf();
    document.getElementById('shelf-sort').onchange = () => renderShelf();

    document.querySelectorAll('#radius-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ radius: btn.dataset.radius }); applyTheme(); };
    });
    document.querySelectorAll('#cover-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ coverStyle: btn.dataset.cover }); applyTheme(); };
    });
    document.querySelectorAll('#cols-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ gridCols: parseInt(btn.dataset.cols, 10) }); applyTheme(); renderShelf(); };
    });
    document.querySelectorAll('#dir-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ readingDirection: btn.dataset.dir }); applyTheme(); Reader.toast(btn.dataset.dir === 'rtl' ? 'Манга RTL' : 'LTR'); };
    });
    document.querySelectorAll('#scroll-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ scrollMode: btn.dataset.scroll }); applyTheme(); };
    });
    document.getElementById('accent-color').oninput = (e) => { Storage.saveSettings({ accent: e.target.value }); applyTheme(); };

    ['new-year','halloween','summer','warm-filter','save-progress','keep-awake','glass-mode','reduce-motion','haptics'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        if (id === 'new-year') {
          document.getElementById('ny-root').dataset.ready = '';
          Storage.saveSettings({ newYear: el.checked });
          applyTheme();
        } else if (id === 'halloween') Storage.saveSettings({ halloween: el.checked });
        else if (id === 'summer') Storage.saveSettings({ summer: el.checked });
        else if (id === 'glass-mode') { Storage.saveSettings({ glass: el.checked }); applyTheme(); }
        else if (id === 'reduce-motion') { Storage.saveSettings({ reduceMotion: el.checked }); applyTheme(); }
        else if (id === 'haptics') Storage.saveSettings({ haptics: el.checked });
        else saveReadingSettings();
      };
    });
    document.querySelectorAll('#fit-seg button').forEach((btn) => {
      btn.onclick = () => { Storage.saveSettings({ fitMode: btn.dataset.fit }); applyTheme(); Reader.toast('Вписать: ' + btn.dataset.fit); };
    });
    document.getElementById('reading-brightness').oninput = () => saveReadingSettings();
    document.getElementById('sync-url').onblur = () => saveReadingSettings();
    document.getElementById('sync-token').onblur = () => saveReadingSettings();

    document.getElementById('btn-clear-data').onclick = async () => {
      if (!confirm('Удалить библиотеку и файлы?')) return;
      await Storage.clearAll();
      refreshAll(); applyTheme(); Reader.toast('Очищено');
    };
    document.getElementById('btn-clear-sw').onclick = clearSw;
    document.getElementById('btn-export-data').onclick = () => {
      const blob = new Blob([JSON.stringify(Storage.exportAll(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'comicflip-backup.json';
      a.click();
    };
    document.getElementById('btn-import-data').onclick = () => document.getElementById('import-data-file').click();
    document.getElementById('import-data-file').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { Storage.importAll(JSON.parse(await f.text())); refreshAll(); Reader.toast('Импортировано'); }
      catch (_) { Reader.toast('Файл не подошёл'); }
      e.target.value = '';
    };
    document.getElementById('btn-sync-push').onclick = async () => {
      try { await Sync.push(); Reader.toast('Отправлено'); } catch (e) { Reader.toast(e.message || 'Sync error'); }
    };
    document.getElementById('btn-sync-pull').onclick = async () => {
      try { await Sync.pull(); refreshAll(); Reader.toast('Забрано'); } catch (e) { Reader.toast(e.message || 'Sync error'); }
    };

    document.getElementById('modal-bg').onclick = closeModal;
    document.getElementById('reader-close').onclick = () => Reader.close();
    document.getElementById('page-next').onclick = () => Reader.nextPage();
    document.getElementById('page-prev').onclick = () => Reader.prevPage();
    document.getElementById('reader-bookmark').onclick = () => Reader.addBookmark();
    document.getElementById('reader-mode').onclick = () => {
      const s = Storage.getSettings();
      const next = s.scrollMode === 'webtoon' ? 'page' : 'webtoon';
      Storage.saveSettings({ scrollMode: next });
      Reader.toast(next === 'webtoon' ? 'Лента — открой комикс заново' : 'Страницы — открой заново');
    };
    document.getElementById('page-indicator').onclick = () => {
      const st = Reader.getState();
      const n = prompt('Страница 1–' + st.total, String(st.pageIndex + 1));
      if (n) Reader.goToPage(parseInt(n, 10));
    };
    const scrub = document.getElementById('page-scrub');
    if (scrub) {
      scrub.addEventListener('input', () => {
        const n = parseInt(scrub.value, 10);
        if (n) Reader.goToPage(n);
    
    // library tools
    document.getElementById('btn-dupes')?.addEventListener('click', () => {
      const groups = Storage.findDuplicates();
      if (!groups.length) { Reader.toast('Дубликатов нет'); return; }
      openModal('<h3>Похожие названия</h3>' + groups.map(g =>
        '<div class="settings-card" style="margin-top:8px"><p class="sub">' + g.map(c => esc(c.title)).join(' · ') +
        '</p><button class="btn btn-secondary btn-sm" type="button" data-merge="' + g.map(c=>c.id).join(',') + '">Объединить omnibus</button></div>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-merge]').forEach(btn => {
        btn.onclick = () => {
          const ids = btn.dataset.merge.split(',');
          Storage.mergeOmnibus(ids, 'Omnibus');
          closeModal(); refreshAll(); Reader.toast('Omnibus создан');
        };
      });
    });

    document.getElementById('btn-templates')?.addEventListener('click', () => {
      openModal('<h3>Шаблоны полок</h3>' + Storage.SHELF_TEMPLATES.map((tpl,i) =>
        '<button class="btn btn-secondary btn-block" type="button" data-tpl="' + i + '" style="margin-top:8px;text-align:left"><strong>' +
        esc(tpl.title) + '</strong><br/><span class="sub">' + esc(tpl.description) + '</span></button>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-tpl]').forEach(btn => {
        btn.onclick = () => {
          Storage.applyShelfTemplate(Storage.SHELF_TEMPLATES[parseInt(btn.dataset.tpl,10)]);
          closeModal(); refreshAll(); Reader.toast('Полка создана');
        };
      });
    });

    document.getElementById('btn-vault')?.addEventListener('click', () => {
      if (!Storage.hasVaultPin()) {
        const p1 = prompt('Придумай PIN для скрытой полки');
        if (!p1) return;
        const p2 = prompt('Повтори PIN');
        if (p1 !== p2) { Reader.toast('Не совпало'); return; }
        Storage.setVaultPin(p1);
        Storage.createShelf({ title: 'Скрытое', description: 'PIN-полка', hidden: true });
        Reader.toast('Скрытая полка готова');
        refreshAll();
        return;
      }
      const pin = prompt('PIN');
      if (!Storage.checkVaultPin(pin || '')) { Reader.toast('Неверный PIN'); return; }
      const hidden = Storage.getShelves().filter(s => s.hidden);
      openModal('<h3>Скрытые полки</h3>' + (hidden.length ? hidden.map(s =>
        '<div class="shelf-item" data-shelf="' + s.id + '"><h4>' + esc(s.title) + '</h4><p>' + s.comicIds.length + ' шт.</p></div>'
      ).join('') : '<p class="sub">Пусто</p>') +
        '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-shelf]').forEach(el => { el.onclick = () => { closeModal(); openShelf(el.dataset.shelf); }; });
    });

    document.getElementById('btn-wrapped')?.addEventListener('click', () => {
      const st = Storage.getStats();
      const comics = Storage.getComics();
      const cv = document.createElement('canvas');
      cv.width = 720; cv.height = 1280;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0,0,0,1280);
      g.addColorStop(0, '#0f0f12'); g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g; ctx.fillRect(0,0,720,1280);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 42px system-ui';
      ctx.fillText('ComicFlip 2026', 40, 120);
      ctx.font = '28px system-ui';
      ctx.fillText('Страниц: ' + (st.totalPages || 0), 40, 220);
      ctx.fillText('Стрик: ' + (st.streak || 0) + ' дн.', 40, 270);
      ctx.fillText('В полке: ' + comics.length, 40, 320);
      ctx.fillText('Оценок 8+: ' + comics.filter(c => (c.rating||0) >= 8).length, 40, 370);
      ctx.font = '20px system-ui'; ctx.fillStyle = '#fca5a5';
      ctx.fillText('Твоя полка. Твои истории.', 40, 1180);
      cv.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'comicflip-wrapped-2026.png';
        a.click();
      });
      Reader.toast('Картинка скачана');
    });

    document.getElementById('btn-share-progress')?.addEventListener('click', () => {
      const c = Storage.getComics().find(x => x.status === 'reading') || Storage.getComics()[0];
      if (!c) { Reader.toast('Нет комиксов'); return; }
      const text = 'Читаю «' + c.title + '» — стр. ' + (c.progress?.page || 1) + '/' + (c.progress?.total || c.pageCount || '?') + ' в ComicFlip';
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else { prompt('Скопируй:', text); }
    });

    document.getElementById('btn-backup-now')?.addEventListener('click', () => {
      Storage.pushBackupSnapshot();
      Reader.toast('Снимок сохранён (до 5 версий)');
    });

    // appearance segs
    document.querySelectorAll('#font-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ uiFont: btn.dataset.font }); applyTheme(); };
    });
    document.querySelectorAll('#density-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ density: btn.dataset.density }); applyTheme(); };
    });
    document.querySelectorAll('#frame-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ coverFrame: btn.dataset.frame }); applyTheme(); };
    });
    document.querySelectorAll('#shelfbg-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ shelfBg: btn.dataset.shelfbg }); applyTheme(); };
    });
    document.querySelectorAll('#profile-seg button').forEach(btn => {
      btn.onclick = () => {
        const profile = btn.dataset.profile;
        const patch = { profile };
        if (profile === 'manga') { patch.readingDirection = 'rtl'; patch.scrollMode = 'page'; }
        if (profile === 'webtoon') { patch.readingDirection = 'ltr'; patch.scrollMode = 'webtoon'; }
        if (profile === 'comic') { patch.readingDirection = 'ltr'; patch.scrollMode = 'page'; }
        Storage.saveSettings(patch);
        applyTheme();
        Reader.toast('Профиль: ' + profile);
      };
    });
    ['large-text','high-contrast','one-hand','evening-mode','pure-black','calm-mode','invert-swipe','dual-page','wifi-only'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        const map = {
          'large-text':'largeText','high-contrast':'highContrast','one-hand':'oneHand','evening-mode':'eveningMode',
          'pure-black':'pureBlack','calm-mode':'calmMode','invert-swipe':'invertSwipe','dual-page':'dualPage','wifi-only':'wifiOnly'
        };
        Storage.saveSettings({ [map[id]]: el.checked });
        if (id === 'evening-mode' && el.checked) Storage.saveSettings({ warmFilter: true });
        applyTheme();
        if (id === 'evening-mode' || id === 'pure-black') Reader.applyFilters?.();
      };
    });
    document.getElementById('monthly-goal')?.addEventListener('change', (e) => {
      Storage.saveSettings({ monthlyGoal: parseInt(e.target.value, 10) || 500 });
      refreshAll();
    });

    // shake → random
    let lastShake = 0;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const force = Math.abs(a.x||0) + Math.abs(a.y||0) + Math.abs(a.z||0);
      if (force > 40 && Date.now() - lastShake > 1500) {
        lastShake = Date.now();
        const list = Storage.getComics();
        if (list.length) openDetail(list[Math.floor(Math.random()*list.length)].id);
      }
    }, { passive: true });

    Storage.maybeAutoBackup();

  });
  
    // library tools
    document.getElementById('btn-dupes')?.addEventListener('click', () => {
      const groups = Storage.findDuplicates();
      if (!groups.length) { Reader.toast('Дубликатов нет'); return; }
      openModal('<h3>Похожие названия</h3>' + groups.map(g =>
        '<div class="settings-card" style="margin-top:8px"><p class="sub">' + g.map(c => esc(c.title)).join(' · ') +
        '</p><button class="btn btn-secondary btn-sm" type="button" data-merge="' + g.map(c=>c.id).join(',') + '">Объединить omnibus</button></div>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-merge]').forEach(btn => {
        btn.onclick = () => {
          const ids = btn.dataset.merge.split(',');
          Storage.mergeOmnibus(ids, 'Omnibus');
          closeModal(); refreshAll(); Reader.toast('Omnibus создан');
        };
      });
    });

    document.getElementById('btn-templates')?.addEventListener('click', () => {
      openModal('<h3>Шаблоны полок</h3>' + Storage.SHELF_TEMPLATES.map((tpl,i) =>
        '<button class="btn btn-secondary btn-block" type="button" data-tpl="' + i + '" style="margin-top:8px;text-align:left"><strong>' +
        esc(tpl.title) + '</strong><br/><span class="sub">' + esc(tpl.description) + '</span></button>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-tpl]').forEach(btn => {
        btn.onclick = () => {
          Storage.applyShelfTemplate(Storage.SHELF_TEMPLATES[parseInt(btn.dataset.tpl,10)]);
          closeModal(); refreshAll(); Reader.toast('Полка создана');
        };
      });
    });

    document.getElementById('btn-vault')?.addEventListener('click', () => {
      if (!Storage.hasVaultPin()) {
        const p1 = prompt('Придумай PIN для скрытой полки');
        if (!p1) return;
        const p2 = prompt('Повтори PIN');
        if (p1 !== p2) { Reader.toast('Не совпало'); return; }
        Storage.setVaultPin(p1);
        Storage.createShelf({ title: 'Скрытое', description: 'PIN-полка', hidden: true });
        Reader.toast('Скрытая полка готова');
        refreshAll();
        return;
      }
      const pin = prompt('PIN');
      if (!Storage.checkVaultPin(pin || '')) { Reader.toast('Неверный PIN'); return; }
      const hidden = Storage.getShelves().filter(s => s.hidden);
      openModal('<h3>Скрытые полки</h3>' + (hidden.length ? hidden.map(s =>
        '<div class="shelf-item" data-shelf="' + s.id + '"><h4>' + esc(s.title) + '</h4><p>' + s.comicIds.length + ' шт.</p></div>'
      ).join('') : '<p class="sub">Пусто</p>') +
        '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-shelf]').forEach(el => { el.onclick = () => { closeModal(); openShelf(el.dataset.shelf); }; });
    });

    document.getElementById('btn-wrapped')?.addEventListener('click', () => {
      const st = Storage.getStats();
      const comics = Storage.getComics();
      const cv = document.createElement('canvas');
      cv.width = 720; cv.height = 1280;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0,0,0,1280);
      g.addColorStop(0, '#0f0f12'); g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g; ctx.fillRect(0,0,720,1280);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 42px system-ui';
      ctx.fillText('ComicFlip 2026', 40, 120);
      ctx.font = '28px system-ui';
      ctx.fillText('Страниц: ' + (st.totalPages || 0), 40, 220);
      ctx.fillText('Стрик: ' + (st.streak || 0) + ' дн.', 40, 270);
      ctx.fillText('В полке: ' + comics.length, 40, 320);
      ctx.fillText('Оценок 8+: ' + comics.filter(c => (c.rating||0) >= 8).length, 40, 370);
      ctx.font = '20px system-ui'; ctx.fillStyle = '#fca5a5';
      ctx.fillText('Твоя полка. Твои истории.', 40, 1180);
      cv.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'comicflip-wrapped-2026.png';
        a.click();
      });
      Reader.toast('Картинка скачана');
    });

    document.getElementById('btn-share-progress')?.addEventListener('click', () => {
      const c = Storage.getComics().find(x => x.status === 'reading') || Storage.getComics()[0];
      if (!c) { Reader.toast('Нет комиксов'); return; }
      const text = 'Читаю «' + c.title + '» — стр. ' + (c.progress?.page || 1) + '/' + (c.progress?.total || c.pageCount || '?') + ' в ComicFlip';
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else { prompt('Скопируй:', text); }
    });

    document.getElementById('btn-backup-now')?.addEventListener('click', () => {
      Storage.pushBackupSnapshot();
      Reader.toast('Снимок сохранён (до 5 версий)');
    });

    // appearance segs
    document.querySelectorAll('#font-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ uiFont: btn.dataset.font }); applyTheme(); };
    });
    document.querySelectorAll('#density-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ density: btn.dataset.density }); applyTheme(); };
    });
    document.querySelectorAll('#frame-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ coverFrame: btn.dataset.frame }); applyTheme(); };
    });
    document.querySelectorAll('#shelfbg-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ shelfBg: btn.dataset.shelfbg }); applyTheme(); };
    });
    document.querySelectorAll('#profile-seg button').forEach(btn => {
      btn.onclick = () => {
        const profile = btn.dataset.profile;
        const patch = { profile };
        if (profile === 'manga') { patch.readingDirection = 'rtl'; patch.scrollMode = 'page'; }
        if (profile === 'webtoon') { patch.readingDirection = 'ltr'; patch.scrollMode = 'webtoon'; }
        if (profile === 'comic') { patch.readingDirection = 'ltr'; patch.scrollMode = 'page'; }
        Storage.saveSettings(patch);
        applyTheme();
        Reader.toast('Профиль: ' + profile);
      };
    });
    ['large-text','high-contrast','one-hand','evening-mode','pure-black','calm-mode','invert-swipe','dual-page','wifi-only'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        const map = {
          'large-text':'largeText','high-contrast':'highContrast','one-hand':'oneHand','evening-mode':'eveningMode',
          'pure-black':'pureBlack','calm-mode':'calmMode','invert-swipe':'invertSwipe','dual-page':'dualPage','wifi-only':'wifiOnly'
        };
        Storage.saveSettings({ [map[id]]: el.checked });
        if (id === 'evening-mode' && el.checked) Storage.saveSettings({ warmFilter: true });
        applyTheme();
        if (id === 'evening-mode' || id === 'pure-black') Reader.applyFilters?.();
      };
    });
    document.getElementById('monthly-goal')?.addEventListener('change', (e) => {
      Storage.saveSettings({ monthlyGoal: parseInt(e.target.value, 10) || 500 });
      refreshAll();
    });

    // shake → random
    let lastShake = 0;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const force = Math.abs(a.x||0) + Math.abs(a.y||0) + Math.abs(a.z||0);
      if (force > 40 && Date.now() - lastShake > 1500) {
        lastShake = Date.now();
        const list = Storage.getComics();
        if (list.length) openDetail(list[Math.floor(Math.random()*list.length)].id);
      }
    }, { passive: true });

    Storage.maybeAutoBackup();

  }

    // library tools
    document.getElementById('btn-dupes')?.addEventListener('click', () => {
      const groups = Storage.findDuplicates();
      if (!groups.length) { Reader.toast('Дубликатов нет'); return; }
      openModal('<h3>Похожие названия</h3>' + groups.map(g =>
        '<div class="settings-card" style="margin-top:8px"><p class="sub">' + g.map(c => esc(c.title)).join(' · ') +
        '</p><button class="btn btn-secondary btn-sm" type="button" data-merge="' + g.map(c=>c.id).join(',') + '">Объединить omnibus</button></div>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-merge]').forEach(btn => {
        btn.onclick = () => {
          const ids = btn.dataset.merge.split(',');
          Storage.mergeOmnibus(ids, 'Omnibus');
          closeModal(); refreshAll(); Reader.toast('Omnibus создан');
        };
      });
    });

    document.getElementById('btn-templates')?.addEventListener('click', () => {
      openModal('<h3>Шаблоны полок</h3>' + Storage.SHELF_TEMPLATES.map((tpl,i) =>
        '<button class="btn btn-secondary btn-block" type="button" data-tpl="' + i + '" style="margin-top:8px;text-align:left"><strong>' +
        esc(tpl.title) + '</strong><br/><span class="sub">' + esc(tpl.description) + '</span></button>'
      ).join('') + '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-tpl]').forEach(btn => {
        btn.onclick = () => {
          Storage.applyShelfTemplate(Storage.SHELF_TEMPLATES[parseInt(btn.dataset.tpl,10)]);
          closeModal(); refreshAll(); Reader.toast('Полка создана');
        };
      });
    });

    document.getElementById('btn-vault')?.addEventListener('click', () => {
      if (!Storage.hasVaultPin()) {
        const p1 = prompt('Придумай PIN для скрытой полки');
        if (!p1) return;
        const p2 = prompt('Повтори PIN');
        if (p1 !== p2) { Reader.toast('Не совпало'); return; }
        Storage.setVaultPin(p1);
        Storage.createShelf({ title: 'Скрытое', description: 'PIN-полка', hidden: true });
        Reader.toast('Скрытая полка готова');
        refreshAll();
        return;
      }
      const pin = prompt('PIN');
      if (!Storage.checkVaultPin(pin || '')) { Reader.toast('Неверный PIN'); return; }
      const hidden = Storage.getShelves().filter(s => s.hidden);
      openModal('<h3>Скрытые полки</h3>' + (hidden.length ? hidden.map(s =>
        '<div class="shelf-item" data-shelf="' + s.id + '"><h4>' + esc(s.title) + '</h4><p>' + s.comicIds.length + ' шт.</p></div>'
      ).join('') : '<p class="sub">Пусто</p>') +
        '<button class="btn btn-ghost btn-block" type="button" id="m-close" style="margin-top:12px">Закрыть</button>');
      document.getElementById('m-close').onclick = closeModal;
      document.querySelectorAll('[data-shelf]').forEach(el => { el.onclick = () => { closeModal(); openShelf(el.dataset.shelf); }; });
    });

    document.getElementById('btn-wrapped')?.addEventListener('click', () => {
      const st = Storage.getStats();
      const comics = Storage.getComics();
      const cv = document.createElement('canvas');
      cv.width = 720; cv.height = 1280;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0,0,0,1280);
      g.addColorStop(0, '#0f0f12'); g.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = g; ctx.fillRect(0,0,720,1280);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 42px system-ui';
      ctx.fillText('ComicFlip 2026', 40, 120);
      ctx.font = '28px system-ui';
      ctx.fillText('Страниц: ' + (st.totalPages || 0), 40, 220);
      ctx.fillText('Стрик: ' + (st.streak || 0) + ' дн.', 40, 270);
      ctx.fillText('В полке: ' + comics.length, 40, 320);
      ctx.fillText('Оценок 8+: ' + comics.filter(c => (c.rating||0) >= 8).length, 40, 370);
      ctx.font = '20px system-ui'; ctx.fillStyle = '#fca5a5';
      ctx.fillText('Твоя полка. Твои истории.', 40, 1180);
      cv.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'comicflip-wrapped-2026.png';
        a.click();
      });
      Reader.toast('Картинка скачана');
    });

    document.getElementById('btn-share-progress')?.addEventListener('click', () => {
      const c = Storage.getComics().find(x => x.status === 'reading') || Storage.getComics()[0];
      if (!c) { Reader.toast('Нет комиксов'); return; }
      const text = 'Читаю «' + c.title + '» — стр. ' + (c.progress?.page || 1) + '/' + (c.progress?.total || c.pageCount || '?') + ' в ComicFlip';
      if (navigator.share) navigator.share({ text }).catch(() => {});
      else { prompt('Скопируй:', text); }
    });

    document.getElementById('btn-backup-now')?.addEventListener('click', () => {
      Storage.pushBackupSnapshot();
      Reader.toast('Снимок сохранён (до 5 версий)');
    });

    // appearance segs
    document.querySelectorAll('#font-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ uiFont: btn.dataset.font }); applyTheme(); };
    });
    document.querySelectorAll('#density-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ density: btn.dataset.density }); applyTheme(); };
    });
    document.querySelectorAll('#frame-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ coverFrame: btn.dataset.frame }); applyTheme(); };
    });
    document.querySelectorAll('#shelfbg-seg button').forEach(btn => {
      btn.onclick = () => { Storage.saveSettings({ shelfBg: btn.dataset.shelfbg }); applyTheme(); };
    });
    document.querySelectorAll('#profile-seg button').forEach(btn => {
      btn.onclick = () => {
        const profile = btn.dataset.profile;
        const patch = { profile };
        if (profile === 'manga') { patch.readingDirection = 'rtl'; patch.scrollMode = 'page'; }
        if (profile === 'webtoon') { patch.readingDirection = 'ltr'; patch.scrollMode = 'webtoon'; }
        if (profile === 'comic') { patch.readingDirection = 'ltr'; patch.scrollMode = 'page'; }
        Storage.saveSettings(patch);
        applyTheme();
        Reader.toast('Профиль: ' + profile);
      };
    });
    ['large-text','high-contrast','one-hand','evening-mode','pure-black','calm-mode','invert-swipe','dual-page','wifi-only'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.onchange = () => {
        const map = {
          'large-text':'largeText','high-contrast':'highContrast','one-hand':'oneHand','evening-mode':'eveningMode',
          'pure-black':'pureBlack','calm-mode':'calmMode','invert-swipe':'invertSwipe','dual-page':'dualPage','wifi-only':'wifiOnly'
        };
        Storage.saveSettings({ [map[id]]: el.checked });
        if (id === 'evening-mode' && el.checked) Storage.saveSettings({ warmFilter: true });
        applyTheme();
        if (id === 'evening-mode' || id === 'pure-black') Reader.applyFilters?.();
      };
    });
    document.getElementById('monthly-goal')?.addEventListener('change', (e) => {
      Storage.saveSettings({ monthlyGoal: parseInt(e.target.value, 10) || 500 });
      refreshAll();
    });

    // shake → random
    let lastShake = 0;
    window.addEventListener('devicemotion', (e) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const force = Math.abs(a.x||0) + Math.abs(a.y||0) + Math.abs(a.z||0);
      if (force > 40 && Date.now() - lastShake > 1500) {
        lastShake = Date.now();
        const list = Storage.getComics();
        if (list.length) openDetail(list[Math.floor(Math.random()*list.length)].id);
      }
    }, { passive: true });

    Storage.maybeAutoBackup();

  }

  return { init, refreshAll, showView };
})();

document.addEventListener('DOMContentLoaded', () => {
  try { App.init(); }
  catch (e) { console.error(e); alert('Ошибка запуска: ' + e.message); }
});
