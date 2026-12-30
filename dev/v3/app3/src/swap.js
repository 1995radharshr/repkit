/* ===== Swap: another exercise in the same place (3.8.0: from any muscle group) =====
   One list for all three places you can swap: during a workout, a planned exercise, and a day of your plan.
   It opens on the same muscle, closest first; the row of muscles on top shows the others. */
const like=(ex,skip)=>allEx().filter(e=>e.part===ex.part&&e.id!==ex.id&&!skip.has(e.id)&&(e.kind===ex.kind||(e.kind!=='hold'&&ex.kind!=='hold'))).sort((a,b)=>(b.pat===ex.pat)-(a.pat===ex.pat)||(b.pri===ex.pri)-(a.pri===ex.pri)||a.lvl-b.lvl||a.name.localeCompare(b.name));
/* one muscle's exercises: its own muscle by likeness, with what is done another way (holds) last; any other muscle as in the library, the ones you do first */
function swapFor(p){const {ex,skip,n}=U.sw,all=allEx().filter(e=>e.part===p&&e.id!==ex.id&&!skip.has(e.id)&&(!n||(e.kind==='hold')===(ex.kind==='hold'))).sort((a,b)=>(PB[b.id]?1:0)-(PB[a.id]?1:0)||(a.kind==="hold")-(b.kind==="hold")||(a.lvl||9)-(b.lvl||9)||a.name.localeCompare(b.name));if(p!==ex.part)return all;const l=like(ex,skip);return[...l,...all.filter(e=>!l.includes(e))]}
const swapRows=p=>`<p class="sub">${U.sw.n?`Your ${many(U.sw.n,'set')} move${U.sw.n===1?'s':''} along, just as logged.`:p===U.sw.ex.part?'These work the same muscles, closest first.':'Reps and weight will fit the new exercise.'}</p><ul class="th">${swapFor(p).map(e=>`<li><button class="row" data-do="${U.sw.cb}:${esc(e.id)}">${ico(e)}<div><b>${esc(e.name)}</b><small>${esc(e.pri||e.part)}</small></div>${chev}</button></li>`).join('')}</ul>`;
/* `n`: the sets that move along (swapDone below). Then only exercises that count the same way are offered: reps for reps, seconds for seconds */
function swapList(ex,skip,cb,back,n=0){U.sw={ex,skip,cb,n};sheet(`Swap ${lc1(ex.name)}`,`<div class="mus sg" role="group" aria-label="Muscles">${[ex.part,...PARTS.filter(p=>p!==ex.part)].filter(p=>!n||swapFor(p).length).map((p,i)=>`<button data-do="swapPart:${esc(p)}" aria-pressed="${!i}">${esc(p)}</button>`).join('')}</div><div id="sl">${swapRows(ex.part)}</div>`,back)}
/* only the list changes, so the row of muscles stays where your thumb left it */
function swapPart(p){if(!U.sw||!$('#sl'))return;$('#sl').innerHTML=swapRows(p);all('.mus.sg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='swapPart:'+p));$('.in').scrollTop=0}

/* ---- what the new exercise starts with ----
   The numbers it already has: from the plan you follow, else as you did it last. null when it is new to you */
function ownNums(id){const p=S.plan&&planById(S.plan.id),y=p&&p.days.flatMap(d=>d.items||[]).find(y=>y[0]===id);if(y)return{reps:y[2],...y[3]};
 for(const w of S.workouts){const i=w.items.find(x=>x.ex===id&&x.sets.length);if(i)return{reps:i.reps,rng:i.rng,step:i.step}}return null}
/* old = the place it goes into: {ex, reps, rng, g, rest}. Same muscle: the reps you had planned stay, as long as they make sense for it.
   Another muscle, or a hold for a lift: its own reps, or the usual ones for it. Its place in a superset always stays; a rest time set for
   the old exercise only with the same muscle or in a superset. Weight, notes and top or drop set never come from the old one:
   the weight follows from its own history, and how you do its sets is remembered for each exercise (S.style) */
function fitTo(old,id){const e=exBy(id),was=exBy(old.ex),same=e.part===was.part,hold=e.kind==='hold',n=ownNums(id)||{},o={};let reps,rng;
 if(same&&hold===(was.kind==='hold')){reps=!hold&&old.reps>30?10:old.reps;if(e.kind===was.kind)rng=old.rng}else{reps=n.reps;rng=n.rng}
 if(rng&&/leg|side/.test(rng)&&e.sides!=='each')rng=rng.replace(/\s*(per|a)\s.*$/,'');
 if(old.g)o.g=old.g;if(rng)o.rng=rng;if(old.rest!=null&&(same||old.g))o.rest=old.rest;for(const k of ['step','w','note'])if(n[k]!=null)o[k]=n[k];
 return{same,reps:reps||(hold?e.hold||30:e.def||S.cfg.reps),o}}
/* the same place in the plan with another exercise in it */
const swapItem=(x,id)=>{const f=fitTo({ex:x[0],reps:x[2],rng:(x[3]||{}).rng,g:(x[3]||{}).g,rest:(x[3]||{}).rest},id);return[id,x[1],f.reps,f.o]};
/* in the workout you're in. Sets you logged stay where they are, and the new exercise comes right after them: with the sets that were left
   for the same muscle, with all of them for another */
function swapNow(i,id){const A=S.active,it=A.items[i];snapshot(`${exBy(id).name} is in`);stopCount();U.rest=null;cancelDrop(it);const f=fitTo(it,id),{w:w0,...o}=f.o,did=it.sets.length,n={ex:id,sets:[],target:did&&f.same?Math.max(1,targetOf(it)-did):planned(it),reps:f.reps,...o,...(w0!=null?{w0}:{})};
 if(did){it.target=did;it.done=true;it.doneAt=Date.now();A.items.splice(++i,0,n)}else A.items[i]=n;UI.cur=i;rebuildPB();save();hide();load();keepUI();today();$('#p-today').scrollTop=0}
/* ---- an exercise you did, changed to another one (3.12.0) ----
   For when you did something else than the plan said, or logged under the wrong name. Every set stays exactly as you logged it: weight, reps, time,
   warm-up, drop and red star. It only carries the other exercise's name from now on, so bests, black stars, progress, going heavier, the day's summary
   and the spreadsheet follow by themselves: they are all worked out from the sets.
   `w` is the workout you're in or a finished one, `j` the exercise in it. A finished one gets `ed`, so an older copy in Google can't change it back */
const swapDoneList=(w,j,cb,back)=>swapList(exBy(w.items[j].ex),new Set(w.items.map(x=>x.ex)),cb,back,mainSets(w.items[j]).length);
function swapDone(w,j,id){const A=S.active,it=w&&w.items[j],e=exBy(id);if(!it||!it.sets.length||w.items.some(x=>x.ex===id))return hide();
 const was=exBy(it.ex),n=ownNums(id)||{},cur=w===A&&j===UI.cur,num_=mainSets(it).length;snapshot(`${e.name}, ${many(num_,'set')} kept`);if(cur)stopCount();
 it.ex=id;for(const k of ['step','note','w0','ew','way','rows'])delete it[k];                      // what belonged to the old one: its weight steps, the plan's words, a weight set for that day
 if(n.step)it.step=n.step;if(n.note)it.note=n.note;if(n.w!=null)it.w0=n.w;if(it.rng&&/leg|side/.test(it.rng)&&e.sides!=='each')it.rng=it.rng.replace(/\s*(per|a)\s.*$/,'');
 if(e.part!==was.part&&!it.g)delete it.rest;
 if(w.left)w.left=w.left.filter(x=>x.ex!==id);                                                    // it was planned and "left out": now it is done
 if(w!==A)w.ed=Date.now();rebuildPB();save();hide();if(cur&&!U.rest)load();if(w===A)keepUI();redraw()}
