const cacheName='weather-eye-shell-1.14-1';
const local=path=>new URL(path,self.registration.scope).href;
const files=['index.html','install.html','install.webmanifest','golden-eye.png','manifest.webmanifest','eye-152.png','eye-167.png','eye-180.png','eye-192.png','eye-512.png'].map(local);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('weather-eye-shell-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 url.search='';
 const key=url.href===local('./')?files[0]:url.href;
 if(!files.includes(key))return;
 event.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 try{
 const response=await fetch(req,{cache:'no-cache'});
 if(response.ok&&!response.redirected)await cache.put(key,response.clone());
 return response;
 }catch(error){return (await cache.match(key))||Response.error()}
 })());
});
