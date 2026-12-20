/** Best-effort URL import via CORS proxies */
const Parsers = (() => {
  const PROXIES = [
    (u) => 'https://corsproxy.io/?' + encodeURIComponent(u),
    (u) => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
  ];

  async function fetchBinary(url) {
    let lastErr;
    for (const p of PROXIES) {
      try {
        const res = await fetch(p(url));
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return await res.blob();
      } catch (e) { lastErr = e; }
    }
    // direct attempt
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.blob();
    } catch (e) {
      throw lastErr || e;
    }
  }

  function guessName(url, blob) {
    try {
      const u = new URL(url);
      const base = u.pathname.split('/').pop() || 'download';
      if (/\.(pdf|cbz|cbr|zip)$/i.test(base)) return decodeURIComponent(base);
    } catch (_) {}
    const t = blob.type || '';
    if (t.includes('pdf')) return 'import.pdf';
    if (t.includes('zip')) return 'import.cbz';
    return 'import.bin';
  }

  async function importFromUrl(url) {
    const blob = await fetchBinary(url);
    const name = guessName(url, blob);
    return new File([blob], name, { type: blob.type || 'application/octet-stream' });
  }

  return { importFromUrl };
})();
