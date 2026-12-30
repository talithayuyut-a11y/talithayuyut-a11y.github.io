const CACHE='nomad-hunt-public-v1',base=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all(['nomad-hunt-key','nomad-hunt-files'].map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(base)||r.headers.has('range'))return;
 const path=r.url.slice(base.length).split('?')[0];
 if(!/^(assets\/|models\/|img\/|voice\/|wasm\/|manifest\.webmanifest$|icon\.png$|index\.html$|$)/.test(path))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),key=path?r:base;
  const hit=await c.match(key);
  if(hit&&path.startsWith('assets/'))return hit;
  try{
   const res=await fetch(r);
   if(res.status===200)await c.put(key,res.clone()).catch(()=>{});
   return res;
  }catch(err){if(hit)return hit;throw err}
 })());
});