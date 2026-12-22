/* ================= THE WORKOUT (RepKit 2.0, "plan, then drill in") =================
   Built from the Dec 2026 research (see /mnt/project-files/repkit/design-brief.md):
   - Two levels, like the best-rated trackers. The session page lists every exercise in its superset
     pairs with how many sets are done; tap one (or Continue) to drill into it.
   - The exercise page is a set table: each row shows what you did last time, the next set is already
     filled in (your last set today, else last time, else the next-weight hint), and one tap on the tick
     logs it. Tap a finished tick to undo it; tap a set number to change its type.
   - The rest bar starts by itself after each set and speaks when rest is over; the next set waits for you.
   - Inside a superset you move straight to the partner exercise. When an exercise is done you are taken
     back to the session page, so you always see where you are.
   - A record gets a short in-app moment and raises that lift's level. Never a notification.
   Nothing about how workouts are saved has changed: same fields, same storage, so old data loads as before. */
const openIt=it=>!it.done&&it.sets.length<(it.target||3);
/* the exercise to continue with: the one you are on, else the first block with sets left.
   Inside a superset the exercise with the fewest sets goes next, so rounds alternate A1, A2, A1, A2… */
function focusIdx(A){const its=A.items;
  if(UI.cur!=null&&its[UI.cur]&&openIt(its[UI.cur]))return UI.cur;
  for(let i=0;i<its.length;i++){const it=its[i];if(!openIt(it))continue;
    if(it.g){const blk=its.map((x,j)=>[x,j]).filter(([x])=>x.g&&x.g[0]===it.g[0]&&openIt(x));blk.sort((a,b)=>a[0].sets.length-b[0].sets.length||a[1]-b[1]);return blk[0][1]}
    return i}
  return -1}
/* how a set compares with the same set last time */
function gainOf(ex,s,p){if(!p)return {t:'',c:''};
  if(ex.kind==='hold'){const d=(s.s||0)-(p.s||0);return d>0?{t:`+${d}s`,c:'up'}:{t:'',c:''}}
  const dw=kg(s.w,s.u)-kg(p.w,p.u);if(Math.abs(dw)>0.05)return dw>0?{t:`+${r1(show(dw))} ${S.unit}`,c:'up'}:{t:'',c:''};
  const dr=(s.r||0)-(p.r||0);return dr>0?{t:`+${dr} rep${dr>1?'s':''}`,c:'up'}:{t:'',c:''}}
const TICK='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* ---- level 1: the session page ---- */
function vSession(A){const done=A.items.reduce((a,i)=>a+i.sets.length,0),plan=A.items.reduce((a,i)=>a+Math.max(i.target||3,i.sets.length),0),fi=focusIdx(A),recs=PBLOG.filter(l=>l.date>=A.start).length;
  const segN=Math.min(plan,40),segOn=plan?Math.round(done/plan*segN):0,nx=fi>=0?exBy(A.items[fi].ex):null;
  return `<div class="ov-pad ov-top"><div class="ss-head"><div class="sp"><div class="t13 m w6">${esc(new Date(A.start).toLocaleDateString(undefined,{weekday:'long'}))} · <span class="num" id="wclock">${fmt((Date.now()-A.start)/1000)}</span></div><h2 class="t34">${esc(wTitle(A))}</h2></div><button class="ss-fin" data-act="finish">Finish</button></div>
  ${plan?`<div class="segs" style="--n:${segN}" aria-hidden="true">${Array.from({length:segN},(_,k)=>`<i class="${k<segOn?'on':''}"></i>`).join('')}</div><div class="t15 m ss-lab">${done} of ${plan} sets${recs?` · <span class="gold">${TROPHY}${recs} new record${recs>1?'s':''}</span>`:''}</div>`:''}
  ${A.items.length&&wuOn(A,'w')&&!(A.wuDone&&A.wuDone.w)&&!done?wuCard(A,'w'):''}
  ${!A.items.length?`<div class="ov-empty"><b class="t17">Empty workout</b><span class="t15 m">Add an exercise or a plan day to start.</span><button class="btnp wide" data-act="openpick">Add an exercise</button></div>`
   :fi>=0?`<button class="btnp wide ss-go" data-act="focus" data-i="${fi}"><span class="sp">${done?'Continue':'Start with'} ${esc(nx.name)}</span><span class="ss-arrow">›</span></button>`
   :`<div class="ov-empty"><b class="t17">All sets done</b><span class="t15 m">${done} sets${recs?` and ${recs} new record${recs>1?'s':''}`:''}. Finish to save the workout, or add one more.</span><button class="btnp wide" data-act="finish">Finish workout</button></div>`}
  ${wuOn(A,'c')&&!(A.wuDone&&A.wuDone.c)&&fi<0&&done?wuCard(A,'c'):''}
  ${groupItems(A.items).map(gr=>`${gr.L?`<div class="ov-gl"><span>${esc(grpLabel(gr))}</span>${gr.list.length>1?'<span>No rest between</span>':''}</div>`:''}<div class="ov-card">${gr.list.map(([it,i])=>{const ex=exBy(it.ex),tg=Math.max(it.target||3,it.sets.length),full=!openIt(it),pb=it.sets.some(s=>isPB(it.ex,s));
    return `<button class="ov-ex${i===fi?' cur':''}${full?' full':''}" data-act="focus" data-i="${i}" id="exc${i}"><span class="ov-tag">${esc(it.g||'')}</span>${thumb(ex)}<span class="sp"><b>${esc(ex.name)}</b><span class="ss-dots">${Array.from({length:tg},(_,k)=>`<i class="${k<it.sets.length?'on':''}"></i>`).join('')}<span class="t13 m">${it.sets.length} of ${tg}</span></span></span>${pb?`<span class="gold">${TROPHY}</span>`:''}${full?`<span class="ov-tick sm">${STAMPMARK}</span>`:''}</button>`}).join('')}</div>`).join('')}
  ${A.items.length?`<textarea id="wnote" class="wnote" rows="2" placeholder="Add a note to this workout" aria-label="Workout note">${esc(A.unote||'')}</textarea>`:''}
  <div class="tr-2"><button class="ghost" data-act="openpick">+ Exercise</button><button class="ghost" data-act="tab" data-k="library" data-sub="plans">+ Plan day</button></div>
  <button class="tr-quiet" data-act="discard">Discard workout</button></div>`}
