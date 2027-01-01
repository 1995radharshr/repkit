/* ===== My Plan: the week, worked out from the plan you follow, the days you train and what you have already done =====
   Nothing is written ahead of time: the next workout simply falls on the next day you train,
   so a missed day moves the plan along by itself. Workouts you put on a date yourself (S.sched) always win. */
const DEFDAYS={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
const perWeek=p=>{const m=String(p.per||'').match(/\d+/);return Math.max(1,Math.min(7,m?+m[0]:p.days.length))};
const trainDays=()=>{const p=S.plan&&planById(S.plan.id);return S.cfg.days&&S.cfg.days.length?S.cfg.days:p?DEFDAYS[perWeek(p)]:[]};
/* a plan can start with fewer days (src/lean.js): then only some of your training days are used in its first weeks */
const usualDay=(k,days=trainDays(),p=S.plan&&planById(S.plan.id),start=S.plan&&S.plan.start)=>rampDays(days,rampOf(p,start,k),start).includes(wdOf(k));
const isTrain=(k,...a)=>!rested(k)&&(((S.plan||{}).extra||[]).includes(k)||usualDay(k,...a));
/* ---- days you rested (3.11.0) ----
   "Rest today" and "Rest that day" keep the workout next: it moves to the next training day and the others follow in order. The day itself stays in the week.
   S.rest = {date: {t: when, mv: [[id, from, to]] workouts you dated yourself that moved, off: 1 once you undid it}}. Before 3.11 the date only stood in
   S.plan.skip and was dropped again at the next rest day; it is still written there for older versions, and still read. */
let ifNot='';   // a date to look at as if it had not been rested, only while restMoved() works out what was there
const rested=k=>{if(k===ifNot)return false;const r=(S.rest||{})[k];return r?!r.off:((S.plan||{}).skip||[]).includes(k)};
const noteRest=(k,r)=>{const old=addDays(todayKey(),-28),keep=(l,on)=>[...(l||[]).filter(x=>x>=old&&x!==k),...(on?[k]:[])];
 S.rest={...Object.fromEntries(Object.entries(S.rest||{}).filter(([d])=>d>=old)),[k]:{...r,t:Date.now()}};if(S.plan){S.plan.skip=keep(S.plan.skip,!r.off);if(!r.off)S.plan.extra=keep(S.plan.extra)}};
/* a workout you dated yourself moves too. One already standing on its new date makes room, day by day: two on one date would hide the second */
function restDay(k){const d=planOn(k),mv=[],put=(x,to)=>{mv.push([x.id,x.date,to]);x.date=to},on=S.plan&&planById(S.plan.id);
 const after=q=>{for(let i=0;i<14;i++){q=addDays(q,1);if(on?isTrain(q):!rested(q))break}return q};
 if(d&&d.sched){const x=S.sched.find(y=>y.id===d.sched);if(x.block)for(const y of blockOf(x.block))if(!y.done&&y.date>=k)put(y,addDays(y.date,1));let free=after(k);
  for(const y of S.sched.filter(y=>!y.done&&y.date>=k).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(b===x)-(a===x))){if(y.date>free&&!x.block)break;if(y.date<free){if(!y.items.length){y.done=true;continue}put(y,free)}free=after(y.date)}}
 noteRest(k,mv.length?{mv}:{});save()}
/* undo it, also days later: what moved because of it goes back, unless you have done it or moved it since */
function unrest(k){const r=(S.rest||{})[k]||{};for(const[id,from,to]of[...(r.mv||[])].reverse()){const x=S.sched.find(y=>y.id===id);if(x&&!x.done&&x.date===to)x.date=from}
 noteRest(k,{off:1});if(S.plan&&!isTrain(k)&&!S.sched.some(x=>!x.done&&x.date===k))S.plan.extra=[...(S.plan.extra||[]),k];save()}
/* the workout a rest day moved on, and the date it has now */
function restMoved(k){if(k<todayKey()||!rested(k))return null;const m=((S.rest||{})[k]||{}).mv;if(m){const x=S.sched.find(y=>y.id===m[0][0]);return x&&!x.done?{name:x.name||'Workout',to:x.date}:null}
 let d;ifNot=k;try{d=planOn(k)}finally{ifNot=''}if(!d||!d.planDay)return null;const a=agenda(35),to=Object.keys(a).find(q=>q>k&&a[q]&&a[q].planDay&&a[q].planDay.id===d.planDay.id&&a[q].planDay.day===d.planDay.day);return to?{name:d.name,to}:null}
/* the workouts this week's rest days pushed past Sunday: as many as you rested training days, less the days you added or trained anyway */
function pushedOut(){const p=S.plan&&planById(S.plan.id);if(!p)return[];const ws=weekStart(todayKey()),end=addDays(ws,6);let n=0;
 for(let i=0;i<7;i++){const k=addDays(ws,i),own=S.workouts.some(w=>dkey(w.start)===k&&(w.planDays||[]).some(x=>x.id===p.id));if(S.plan.start&&k<S.plan.start)continue;if(usualDay(k)){if(rested(k)&&!own)n++}else if(isTrain(k)||own)n--}
 const a=agenda(28);return n>0?Object.keys(a).filter(k=>k>end&&a[k]&&!a[k].sched&&a[k].planDay&&a[k].planDay.id===p.id).slice(0,n):[]}
/* ---- taking a planned workout out ----
   S.cut = {date:{t:when, items:[{name, s:id of a workout you dated yourself, id and day: which workout of which plan, used}]}}.
   The date becomes free, that one workout is dropped, and every other workout keeps its date. Putting it back empties `items` but keeps the
   note, so an older copy from Google can't take it out again. Workouts you have logged are never touched. Versions before 3.2 ignore S.cut. */
const cutTop=k=>{const c=(S.cut||{})[k];return c&&c.items.length?c.items.at(-1):null};
/* ---- what you removed before you began a plan (3.3.1) ----
   A dated workout you take out leaves its date free. That note used to hold for every plan followed later as well, so a new plan
   could never use that date: it began on Tuesday when an old workout had been removed from Monday, also when it was started again.
   Now it only counts for the plan you were on. Each removal carries its own time, x.t, and following a plan saves `at`, the moment you
   chose it. Notes and plans from before 3.3.1 have neither: then the note's own time and midnight of the plan's first day decide.
   The removed workout itself stays removed */
