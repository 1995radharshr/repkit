/* ---- 2.1 auto progression (Settings > Auto progression, on unless turned off) ----
   Looks at the last time you did each exercise and sets today's target:
   - top of the rep range on every set: one step heavier, back to the bottom of the range
   - inside the range: same weight, one more rep (up to the top)
   - under the bottom of the range: same weight, aim for the bottom again
   - under the bottom two sessions running at that weight: one step lighter to build back up
   Bodyweight moves add reps, holds add 5 seconds. The step comes from the plan (machines differ), else 2.5 kg / 5 lb.
   Needs at least two logged sets last time; with fewer it repeats last time's numbers.
   Every target is only a pre-filled number: type over it and your number is what gets logged. */
const progOn=()=>S.cfg.prog!==false;
function workSessions(id,n){const out=[];for(const w of S.workouts){const it=w.items.find(x=>x.ex===id&&x.sets.length);
  if(it){const s=it.sets.filter(x=>x.type!=='w'&&x.type!=='d');if(s.length)out.push(s);if(out.length>=n)break}}return out}
function repRange(it){const s=String(it.rng||''),m=s.match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return [+m[1],+m[2]];
  const one=s.match(/^\s*(\d+)/);if(one)return [+one[1],+one[1]];const r=it.reps||S.cfg.reps||10;return [r,r]}
function nextHint(it){if(!progOn())return null;const ex=exBy(it.ex),[last,before]=workSessions(it.ex,2);if(!last||last.length<2)return null;  // one set is too little to judge; repeat last time
  const [lo,hi]=repRange(it),u=S.unit;
  if(ex.kind==='hold'){const lowS=Math.min(...last.map(s=>s.s||0));
    return lowS>=hi?{r:lowS+5,txt:`You held ${lowS} s on every set. Try ${lowS+5} s.`}:{r:hi,txt:`Aim to hold ${hi} s on every set.`}}
  const reps=last.map(s=>s.r||0),low=Math.min(...reps),wt=Math.max(...last.map(s=>s.w?kg(s.w,s.u):0));
  if(!(wt>0)){const r=low>=lo?low+1:lo;return {r,txt:low>=lo?`You got ${low}+ on every set. Aim for ${r} reps.`:`Aim for ${r} reps on every set.`}}
  const step=u==='kg'?(it.step||2.5):5,cur=r1(show(wt));
  if(low>=hi){const nw=r1(cur+step);return {w:nw,r:lo,txt:`You hit ${hi} on every set last time. Try ${nw} ${u} for ${lo} reps.`}}
  if(low<lo){const wb=before?Math.max(...before.map(s=>s.w?kg(s.w,s.u):0)):0,missedBefore=before&&Math.min(...before.map(s=>s.r||0))<lo&&wb>=wt;
    if(missedBefore&&cur-step>0){const nw=r1(cur-step);return {w:nw,r:lo,txt:`Short of ${lo} reps two sessions running. Drop to ${nw} ${u} and build back up.`}}
    return {w:cur,r:lo,txt:`Stay at ${cur} ${u} and aim for ${lo} reps on every set.`}}
  const r=Math.min(hi,low+1);return {w:cur,r,txt:`Stay at ${cur} ${u} and aim for ${r} reps on every set.`}}
/* one short line for lists: what today's target is, before you lift */
function targetTxt(x){const o=x[3]||{},ex=exBy(x[0]),it={ex:x[0],rng:o.rng,reps:x[2],step:o.step},h=nextHint(it);
  if(h)return 'Next '+(h.w!=null?`${h.w} ${S.unit} × ${h.r}`:ex.kind==='hold'?`${h.r} s`:`${h.r} reps`);
  if(o.w!=null&&!workSessions(x[0],1).length)return `Start ${r1(show(o.w))} ${S.unit}`;return ''}
