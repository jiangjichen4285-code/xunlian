const root=self.registration.scope, prefix='cycle:'+root+':', version=prefix+'v7';
const files=['./','index.html','style.css','app.js','app.webmanifest','icon-180.png','icon-192.png','icon-512.png','courts-v1.bin'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(s=>new Request(new URL(s,root),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==version) await caches.delete(k);
  await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(root))e.respondWith((async()=>{
  const c=await caches.open(version);
  return (await c.match(e.request,{ignoreSearch:true}))||fetch(e.request);
 })())
});
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 const results=await Promise.all(files.map(s=>c.match(s)));
 e.source.postMessage({ready:results.every(Boolean)})
})()))
