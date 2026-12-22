/* ================= TODAY: the workout page (RepKit 2.0, "plan, then drill in") =================
   Built from the Dec 2026 research (see /mnt/project-files/repkit/design-brief.md):
   - Open on the answer: today's plan day fills the screen, with one Start button.
   - Before you start you can see the whole session: how long, which muscles it works and whether they
     have recovered (the recovery-map idea), and the exercises in their superset pairs (A1, A2...).
   - The week is a ring you fill on any days you like. Missing a day or a week never resets anything.
   - Everything else (calendar, records, charts) lives on the Progress tab. */
function todayPick(){const tk=todayKey(),fp=S.plan&&planById(S.plan.id),tsd=todaySets();
  const sc=S.sched.find(x=>x.date===tk&&!x.done);
  if(sc)return {kind:'sched',name:sc.name,items:sc.items,sub:sc.block?`${sc.blockName||'Plan'} · day ${(sc.planDay?.day??0)+1} of ${blockOf(sc.block).length}`:'Scheduled for today',act:`data-act="startsched" data-id="${sc.id}"`};
  if(fp){const di=S.plan.next%fp.days.length,nd=fp.days[di];if(!tsd.days.has(fp.id+':'+di))return {kind:'plan',name:nd.name,focus:nd.focus,items:nd.items,sub:`Day ${di+1} of ${fp.days.length}`,act:`data-act="addday" data-p="${esc(fp.id)}" data-d="${di}"`}}
  return null}
/* rough length of a workout: about 2.5 minutes per set, including rest */
const estMins=items=>Math.max(10,Math.round(items.reduce((a,i)=>a+(i[1]||defSets()),0)*2.5/5)*5);
const STAMPMARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* the app's own body drawing, with today's muscles in the accent colour */
function bodyFig(view,hot){const parts=view==='front'?FRONT:BACK;
  return `<svg class="bfig" viewBox="22 6 156 414" aria-hidden="true"><g class="bsil"><ellipse cx="100" cy="32" rx="16" ry="20"/><path d="M92 48 C92 54 90 58 88 64 L112 64 C110 58 108 54 108 48 Z"/><path d="${SIL_L}"/>${mir(SIL_L)}</g>${parts.map(([p,d])=>`<g class="${hot.includes(p)?'bhot':'bm'}"><path d="${d}"/>${mir(d)}</g>`).join('')}</svg>`}
/* muscles a list of exercises works, each with whether it has recovered since you last trained it */
function muscleCard(ids){const hot=[...new Set(ids.map(id=>exBy(id)?.part).filter(Boolean))],info=recoverInfo();
  const st=p=>{const i=info[p];return !i||i.st==='fresh'||i.st==='ready'?'Ready':i.h<1?'Ready soon':`${Math.round(i.pct)}% recovered`};
  const allOk=hot.every(p=>st(p)==='Ready');
  return `<div class="ov-mus"><div class="ov-figs">${bodyFig('front',hot)}${bodyFig('back',hot)}</div><div class="sp"><div class="t13 m">${allOk?'Muscles today, all recovered':'Muscles today'}</div>${hot.slice(0,5).map(p=>`<div class="ov-mr"><i></i><span class="sp">${esc(p)}</span><span class="t13 m">${esc(st(p))}</span></div>`).join('')}</div></div>`}
/* plan items grouped the way the plan is written: superset pairs together, the rest one by one */
function groupItems(items){const out=[];items.forEach((x,i)=>{const g=x.g!=null?x.g:(x[3]&&x[3].g)||'',L=g?g[0]:'';const last=out[out.length-1];
  if(L&&last&&last.L===L)last.list.push([x,i]);else out.push({L,list:[[x,i]]})});return out}
const grpLabel=gr=>gr.L?(gr.list.length>1?`Superset ${gr.L}`:gr.L==='C'?'Finisher':`Block ${gr.L}`):'';
function vPlanList(items){return groupItems(items).map(gr=>`${gr.L?`<div class="ov-gl"><span>${esc(grpLabel(gr))}</span>${gr.list.length>1?'<span>No rest between</span>':''}</div>`:''}<div class="ov-card">${gr.list.map(([x])=>{const ex=exBy(x[0]),o=x[3]||{},prev=prevSets(x[0]),p=prev[0],lv=liftLevel(x[0]);
  return `<button class="ov-ex" data-act="info" data-id="${esc(ex.id)}"><span class="ov-tag">${esc(o.g||'')}</span>${thumb(ex)}<span class="sp"><b>${esc(ex.name)}</b><span class="t15 m">${x[1]||defSets()} × ${esc(o.rng||(ex.kind==='hold'?(x[2]||ex.hold)+' s':(x[2]||S.cfg.reps)))}${p?` · ${esc(prevTxt(p,ex))}`:''}</span></span>${lv>1?`<span class="ov-lv">Level ${lv}</span>`:''}</button>`}).join('')}</div>`).join('')}