const wasBefore=(c,x,on)=>!!on&&(on.at?(x.t||c.t||0)<=on.at:!!on.start&&(x.t||c.t||0)<keyDate(on.start).getTime());
const timed=c=>(c?c.items:[]).map(x=>x.t?x:{...x,t:c.t||0});
/* the removal to show and offer to put back: not one from before this plan, nor one of a plan you have left */
const cutHere=k=>{const x=cutTop(k),on=S.plan&&planById(S.plan.id)?S.plan:null;return x&&!(on&&(x.s?wasBefore(S.cut[k],x,on):x.id!==on.id))?x:null};
const mergeCut=(a,b)=>{const o={...a};for(const k in b||{})if(!o[k]||(b[k].t||0)>(o[k].t||0))o[k]=b[k];return o};   // two devices: the latest word on each date counts
/* is workout `day` the next one, or one a missed day has pushed back a little? Further round, it has already been done.
   Several taken out in a row are counted on from each other */
const behind=(day,i,n)=>day<n&&((day-i%n+n)%n)<n/2;
const noteCut=(k,xs)=>{S.cut={...S.cut,[k]:{t:Date.now(),items:[...timed((S.cut||{})[k]),...xs.map(x=>({...x,t:Date.now()}))]}};applyCut();save()};
function cutDay(k){const d=planOn(k);if(!d||k<todayKey()||S.active&&k===todayKey())return null;const x={name:d.name},also=[];
 // a date can hold more than one dated workout: they all go, or the next one would just take its place. `w` ties them to the one that was showing
 if(d.sched){x.s=d.sched;for(const y of S.sched)if(!y.done&&y.date===k&&y.id!==d.sched)also.push({name:y.name,s:y.id,w:1})}if(d.planDay){x.id=d.planDay.id;x.day=d.planDay.day}
 noteCut(k,[...also,x]);return x}
function uncut(k){const c=(S.cut||{})[k],x=cutTop(k);if(!x)return null;const l=timed(c).slice(0,-1);while(l.length&&l.at(-1).w)l.pop();S.cut={...S.cut,[k]:{t:Date.now(),items:l}};applyCut();save();return x}
/* the sheet was opened before midnight and Remove was tapped after it: what yesterday held, so the tap still counts */
function lateDay(k){if(S.active||k!==addDays(todayKey(),-1)||S.workouts.some(w=>dkey(w.start)===k))return null;const w=S.sched.find(x=>!x.done&&x.date===k),p=S.plan&&planById(S.plan.id);
 if(w)return{name:w.name,s:w.id,...(w.planDay||{})};if(!p||!isTrain(k))return null;const day=(S.plan.next||0)%p.days.length;return{name:p.days[day].name,id:p.id,day}}
/* the planned workout you are in the middle of, as a note for S.cut; null when it isn't the one your plan had for that day
   (your own exercises, or a workout done early: there is nothing to take off the plan) */
function runningDay(){const A=S.active;if(!A)return null;const k=dkey(A.start),w=A.sched&&S.sched.find(x=>x.id===A.sched),p=S.plan&&planById(S.plan.id),pd=p&&(A.planDays||[]).find(x=>x.id===p.id);
 if(w)return{k,x:{name:w.name,s:w.id,...(w.planDay||{})}};if(!pd||!p.days[pd.day]||!isTrain(k)||(S.plan.next||0)%p.days.length!==pd.day)return null;return{k,x:{name:p.days[pd.day].name,id:p.id,day:pd.day}}}
/* a dated workout you opened and closed again without a set is still to be done */
const unstart=()=>{const w=S.active&&S.active.sched&&S.sched.find(x=>x.id===S.active.sched);if(w&&!w.cut)w.done=false};
/* dated workouts follow the notes, also after two copies of the data came together */
function applyCut(){const on=new Set(Object.values(S.cut||{}).flatMap(c=>c.items.map(x=>x.s)));for(const x of S.sched)if(on.has(x.id)){x.done=true;x.cut=1}else if(x.cut){x.done=false;delete x.cut}}
/* what a date's note means for plan p, followed as `on` (S.plan or S.queue): null = nothing, else the days of p to drop */
const cutFor=(k,p,on)=>{const c=(S.cut||{})[k],l=c?c.items.filter(x=>x.s?!wasBefore(c,x,on):x.id===p.id):[];return l.length?l.filter(x=>x.id===p.id&&x.day!=null&&!x.used).map(x=>x.day):null};
/* a plan that starts later waits in S.queue = {id, start, days}; the plan you follow now carries on until then */
const queued=()=>S.queue&&S.queue.start>todayKey()&&planById(S.queue.id)?S.queue:null;
/* ---- a workout left open on an earlier day (3.2.3) ----
   Nobody pressed Finish, so it stayed "the workout you're in" and took over Today and My Plan for days, whatever the plan said.
   Now it is finished for you as soon as a page is drawn: each set goes to history under the day it was done, and Today follows the plan again.
   Training over midnight is not cut short: it only counts as left open when it began on an earlier day and 4 hours went by without a set. */
const QUIET=4*36e5,setTimes=A=>A.items.flatMap(i=>i.sets.map(s=>s.t)).filter(Boolean).sort((a,b)=>a-b);
const leftOpen=A=>{if(!A||dkey(A.start)>=todayKey())return false;const from=A.re||A.start,t=[from,...setTimes(A).filter(x=>x>from),Date.now()].sort((a,b)=>a-b);   // one you opened again: counted from then
 return t.some((x,i)=>i&&x-t[i-1]>QUIET)};
/* the finished workouts it becomes: one, or one for each day when sets were added days later. A set saved without a time counts for the day it was started */
function filed(A){const runs=[{start:A.start,last:0}];let was=A.start;for(const t of setTimes(A)){if(t-was>QUIET&&dkey(t)!==dkey(was))runs.push({start:t});runs.at(-1).last=was=t}
 const at=t=>{let i=0;runs.forEach((r,j)=>{if(j&&t>=r.start)i=j});return i};
 return runs.map((r,j)=>{const end=(r.last||r.start)+6e4,w={...JSON.parse(JSON.stringify(A)),start:r.start,end};if(runs.length<2)w.left=leaveOut(A);w.items=w.items.map(({dp,...i})=>({...i,sets:i.sets.filter(s=>at(s.t||A.start)===j)})).filter(i=>i.sets.length);if(j){for(const f of ['sched','was','gap','re','re1','past'])delete w[f]}else if(w.re)w.ed=Math.max(w.ed||0,w.re);
  w.items.forEach(i=>{i.done=true;i.doneAt=Math.min(i.doneAt||end,end)});if(!w.name||w.name==='Workout'){w.name=wTitle(w);w.autoName=1}closeUp(w);return w}).filter(w=>w.items.length)}
