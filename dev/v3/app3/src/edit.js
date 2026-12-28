/* ===== Changing a planned exercise before you do it (3.6.0): sets, reps, weight, and normal, top set or drop set =====
   Tap an exercise on Today, or in a coming day of My Plan. It counts once or every time, as you choose on the sheet.
   Once:       S.edit = {'date|plan|day|exercise': {t, k, id, day, ex, and what you changed: s sets, rng reps, w + u weight, way, sw another exercise}}.
               It belongs to that turn of the workout, not to the date: miss the day and it moves along. After that turn it does nothing
   Every time: sets and reps are written into the plan (your own copy of a ready-made one), top or drop set into S.style, and the weight into
               S.from = {exercise: {w, u, t, at}}: start there next time. Once that session is logged, going heavier carries on from it
   Older versions keep all three and don't use them. */
const wayOf=it=>it.way!=null?it.way:styleOf(it.ex);
const fromW=id=>{const f=S.from&&S.from[id];return f&&f.at===lastStart(id)?f:null};
/* "8–10", "12", "10 per leg", "30 s": the numbers, and the words after them */
function repsOf(x){const e=exBy(x[0]),hold=e.kind==='hold',t=String((x[3]||{}).rng||x[2]||(hold?e.hold||30:S.cfg.reps)),n=(t.match(/\d+/g)||[S.cfg.reps]).map(Number),hi=n[1]||n[0];return{hold,hi,gap:hi-n[0],tail:hold?' s':t.replace(/^[\d\s–-]+/,' ').replace(/^ $/,'')}}
const rngText=(r,hi)=>r.gap?`${Math.max(1,hi-r.gap)}–${hi}${r.tail}`:hi+r.tail;
/* the same place in the plan with another exercise in it */
const swapItem=(x,id)=>{const e=exBy(id),o=x[3]||{};return [id,x[1],e.kind==='hold'?(e.hold||30):x[2]>30?10:x[2],{...(o.g?{g:o.g}:{}),...(o.rng&&e.kind===exBy(x[0]).kind?{rng:o.rng}:{})}]};
const origin=x=>(x[3]||{}).o||x[0];
/* is that turn of the workout over? Done, being done, or taken out */
const turnOver=e=>{const same=x=>x.id===e.id&&x.day===e.day;return[...S.workouts,S.active].some(w=>w&&dkey(w.start)>=e.k&&(w.planDays||[]).some(same))||Object.entries(S.cut||{}).some(([k,c])=>k>=e.k&&c.items.some(x=>!x.s&&same(x)))||!!(S.plan&&S.plan.id===e.id&&(S.plan.at||0)>e.t)};
/* the changes you made for one turn, laid over the coming days (agenda() in plan.js calls this last) */
function withEdits(out){const l=Object.values(S.edit||{}).filter(e=>!e.off&&!turnOver(e)),at={};
 for(const e of l){const g=e.k+e.id+'|'+e.day,k=at[g]??=Object.keys(out).find(k=>k>=e.k&&out[k]&&!out[k].sched&&out[k].planDay&&out[k].planDay.id===e.id&&out[k].planDay.day===e.day)||'';if(!k)continue;
  if(!out[k].ek)out[k]={...out[k],ek:e.k,items:out[k].items.map(x=>[x[0],x[1],x[2],{...x[3]}])};
  const L=out[k].items,j=L.findIndex(x=>origin(x)===e.ex);if(j<0)continue;let x=L[j];if(e.sw){x=swapItem(x,e.sw);x[3].o=e.ex}
  if(e.s)x[1]=e.s;if(e.rng){x[3].rng=e.rng;x[2]=repsOf([x[0],0,0,{rng:e.rng}]).hi}if(e.w!=null)x[3].ew={w:e.w,u:e.u};if(e.way!=null)x[3].way=e.way;L[j]=x}
 return out}
