// Fresh copy when online, saved copy when not. Add any new file (such as cat images) to FILES.
const CACHE='sunny-1', FILES=['./','index.html','style.css','content.js','cat.js','app.js','manifest.webmanifest','cat/awake.webp','cat/happy.webp','cat/proud.webp','cat/smile.webp','cat/asleep.webp','icons/180.png','icons/192.png','icons/512.png',
 'fonts/gabarito-latin-700-normal.woff2','fonts/atkinson-hyperlegible-latin-400-normal.woff2','fonts/atkinson-hyperlegible-latin-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sunny-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE), old=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(!old)return net;
    net.catch(()=>{});
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))]);
  })());
});