function putAway(){const A=S.active;if(!leftOpen(A))return;const l=filed(A),gone=S.wgone||{},p=S.plan&&planById(S.plan.id);stopCount();if(!l.length)unstart();
 for(const w of l){const old=S.workouts.find(x=>x.start===w.start);if(gone[w.start]>(A.ed||0)||old&&setsDone(old)>=setsDone(w))continue;S.workouts=[w,...S.workouts.filter(x=>x!==old)]}
 S.workouts.sort((a,b)=>b.start-a.start);if(!l.some(w=>w.start===A.start))goneW(A.start);                                            // so Google's older copy can't open it again
 const pd=l.length&&p?(A.planDays||[]).filter(x=>x.id===p.id).map(x=>x.day):[];if(pd.length){const n=p.days.length,d=Math.max(...pd);if(behind(d,S.plan.next||0,n))S.plan.next=(d+1)%n}   // that day is done, unless the plan is already past it
 S.active=null;UI.cur=null;U.rest=null;U.last=null;U.grid=[];rebuildPB();save();keepUI();wake(false);if(l.length)setTimeout(()=>toast(`${dayTitle(wTitle(l[0]))} from ${onDay(l[0].start)} is in your history`),60)}
/* once a day is over: a waiting plan takes its turn, and a workout taken out of a past date is skipped in the plan for good */
function settle(){putAway();const tk=todayKey(),q=S.queue;let ch=0,go=1;if(q&&q.start<=tk){if(planById(q.id)){S.plan={id:q.id,next:0,start:q.start,...(q.at?{at:q.at}:{})};S.cfg.days=q.days}S.queue=null;ch=1}
 const p=S.plan&&planById(S.plan.id);while(go){go=0;let v=null;for(const k of Object.keys(S.cut||{}).filter(k=>k<tk).sort())for(const x of S.cut[k].items){if(x.used||x.day==null||x.s&&wasBefore(S.cut[k],x,S.plan))continue;const n=p?p.days.length:0,i=p?S.plan.next||0:0;
  if(p&&x.id===p.id&&x.day===i%n){S.plan.next=(i+1)%n;go=1}else if(p&&x.id===p.id&&behind(x.day,v??i,n)&&k>=addDays(tk,-10)){v=x.day+1;continue}x.used=1;S.cut[k].t=Date.now();ch=1}}
 // a plan day with no exercises left in it is a rest day. Its turn lasts one training day, then the plan moves on (S.plan.free remembers which day that was)
 if(p){const i=(S.plan.next||0)%p.days.length,f=S.plan.free;if(hasWork(p.days[i])){if(f){delete S.plan.free;ch=1}}else if(!f||f.day!==i){if(isTrain(tk)&&!doneToday()){S.plan.free={day:i,k:tk};ch=1}}else if(f.k<tk){S.plan.next=(i+1)%p.days.length;delete S.plan.free;ch=1;if(!hasWork(p.days[S.plan.next])&&isTrain(tk))S.plan.free={day:S.plan.next,k:tk}}}
 if(ch)save()}
/* the next `n` days from today: {k, name, items, focus, planDay, sched} or null for a rest day. Days that rest because their workout was
   emptied are also noted in `blank`, {date: {name, id, day}} */
function agenda(n=21,blank={}){const tk=todayKey(),out={},Q=queued();let p=S.plan&&planById(S.plan.id),i=p?S.plan.next||0:0,days=trainDays(),turn=0,drop=[],on=S.plan;
 const past=p&&Object.keys(S.cut||{}).filter(k=>k<tk).sort();if(p)drop=past.flatMap(k=>cutFor(k,p,on)||[]);                       // taken out, but pushed back by a missed day: still to be skipped
 const act=p&&S.active&&!S.active.past?(S.active.planDays||[]).filter(x=>x.id===p.id).map(x=>x.day):[];if(act.length)i=Math.max(...act)+1;       // the workout you're in counts as today's
 const mine=S.sched.filter(x=>!x.done&&x.date>=tk),blk=p?mine.filter(x=>x.planDay&&x.planDay.id===p.id):[];let until=blk.length?blk.map(x=>x.date).sort().at(-1):'';if(blk.length){const l=blk.find(x=>x.date===until);i=l.planDay.day+1}
 const skip=()=>{let j;while((j=drop.indexOf(i%p.days.length))>=0){drop.splice(j,1);i++}};
 for(let d=0;d<n;d++){const k=addDays(tk,d),sc=mine.find(x=>x.date===k);
  if(Q&&!turn&&k>=Q.start){turn=1;p=planById(Q.id);i=0;days=Q.days;on=Q;drop=[];until=''}
  if(sc&&!sc.items.length){out[k]=null;blank[k]={name:sc.name||'Workout',...(sc.planDay||{})};continue}
  if(sc){out[k]={k,name:sc.name||'Workout',items:sc.items,planDay:sc.planDay,sched:sc.id,focus:sc.planDay&&planById(sc.planDay.id)?.days[sc.planDay.day]?.focus};continue}
  out[k]=null;if(!p||k<=until&&until)continue;
  const c=cutFor(k,p,on);if(c){for(const x of c)if(behind(x,drop.length?drop.at(-1)+1:i,p.days.length))drop.push(x);skip();continue}
  if(!isTrain(k,days,p,on.start))continue;
  // today's is done, also when you trained something else after it
  if(d===0&&(S.workouts.some(w=>dkey(w.start)===tk&&(w.planDays||[]).some(x=>x.id===p.id))||S.active))continue;
  skip();const di=i%p.days.length,day=p.days[di];if(!hasWork(day)){blank[k]={name:day.name,id:p.id,day:di};i++;continue}
  const r=rampOf(p,on.start,k);out[k]={k,name:day.name,items:eased(day.items,r),focus:day.focus,planDay:{id:p.id,day:di}};if(isYoga(day))out[k].yoga=day.yoga;else{if(r)out[k].say=r.say;for(const f of ['cardio','tip'])if(day[f])out[k][f]=day[f]}i++}
 return withEdits(out)}
const planOn=k=>agenda(Math.max(1,Math.round((keyDate(k)-keyDate(todayKey()))/864e5)+1))[k]||null;
const blankOn=k=>{const b={};agenda(Math.max(1,Math.round((keyDate(k)-keyDate(todayKey()))/864e5)+1),b);return b[k]||null};
const nextDay=()=>{const a=agenda(21);for(const k in a)if(a[k]&&(k>todayKey()||!doneToday()))return a[k];return null};
const whenTxt=k=>{const d=Math.round((keyDate(k)-keyDate(todayKey()))/864e5);return d===0?'today':d===1?'tomorrow':d<7?FULLD[wdOf(k)]:keyDate(k).toLocaleDateString('en',{month:'short',day:'numeric'})};
/* this week, Monday to Sunday */
function week(){const tk=todayKey(),ws=weekStart(tk),a=agenda(7-wdOf(tk));return Array.from({length:7},(_,i)=>{const k=addDays(ws,i),w=S.workouts.filter(x=>dkey(x.start)===k),act=S.active&&dkey(S.active.start)===k;return{k,i,done:w,active:act,plan:k>=tk?a[k]:null,today:k===tk}})}
/* one plate per day, always the whole week, so no day ever drops out: black is done, red is today, grey is still to come, faint is rest.
   Resting today: a faint red. Without a plan and with nothing done or dated there is no week to show */
