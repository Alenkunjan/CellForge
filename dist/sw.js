const CACHE='cellforge-shell-v4-20261218';
const BASE=self.registration.scope;
const entries=['./','index.html','features.js','pwa.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/icon-180.png','icons/icon-32.png'];
const assets=new Set(entries.map(path=>new URL(path,BASE).href));
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll([...assets]);await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('cellforge-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(url.pathname===new URL(BASE).pathname||url.pathname===new URL('index.html',BASE).pathname)){
  event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok&&!response.redirected&&response.headers.get('content-type')?.includes('text/html')){const cache=await caches.open(CACHE);await cache.put(new URL('index.html',BASE).href,response.clone())}return response}catch{const cache=await caches.open(CACHE);return await cache.match(new URL('index.html',BASE).href)||Response.error()}})());return;
 }
 if(!assets.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req);if(response.ok&&!response.redirected)await cache.put(req,response.clone());return response}catch{return await cache.match(req)||Response.error()}})());
});
