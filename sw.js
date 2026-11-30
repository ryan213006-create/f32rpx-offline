const CORE_CACHE='f32rpx-core-v3',PDF_CACHE='f32rpx-pdf';
const CORE=['./','./index.html','./offline.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CORE_CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys(),pdf=await caches.open(PDF_CACHE);
  for(const k of keys){if(!k.startsWith('f32rpx-')||k===CORE_CACHE||k===PDF_CACHE)continue;
    const old=await caches.open(k);for(const req of await old.keys()){if(/manual-part\d\.pdf$/.test(req.url)&&!(await pdf.match(req))){const r=await old.match(req);if(r)await pdf.put(req,r)}}
    await caches.delete(k)}
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request)).catch(()=>e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))});