function weekPlates(fresh){const o=[];for(const d of week()){const l=d.today?'Today':DAY3[d.i],b={k:d.k,l,today:d.today};
  if(d.done.length&&!d.active)o.push({...b,st:fresh&&d.today?'new':'done',say:`${FULLD[d.i]}, ${namesOf(d.done)}, done`});
  else if(d.active||d.plan)o.push({...b,st:d.today||d.active?'now':'todo',say:`${FULLD[d.i]}, ${d.active?wTitle(S.active):d.plan.name}, ${d.active?'in progress':d.today?'today':'to come'}`});
  else o.push({...b,st:'rest',say:`${FULLD[d.i]}, ${d.k<todayKey()&&!rested(d.k)?'nothing logged':'rest'}${d.today?', today':''}`})}
 return S.plan&&planById(S.plan.id)||o.some(x=>x.st!=='rest')?o:[]}
function plan(){const p=S.plan&&planById(S.plan.id),Q=queued(),pg=$('#p-plan'),wk=week(),pl=weekPlates();
 if(!p&&!pl.length&&!Q){pg.innerHTML=`<div class="studio"><div class="top"><h1>Pick a plan</h1><p class="sub big17">RepKit lines up every workout and moves the rest along when life gets in the way.</p></div><div class="rest1"><img src="${A('o_days3')}" class="w100" alt=""></div></div><div class="sec"><h2>Ready-made</h2><ul>${PLANS.map(planRow).join('')}</ul></div>${S.plans.length?`<div class="sec"><h2>Yours</h2><ul>${S.plans.map(planRow).join('')}</ul></div>`:''}<div class="sec"><ul class="group">${kitRow('newPlan','Make your own plan')}</ul></div>`;return}
 const done=pl.filter(x=>x.st==='done').length,left=pl.filter(x=>x.st==='now'||x.st==='todo').length,t=wk.find(d=>d.today),td=S.active?{name:wTitle(S.active),items:S.active.items.map(itemAsPlan)}:t.plan,slip=missed();
 const nxt=wk.filter(d=>!d.today&&d.k>todayKey()),more=nxt.length<2||!nxt.some(d=>d.plan),up=[...nxt];if(more){const a=agenda(14);for(let i=1;up.length<5&&i<14;i++){const k=addDays(todayKey(),i);if(!up.some(d=>d.k===k))up.push({k,i:wdOf(k),plan:a[k],nw:1})}}
 // resting today stays in the list, and so does a workout your rest days pushed past Sunday
 const late=pushedOut();if(late.length){const a=agenda(28);for(const k of late)if(!up.some(d=>d.k===k))up.push({k,i:wdOf(k),plan:a[k],nw:1})}if(!td&&!t.done.length&&rested(t.k))up.unshift(t);
 const past=wk.filter(d=>d.k<todayKey()&&(d.done.length||rested(d.k))),wks=S.plan&&S.plan.start?Math.floor((keyDate(weekStart(todayKey()))-keyDate(weekStart(S.plan.start)))/6048e5)+1:0;
 pg.innerHTML=`<div class="bar"><span></span><b></b></div><div class="studio"><div class="top"><h1>${done?`${done} done, ${left} to go`:left?many(left,'workout')+' this week':Q&&!p?`Starts ${whenTxt(Q.start)}`:'Nothing left this week'}</h1><p class="sub big17">${wks?`Week ${wks}${S.plan.weeks?` of ${S.plan.weeks}`:''}${p?' of '+esc(p.name):''}`.replace(/ of (\d+) of .*/,' of $1'):p?esc(p.name):Q?esc(planById(Q.id).name):'Your own workouts'}</p></div>${pl.length?weekBar(pl):Q&&!p?`<div class="rest1"><img src="${A('o_days3')}" class="w100" alt=""></div>`:''}</div>
 ${td||t.done.length?`<div class="sec" style="padding-top:20px"><button class="focus" data-do="day:${S.active?dkey(S.active.start):t.k}"${S.active?` aria-label="${esc(td.name)}, ${setsDone(S.active)} of ${setsAll(S.active)} sets done, ${S.active.items.filter(isDone).length} of ${many(S.active.items.length,'exercise')} complete. Open it"`:''}><span class="fh"><span><b>${esc(td?td.name:namesOf([...t.done].reverse()))}</b><small>${S.active?`${setsDone(S.active)} of ${setsAll(S.active)} sets done${dkey(S.active.start)===t.k?' today':''}`:td?`Today, about ${dayMins(td)} minutes`:`Done. ${esc(dayLine(t.done))}`}</small></span>${chev}</span><span class="strip">${(S.active?S.active.items:td?td.items.map(x=>({ex:x[0],note:(x[3]||{}).note,sets:[],target:x[1]})):[...t.done].reverse().flatMap(w=>w.items).map(x=>({...x,done:true}))).slice(0,10).map((x,j)=>`<span class="${S.active&&j===UI.cur?'on':''}${S.active&&isDone(x)?' dn':''}">${ico(exBy(x.ex),x)}<i><u style="width:${x.done?100:Math.min(100,x.sets.length/targetOf(x)*100)}%"></u></i></span>`).join('')}</span></button></div>`:''}
 ${slip?`<div class="card"><h3>${slip.n===1?`${esc(slip.first.name)} is still open from ${esc(onDay(keyDate(slip.first.date).getTime()))}`:`${slip.n} workouts are still open`}</h3><p class="sub">Move the plan along and nothing is lost.</p><div class="pair"><button class="alt" data-do="slipSkip">Skip ${slip.n===1?'it':'them'}</button><button class="go" data-do="slipMove">Carry on from today</button></div></div>`:tipCard(td||nextDay())}
 <div class="sec" style="--ins:62px"><h2>Next</h2><ul>${up.map(d=>`<li><button class="row day" data-do="day:${d.k}"><span class="w">${d.today?'Today':d.nw?keyDate(d.k).toLocaleDateString('en',{month:'short',day:'numeric'}):DAY3[d.i]}</span><div>${d.plan?`<b>${esc(d.plan.name)}</b><small>${late.includes(d.k)?'Moved from this week':esc(d.plan.focus||joinParts([...new Set(d.plan.items.map(i=>exBy(i[0]).part))]))}</small>`:`<span class="sub" style="font-size:17px">Rest</span>${cutHere(d.k)?`<small>${esc(cutHere(d.k).name)} removed</small>`:blankOn(d.k)?`<small>${esc(blankOn(d.k).name)} is empty</small>`:restTxt(d.k)?`<small>${esc(restTxt(d.k))}</small>`:''}`}</div>${chev}</button></li>`).join('')}</ul></div>
 ${past.length?`<div class="sec" style="--ins:62px"><h2>Earlier this week</h2><ul>${past.map(d=>`<li><button class="row day past" data-do="day:${d.k}"><span class="w">${DAY3[d.i]}</span>${d.done.length?`<div>${esc(namesOf([...d.done].reverse()))}</div><span class="r">${dayTotals(d.done).min} min</span>`:'<div><span class="sub" style="font-size:17px">Rest</span></div>'}${chev}</button></li>`).join('')}</ul></div>`:''}
 <div class="sec"><h2>Your plan</h2><ul class="group">${p||!Q?kitRow(p?'planSheet:'+p.id:'plans','Plan',p?esc(p.name):'None'):''}${Q?kitRow('planSheet:'+Q.id,p?'Next plan':'Plan',`${esc(planById(Q.id).name)}, ${esc(dateTxt(Q.start))}`):''}${p?kitRow('trainDays','Training days',daysTxt(trainDays())):''}${kitRow('plans','See all plans')}${S.workouts.some(w=>dkey(w.start)<weekStart(todayKey()))?kitRow('past','Past workouts'):''}</ul></div>
 <p class="end">Miss a day and the plan moves along with you. Nothing resets.</p>`}
