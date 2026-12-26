const C='lava-v56-r82';
const HOME='./index.html';
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(['./',HOME,'nomad-final-polish.css','login39.jpg','soul39.jpg','lands39.jpg','hall39.webp','game39.html','game39.html?v=590','lava39.css','visual-quality-v30.js','visual-quality-v54.js','visual-quality-v54.js?v=589','audio-v46.js','audio-v51.js','audio-v52.js','audio-v54.js','audio/s_ur51.mp3?v=51','audio/manifest-v51.json?v=51','audio/s_hunter52.mp3?v=52','audio/manifest-v52.json?v=52','world-v46.js','world-v46.js?v=589','realism-r8.js?v=8','nomad-vfx.js?v=3','nomad-raid-fx.js?v=3','nomad-raid-ults.js?v=3','audio/manifest.json','icon.png','manifest.json','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'].map(url=>c.add(url)))));
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('lava-')&&k!==C).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin&&url.href!=='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    try{
      const r=await fetch(e.request);
      if(r.ok||r.type==='opaque')await c.put(e.request,r.clone()).catch(()=>{});
      return r;
    }catch(err){
      const cached=await c.match(e.request);
      if(cached)return cached;
      if(e.request.mode==='navigate'&&!url.pathname.endsWith('/game39.html'))return (await c.match(HOME))||(await c.match('./'))||Response.error();
      return Response.error();
    }
  })());
});

