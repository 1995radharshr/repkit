/* RepKit offline helper.
   Keeps a copy of the app on the phone so it opens at once and works with no signal in the gym.
   The page is fetched fresh when there is a good connection (so updates arrive); if the signal is weak or gone,
   the saved copy opens after a moment. Figures and voice are saved the first time they are used.
   Films are big and there will be hundreds, so only the last 6 you opened stay on the phone.
   Your workouts are not stored here: they live in the app's own storage and your Google account. */
const CACHE='repkit-/*VERSION*/',FILMS=CACHE+'-films',KEEP=6,GEAR=/*GEAR*/[];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./firebase-config.js','./icons/icon-192.png',...GEAR.map(g=>'./gear/'+g)])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==FILMS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){const saved=()=>caches.match('./index.html');
    const net=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put('./index.html',c))}return res});
    e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,2500))]).catch(()=>saved().then(h=>h||net)));e.waitUntil(net.catch(()=>{}));return}
  if(r.headers.has('range'))return;
  const f=u.pathname.match(/\/film\/(\w+)\//);
  if(f){if(u.pathname.endsWith('/film.json'))e.waitUntil(keep(f[1]));e.respondWith(caches.open(FILMS).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res}))));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok&&res.status===200){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})))});

/* remember which films were opened last, and let the older ones go */
async function keep(id){const c=await caches.open(FILMS),l=await c.match('./films-opened'),was=l?await l.json():[],now=[id,...was.filter(x=>x!==id)],old=now.splice(KEEP);
  await c.put('./films-opened',new Response(JSON.stringify(now)));if(old.length)for(const q of await c.keys())if(old.some(x=>q.url.includes('/film/'+x+'/')))await c.delete(q)}
