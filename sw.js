// Oyun bir kez açıldıktan sonra internetsiz de çalışır. Bağlantı varsa önce yeni sürüme bakılır
const K='navlun-4fd6d4188c', D=['./','manifest.webmanifest','simge.svg'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(K).then(c=>c.addAll(D)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('navlun-')&&k!==K).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ if (e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return; e.respondWith(fetch(e.request).then(r=>{ if (r.ok){ const k=r.clone(); caches.open(K).then(c=>c.put(e.request,k)); } return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error())))); });
