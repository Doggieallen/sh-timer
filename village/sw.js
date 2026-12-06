const C='bv-v12';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// network first; pages and data are revalidated with the server so a new version shows up right away
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET')return;
  const fresh=e.request.mode==='navigate'||/\.(html|json|js)(\?|$)/.test(e.request.url);
  const req=fresh?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request);
  e.respondWith(req.then(r=>{const c=r.clone(); caches.open(C).then(x=>x.put(e.request,c)); return r}).catch(()=>caches.match(e.request))); });
