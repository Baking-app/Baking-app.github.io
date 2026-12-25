// When files change, raise the number in ?v= here and in index.html so phones fetch the new ones.
// Always prefer the newest version online; fall back to the saved copy when there is no connection.
const C='crumb-v15',SHELL=['./','style.css?v=15','data.js?v=15','kitchen.js?v=15','app.js?v=15','fonts/gabarito.woff2','fonts/figtree.woff2','icons/180.png','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(key,c)))}return r}).catch(()=>caches.match(key)));
});
