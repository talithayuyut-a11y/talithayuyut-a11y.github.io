// Every game file on this site is encrypted. This worker opens them with the key from the invite link.
const BASE = self.registration.scope, FILES = 'nomad-hunt-files', KEY = 'nomad-hunt-key';
let key = null, map = null;
const un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const use = (s) => crypto.subtle.importKey('raw', un64(s), 'AES-GCM', false, ['decrypt']);
const open_ = async (k, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12));
async function getKey() {
  if (key) return key;
  const r = await (await caches.open(KEY)).match(BASE + 'key');
  return r ? (key = await use(await r.text())) : null;
}
async function raw(name, fresh) {
  const c = await caches.open(FILES), url = BASE + name;
  if (!fresh) { const hit = await c.match(url); if (hit) return hit.arrayBuffer(); }
  try {
    const r = await fetch(url, fresh ? { cache: 'no-cache' } : undefined);
    if (!r.ok) throw new Error(`${name} ${r.status}`);
    await c.put(url, r.clone());
    return r.arrayBuffer();
  } catch (e) { const hit = await c.match(url); if (hit) return hit.arrayBuffer(); throw e; }
}
async function getMap(k, fresh) {
  if (map && !fresh) return map;
  return (map = JSON.parse(new TextDecoder().decode(await open_(k, await raw('list.bin', fresh)))));
}
async function file(k, path) {
  const [name, type] = (await getMap(k))[path], body = await open_(k, await raw(name));
  return new Response(body, { headers: { 'content-type': type, 'content-length': String(body.byteLength) } });
}
async function page(request) {
  const k = await getKey();
  if (k) try {
    const m = await getMap(k, true), keep = new Set([BASE + 'list.bin', ...Object.values(m).map((x) => BASE + x[0])]), c = await caches.open(FILES);
    const res = await file(k, 'index.html');
    for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r); // files of older versions
    return res;
  } catch (e) {
    console.warn('Locked', e);
    if (e.name === 'OperationError') { key = map = null; await caches.delete(KEY); } // the key was changed
  }
  return fetch(request);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => e.waitUntil((async () => {
  try {
    const k = await use(e.data.k);
    await getMap(k, true);
    await (await caches.open(KEY)).put(BASE + 'key', new Response(e.data.k));
    key = k;
    e.ports[0].postMessage('ok');
  } catch (x) { map = null; e.ports[0].postMessage(x.name === 'TypeError' ? 'offline' : 'bad'); }
})()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(BASE)) return;
  const path = decodeURIComponent(u.href.slice(BASE.length).split(/[?#]/)[0]);
  if (e.request.mode === 'navigate') { if (!path || path === 'index.html') e.respondWith(page(e.request)); return; }
  if (/^(list\.bin|d\/|sw\.js|icon\.png|CREDITS)/.test(path)) return;
  e.respondWith((async () => { const k = await getKey(); return k && (await getMap(k))[path] ? file(k, path) : fetch(e.request); })());
});