/* the week as a ring: fills on any days you train, toward your own goal; nothing resets */
function weekStrip(){const tk=todayKey(),ws=weekStart(tk),days=trainedDays(),g=weekGoal(),n=[...days].filter(k=>k>=ws&&k<=addDays(ws,6)).length,f=Math.min(1,n/g),C=2*Math.PI*40;
  const cells=Array.from({length:7},(_,i)=>{const k=addDays(ws,i),on=days.has(k);return `<button class="wk${on?' on':''}${k===tk?' tod':''}" data-act="wkday" data-k="${k}" aria-label="${esc(dayName(k))}${on?', trained':''}">${esc(keyDate(k).toLocaleDateString(undefined,{weekday:'narrow'}))}</button>`}).join('');
  const left=Math.max(0,g-n);
  return `<section class="ov-ring"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" class="rb"/><circle cx="48" cy="48" r="40" class="rf" stroke-dasharray="${(f*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 48 48)"/></svg><div class="rnum num">${n}<small>of ${g}</small></div>
   <div class="sp"><div class="t17 w6">${n>=g?'Week done':'This week'}</div><div class="t15 m">${n>=g?'Ring filled. Anything more is a bonus.':`Any ${left} more day${left>1?'s':''} fills the ring. A missed week never resets anything.`}</div><div class="wkrow">${cells}</div></div></section>`}
/* one light nudge after a full week without training (only for people who have trained before) */
function quietWeek(){if(!S.workouts.length||S.active)return '';const last=Math.max(...S.workouts.map(w=>w.start));if(Date.now()-last<7*864e5)return '';
  if(S.sched.some(x=>!x.done&&x.date>=todayKey()))return '';
  return `<div class="ov-nudge"><div class="sp"><b>It's been a week.</b><span>When's the next session?</span></div><button class="ghost sm" data-act="newsched" data-k="${addDays(todayKey(),1)}">Pick a day</button></div>`}
function vHome(){const tk=todayKey(),A=S.active,doneToday=S.workouts.filter(w=>dkey(w.start)===tk);
  if(A)return vActive(A);
  const p=todayPick(),dayTxt=esc(keyDate(tk).toLocaleDateString(undefined,{weekday:'long'}));
  let top;
  if(p&&!doneToday.length){const ex0=exBy(p.items[0][0]),sets=p.items.reduce((a,i)=>a+(i[1]||defSets()),0);
    top=`<div class="ov-hero">${IMGS[ex0.id]?`<img src="img/${IMGS[ex0.id][0]}" alt="">`:''}</div>
    <div class="ov-pad"><div class="t13 m w6">${esc(p.sub)} · ${dayTxt}</div><h2 class="t34">${esc(p.name)}</h2>${p.focus?`<div class="t15 m">${esc(p.focus)}</div>`:''}
     <div class="ov-pills"><span>${estMins(p.items)} min</span><span>${p.items.length} exercises</span><span>${sets} sets</span></div>
     ${muscleCard(p.items.map(i=>i[0]))}${vPlanList(p.items)}</div>
    <div class="ov-dock"><button class="btnp" ${p.act}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>Start workout</button></div>`}
  else if(doneToday.length){const w=doneToday[0],sets=w.items.reduce((a,i)=>a+i.sets.length,0),pbs=PBLOG.filter(l=>dkey(l.date)===tk).length;
    top=`<div class="ov-pad ov-top"><div class="t13 m w6">${dayTxt}</div><h2 class="t34">Done today</h2>
     <button class="ov-donecard" data-act="sumopen" data-start="${w.start}"><span class="ov-tick">${STAMPMARK}</span><span class="sp"><b>${esc(wTitle(w))}</b><span class="t15 m">${sets} sets${pbs?` · ${pbs} new record${pbs>1?'s':''}`:''}</span></span><span class="t15 acc">Summary</span></button>
     ${p?`<div class="ov-gl"><span>Up next</span></div><button class="ov-row" ${p.act}><span class="sp"><b>${esc(p.name)}</b><span class="t15 m">${p.items.length} exercises · about ${estMins(p.items)} min</span></span><span class="t15 acc">Start</span></button>`:`<button class="ghost wide" data-act="start">Train again</button>`}</div>`}
  else top=`<div class="ov-pad ov-top"><div class="t13 m w6">${dayTxt}</div><h2 class="t34">Nothing planned</h2><div class="t15 m">Follow a plan and the next day shows up here, ready to start.</div>
    <button class="btnp wide" data-act="tab" data-k="library" data-sub="plans">Choose a plan</button><button class="ghost wide" data-act="start">Start an empty workout</button></div>`;
  const up=schedUpcoming();
  return top+`<div class="ov-pad">${quietWeek()}${weekStrip()}
   ${up.length?`<div class="ov-gl"><span>Coming up</span></div><div class="ov-card">${up.slice(0,3).map(x=>`<button class="ov-row" data-act="editsched" data-id="${x.id}"><span class="t15 m ov-when">${esc(shortDay(x.date))}</span><span class="sp"><b>${esc(x.name)}</b></span><span class="t13 m">${x.items.length} ex</span></button>`).join('')}</div>`:''}
   <div class="ov-gl"><span>Cardio</span></div>${vCardio()}</div>`}
