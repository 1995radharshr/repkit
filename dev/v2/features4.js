/* ================= Dec 22: features from the competitor gap check, plus game features =================
   Gap check against Strong, Hevy and Fitbod (their App Store listings, Dec 22) found six things worth adding:
   install on the home screen and work offline, swap an exercise mid-workout, a next-weight suggestion,
   progress charts, notes, and a backup file. The game features follow the research on what motivates
   without pressure: lift levels from your own records, milestones, a forgiving weekly goal and a
   monthly recap. None of them adds a tap to logging a set, and none sends a notification.
   Everything new is stored in new, optional fields, so older saved data loads exactly as before. */

/* ---- next weight: a simple progressive-overload rule ----
   If every working set of an exercise reached the top of its rep range last time, suggest the next
   weight step (2.5 kg or 5 lb) and the bottom of the range. Bodyweight moves get one more rep instead. */
function topReps(it){const s=String(it.rng||''),m=s.match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return +m[2];const one=s.match(/^\s*(\d+)\s*$/);if(one)return +one[1];return it.reps||S.cfg.reps||10}
function nextHint(it){const ex=exBy(it.ex);if(ex.kind==='hold')return null;const prev=prevSets(it.ex).filter(s=>s.type!=='w'&&s.type!=='d');if(prev.length<2)return null;
  const top=topReps(it);if(!prev.every(s=>(s.r||0)>=top))return null;
  const w=Math.max(...prev.map(s=>kg(s.w,s.u)));
  if(w>0){const nw=r1(show(w)+(S.unit==='kg'?2.5:5)),lo=String(it.rng||'').match(/(\d+)\s*[–-]/);return {w:nw,r:lo?+lo[1]:null,txt:`You hit ${top} on every set last time. Try ${nw} ${S.unit}.`}}
  return {r:top+1,txt:`You hit ${top} on every set last time. Try ${top+1} reps.`}}

/* ---- lift levels: every exercise levels up each time you beat your own best ---- */
const liftLevel=id=>PB[id]?1+PBLOG.filter(l=>l.id===id).length:0;

/* ---- milestones: replayed from your history, so nothing extra is stored ---- */
const MS=[
  ['w1','First workout',s=>s.w>=1],['w10','10 workouts',s=>s.w>=10],['w25','25 workouts',s=>s.w>=25],['w50','50 workouts',s=>s.w>=50],['w100','100 workouts',s=>s.w>=100],['w250','250 workouts',s=>s.w>=250],
  ['s100','100 sets',s=>s.sets>=100],['s500','500 sets',s=>s.sets>=500],['s1000','1,000 sets',s=>s.sets>=1000],['s5000','5,000 sets',s=>s.sets>=5000],
  ['v1','1 tonne lifted',s=>s.kg>=1000],['v10','10 tonnes lifted',s=>s.kg>=10000],['v50','50 tonnes lifted',s=>s.kg>=50000],['v100','100 tonnes lifted',s=>s.kg>=100000],['v500','500 tonnes lifted',s=>s.kg>=500000],
  ['r1','First record',s=>s.rec>=1],['r10','10 records',s=>s.rec>=10],['r50','50 records',s=>s.rec>=50],
  ['wk4','4 goal weeks',s=>s.gw>=4],['wk12','12 goal weeks',s=>s.gw>=12],['wk52','52 goal weeks',s=>s.gw>=52],
  // hidden until earned
  ['early','Early start',s=>s.early,'A workout before 7 am'],['late','Late shift',s=>s.late,'A workout after 9 pm'],
  ['back','Comeback',s=>s.back,'Back after two weeks off'],['six','Six-day week',s=>s.six,'Six training days in one week']];
