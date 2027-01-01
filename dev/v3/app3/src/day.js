/* ===== One day, all of it (3.14.0) =====
   He added a wrist exercise after Pull day, and Pull dropped out of sight: the extra one was saved as a second workout, and Today only showed the newest.
   Two things changed:
   1. An exercise you add once a workout is finished joins that workout. It opens again, nothing in it is touched, and it closes again by itself.
   2. Every workout you finished today has its own red bar with a tick on Today, near the top, also while you do another one. A tap opens what you did in it.
      Days that were split in two before this version show the same way. Nothing in the saved data is joined or rewritten for that.
   Saved with a workout that was opened again, all optional and ignored by older versions:
   - w.re  = when it was last opened again (since 3.8.0), w.re1 = the first time
   - w.was = when it had ended before that, only while it is open. w.gap = the minutes in between, in ms: they don't count as training
   - w.past = 1 while it is open: your plan has already moved past this one, so it stays where it is */

/* the finished workouts of a date, in the order you did them */
const dayDone=k=>S.workouts.filter(w=>dkey(w.start)===k).sort((a,b)=>a.start-b.start);
/* exercises you picked yourself, with no name of their own: they never lend their name to a day that has a real workout in it */
const loose=w=>!w.yoga&&!(w.planDays||[]).length&&!w.sched&&(!!w.autoName||!w.name||w.name==='Workout');
/* the workout the finished page is about, and the one "Not finished" opens: the last real one */
const mainOf=ws=>{const l=ws.filter(w=>!w.yoga);return l.filter(w=>!loose(w)).at(-1)||l.at(-1)||ws.at(-1)||null};
const doneToday=()=>mainOf(dayDone(todayKey()));
/* "Pull", "Pull and Legs" */
const namesOf=ws=>{const l=ws.some(w=>!loose(w))?ws.filter(w=>!loose(w)):ws,n=[...new Set(l.map(wTitle))];return n.length>1?`${n.slice(0,-1).join(', ')} and ${n.at(-1)}`:n[0]||''};
const minsOf=w=>Math.max(1,Math.round((w.end-w.start-(w.gap||0))/6e4));

/* ---- opening a finished workout again ----
   It only takes the plan back a step when it was the plan's last one. Every exercise in it counts as complete, so nothing in it asks for more sets */
function openUp(w){if(!w||w.yoga||S.active)return false;S.workouts=S.workouts.filter(x=>x!==w);w.was=w.end;delete w.end;w.items.forEach(i=>{i.done=true;i.doneAt=i.doneAt||w.start});
 const p=S.plan&&planById(S.plan.id),pd=(w.planDays||[]).filter(x=>p&&x.id===p.id),n=p?p.days.length:1,d=pd.length?Math.max(...pd.map(x=>x.day)):0;delete w.past;
 if(pd.length){if((S.plan.next||0)%n===(d+1)%n)S.plan.next=d;else w.past=1}
 w.re=Date.now();w.re1=w.re1||w.re;S.active=w;U.bars={};UI.cur=w.items.length-1;U.rest=null;U.last=null;U.grid=[];return true}
/* open today's finished workout again to add or fix a set */
function reopen(w=doneToday()){if(!openUp(w))return;rebuildPB();save();load();keepUI();today()}
/* closed again (`w` is the finished one): the time it lay finished isn't training, and with no new set neither is the time it was open.
   Its end always comes after w.re, which is how every version tells that it was closed since */
function closeUp(w){if(w.was!=null){const more=setTimes(w).some(t=>t>w.re);w.end=Math.max(w.end,w.re+1);w.gap=(w.gap||0)+Math.max(0,(more?w.re:w.end)-w.was);delete w.was}delete w.past}
/* the workout of today an added exercise joins: the one that already has it, else the last real one */
const joinTo=id=>{const l=dayDone(todayKey()).filter(w=>!w.yoga);return l.filter(w=>w.items.some(x=>x.ex===id)).at(-1)||mainOf(l)};
/* what was in it before it was opened again, and is still complete */
const before=(A,y)=>!!A.re&&isDone(y)&&y.sets.length>0&&y.sets.every(s=>(s.t||0)<=A.re);

/* ---- two copies of the same finished workout (two phones, or Google and this one) ----
   The latest one wins, as always. If the other was opened again and got sets this one doesn't have, they come along: before, they were lost.
   A set you removed is noted in w.rm and stays away */
