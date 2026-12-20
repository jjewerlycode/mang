/** ComicFlip Reader — gestures, RTL, webtoon, zoom */
const Reader = (() => {
  let state = {
    comic: null, pageIndex: 0, total: 0, pdfDoc: null, kind: 'none',
    objectUrls: [], wakeLock: null, uiHidden: false, scale: 1,
    mode: 'page', slideshow: null, sessionStart: 0, timerIv: null,
  };

  const canvas = () => document.getElementById('reader-canvas');
  const stage = () => document.getElementById('reader-stage');
  const webtoon = () => document.getElementById('webtoon-scroll');

  function settings() { return Storage.getSettings(); }

  async function open(comic) {
    await closeInternal(false);
    state.comic = comic;
    state.scale = 1;
    state.mode = 'page';
    state.uiHidden = false;
    showChrome(true);
    document.getElementById('reader-title').textContent = comic.title || 'Комикс';
    document.getElementById('view-reader').classList.add('active');
    document.getElementById('bottom-nav')?.classList.add('hidden');
    document.getElementById('topbar')?.classList.add('hidden');
    document.getElementById('fab-import')?.classList.add('hidden');
    applyFilters();

    showLoader(true);
    try {
      await prepare(comic);
      const start = comic.progress?.page ? Math.max(0, comic.progress.page - 1) : 0;
      state.pageIndex = Math.min(start, Math.max(0, state.total - 1));
      if (settings().scrollMode === 'webtoon' && state.kind === 'images') {
        await renderWebtoon();
      } else {
        webtoon().classList.remove('active');
        canvas().style.display = 'block';
        await render();
      }
      updateUI();
      requestWakeLock();
      startSessionTimer();
      if (settings().eveningMode) {
        Storage.saveSettings({ warmFilter: true });
        applyFilters();
      }
    } catch (e) {
      console.error(e);
      toast('Не открылось: ' + (e.message || e));
    } finally {
      showLoader(false);
    }
  }

  async function close() { await closeInternal(true); }

  async function closeInternal(save) {
    if (save && state.comic && settings().saveProgress !== false && state.total) {
      Storage.setProgress(state.comic.id, state.pageIndex + 1, state.total);
    }
    releaseWakeLock();
    if (state.pdfDoc) { try { state.pdfDoc.destroy(); } catch (_) {} }
    state.pdfDoc = null;
    state.objectUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (_) {} });
    state.objectUrls = [];
    state.comic = null;
    state.kind = 'none';
    state.total = 0;
    state.scale = 1;
    stopSlideshow();
    stopSessionTimer();
    webtoon().innerHTML = '';
    webtoon().classList.remove('active');
    document.getElementById('view-reader')?.classList.remove('active');
    document.getElementById('bottom-nav')?.classList.remove('hidden');
    document.getElementById('topbar')?.classList.remove('hidden');
    document.getElementById('fab-import')?.classList.remove('hidden');
    if (window.App?.refreshAll) App.refreshAll();
  }

  async function prepare(comic) {
    state.total = comic.pageCount || 1;
    state.pdfDoc = null;
    if (comic.storage === 'pdf') {
      const rec = await CFDB.getFile(comic.id);
      if (!rec?.blob) throw new Error('PDF не найден');
      const data = await rec.blob.arrayBuffer();
      state.pdfDoc = await pdfjsLib.getDocument({ data }).promise;
      state.total = state.pdfDoc.numPages;
      state.kind = 'pdf';
    } else if (comic.storage === 'images') {
      state.kind = 'images';
      state.total = comic.pageCount || 1;
    } else {
      state.kind = 'none';
      state.total = comic.pageCount || 1;
    }
  }

  async function render() {
    const c = canvas();
    const ctx = c.getContext('2d');
    c.style.transform = 'scale(' + state.scale + ')';

    if (state.kind === 'none') {
      placeholder(c, ctx);
      return;
    }
    if (state.kind === 'pdf' && state.pdfDoc) {
      const page = await state.pdfDoc.getPage(state.pageIndex + 1);
      const base = page.getViewport({ scale: 1 });
      const maxW = stage().clientWidth || 360;
      const maxH = stage().clientHeight || 500;
      const fit = settings().fitMode || 'contain';
      let scale;
      if (fit === 'width') scale = Math.min(maxW / base.width, 2.6);
      else if (fit === 'height') scale = Math.min(maxH / base.height, 2.6);
      else scale = Math.min(maxW / base.width, maxH / base.height, 2.4);
      const vp = page.getViewport({ scale });
      c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
    } else if (state.kind === 'images') {
      const rec = await CFDB.getPage(state.comic.id, state.pageIndex);
      if (!rec?.blob) { placeholder(c, ctx, 'Страница не найдена'); return; }
      const url = URL.createObjectURL(rec.blob);
      state.objectUrls.push(url);
      await drawImage(c, ctx, url);
    }
  }

  async function renderWebtoon() {
    const box = webtoon();
    box.innerHTML = '';
    box.classList.add('active');
    canvas().style.display = 'none';
    showLoader(true);
    for (let i = 0; i < state.total; i++) {
      const rec = await CFDB.getPage(state.comic.id, i);
      if (!rec?.blob) continue;
      const url = URL.createObjectURL(rec.blob);
      state.objectUrls.push(url);
      const img = document.createElement('img');
      img.src = url;
      img.alt = 'p' + (i + 1);
      img.dataset.page = String(i);
      box.appendChild(img);
    }
    showLoader(false);
    box.onscroll = () => {
      const imgs = box.querySelectorAll('img');
      let cur = 0;
      const top = box.scrollTop + 40;
      imgs.forEach((img, idx) => { if (img.offsetTop <= top) cur = idx; });
      state.pageIndex = cur;
      updateUI();
      persist();
    };
  }

  function placeholder(c, ctx, msg) {
    const w = stage()?.clientWidth || 360;
    const h = stage()?.clientHeight || 500;
    c.width = w; c.height = h;
    ctx.fillStyle = '#111'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#888'; ctx.font = '14px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(msg || 'Нет файла', w / 2, h / 2);
  }

  function drawImage(c, ctx, url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxW = stage()?.clientWidth || 360;
        const maxH = stage()?.clientHeight || 500;
        const fit = settings().fitMode || 'contain';
        let scale;
        if (fit === 'width') scale = Math.min(maxW / img.width, 2.6);
        else if (fit === 'height') scale = Math.min(maxH / img.height, 2.6);
        else scale = Math.min(maxW / img.width, maxH / img.height, 2.4);
        c.width = Math.max(1, Math.floor(img.width * scale));
        c.height = Math.max(1, Math.floor(img.height * scale));
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve();
      };
      img.onerror = () => { placeholder(c, ctx, 'Ошибка'); resolve(); };
      img.src = url;
    });
  }

  function isRtl() { return settings().readingDirection === 'rtl'; }

  function haptic() {
    if (settings().haptics === false) return;
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (_) {}
  }

  function updateUI() {
    const cur = document.getElementById('page-current');
    const tot = document.getElementById('page-total');
    if (cur) cur.textContent = String(state.pageIndex + 1);
    if (tot) tot.textContent = String(state.total);
    const fill = document.getElementById('reader-progress-fill');
    if (fill) fill.style.width = (state.total ? ((state.pageIndex + 1) / state.total) * 100 : 0) + '%';
    const scrub = document.getElementById('page-scrub');
    if (scrub) {
      scrub.max = String(Math.max(1, state.total));
      scrub.value = String(state.pageIndex + 1);
    }
  }

  async function nextPage() {
    if (settings().scrollMode === 'webtoon' && state.kind === 'images') return;
    const rtl = isRtl();
    if (rtl) {
      if (state.pageIndex <= 0) return;
      state.pageIndex--;
    } else {
      if (state.pageIndex >= state.total - 1) return;
      state.pageIndex++;
    }
    await flip('next');
  }
  async function prevPage() {
    if (settings().scrollMode === 'webtoon' && state.kind === 'images') return;
    const rtl = isRtl();
    if (rtl) {
      if (state.pageIndex >= state.total - 1) return;
      state.pageIndex++;
    } else {
      if (state.pageIndex <= 0) return;
      state.pageIndex--;
    }
    await flip('prev');
  }
  async function goToPage(n) {
    const idx = Math.max(0, Math.min(state.total - 1, n - 1));
    const dir = idx < state.pageIndex ? 'prev' : 'next';
    state.pageIndex = idx;
    await flip(dir);
  }
  async function flip(dir) {
    showLoader(true);
    const c = canvas();
    if (c && !settings().reduceMotion) {
      c.classList.remove('slide-next', 'slide-prev');
      void c.offsetWidth;
      c.classList.add(dir === 'prev' ? 'slide-prev' : 'slide-next');
    }
    await render();
    showLoader(false);
    updateUI();
    persist();
    haptic();
    try { Storage.trackRead(1); } catch (_) {}
  }
  function persist() {
    if (state.comic && settings().saveProgress !== false) {
      Storage.setProgress(state.comic.id, state.pageIndex + 1, state.total);
    }
  }

  function showChrome(on) {
    state.uiHidden = !on;
    document.getElementById('reader-toolbar')?.classList.toggle('hid', !on);
    document.getElementById('reader-controls')?.classList.toggle('hid', !on);
    document.getElementById('reader-scrub')?.classList.toggle('hid', !on);
    document.getElementById('jump-row')?.classList.toggle('hid', !on);
    document.getElementById('session-timer')?.classList.toggle('hid', !on);
  }
  function toggleChrome() { showChrome(state.uiHidden); }

  function applyFilters() {
    const b = settings().readingBrightness || 1;
    const warm = settings().warmFilter;
    let f = '';
    if (b !== 1) f += 'brightness(' + b + ') ';
    if (warm) f += 'sepia(0.25) saturate(1.05)';
    if (stage()) stage().style.filter = f.trim();
  }

  async function requestWakeLock() {
    if (settings().keepAwake === false) return;
    try { if ('wakeLock' in navigator) state.wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
  }
  function releaseWakeLock() {
    try { state.wakeLock?.release(); } catch (_) {}
    state.wakeLock = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.comic) requestWakeLock();
  });

  function toast(msg) {
    let t = document.getElementById('cf-toast');
    if (!t) { t = document.createElement('div'); t.id = 'cf-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.opacity = '0'; }, 2200);
  }
  function showLoader(on) {
    document.getElementById('reader-loader')?.classList.toggle('hidden', !on);
  }

  function bindGestures() {
    const st = stage();
    if (!st || st._bound) return;
    st._bound = true;
    let touchX = null, touchY = null, t0 = 0, lastTap = 0;

    st.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
        t0 = Date.now();
      }
    }, { passive: true });

    st.addEventListener('touchend', (e) => {
      if (touchX == null) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchX;
      const dy = t.clientY - touchY;
      const dt = Date.now() - t0;
      // long press
      if (dt > 550 && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        showChrome(true);
        toast('Стр. ' + (state.pageIndex + 1) + ' · двойной тап = зум · свайп = листание');
        touchX = null;
        return;
      }
      // swipe vertical
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx)) {
        if (dy > 0) close();
        else {
          showChrome(true);
          const bm = state.comic?.bookmarks || [];
          toast(bm.length ? ('Закладки: ' + bm.map(b=>b.page).join(', ')) : 'Нет закладок — 🔖 добавить');
        }
        touchX = null;
        return;
      }
      // swipe horizontal
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        const inv = settings().invertSwipe;
        if ((dx < 0) !== inv) nextPage(); else prevPage();
        touchX = null;
        return;
      }
      // double tap zoom
      const now = Date.now();
      if (now - lastTap < 280) {
        state.scale = state.scale > 1 ? 1 : 1.85;
        if (canvas()) canvas().style.transform = 'scale(' + state.scale + ')';
        lastTap = 0;
        touchX = null;
        return;
      }
      lastTap = now;
      // single tap zones
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) {
        const rect = st.getBoundingClientRect();
        const x = t.clientX - rect.left;
        if (x < rect.width * 0.28) prevPage();
        else if (x > rect.width * 0.72) nextPage();
        else toggleChrome();
      }
      touchX = null;
    }, { passive: true });
  }

  function addBookmark() {
    if (!state.comic) return;
    Storage.addBookmark(state.comic.id, state.pageIndex + 1, '');
    toast('Закладка: стр. ' + (state.pageIndex + 1));
  }

  bindGestures();

  function startSessionTimer() {
    state.sessionStart = Date.now();
    const el = document.getElementById('session-timer');
    if (state.timerIv) clearInterval(state.timerIv);
    state.timerIv = setInterval(() => {
      if (!el) return;
      const s = Math.floor((Date.now() - state.sessionStart) / 1000);
      const m = Math.floor(s / 60);
      el.textContent = m + ':' + String(s % 60).padStart(2, '0');
    }, 1000);
  }
  function stopSessionTimer() {
    if (state.timerIv) clearInterval(state.timerIv);
    state.timerIv = null;
  }
  function jumpPercent(pct) {
    const n = Math.max(1, Math.round(state.total * (pct / 100)));
    goToPage(n);
  }
  function toggleSlideshow() {
    if (state.slideshow) { stopSlideshow(); toast('Слайд-шоу стоп'); return; }
    const ms = settings().slideshowMs || 4000;
    toast('Слайд-шоу');
    state.slideshow = setInterval(() => { nextPage(); }, ms);
  }
  function stopSlideshow() {
    if (state.slideshow) clearInterval(state.slideshow);
    state.slideshow = null;
  }

  // wire jumps once
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => jumpPercent(parseInt(btn.dataset.jump, 10)));
    });
    document.getElementById('btn-slideshow')?.addEventListener('click', toggleSlideshow);
  });

  return {
    open, close, nextPage, prevPage, goToPage, toast, applyFilters,
    addBookmark, getState: () => state, showChrome, jumpPercent, toggleSlideshow,
  };
})();
