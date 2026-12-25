const root = new URL('./',self.location.href);
const key = 'macaense-static-' + root.pathname + ':v6';
const index = new URL('index.html',root).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const saved = await caches.open(key);
  await saved.addAll([index,'./manifest.webmanifest','./icon.svg']);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(url.origin!==root.origin)return;
  if(e.request.mode==='navigate' && [root.pathname,new URL(index).pathname].includes(url.pathname)){
    e.respondWith((async()=>{
      const cache=await caches.open(key);
      let response;
      try { response=await fetch(e.request); } catch { return await cache.match(index)||Response.error(); }
      if(response.status>=500)return await cache.match(index)||response;
      if(response.ok && response.headers.get('content-type')?.includes('text/html'))await cache.put(index,response.clone()).catch(()=>{});
      return response;
    })());
  } else if(['icon.svg','manifest.webmanifest'].some(file=>new URL(file,root).href===url.href)){
    e.respondWith(caches.match(e.request).then(x=>x||fetch(e.request)));
  }
});
