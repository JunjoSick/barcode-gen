const CACHE="coop-barcode-pages-v1";
const ROOT=self.registration.scope;
const CORE=["","index.html","app.css","app.js","manifest.webmanifest","barcode-icon.svg"].map((path)=>new URL(path,ROOT).href);

self.addEventListener("install",(event)=>{
  event.waitUntil(caches.open(CACHE).then((cache)=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",(event)=>{
  event.waitUntil(caches.keys().then((keys)=>Promise.all(keys.filter((key)=>key!==CACHE).map((key)=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",(event)=>{
  if(event.request.method!=="GET")return;
  event.respondWith(caches.match(event.request).then((cached)=>cached||fetch(event.request).then((response)=>{
    if(response.ok&&event.request.url.startsWith(ROOT))caches.open(CACHE).then((cache)=>cache.put(event.request,response.clone()));
    return response;
  }).catch(()=>caches.match(new URL("index.html",ROOT).href))));
});