/* the weight a planned exercise will open with */
function planW(x){const o=x[3]||{},h=hint({ex:x[0],rng:o.rng,reps:x[2],step:o.step,ew:o.ew,way:o.way}),p=workOnly(prevSets(x[0]))[0];return h&&h.w!=null?h.w:p?sh(p):o.w!=null?r1(show(o.w)):0}

/* ---- the sheet ---- */
const WAYS={'':'',top:'One heavy set first, the others about 10% lighter.',drop:'After the last set, once more with about 20% less.'};
function planEdit(k,j,from=''){const d=planOn(k),x=d&&d.items[j];if(!x)return hide();const p=!d.sched&&planById(d.planDay.id),raw=p&&p.days[d.planDay.day].items.find(y=>y[0]===origin(x));
 U.pe={k,j,from,x,raw,sc:p?'1':'',s:null,hi:null,w:null,way:null,light:!!raw&&!(e=>e&&!e.off&&e.s)((S.edit||{})[editId(d,origin(x))])&&raw[1]>x[1],mine:p&&d.ek&&!!(S.edit[editId(d,origin(x))]||{}).t&&!S.edit[editId(d,origin(x))].off};editSheet()}
const editId=(d,ex)=>`${d.ek||d.k}|${d.planDay&&d.planDay.id}|${d.planDay&&d.planDay.day}|${ex}`;
function editSheet(){const q=U.pe,{x,raw,k}=q,e=exBy(x[0]),o=x[3]||{},r=repsOf(x),g=gearOf(e,o),st=stepOf(o),w0=planW(x)||(g.t==='bw'||r.hold?0:firstGuess(g)),w=q.w??w0,hi=q.hi??r.hi,s=q.s??(q.sc==='all'&&raw?raw[1]:x[1]),way=q.way??wayOf({ex:x[0],way:o.way}),free=g.t==='bw'||r.hold;
 const V=r.hold?holdGrid(hi):Array.from({length:60},(_,i)=>i+1+r.gap),R=r.hold||!r.gap?V:V.map(v=>`${v-r.gap}–${v}`),G=free?[0,...gridFor(w||st,st)]:gridFor(w||st,st),can=canStyle({ex:x[0],sets:[],...o,w1:w}),u=unitOf(e,o),day=k===todayKey()?'Just today':'Just this time';
 const say=[can?WAYS[way]:'',q.light&&q.sc==='all'?`This is a light week, so ${k===todayKey()?'today':'that day'} stays at ${many(x[1],'set')}.`:''].filter(Boolean).join(' ');
 sheet(e.name,`<div class="wset three"><div><small>Sets</small>${wheel('ps','Sets',Array.from({length:10},(_,i)=>i+1),s-1,()=>'',v=>{q.s=v})}</div><div><small>${r.hold?'Seconds':'Reps'}${e.sides==='each'?' a side':''}</small>${wheel('pr',r.hold?'Seconds':'Reps',R,nearIdx(V,hi),()=>'',v=>{q.hi=V[R.indexOf(v)]})}</div><div><small>${u.replace(/^./,c=>c.toUpperCase()).replace(/^Kg/,'kg').replace(/^Lb/,'lb')}${g.t==='bw'?' added':''}</small>${wheel('pw','Weight',G,nearIdx(G,w),()=>'',v=>{q.w=v})}</div></div>
 ${can?`<div class="seg">${[['','Normal'],['top','Top set'],['drop','Drop set']].map(([v,n])=>`<button data-do="peWay:${v}" aria-pressed="${way===v}">${n}</button>`).join('')}</div>`:''}${q.sc?`<div class="seg" style="margin-top:10px">${[['1',day],['all','Every time']].map(([v,n])=>`<button data-do="peSc:${v}" aria-pressed="${q.sc===v}">${n}</button>`).join('')}</div>`:''}${say?`<p class="sub" style="margin-top:12px">${say}</p>`:''}
 <ul class="group" style="margin-top:16px">${kitRow(`how:${x[0]}:edit`,'How to do it')}${kitRow(`swapDay:${k}:${q.j}`,'Swap it for another')}</ul><div class="pair">${q.mine?'<button class="alt" data-do="peBack">Back to the plan</button>':''}<button class="go" data-do="peSave">Save</button></div>`,q.from==='day'?{go:()=>daySheet(k)}:null);placeWheels()}