const restTxt=k=>{const m=restMoved(k);return m?`${m.name} moved to ${whenTxt(m.to)}`:''};
const daysTxt=d=>d.length===7?'Every day':d.length>2&&d.every((x,i)=>!i||x===d[i-1]+1)?`${DAY3[d[0]]} to ${DAY3[d.at(-1)]}`:d.map(x=>d.length>3?DAY3[x][0]:DAY3[x]).join(d.length>3?' ':', ');
/* dated workouts from the earlier version that slipped past */
function missed(){const tk=todayKey(),m=S.sched.filter(x=>x.block&&!x.done&&x.date<tk&&x.date>=addDays(tk,-10)).sort((a,b)=>a.date<b.date?-1:1);return m.length?{n:m.length,first:m[0]}:null}
/* the one suggestion worth making: a lift you're ready to go heavier on */
function tipCard(d){if(!d||!progOn())return '';for(const x of d.items){const o=x[3]||{},it={ex:x[0],rng:o.rng,reps:x[2],step:o.step},h=nextHint(it),ex=exBy(x[0]);if(!h||h.w==null||o.ew||fromW(x[0]))continue;const lw=workSessions(x[0],1)[0],was=lw?Math.max(...lw.map(sh)):0;if(!(h.w>was+.01))continue;
  const st=S.stay&&S.stay[x[0]],an=st&&st.at===lastStart(x[0]);if(an)continue;
  return `<div class="card"><h3>Ready for ${num(h.w)} ${S.unit} on the ${esc(lc1(ex.name))}?</h3><p class="sub">You got all ${repRange(it)[1]} reps on every set ${esc(onDay(lastStart(x[0])))}.</p><div class="pair"><button class="alt" data-do="stay:${esc(x[0])}:${was}">Stay at ${num(was)}</button><button class="go" data-do="heavier:${esc(x[0])}:${h.w}">Go to ${num(h.w)}</button></div></div>`}
 return ''}
/* ---- one day ---- */
function daySheet(k){const tk=todayKey(),ws=dayDone(k),act=S.active&&dkey(S.active.start)===k,d=k>=tk?planOn(k):null,nm=k===tk?'today':k<tk?onDay(keyDate(k).getTime()):whenTxt(k),on=/^[A-Z][a-z]+day$/.test(nm)?'on '+nm:nm;
 if(act)return sheet(wTitle(S.active)+(k===tk?' today':''),`<ul class="th">${S.active.items.map((x,j)=>{const e=exBy(x.ex);return `<li><button class="row${isDone(x)?' dn':''}" data-do="${x.sets.length?`did:${S.active.start}:${j}:${k}`:`how:${esc(x.ex)}:day:${k}`}">${ico(e,x)}<div><b>${esc(e.name)}</b><small>${esc(isDone(x)?didTxt(x):targetLine(itemAsPlan(x)))}</small></div><span class="r">${isDone(x)?'Done':x.sets.length?`${mainSets(x).length} of ${planned(x)}`:''}</span></button></li>`}).join('')}</ul>${doneBelow(ws,k)}<div class="pair">${runningDay()&&!S.active.re?'<button class="alt" data-do="rmNow">Remove</button>':''}<button class="go" data-do="tab:today">Keep training</button></div>`);
 if(ws.length&&(k<tk||!d))return sheet(`${namesOf(ws)} ${on}`,ws.map((w,i)=>`${ws.length>1?`<h3 class="h3">${esc(wTitle(w))}</h3>`:''}<div class="caps" style="margin:2px 0 6px">${ws.length>1&&k===tk&&!w.yoga?`<button class="cap" data-do="reopen:${w.start}">Open it again</button>`:''}<button class="cap" data-do="${w.yoga?'rmWhole':'doneSheet'}:${w.start}">Remove</button></div><p class="sub">${doneLine(w)}</p><ul class="th">${w.items.map((x,j)=>didRow(w,x,j,k)).join('')}</ul>${leftTxt(w)}${w.unote?`<p class="sub nt">${esc(w.unote)}</p>`:''}`).join('')+cardioLines(k)+(k===tk&&ws.length===1&&!ws[0].yoga?`<div class="pair"><button class="alt" data-do="reopen">Open it again</button></div>`:''));
 const cu=k>=tk&&!d&&cutHere(k);if(cu)return sheet(`Rest ${on}`,`<p class="sub">You removed ${esc(lc1(dayTitle(cu.name)))}. Your other workouts keep their days.</p>${cardioLines(k)}<div class="col2"><button class="alt" data-do="uncut:${k}">Put ${esc(lc1(dayTitle(cu.name)))} back</button><button class="alt" data-do="putOn:${k}">Put another workout here</button></div>`);
 const bl=k>=tk&&!d&&blankOn(k);if(bl)return sheet(`Rest ${on}`,`<p class="sub">${esc(dayTitle(bl.name))} has no exercises left, so this is a rest day.</p>${cardioLines(k)}<div class="col2">${bl.id?`<button class="alt" data-do="dayEdit:${bl.id}:${bl.day}">Add exercises to it</button>`:''}<button class="alt" data-do="putOn:${k}">Put another workout here</button></div>`);
 if(!d&&rested(k)){const m=restMoved(k),put=m?`Put ${esc(lc1(dayTitle(m.name)))} back`:`Train ${esc(on)} instead`;return sheet(k<tk?dayWord(k):`Rest ${on}`,k<tk?`<p class="sub" style="padding-bottom:10px">You took this day to rest.</p>${cardioLines(k)}`:`<p class="sub">${m?`${esc(dayTitle(m.name))} moved to ${esc(whenTxt(m.to))}. The others follow in order.`:'Your muscles grow on days like this one.'}</p>${cardioLines(k)}<div class="col2"><button class="alt" data-do="unrest:${k}">${put}</button><button class="alt" data-do="putOn:${k}">Put another workout here</button></div>`)}
 if(!d)return sheet(k<tk?dayWord(k):`Rest ${on}`,k<tk?(cardioLines(k)||'<p class="sub" style="padding-bottom:10px">Nothing logged.</p>'):`<p class="sub">Your muscles grow on days like this one.</p><div class="col2">${S.plan&&planById(S.plan.id)?`<button class="alt" data-do="extra:${k}">Train ${esc(on)} instead</button>`:''}<button class="alt" data-do="putOn:${k}">Put a workout here</button></div>`);
 const own=!!d.planDay;
 sheet(`${d.name} ${on}`,`<div class="caps" style="margin:2px 0 6px"><button class="cap" data-do="skipDay:${k}">${k===tk?'Rest today':'Rest that day'}</button><button class="cap" data-do="cutDay:${k}">Remove</button></div>${isYoga(d)?yogaList(d):`${d.say||d.tip?`<p class="sub">${esc([d.say,d.tip].filter(Boolean).join(' '))}</p>`:''}<ul class="th">${d.items.map((x,j)=>{const e=exBy(x[0]);return `<li><button class="row" data-do="planEdit:${k}:${j}:day">${ico(e,x[3])}<div><b>${esc(e.name)}</b><small>${esc(targetLine(x))}</small></div>${ssTag((x[3]||{}).g)}${chev}</button></li>`}).join('')}${walkRow(d.cardio)}</ul>${goneRow(d)}`}${doneBelow(ws,k)}
 <div class="pair">${k===tk?`<button class="go" data-do="start">Start</button>`:`<button class="alt" data-do="doNow:${k}">Do it today</button>`}</div>`)}