function msReplay(){const ws=[...S.workouts].sort((a,b)=>a.start-b.start),st={w:0,sets:0,kg:0,rec:0,gw:0,early:0,late:0,back:0,six:0},got={},days={},goal=weekGoal();let prev=0;
  for(const w of ws){st.w++;
    for(const it of w.items)for(const s of it.sets){st.sets++;if(s.r&&s.w)st.kg+=kg(s.w,s.u)*s.r}
    st.rec=PBLOG.filter(l=>l.date<=(w.end||w.start)+5000).length;
    const h=new Date(w.start).getHours();if(h<7)st.early=1;if(h>=21)st.late=1;if(prev&&w.start-prev>14*864e5)st.back=1;prev=w.start;
    const k=dkey(w.start),wk=weekStart(k);days[wk]=days[wk]||new Set();days[wk].add(k);if(days[wk].size>=6)st.six=1;
    st.gw=Object.values(days).filter(d=>d.size>=goal).length;
    for(const [id,,f] of MS)if(!got[id]&&f(st))got[id]=w.start}
  return got}

/* ---- forgiving weekly goal: a "week done" mark when you reach it, and nothing at all when you don't ---- */
const weekGoal=()=>{const g=S.streaks.find(x=>x.type==='weekly');return g?(g.n||3):3};
function goalWeeks(){const goal=weekGoal(),c={};trainedDays().forEach(k=>{const w=weekStart(k);c[w]=(c[w]||0)+1});return Object.values(c).filter(n=>n>=goal).length}

/* ---- monthly recap ---- */
function recapOf(y,m){const pre=`${y}-${pad(m+1)}`,ws=allW().filter(w=>dkey(w.start).startsWith(pre));if(!ws.length)return null;
  let sets=0,vol=0;const parts={};for(const w of ws)for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){sets++;parts[p]=(parts[p]||0)+1;if(s.r&&s.w)vol+=kg(s.w,s.u)*s.r}}
  const recs=PBLOG.filter(l=>dkey(l.date).startsWith(pre)),top=Object.entries(parts).sort((a,b)=>b[1]-a[1])[0];
  const lvl={};recs.forEach(l=>lvl[l.id]=(lvl[l.id]||0)+1);const best=Object.entries(lvl).sort((a,b)=>b[1]-a[1])[0];
  return {name:new Date(y,m,1).toLocaleDateString(undefined,{month:'long'}),ws:ws.length,days:new Set(ws.map(w=>dkey(w.start))).size,sets,vol,recs:recs.length,top:top&&top[0],best:best&&exBy(best[0]).name}}
function vRecap(){const n=new Date(),cur=recapOf(n.getFullYear(),n.getMonth()),pm=new Date(n.getFullYear(),n.getMonth()-1,1),last=recapOf(pm.getFullYear(),pm.getMonth());
  const card=(r,title,share)=>`<div class="rc"><div class="rch"><b>${esc(title)}</b>${share?`<button class="lk" data-act="share" data-k="month">Share</button>`:''}</div>
    <div class="rcg"><div><b class="num">${r.days}</b><span>training days</span></div><div><b class="num">${r.sets}</b><span>sets</span></div><div><b class="num">${kc(show(r.vol))}</b><span>${S.unit} lifted</span></div><div><b class="num">${r.recs}</b><span>records</span></div></div>
    ${r.top||r.best?`<p class="rcl">${r.top?`Most trained: <b>${esc(r.top)}</b>`:''}${r.top&&r.best?' · ':''}${r.best?`Biggest climb: <b>${esc(r.best)}</b>`:''}</p>`:''}</div>`;
  if(!cur&&!last)return '';
  return `<div class="tr-lab tr-gap">Monthly recap</div>${cur?card(cur,`${cur.name} so far`,true):''}${last?card(last,`${last.name}`,!cur):''}`}