/* write one turn's changes; old ones are cleared out on the way */
function putEdit(d,ex,f){const id=editId(d,ex),was=(S.edit||{})[id],old=addDays(todayKey(),-28);S.edit=Object.fromEntries(Object.entries(S.edit||{}).filter(([,e])=>e.k>=old));
 S.edit[id]={...(was&&!was.off?was:{}),k:d.ek||d.k,id:d.planDay.id,day:d.planDay.day,ex,...f,t:Date.now()}}
const dropEdit=(d,ex)=>{const id=editId(d,ex);if((S.edit||{})[id])S.edit={...S.edit,[id]:{...S.edit[id],off:1,t:Date.now()}}};
function saveEdit(){const q=U.pe,d=planOn(q.k),x=d&&d.items[q.j];if(!x)return hide();const ex=origin(x),r=repsOf(x),f={};if(q.s!=null)f.s=q.s;if(q.hi!=null&&q.hi!==r.hi)f.rng=rngText(r,q.hi);if(q.w!=null)Object.assign(f,{w:q.w,u:S.unit});if(q.way!=null)f.way=q.way;
 if(!Object.keys(f).length)return hide();
 if(d.sched){snapshot('Changed');const y=S.sched.find(z=>z.id===d.sched).items[q.j];y[3]=y[3]||{};if(f.s)y[1]=f.s;if(f.rng){y[3].rng=f.rng;y[2]=q.hi}if(f.w!=null)y[3].ew={w:f.w,u:f.u};if(f.way!=null)y[3].way=f.way}
 else if(q.sc==='1'){snapshot(q.k===todayKey()?'Changed for today':'Changed for this time');putEdit(d,ex,f)}
 else{snapshot('Changed for every time');const t=Date.now(),p=ownPlan(d.planDay.id),nm=p.days[d.planDay.day].name;d.planDay={...d.planDay,id:p.id};
  // written into every day of that name (push twice a week means both), and an earlier "just this time" makes way for it
  if(x[3]&&x[3].o)p.days[d.planDay.day].items=p.days[d.planDay.day].items.map(y=>y[0]===ex?swapItem(y,x[0]):y);
  for(const D of p.days)if(D.name===nm)for(const y of D.items)if(y[0]===x[0]){y[3]=y[3]||{};if(f.s)y[1]=f.s;if(f.rng){y[3].rng=f.rng;y[2]=q.hi}if(f.w!=null)y[3].w=kg(f.w,f.u)}
  if(f.w!=null)S.from={...S.from,[x[0]]:{w:f.w,u:f.u,at:lastStart(x[0]),t}};if(f.way!=null)S.style={...S.style,[x[0]]:{k:f.way,t}};dropEdit(d,ex)}
 save();hide();redraw()}
function backToPlan(){const q=U.pe,d=planOn(q.k),x=d&&d.items[q.j];if(!x)return hide();snapshot('Back to the plan');dropEdit(d,origin(x));save();hide();redraw()}
/* swapped from the sheet: once, or in the plan */
function swapPlanned(k,j,id){const d=planOn(k),q=U.pe,once=q&&q.k===k&&q.j===j&&q.sc==='1'&&!d.sched,n=exBy(id).name;snapshot(d.sched?`${n} is in`:once?k===todayKey()?'Swapped for today':'Swapped for this time':'Swapped for every time');
 if(once)putEdit(d,origin(d.items[j]),{sw:id,rng:undefined,w:undefined,u:undefined,way:undefined});else{if(!d.sched)dropEdit(d,origin(d.items[j]));planSwapToday(d,j,id)}save();hide();redraw()}