/* under a workout that is planned or under way: what else you finished that day */
const doneBelow=(ws,k)=>ws.length?`<h3 class="h3">Done today</h3>${ws.map(w=>`<p class="sub">${esc(wTitle(w))}. ${doneLine(w)}</p>${w.yoga?'':`<ul class="th">${w.items.map((x,j)=>didRow(w,x,j,k)).join('')}</ul>${leftTxt(w)}`}`).join('')}`:'';
const dayWord=k=>keyDate(k).toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric'});
/* ---- taking out what you have already logged ----
   S.wgone = {start of the workout: when it was removed}; a workout with an exercise taken out carries `ed`, the time of that change.
   Both are only there so an older copy in Google can't bring it back. Versions before 3.2.2 keep them and don't use them. */
const goneW=start=>{S.wgone={...S.wgone,[start]:Date.now()}};
function mergeWorkouts(m,loc,base,wks){const gone={...loc.wgone};for(const k in base.wgone||{})gone[k]=Math.max(gone[k]||0,base.wgone[k]);
 for(const w of [...(loc.workouts||[]),...wks]){const k=String(w.start),q=m.get(k);if(gone[k]>(w.ed||0))continue;if(!q){m.set(k,w);continue}const wins=((w.ed||0)-(q.ed||0)||(w.end||0)-(q.end||0))>0;m.set(k,wins?keepMore(w,q):keepMore(q,w))}return gone}
/* a finished workout goes. Today's also comes off the plan, like a planned one: today is free, the next one keeps its day, and it can be put back */
function removeDone(w){const k=dkey(w.start),p=S.plan&&planById(S.plan.id),pd=p&&(w.planDays||[]).find(x=>x.id===p.id),d=w.sched&&S.sched.find(x=>x.id===w.sched),n=p?p.days.length:0;S.workouts=S.workouts.filter(x=>x!==w);goneW(w.start);
 if(k===todayKey()){if(d)noteCut(k,[{name:d.name,s:d.id,...(d.planDay||{})}]);else if(pd&&p.days[pd.day]&&isTrain(k)&&(S.plan.next||0)%n===(pd.day+1)%n){S.plan.next=pd.day;noteCut(k,[{name:p.days[pd.day].name,id:p.id,day:pd.day}])}}
 rebuildPB();save()}
function dropDone(w,j){if(w.items.length<2)return removeDone(w);setGone(w,w.items.splice(j,1)[0].sets);w.ed=Date.now();rebuildPB();save()}
const doneSheet=start=>{const w=S.workouts.find(x=>x.start===+start);if(!w)return hide();sheet('What should go?',`<p class="sub">From ${esc(lc1(dayTitle(wTitle(w))))}, ${esc(dateTxt(dkey(w.start)))}. Your best sets and progress follow.</p><ul class="th">${w.items.map((x,j)=>{const e=exBy(x.ex);return `<li><div class="row"><span class="nm">${ico(e,x)}<div><b>${esc(e.name)}</b><small>${esc(sumSets(x,e))}</small></div></span><button class="cap" data-do="rmDone:${w.start}:${j}" aria-label="Remove ${esc(e.name)}">Remove</button></div></li>`}).join('')}</ul><div class="pair"><button class="alt" data-do="rmWhole:${w.start}">Remove the whole workout</button></div>`,U.tab==='today'?null:{go:()=>daySheet(dkey(w.start))})};
/* which copy of a plan is the latest: each of your own plans carries `ed`, the time it was last changed, set here when anything is saved.
   Deleting one leaves a note in S.gone, {id:time}, so an older copy in Google can't bring it back; undoing the delete, or opening a
   backup that has the plan, counts as a newer change and does. Versions before 3.1.1 keep both fields and don't use them. */
