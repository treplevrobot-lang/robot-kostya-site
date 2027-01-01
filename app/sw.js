const prefix='mobile-stage-',cacheName=prefix+'kostya-20261227-moon-locale1-download-shelf1-apk11-orgculture-credit-reader-1-legal1230-reader112-bot-access1',files=['legal.html','legal-en.html',"theatre-reader.js","share.css","share.js","qrcode.js","character-icon.webp","character.webp","chekhov-13.json","chekhov-index.json","creators-anastasia.html","creators-bobko.html","creators-chekhov.html","creators-crickets.html","creators-glazastiki.html","creators-golubev.html","creators-gulls.html","creators-ira.html","creators-ivan.html","creators-konstantin.html","creators-kostya.html","creators-kulishkin.html","creators-levina.html","creators-lositsky.html","creators-luskin.html","creators-matvienko.html","creators-nina.html","creators-papasov.html","creators-piskov.html","creators-rodionova.html","creators-ros.html","creators-sluzhiteleva.html","creators-trigorin.html","creators-umanskaya.html","creators-yakovlev.html","creators-zadorozhnaya.html","creators-zender.html","creators-zhitina.html","creators.html","edition.css","en-creators-anastasia.html","en-creators-bobko.html","en-creators-chekhov.html","en-creators-crickets.html","en-creators-glazastiki.html","en-creators-golubev.html","en-creators-gulls.html","en-creators-ira.html","en-creators-ivan.html","en-creators-konstantin.html","en-creators-kostya.html","en-creators-kulishkin.html","en-creators-levina.html","en-creators-lositsky.html","en-creators-luskin.html","en-creators-matvienko.html","en-creators-nina.html","en-creators-papasov.html","en-creators-piskov.html","en-creators-rodionova.html","en-creators-ros.html","en-creators-sluzhiteleva.html","en-creators-trigorin.html","en-creators-umanskaya.html","en-creators-yakovlev.html","en-creators-zadorozhnaya.html","en-creators-zender.html","en-creators-zhitina.html","en-creators.html","en-press.html","en.html","eyes-cat.jpg","gallery.js","icon-180.png","icon-192.png","icon-512.png","index.html","kostya.css","kostya.js","landing.css","manifest.webmanifest","manrope-bold.woff","manrope-regular.woff","mobile.css","mobile.js","portrait-anastasia.webp","portrait-chekhov.webp","portrait-ira.webp","portrait-ivan.webp","portrait-konstantin.webp","portraits.js","press-en.js","press.html","press.js","scene-beam.webp","scene-chairs.webp","scene-eyes.webp","scene-joint.webp","scene-nina.webp","scene-stage.webp","scene-team.webp","scene-writer.webp","simulator-en.html","simulator.html","treplev.json"];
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
 if(/^chekhov-(?:drawings)?\d+\.json$/.test(file)&&!files.includes(file)){
  event.respondWith((async()=>{
   const cache=await caches.open(cacheName),old=await cache.match(file);
   if(old)return old;
   const value=await fetch(event.request);
   if(value.ok&&value.headers.get('content-type')?.includes('json')){try{await cache.put(file,value.clone())}catch{}}
   return value
  })());return
 }
 if(!files.includes(file))return;
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(file))||fetch(event.request)));
});