function keepMore(a,b){const since=b.re1||b.re;if(!since)return a;const add={items:b.items.map(i=>({...i,sets:i.sets.filter(s=>s.t>=since)}))};if(!setsMore(a,add).length)return a;
 const rm=[...new Set([...(a.rm||[]),...(b.rm||[])])],o=joinSets(rm.length?{...a,rm}:a,add);o.items=o.items.filter(i=>i.sets.length);if(o===a)return a;
 o.re=Math.max(a.re||0,b.re||0);o.re1=Math.min(a.re1||since,since);if(b.end&&a.end){o.ed=Math.max(a.ed||0,b.ed||0)+1;if(b.end>a.end){o.end=b.end;if(b.gap)o.gap=b.gap}}
 if(o.left)o.left=o.left.filter(x=>!o.items.some(i=>i.ex===x.ex));return o}
/* the workout you're in on one copy, already finished on the other, and it can't stay open: every set of both, the latest copy leading */
function bothOf(q,w){const[a,b]=(w.ed||0)>(q.ed||0)?[w,q]:[q,w],rm=[...new Set([...(a.rm||[]),...(b.rm||[])])],o=joinSets(rm.length?{...a,rm}:a,b);if(!setsMore(a,b).length)return a;o.items=o.items.filter(i=>i.sets.length);o.ed=Math.max(a.ed||0,b.ed||0)+1;if(b.end>o.end){o.end=b.end;if(b.gap)o.gap=b.gap}return o}
/* a backup file saved in the middle of a workout: what was logged in it comes back too, as a finished one */
const backW=d=>{let l=[];try{if(d.active&&d.active.start&&Array.isArray(d.active.items))l=filed(d.active)}catch(e){}return [...d.workouts.filter(w=>w&&w.start&&Array.isArray(w.items)),...l.filter(w=>!d.workouts.some(x=>x&&x.start===w.start))]};
/* and one you have here already gets the sets it was opened again for */
const backMore=l=>{let n=0;for(const w of l)if(w.end){const i=S.workouts.findIndex(x=>x.start===w.start);if(i<0)continue;const o=keepMore(S.workouts[i],w);if(o!==S.workouts[i]){S.workouts[i]={...o,ed:Date.now()};n++}}return n};

/* ---- the red bars. Red and a tick are his choice for "completed" here; in the week above, red stays "today" ----
   Which ones are open is only remembered while the app is: U.bars = {start of the workout: true or false} */
const barHtml=(key,name,sub,body,open)=>{open=(U.bars||{})[key]??open;return `<li class="dbar"><button data-do="bar:${key}" aria-expanded="${!!open}" aria-label="${esc(name)}, completed, ${esc(sub)}"><svg class="dt" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12"/><path d="M8.200 13.500l3.300 3.300 6.400-7.200"/></svg><b>${esc(name)}</b><small>${esc(sub).replace(/^(.*?, )/,'<span>$1</span>')}</small>${chev}</button><div${open?'':' hidden'}>${body}</div></li>`};
function toggleBar(key){const b=$(`[data-do="bar:${key}"]`);if(!b)return;const o=b.getAttribute('aria-expanded')!=='true';U.bars={...U.bars,[key]:o};b.setAttribute('aria-expanded',o);b.nextElementSibling.hidden=!o}
/* one finished workout. `solo`: the only one of the day, which "Not finished" at the foot of the page opens again */
const doneBar=(w,solo)=>{const key=starKey(w.items),o=dayTotals([w]);
 return barHtml(w.start,dayTitle(wTitle(w)),w.yoga?many(w.yoga.mins,'minute'):`${ofN(o.ex,o.exAll,'exercise')}, ${ofN(o.sets,o.setsAll,'set')}`,
  `${key?`<p class="sub">${key}</p>`:''}${w.items.length?`<ul class="th">${w.items.map((x,j)=>didRow(w,x,j)).join('')}</ul>`:''}${leftTxt(w)}<div class="caps">${solo||w.yoga||S.active?'':`<button class="cap" data-do="reopen:${w.start}">Open it again</button>`}<button class="cap" data-do="${w.yoga?'rmWhole':'doneSheet'}:${w.start}">Remove</button></div>`,false)};
const barsOf=l=>l.length?`<ul class="dbars">${l.join('')}</ul>`:'';
/* while you train: today's finished workouts, and the finished part of the one you opened again. `row` draws its exercises, as under Done */
const barsNow=(A,had,row)=>{const l=dayDone(todayKey()).map(w=>doneBar(w)),b=had.filter(([y])=>before(A,y));
 if(b.length)l.push(barHtml('now',dayTitle(wTitle(A)),`${many(b.length,'exercise')}, ${many(b.reduce((a,[y])=>a+mainSets(y).length,0),'set')}`,`<ul class="th">${b.map(row).join('')}</ul>`,false));return barsOf(l)};