let planSeen={};const planTxt=p=>JSON.stringify({...p,ed:0}),seePlans=()=>{planSeen=Object.fromEntries(S.plans.map(p=>[p.id,planTxt(p)]))};
function markPlans(){for(const p of S.plans)if(planSeen[p.id]!==planTxt(p))p.ed=Date.now();seePlans()}
/* two copies of your data come together: for each plan the latest change wins; with no times to go by, the copy saved last does */
function mergePlans(loc,base,newer){const m=new Map(),gone={...loc.gone},following=((newer.plan!==undefined?newer.plan:loc.plan)||{}).id;for(const k in base.gone||{})gone[k]=Math.max(gone[k]||0,base.gone[k]);
 for(const p of loc.plans||[])m.set(p.id,p);for(const p of base.plans||[]){const q=m.get(p.id);if(!q||((p.ed||0)-(q.ed||0)||(newer===base?1:-1))>0)m.set(p.id,p)}
 const plans=[...m.values()].filter(p=>!(gone[p.id]>(p.ed||0))||p.id===following||p.id===(newer.queue||{}).id);   // the plan you follow is never taken away
 return Object.keys(gone).length?{plans,gone}:{plans}}
/* changing a ready-made plan makes your own copy first and follows that */
function ownPlan(id){let p=planById(id);if(S.plans.includes(p))return p;const c={...JSON.parse(JSON.stringify(p)),id:'p'+nid(),name:S.plans.some(x=>x.name===p.name)?p.name+' (yours)':p.name};delete c.lvl;S.plans.push(c);if(S.plan&&S.plan.id===id)S.plan.id=c.id;if(S.active)(S.active.planDays||[]).forEach(x=>{if(x.id===id)x.id=c.id});if(S.edit)S.edit=Object.fromEntries(Object.entries(S.edit).map(([q,e])=>e.id===id?[q.replace(`|${id}|`,`|${c.id}|`),{...e,id:c.id}]:[q,e]));S.workouts.filter(w=>dkey(w.start)>=weekStart(todayKey())).forEach(w=>(w.planDays||[]).forEach(x=>{if(x.id===id)x.id=c.id}));S.sched.forEach(x=>{if(!x.done&&x.planDay&&x.planDay.id===id)x.planDay.id=c.id});for(const x of Object.values(S.cut||{}).flatMap(y=>y.items))if(x.id===id&&!x.used)x.id=c.id;if(S.queue&&S.queue.id===id)S.queue={...S.queue,id:c.id};if(S.wuPref[id])S.wuPref[c.id]=S.wuPref[id];return c}
/* ---- plans ---- */
const planRow=p=>`<li><button class="row" data-do="planSheet:${esc(p.id)}"><div><b>${esc(p.name)}</b><small>${esc(String(p.per||many(p.days.length,'day')).split(' · ')[0].replace('–',' to '))}${p.goal?`, ${esc(p.goal[0].toLowerCase()+p.goal.slice(1))}`:''}</small></div>${S.plan&&S.plan.id===p.id?'<span class="r">Yours</span>':queued()&&S.queue.id===p.id?`<span class="r">From ${esc(dateTxt(S.queue.start))}</span>`:''}${chev}</button></li>`;
const plansSheet=()=>sheet('Plans',`${S.plans.length?`<h3 class="h3">Yours</h3><ul>${S.plans.map(planRow).join('')}</ul>`:''}<h3 class="h3">Ready-made</h3><ul>${PLANS.map(planRow).join('')}</ul><div class="pair"><button class="alt" data-do="newPlan">Make your own</button></div>`);
function planSheet(id){const p=planById(id);if(!p)return plansSheet();const on=S.plan&&S.plan.id===id,mine=S.plans.includes(p),Q=queued()&&S.queue.id===id&&S.queue,nd=on&&nextDay();
 sheet(p.name,`<p class="sub">${esc(p.about||'')}</p>${mine?`<label class="fld">Name<input data-in="planName:${id}" value="${esc(p.name)}" maxlength="40"></label>`:''}<ul style="margin-top:8px">${p.days.map((d,i)=>`<li><button class="row" data-do="dayEdit:${id}:${i}"><div><b>${esc(d.name)}</b><small>${esc(d.items.slice(0,3).map(x=>lc1(exBy(x[0]).name)).join(', ').replace(/^./,c=>c.toUpperCase()))}${d.items.length>3?` and ${d.items.length-3} more`:d.items.length?'':isYoga(d)?`About ${yogaMins(d)} minutes of guided stretching`:'Empty so far'}${d.cardio&&d.cardio[1]>=30?`, then a ${d.cardio[1]}-minute walk`:''}</small></div>${on&&(nd&&nd.planDay&&nd.planDay.id===id?nd.planDay.day:(S.plan.next||0)%p.days.length)===i?'<span class="r">Next</span>':''}${chev}</button></li>`).join('')}${mine?`<li><button class="row add" data-do="addDay:${id}"><i class="pl">${plus_}</i><div>Add a day</div></button></li>`:''}</ul>
 <ul class="group" style="margin-top:16px"><li><button class="row" role="switch" aria-checked="${!!wuPref(id).w}" data-do="wuPref:${id}:w"><div>Warm-up before each day</div><span class="sw"></span></button></li><li><button class="row" role="switch" aria-checked="${!!wuPref(id).c}" data-do="wuPref:${id}:c"><div>Cool-down after</div><span class="sw"></span></button></li></ul>
 <div class="pair">${mine&&!on&&!Q?`<button class="alt" data-do="delPlan:${id}">Delete</button>`:''}${Q?`<button class="alt" data-do="unqueue">Don’t start it</button><button class="go" data-do="when:${id}">Change the start</button>`:on?`<button class="alt" data-do="unfollow">Stop following</button>`:`<button class="go" data-do="when:${id}">Follow this plan</button>`}</div>`,{go:plansSheet})}
function dayEdit(id,i){const p=planById(id),d=p.days[i],mine=S.plans.includes(p);
 sheet(d.name,`${mine?`<label class="fld">Name<input data-in="dayName:${id}:${i}" value="${esc(d.name)}" maxlength="40"></label>`:`<p class="sub">${esc(d.focus||'')}</p>`}${isYoga(d)?yogaList(d):`<ul class="th">${d.items.map((x,j)=>{const e=exBy(x[0]);return `<li><button class="row" data-do="itemEdit:${id}:${i}:${j}">${ico(e,x[3])}<div><b>${esc(e.name)}</b><small>${many(x[1],'set')} of ${esc(rngTxt(x,e))}</small></div>${ssTag((x[3]||{}).g)}${chev}</button></li>`}).join('')}<li><button class="row add" data-do="pickFor:${id}:${i}"><i class="pl">${plus_}</i><div>Add an exercise</div></button></li>${walkRow(d.cardio)}</ul>`}<div class="pair">${mine&&p.days.length>1?`<button class="alt" data-do="rmDay:${id}:${i}">Remove day</button>`:''}<button class="${S.active?'alt':'go'}" data-do="${S.active?'tab:today':`trainDay:${id}:${i}`}">${S.active?'Back to the workout':isYoga(d)?'Do it today':'Train this today'}</button></div>`,{go:()=>planSheet(id)})}
