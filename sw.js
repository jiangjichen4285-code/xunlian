const root=self.registration.scope, prefix='cycle:'+root+':', release=8, version=prefix+'v'+release;
const files=['index.html','style.css','app.js','app.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const gallery='courts-v1.bin';
async function storeFile(cache,name){
 const res=await fetch(new URL(name+'?build='+release,root),{cache:'no-store'});
 if(!res.ok)throw Error(name);
 if(name==='app.js'&&!(await res.clone().text()).includes('const appRelease='+release+';'))throw Error('Stale release');
 if(name==='index.html')await cache.put(root,res.clone());
 await cache.put(new URL(name,root),res)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await Promise.all(files.map(name=>storeFile(cache,name)));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await self.clients.claim();
  const cache=await caches.open(version);
  for(const k of await caches.keys()) if(k.startsWith(prefix)&&k!==version){
   const saved=await (await caches.open(k)).match(new URL(gallery,root));
   if(saved)await cache.put(new URL(gallery,root),saved);
   await caches.delete(k)
  }
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(root))e.respondWith((async()=>{
  const c=await caches.open(version);
  const hit=await c.match(e.request,{ignoreSearch:true});
  if(hit)return hit;
  const res=await fetch(e.request);
  if(res.ok&&e.request.url===root+gallery)await c.put(e.request,res.clone()).catch(()=>{});
  return res;
 })())
});
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 const results=await Promise.all(files.map(s=>c.match(s)));
 e.source.postMessage({ready:results.every(Boolean),release})
})()))
