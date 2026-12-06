const C='bv-v16';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Audio is never touched here: Safari on iPad plays media reliably only when it loads it itself.
self.addEventListener('fetch',e=>{ const u=e.request.url;
  if(e.request.method!=='GET' || /\.(mp3|m4a|wav)(\?|$)/.test(u) || e.request.headers.has('range')) return;
  const fresh=e.request.mode==='navigate'||/\.(html|json|js)(\?|$)/.test(u);
  const req=fresh?fetch(u,{cache:'no-cache'}):fetch(e.request);
  e.respondWith(req.then(r=>{ if(r.ok&&r.status===200){const c=r.clone(); caches.open(C).then(x=>x.put(e.request,c)).catch(()=>{});} return r}).catch(()=>caches.match(e.request))); });