function itemEdit(id,i,j){const p=planById(id),x=p.days[i].items[j],e=exBy(x[0]),o=x[3]||{},hold=e.kind==='hold',part=S.cfg.restPart&&S.cfg.restPart[e.part],rs=o.rest!=null?o.rest:part!=null?part:restFor(e),row=(n,v,k,by,l)=>`<li><div class="row"><div>${n}</div><span class="r">${v}</span>${stp(`it:${id}:${i}:${j}:${k}:${-by}`,`it:${id}:${i}:${j}:${k}:${by}`,l)}</div></li>`;
 sheet(e.name,`<ul>${row('Sets',x[1],'sets',1,'sets')}${row(hold?'Seconds':'Reps',esc(rngTxt(x,e)),'reps',hold?5:1,'reps')}${row('Rest',fmt(rs),'rest',15,'rest')}</ul><div class="pair"><button class="alt" data-do="rmItem:${id}:${i}:${j}">Remove</button><button class="alt" data-do="swapPlan:${id}:${i}:${j}">Swap</button><button class="alt" data-do="how:${esc(e.id)}:item:${id}:${i}:${j}">How to</button></div>${j?`<div class="pair" style="margin-top:10px"><button class="alt" data-do="upItem:${id}:${i}:${j}">Move it earlier</button></div>`:''}`,{go:()=>dayEdit(id,i)})}
const dateTxt=k=>keyDate(k).toLocaleDateString('en',{month:'short',day:'numeric'});
/* following a plan: when it starts and which days it falls on. The answers wait in U.when until the button */
const planDaysOf=p=>S.cfg.days&&S.cfg.days.length===perWeek(p)?S.cfg.days:DEFDAYS[perWeek(p)];
function when(id){const p=planById(id),Q=queued()&&S.queue.id===id&&S.queue;U.when={id,k:Q?Q.start:todayKey(),days:[...(Q?Q.days:planDaysOf(p))]};whenSheet()}
const firstOn=w=>{let k=w.k;while(!w.days.includes(wdOf(k)))k=addDays(k,1);return k};
function whenSheet(){const w=U.when,p=planById(w.id),tk=todayKey(),mon=addDays(weekStart(tk),7),o=[[tk,'Today'],[addDays(tk,1),'Tomorrow']];if(mon!==o[1][0])o.push([mon,'Monday']);const other=!o.some(x=>x[0]===w.k),cur=S.plan&&S.plan.id!==w.id&&planById(S.plan.id),f=firstOn(w),n=p.days.length;
 sheet('When do you start?',`<p class="sub">${esc(p.name)} has ${many(n,'workout')}. They fall on the days you pick, in order.${p.ramp?` The first two weeks are lighter${p.ramp[0].on&&w.days.length>5?`, with ${p.ramp[0].on.length} days, then ${p.ramp[1].on.length}`:', with fewer sets'}.`:''}</p><h3 class="h3">Start</h3><div class="chips">${o.map(([k,l])=>`<button data-do="whenK:${k}" aria-pressed="${k===w.k}">${l}</button>`).join('')}<label class="${other?'on':''}">${other?esc(dateTxt(w.k)):'Another day'}<input type="date" id="wd" min="${tk}" value="${w.k}" aria-label="Another start day"></label></div>
 <h3 class="h3">On these days</h3><div class="dd">${DAY3.map((d,i)=>`<button data-do="whenD:${i}" aria-label="${FULLD[i]}" aria-pressed="${w.days.includes(i)}">${d[0]}</button>`).join('')}</div>
 <p class="sub" style="margin-top:16px">${w.days.includes(wdOf(w.k))?'':`${FULLD[wdOf(w.k)]} isn’t one of these days. `}First up: ${esc(dayTitle(p.days[0].name))}, ${esc(whenTxt(f))}.${cur?w.k>tk?` ${esc(cur.name)} carries on until then.`:` It takes over from ${esc(cur.name)}.`:''}</p><div class="pair"><button class="go" data-do="whenGo">${w.k===tk?'Start today':`Start ${esc(/^[A-Z]/.test(whenTxt(w.k))?'on '+whenTxt(w.k):whenTxt(w.k))}`}</button></div>`,{go:()=>planSheet(w.id)})}
const trainSheet=()=>{const t=trainDays(),p=S.plan&&planById(S.plan.id);sheet('Training days',`<p class="sub">${p?`${esc(p.name)} has ${many(p.days.length,'workout')}. They fall on these days, in order.`:'Your workouts fall on these days.'}</p><div class="dd">${DAY3.map((d,i)=>`<button data-do="td:${i}" aria-label="${FULLD[i]}" aria-pressed="${t.includes(i)}">${d[0]}</button>`).join('')}</div><h3 class="h3">Reminders</h3><div class="seg">${Object.entries(TIMES).map(([k,v])=>`<button data-do="tt:${k}" aria-pressed="${(S.cfg.time||'eve')===k}">${v[0]}</button>`).join('')}</div><p class="sub">${TIMES[S.cfg.time||'eve'][1]}, with an alert half an hour before. Your phone’s own calendar does the reminding.</p><div class="pair"><button class="alt" data-do="ics">Put them in my calendar</button></div>`)};
const TIMES={morn:['Morning','7 am',7,0],noon:['Midday','12:30 pm',12,30],eve:['Evening','6:30 pm',18,30]};
/* training days as repeating calendar events, 12 weeks long */
function ics(){const T=TIMES[S.cfg.time||'eve'],d=trainDays();if(!d.length)return;let f=todayKey();while(!d.includes(wdOf(f))||(f===todayKey()&&new Date().getHours()>=T[2]))f=addDays(f,1);const z=n=>String(n).padStart(2,'0'),D=f.replace(/-/g,''),mins=S.cfg.len||60,e=T[2]*60+T[3]+mins,BY=['MO','TU','WE','TH','FR','SA','SU'];
 dl('repkit-training.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//RepKit//EN','BEGIN:VEVENT',`UID:repkit-${nid()}@repkit`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART:${D}T${z(T[2])}${z(T[3])}00`,`DTEND:${D}T${z(Math.floor(e/60))}${z(e%60)}00`,`RRULE:FREQ=WEEKLY;BYDAY=${d.map(i=>BY[i]).join(',')};COUNT=${d.length*12}`,'SUMMARY:Training','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Training in half an hour','TRIGGER:-PT30M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'),'text/calendar')}