/* ---- level 2: one exercise, as a set table ---- */
function vExercise(A,i){const it=A.items[i],ex=exBy(it.ex),prev=prevSets(it.ex),n=it.sets.length,tg=Math.max(it.target||3,n),hold=ex.kind==='hold',bw=isBW(ex),
    xw=bw&&(UI.xw[i]||it.sets.some(s=>s.w)||(it.rows||[]).some(r=>+r.w)),showW=!bw||xw,blk=it.g?A.items.filter(x=>x.g&&x.g[0]===it.g[0]):null,nxt=blk&&blk[blk.indexOf(it)+1],
    lv=liftLevel(it.ex),best=pbShown(it.ex)&&PB[it.ex],unit=hold?'sec':ex.sides==='each'?'reps/side':'reps';
  // values for the set about to be logged
  const row=(it.rows||[])[0]||{},g=sug(it,n);let wv=row.w!=null&&row.w!==''?row.w:g.w,vv=hold?row.s:row.r,v=vv!=null&&vv!==''?vv:g.v;
  const nh=n===0&&row.w==null&&row.r==null&&row.s==null?nextHint(it):null;if(nh){if(nh.w!=null&&showW)wv=nh.w;if(nh.r!=null)v=nh.r}
  const lab=(k,s)=>{const t=s?s.type:((it.rows||[])[k-n]||{}).type;return t==='w'?'W':t==='d'?'D':t==='f'?'F':String(k+1)};
  const cells=(w,r)=>`<span class="xt-v">${showW?esc(w===''||w==null?'–':w):bw?'BW':'–'}</span><span class="xt-v">${esc(r??'–')}</span>`;
  const rows=[];
  it.sets.forEach((s,k)=>{const pb=isPB(it.ex,s),gn=gainOf(ex,s,prev[k]);
    rows.push(`<div class="xt-r done${pb?' pb':''}"><button class="xt-n" data-act="smenu" data-i="${i}" data-k="${k}" aria-label="Set ${k+1} options">${pb?TROPHY:lab(k,s)}</button><span class="xt-p">${esc(prevTxt(prev[k],ex))}</span>${cells(s.w?r1(show(kg(s.w,s.u))):'',hold?s.s:s.r)}<button class="xt-ok" data-act="check" data-i="${i}" data-k="${k}" aria-label="Logged. Tap to undo">${TICK}</button></div>${gn.t?`<div class="xt-gain${pb?' gold':''}">${pb?'New best, ':''}${esc(gn.t)} on last time</div>`:''}`)});
  if(n<tg){
    rows.push(`<div class="xt-r cur"><button class="xt-n" data-act="smenu" data-i="${i}" data-k="${n}" aria-label="Set ${n+1} type">${lab(n)}</button><span class="xt-p">${esc(prevTxt(prev[n],ex))}</span>
     ${showW?`<input id="sw${i}_${n}" class="xt-in" type="number" inputmode="decimal" value="${esc(wv)}" placeholder="0" aria-label="Weight in ${S.unit}">`:`<span class="xt-v m">BW</span>`}
     <input id="sr${i}_${n}" class="xt-in" type="number" inputmode="numeric" value="${esc(v)}" placeholder="0" aria-label="${unit}">
     <button class="xt-ok go" data-act="check" data-i="${i}" data-k="${n}" aria-label="Log set ${n+1}">${TICK}</button></div>
     ${nh?`<div class="xt-hint">${esc(nh.txt)}</div>`:prev[n]?`<div class="xt-hint m">Beat ${esc(prevTxt(prev[n],ex))} for a new high</div>`:''}`);
    for(let k=n+1;k<tg;k++)rows.push(`<div class="xt-r next"><span class="xt-n">${lab(k)}</span><span class="xt-p">${esc(prevTxt(prev[k],ex))}</span>${cells(showW?wv:'',v)}<span class="xt-ok"></span></div>`)}
  return `<div class="xe-hero" data-act="info" data-id="${esc(ex.id)}">${IMGS[ex.id]?anim(ex,true):`<span class="ab">${abbr(ex.part)}</span>`}
   <button class="xe-c l" data-act="tolist" aria-label="Back to the workout"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   <button class="xe-c r" data-act="swap" data-i="${i}" aria-label="Swap ${esc(ex.name)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 8h13l-3-3M20 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
   ${it.g?`<span class="xe-crumb">${esc(it.g)} · Superset ${esc(it.g[0])}</span>`:''}</div>
  <div class="ov-pad" id="exc${i}"><div class="xe-t"><h2 class="t22 sp">${esc(ex.name)}</h2>${lv?`<span class="t13 m w6">Level ${lv}</span>`:''}</div>
   <div class="t15 m">${esc(ex.part)} · ${it.g?(nxt?`then ${esc(exBy(nxt.ex).name)}, no rest`:`${it.rest!=null?it.rest:restFor(ex)} s rest after`):`${esc(fmtR(restFor(ex)))} rest`}${sideTxt(ex)?' ·'+esc(sideTxt(ex)):''}</div>
   ${best?`<div class="xe-best">${TROPHY}<span>Your best ${esc(setText(best.s,ex))}</span></div>`:''}
   ${it.note?`<p class="tr-note">${esc(it.note)}</p>`:''}
   <div class="xt"><div class="xt-h"><span>Set</span><span>Last time</span><span>${showW?S.unit:''}</span><span>${unit==='reps/side'?'Reps':unit==='sec'?'Sec':'Reps'}</span><span></span></div>${rows.join('')}</div>
   ${UI.xnote===i||it.unote?`<input id="xnote${i}" class="xnote" placeholder="Note for this exercise" value="${esc(it.unote||'')}" aria-label="Note for ${esc(ex.name)}">`:''}
   <div class="xe-links"><button class="lk" data-act="addset" data-i="${i}">+ Add set</button><button class="lk" data-act="count" data-i="${i}">Guided set</button>${bw&&!xw?`<button class="lk" data-act="xw" data-i="${i}">+ Weight</button>`:`<button class="lk" data-act="xnote" data-i="${i}">Note</button>`}</div></div>`}
