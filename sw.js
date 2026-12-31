// Ses kayıtlarının adı içeriğine bağlıdır, inen kayıt yeniden istenmez ve sürüm değişince silinmez.
// Hikâyenin ara videolarını oyun kendisi saklar (arafilm.js), parça parça istenen videoya burada karışılmaz.
// Oyun bir kez açıldıktan sonra internetsiz de çalışır. Bağlantı varsa önce yeni sürüme bakılır
const K='navlun-3d3232daf9', D=['./','manifest.webmanifest','simge.svg'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(K).then(c=>c.addAll(D)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith('navlun-')&&k!==K).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ if (e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return; if (new URL(e.request.url).pathname.includes('/oyun/video/')) return; if (/\/ses\/[^/]+\.mp3$/.test(new URL(e.request.url).pathname)) return void e.respondWith(caches.open('ses-kaydi').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(r=>{ if (r.status===200) c.put(e.request,r.clone()); return r; })))); e.respondWith(fetch(e.request).then(r=>{ if (r.ok){ const k=r.clone(); caches.open(K).then(c=>c.put(e.request,k)); } return r; }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error())))); });
