/* RepKit offline helper.
   Keeps a copy of the app on the phone so it opens at once and works with no signal in the gym.
   The page is fetched fresh when there is a good connection (so updates arrive); if the signal is weak or gone,
   the saved copy opens after a moment. Figures and voice are saved the first time they are used.
   Films are big and there will be hundreds, so only the last 6 you opened stay on the phone.
   Your workouts are not stored here: they live in the app's own storage and your Google account. */
const CACHE='repkit-3.10.0',FILMS=CACHE+'-films',KEEP=6,GEAR=["a1.webp", "a10.webp", "a11.webp", "a12.webp", "a13.webp", "a14.webp", "a15.webp", "a16.webp", "a2.webp", "a3.webp", "a4.webp", "a5.webp", "a6.webp", "a7.webp", "a8.webp", "a9.webp", "b0-1.25.webp", "b0-10.webp", "b0-15.webp", "b0-2.5.webp", "b0-20.webp", "b0-5.webp", "b10-1.25.webp", "b10-2.5.webp", "b10-5.webp", "b15-1.25.webp", "b15-10.webp", "b15-2.5.webp", "b2.5-1.25.webp", "b20-1.25.webp", "b20-10.webp", "b20-15.webp", "b20-2.5.webp", "b20-20.webp", "b20-5.webp", "b5-1.25.webp", "b5-2.5.webp", "base.webp", "bench.webp", "db.webp", "dip.webp", "end.webp", "g10.webp", "g11.webp", "g12.webp", "g13.webp", "g14.webp", "g15.webp", "g16.webp", "g2.webp", "g3.webp", "g4.webp", "g5.webp", "g6.webp", "g7.webp", "g8.webp", "g9.webp", "gap.webp", "h10.webp", "h11.webp", "h12.webp", "h13.webp", "h14.webp", "h15.webp", "h16.webp", "h2.webp", "h3.webp", "h4.webp", "h5.webp", "h6.webp", "h7.webp", "h8.webp", "h9.webp", "head.webp", "ibar.webp", "ibench.webp", "ibw.webp", "idb.webp", "idip.webp", "iflat.webp", "ikb.webp", "ilat.webp", "imat.webp", "irope.webp", "isquat.webp", "istack.webp", "kb.webp", "mat.webp", "o_climb.webp", "o_days2.webp", "o_days3.webp", "o_days4.webp", "o_days5.webp", "o_days6.webp", "p10.webp", "p15.webp", "p1_25.webp", "p20.webp", "p2_5.webp", "p5.webp", "pin.webp", "pull.webp", "sa.webp", "sa1.webp", "sg.webp", "sh.webp", "shaft.webp", "wend.webp", "wglass.webp", "wiron.webp", "wred.webp", "wseg.webp", "wshadow.webp", "wstart.webp"];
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
