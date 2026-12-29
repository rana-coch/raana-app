// Newest version first when there is internet, the saved copy when there is none.
const C='raana-10',F=['./','index.html','style.css','know.js','core.js','talk.js','voice.js','web.js','keep.js','pages.js','manifest.webmanifest','fonts/onest.woff2','fonts/onest-ext.woff2','fonts/readex-ar.woff2','icons/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('raana-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const keep=r=>{if(r.status===200){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,x)))}return r};
 e.respondWith(/\.(mp3|woff2|png)$/.test(u.pathname)?caches.match(e.request).then(h=>h||fetch(e.request).then(keep)):fetch(e.request,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return keep(r)}).catch(()=>caches.match(e.request).then(h=>h||caches.match('./'))))});
