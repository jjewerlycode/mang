/** Optional remote sync of metadata JSON */
const Sync = (() => {
  async function push() {
    const s = Storage.getSettings();
    if (!s.syncUrl) throw new Error('Укажи Sync URL в настройках');
    const body = JSON.stringify(Storage.exportAll());
    const headers = { 'Content-Type': 'application/json' };
    if (s.syncToken) headers['Authorization'] = 'Bearer ' + s.syncToken;
    const res = await fetch(s.syncUrl, { method: 'PUT', headers, body });
    if (!res.ok) throw new Error('Sync push: ' + res.status);
    return true;
  }
  async function pull() {
    const s = Storage.getSettings();
    if (!s.syncUrl) throw new Error('Укажи Sync URL в настройках');
    const headers = {};
    if (s.syncToken) headers['Authorization'] = 'Bearer ' + s.syncToken;
    const res = await fetch(s.syncUrl, { headers });
    if (!res.ok) throw new Error('Sync pull: ' + res.status);
    const data = await res.json();
    Storage.importAll(data);
    return true;
  }
  return { push, pull };
})();
