const prefix='mobile-stage-',cacheName=prefix+'kostya-20261221-dialogues',files=["character-icon.webp", "character.webp", "creators-ira.html", "creators-ivan.html", "creators.html", "edition.css", "en-creators-ira.html", "en-creators-ivan.html", "en-creators.html", "en-press.html", "en.html", "gallery.js", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "landing.css", "manifest.webmanifest", "manrope-bold.woff", "manrope-regular.woff", "mobile.css", "mobile.js", "portraits.js", "press-en.js", "press.html", "press.js", "simulator-en.html", "simulator.html"];
const archive=['rose.jpg','light.jpg','moon.jpg','piano.jpg','shadow.jpg','stage.mp4']
 .map(name=>new URL('../rk-'+name,self.registration.scope).href);
async function filmOrStill(cache,request){
 const full=await cache.match(request.url);
 if(!full)return fetch(request);
 const range=request.headers.get('range');
 if(!range)return full;
 const parts=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!parts||(!parts[1]&&!parts[2]))return fetch(request);
 const blob=await full.blob(),n=blob.size;
 const start=parts[1]?Number(parts[1]):Math.max(n-Number(parts[2]),0);
 const last=parts[1]&&parts[2]?Math.min(n-1,Number(parts[2])):n-1;
 if(start>last||start>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(blob.slice(start,last+1),{status:206,headers:{
   'Content-Range':'bytes '+start+'-'+last+'/'+n,'Content-Length':String(last-start+1),
   'Content-Type':full.headers.get('Content-Type')||'video/mp4','Accept-Ranges':'bytes'
 }})
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await Promise.allSettled(archive.map(url=>cache.add(new Request(url,{cache:'reload'}))));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method==='GET'&&archive.includes(url.href)){
   event.respondWith(caches.open(cacheName).then(cache=>filmOrStill(cache,event.request)));return
 }
 if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const file=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html';
 if(!files.includes(file))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(file))||fetch(event.request)));
});

