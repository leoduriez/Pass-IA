// PASS-IA — service worker : la page passe par le réseau d'abord (mises à jour visibles tout de suite), le reste est mis en cache.
const C='passia-v2';const A=['/','/manifest.webmanifest','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).pathname.startsWith('/api/'))return;
 if(q.mode==='navigate'){e.respondWith(fetch(q).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put('/',cp));return r}).catch(()=>caches.match('/')));return}
 e.respondWith(caches.match(q).then(r=>r||fetch(q).then(res=>{const cp=res.clone();if(res.ok&&(q.url.startsWith(self.location.origin)||/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(q.url)))caches.open(C).then(c=>c.put(q,cp));return res})))});
