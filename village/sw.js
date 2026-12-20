const C='bv-v21', OFF='bv-offline';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==OFF).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const put=(req,r)=>{ if(r&&r.ok&&r.status===200){ const c=r.clone(); caches.open(C).then(x=>x.put(req,c)).catch(()=>{}); } return r; };
const fromCache=req=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./'):undefined));
self.addEventListener('fetch',e=>{ const req=e.request, u=req.url;
  // audio is left to the browser itself (Safari plays media reliably only that way); the page reads the offline pack directly
  if(req.method!=='GET' || /\.(mp3|m4a|wav)(\?|$)/.test(u) || req.headers.has('range')) return;
  if(req.mode==='navigate'||/\.(html|json|js)(\?|$)/.test(u)){
    // pages: fresh from the network, but if the network is slow or gone, use the saved copy after 4 seconds
    const net=fetch(u,{cache:'no-cache'}).then(r=>put(req,r));
    e.respondWith(new Promise(res=>{ let done=false; const go=r=>{ if(!done&&r){ done=true; res(r); } };
      net.then(go).catch(()=>fromCache(req).then(r=>{ if(r) go(r); else if(!done){ done=true; res(Response.error()); } }));
      setTimeout(()=>fromCache(req).then(go),4000); }));
    return; }
  if(/\.(webp|png|jpg)(\?|$)/.test(u)){
    // pictures: the offline pack first (instant), otherwise the network, otherwise any saved copy
    e.respondWith(caches.match(req,{cacheName:OFF,ignoreSearch:true}).then(r=>r||fetch(req).then(r=>put(req,r)).catch(()=>fromCache(req))));
    return; }
  e.respondWith(fetch(req).then(r=>put(req,r)).catch(()=>fromCache(req)));
});