// an exercise stays open while it has sets left; when it is full you land back on the session page
function vActive(A){if(UI.cur!=null&&A.items[UI.cur]&&openIt(A.items[UI.cur]))return vExercise(A,UI.cur);return vSession(A)}
/* a personal best gets a short moment on screen (and the voice says so); nothing is sent to your phone */
function pbMoment(ex,st){const el=$('#pbpop');if(!el)return;el.innerHTML=`<div class="pbin"><div class="pbring">${TROPHY}</div><div class="pbl">New personal best</div><b>${esc(setText(st,ex))}</b><span>${esc(ex.name)} · now level ${liftLevel(ex.id)}</span></div>`;
  el.classList.add('on');sfx('pb');setTimeout(()=>speak(pick(['pb','pb2']),'info'),350);clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)}
/* Progress tab: the week, the month, lift levels and milestones first; then charts, calendar,
   muscle recovery, backup, and your profile and settings */
function progTop(){return `<div class="ov-pad ov-top"><h2 class="t34">Progress</h2>${weekStrip()}${vRecap()}${vLevels()}${vMilestones()}${vCharts()}
  <div class="ov-gl"><span>Calendar</span></div>${vCal()}
  <div class="ov-gl"><span>Muscle recovery</span></div>${vRecovery()}${vTools()}
  <div class="ov-gl"><span>Profile and settings</span></div></div>`}
