const prefix='mobile-stage-',cacheName=prefix+'4d827020b21e',files=["character-icon.webp", "character.webp", "creators-ira.html", "creators-ivan.html", "creators.html", "edition.css", "en-creators-ira.html", "en-creators-ivan.html", "en-creators.html", "en-press.html", "en.html", "gallery.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "landing.css", "manifest.webmanifest", "manrope-bold.woff", "manrope-regular.woff", "mobile.css", "mobile.js", "portraits.js", "press-en.js", "press.html", "press.js", "simulator-en.html", "simulator.html"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const file=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(!files.includes(file))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(file))||fetch(event.request)));
});
