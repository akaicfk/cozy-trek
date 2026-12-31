const here=new URL('./',self.location.href),prefix='cozy-trek-'+here.pathname+'-',cacheName=prefix+'V2.5.0';
const files=['./','index.html','play.js','puzzle.js','style.css','manifest.webmanifest','icon180.png','icon192.png','icon512.png',...['bakery','harbor','garden','toys','cabin','pieces','post0','post1','post2','post3','post4','post5'].map(k=>k+'.webp')];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(async c=>{await c.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(here.href))return;
 e.respondWith(caches.open(cacheName).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))})


