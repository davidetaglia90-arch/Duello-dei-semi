// Prima la rete (senza copia HTTP vecchia), poi la copia salvata.
// Il nome della cache e' proprio di questa app: su github.io le app condividono lo stesso dominio.
const PRE='duello-semi-',C=PRE+'1',F=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(PRE)&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const nav=e.request.mode==='navigate',key=nav?'./':e.request;
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}return r});
  const slow=new Promise((_,n)=>setTimeout(n,4000));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(Promise.race([net,slow]).catch(async()=>await(await caches.open(C)).match(key)||net));
});