/* ---- progress charts: weekly volume and sets per muscle this week ---- */
function vCharts(){const tk=todayKey(),ws0=weekStart(tk),weeks=Array.from({length:8},(_,i)=>addDays(ws0,(i-7)*7)),vol={},parts={};
  for(const w of allW()){const wk=weekStart(dkey(w.start));for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){if(s.r&&s.w)vol[wk]=(vol[wk]||0)+kg(s.w,s.u)*s.r;if(wk===ws0&&s.type!=='w')parts[p]=(parts[p]||0)+1}}}
  const vs=weeks.map(k=>vol[k]||0),mx=Math.max(1,...vs),W=320,H=120,bw=W/8;
  const bars=vs.map((v,i)=>{const h=v?Math.max(3,v/mx*(H-24)):0;return `<rect x="${(i*bw+6).toFixed(1)}" y="${(H-18-h).toFixed(1)}" width="${(bw-12).toFixed(1)}" height="${h.toFixed(1)}" rx="3" class="${i===7?'cur':''}"/><text x="${(i*bw+bw/2).toFixed(1)}" y="${H-4}" text-anchor="middle">${keyDate(weeks[i]).getDate()}</text>`}).join('');
  const ps=Object.entries(parts).sort((a,b)=>b[1]-a[1]),pm=Math.max(10,...ps.map(p=>p[1]));
  return `<div class="tr-lab tr-gap">Volume per week<span>${kc(show(vs[7]))} ${S.unit} this week</span></div>
   <div class="card chartc"><svg viewBox="0 0 ${W} ${H}" class="vbars" role="img" aria-label="Weight lifted per week for the last 8 weeks">${bars}</svg><p class="mute cap">Weeks starting on the date shown. Weighted sets only.</p></div>
   <div class="tr-lab tr-gap">Sets per muscle this week<span>10 or more is a common target</span></div>
   <div class="card">${ps.length?ps.map(([p,n])=>`<div class="mbar"><span>${esc(p)}</span><i><b style="width:${(n/pm*100).toFixed(1)}%"></b><em style="left:${(10/pm*100).toFixed(1)}%"></em></i><span class="num">${n}</span></div>`).join(''):'<p class="mute" style="margin:0">No sets yet this week.</p>'}</div>`}

/* ---- lift levels and milestones on the Progress tab ---- */
function vLevels(){const ids=Object.keys(PB).filter(id=>PB[id].ws.size>1).sort((a,b)=>liftLevel(b)-liftLevel(a)).slice(0,5);if(!ids.length)return '';
  return `<div class="tr-lab tr-gap">Lift levels<span>A level for every record you set</span></div><div class="card list lv">${ids.map(id=>{const ex=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">Best ${esc(setText(PB[id].s,ex))}</div></div><span class="lvb">Level ${liftLevel(id)}</span></div>`}).join('')}</div>`}
function vMilestones(){const got=msReplay(),n=Object.keys(got).length;
  return `<div class="tr-lab tr-gap">Milestones<span>${n} of ${MS.length}</span></div><div class="msg">${MS.map(([id,t,,hint])=>{const on=got[id];if(hint&&!on)return `<div class="ms off"><i>?</i><b>Hidden</b></div>`;
    return `<div class="ms${on?' on':' off'}"><i>${on?STAMPMARK:''}</i><b>${esc(t)}</b>${on?`<span>${dstr(on)}</span>`:''}</div>`}).join('')}</div>`}
/* milestones first reached in one workout, for its summary */
function msIn(w){const got=msReplay();return MS.filter(([id])=>got[id]===w.start).map(([,t])=>t)}

/* ---- backup: download everything, export workouts as a spreadsheet, restore without losing anything ---- */
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function csvOf(){const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['date','time','workout','exercise','set','type','weight','unit','reps','seconds','note']];
  for(const w of [...S.workouts].sort((a,b)=>a.start-b.start))for(const it of w.items){const ex=exBy(it.ex);it.sets.forEach((s,i)=>rows.push([dkey(w.start),new Date(w.start).toTimeString().slice(0,5),wTitle(w),ex.name,i+1,{w:'warm-up',d:'drop',f:'failure'}[s.type]||'normal',s.w?r1(show(kg(s.w,s.u))):'',s.w?S.unit:'',s.r||'',s.s||'',i===0?(it.unote||''):'']))}
  return rows.map(r=>r.map(q).join(',')).join('\n')}
/* restore merges: workouts, custom exercises, plans and body-weight entries that aren't here yet are added; nothing is removed */
function restoreFrom(j){const d=j&&j.data?j.data:j;if(!d||!Array.isArray(d.workouts))throw new Error('Not a RepKit backup');
  const have=new Set(S.workouts.map(w=>w.start)),add=d.workouts.filter(w=>w&&w.start&&Array.isArray(w.items)&&!have.has(w.start));S.workouts.push(...add);S.workouts.sort((a,b)=>b.start-a.start);
  const cids=new Set(S.custom.map(e=>e.id));(d.custom||[]).forEach(e=>{if(e&&e.id&&!cids.has(e.id))S.custom.push(e)});
  const pids=new Set(S.plans.map(p=>p.id));(d.plans||[]).forEach(p=>{if(p&&p.id&&!pids.has(p.id))S.plans.push(p)});
  if(d.body&&Array.isArray(d.body.log)){const bk=l=>l.d??l.t,ts=new Set(S.body.log.map(bk));d.body.log.forEach(l=>{if(l&&!ts.has(bk(l)))S.body.log.push(l)});S.body.log.sort((a,b)=>bk(a)-bk(b));if(!S.body.h&&d.body.h)S.body.h=d.body.h}
  norm();rebuildPB();save();return add.length}
/* install on the home screen: the browser's own prompt where it offers one, plain steps where it doesn't (iPhone) */
let INSTALL=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e;if(curTab()==='profile')view()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function vTools(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="tr-lab tr-gap">Backup</div><div class="card tools">
    <button class="trow" data-act="bkdown"><span class="sp"><b>Download a backup</b><span>Everything in one file you can keep anywhere</span></span><span class="chev">›</span></button>
    <button class="trow" data-act="bkcsv"><span class="sp"><b>Export workouts as a spreadsheet</b><span>Every set, one row each (CSV)</span></span><span class="chev">›</span></button>
    <label class="trow" for="bkfile"><span class="sp"><b>Restore from a backup</b><span>Adds anything missing. Nothing here is removed.</span></span><span class="chev">›</span></label><input id="bkfile" type="file" accept=".json,application/json" hidden></div>
   ${standalone()?'':`<div class="tr-lab tr-gap">Install on your phone</div><div class="card tools">${INSTALL?`<button class="trow" data-act="install"><span class="sp"><b>Install RepKit</b><span>Opens from your home screen and works without a signal</span></span><span class="chev">›</span></button>`
     :`<div class="trow static"><span class="sp"><b>Add to your home screen</b><span>${ios?'In Safari, tap Share, then Add to Home Screen.':'In your browser menu, tap Install app or Add to Home screen.'} RepKit then opens like an app and works without a signal.</span></span></div>`}</div>`}`}
/* the offline helper: only on the real site (https), never inside a preview frame */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.top===window&&!/claude|claudeusercontent/.test(location.host))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

/* ---- swap an exercise mid-workout ---- */
function sSwap(o){const A=S.active,it=A&&A.items[o.i];if(!it)return '';const ex=exBy(it.ex),inW=new Set(A.items.map(x=>x.ex));
  const xs=allEx().filter(e=>e.part===ex.part&&!inW.has(e.id)&&(e.kind===ex.kind||(e.kind!=='hold'&&ex.kind!=='hold')))
    .sort((a,b)=>(b.pat===ex.pat)-(a.pat===ex.pat)||(b.pri===ex.pri)-(a.pri===ex.pri)||a.name.localeCompare(b.name));
  return `<p class="mute" style="margin:0 0 12px">Same muscle as ${esc(ex.name)}, closest matches first.${it.sets.length?` The ${it.sets.length} set${it.sets.length>1?'s':''} you logged stay; the rest move to the new exercise.`:''}</p>
   <div class="list">${xs.map(e=>`<div data-act="swapto" data-id="${esc(e.id)}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||e.part)}${e.equip?' · '+esc(e.equip):''}</div></div></div>`).join('')||'<div class="empty">No other exercises for this muscle.</div>'}</div>`}
