/* ===== How you do the sets of an exercise (3.5.0): normal, a top set first, or a drop at the end =====
   Chosen under Change on Today and remembered for that exercise: S.style = {exercise: {k:'top'|'drop'|'', t:when}}.
   Everything it adds to saved data is optional, so older versions open it and just see ordinary sets:
   - set.b  = 1  a lighter set after the top set. The going-heavier rule skips these, so only the top set decides
   - set.dr = 1  the drop, with the type 'd' drop sets have always had. It belongs to the set before it and isn't counted as one more
   - set.f  = 1  a drop taken to failure (its type is already taken by 'd'; every other set keeps using the type 'f')
   - item.dp = 1 the drop is waiting: all sets are in and it comes next, with no rest. While it waits, and once it is logged,
                 the exercise's target is one higher, which is all that older code needs to keep its place */
const TOPCUT=.1,DROPCUT=.2;
const styleOf=id=>(S.style&&S.style[id]||{}).k||'';
const mergeStyle=(a={},b={})=>{const o={...a};for(const k in b)if(!o[k]||(b[k].t||0)>(o[k].t||0))o[k]=b[k];return o};   // two phones: the latest choice for each exercise wins
const mainSets=it=>it.sets.filter(s=>!s.dr),planned=it=>targetOf(it)-(it.sets.length-mainSets(it).length)-(it.dp?1:0);
const setLabel=(it,j)=>{const s=it.sets[j];if(s.dr)return 'Drop';const t=it.sets.findIndex(x=>x.type!=='w'&&!x.dr);
 return j===t&&(it.sets.some(x=>x.b)||wayOf(it)==='top'&&S.active&&S.active.items.includes(it)&&planned(it)>1)?'Top set':`Set ${it.sets.slice(0,j).filter(x=>!x.dr).length+1}`};
/* about this much lighter: the nearest weight this lift can be set to, always at least one step down. null when there is nothing lighter */
function lighter(w,cut,it){const g=gearOf(exBy(it.ex),it),st=stepOf(it),ok=v=>g.t==='bw'?v>=0:v>0&&v>=r1(show(g.base||0))-.01,at=n=>Math.round((w-n*st)*100)/100;
 if(!(w>0))return null;const v=at(Math.max(1,Math.round(w*cut/st)));return ok(v)?v:ok(at(1))?at(1):null}
/* holds, lifts with no weight on them, and assisted machines (where less weight is harder) are done the normal way */
const canStyle=it=>{const ex=exBy(it.ex);return ex.kind!=='hold'&&!/^assist/.test(ex.id)&&(gearOf(ex,it).t!=='bw'||it.w1>0||U.w>0&&S.active&&S.active.items[UI.cur]===it||[...it.sets,...prevSets(it.ex)].some(s=>s.w>0)||!!wayOf(it))};
/* after any change to the sets: which ones are the lighter ones, and a drop with no set before it is an ordinary set again */
function tidySets(it){let top=null;for(const s of it.sets){if(s.dr){if(top!=null)continue;delete s.dr;delete s.type;if(s.f){delete s.f;s.type='f'}it.target=Math.max(it.sets.length,targetOf(it)-1)}
  if(s.type==='w'||s.type==='d')continue;if(top==null){top=sh(s);delete s.b;continue}
  if(sh(s)<top-.01&&(s.b||wayOf(it)==='top'))s.b=1;else delete s.b}}
/* the spreadsheet's word for a set: the same as always, plus top, lighter, and a drop taken to failure */
const csvType=(it,s)=>s.type==='w'?'warm-up':s.type==='d'?(s.f?'drop, failure':'drop'):[s.b?'lighter':it.sets.some(x=>x.b)&&it.sets.find(x=>x.type!=='w'&&!x.dr)===s?'top':'',s.type==='f'?'failure':''].filter(Boolean).join(', ')||'normal';
/* ---- the drop ---- */
const wantsDrop=it=>{const l=it.sets.at(-1);return wayOf(it)==='drop'&&canStyle(it)&&!openIt(it)&&!it.sets.some(s=>s.dr)&&l&&l.type!=='w'&&lighter(sh(l),DROPCUT,it)!=null};
const cancelDrop=it=>{if(it&&it.dp){delete it.dp;it.target=Math.max(it.sets.length,targetOf(it)-1)}};
/* an older version may have logged a set in the drop's place: then nothing is waiting any more */
const checkDrops=A=>A.items.forEach(it=>{if(it.dp&&it.sets.length>=it.target)delete it.dp});
/* skipped: carry on as if the last set had just ended the exercise; its rest has been running since then */
function skipDrop(){const i=UI.cur,it=S.active.items[i];cancelDrop(it);U.fail=null;U.last={i};save();moveOn(it,false,it.sets.at(-1).t||Date.now())}

/* ---- Change: how you do the sets, then swap, note and remove ---- */
const SAY={'':'The same way on every set.',top:'One heavy set first, then about 10% lighter. RepKit works out the weight and remembers this for next time.',drop:'After your last set, go once more straight away with about 20% less. RepKit remembers this for next time.'};
/* a plan with light first weeks: the day they are over, while they last */
const lightTill=()=>{const P=S.plan,p=P&&planById(P.id);return p&&P.start&&rampOf(p,P.start,todayKey())?addDays(P.start,7*p.ramp.length):''};
/* a completed exercise with sets in it is swapped with them (src/swap.js, swapDone) */
const moves=it=>isDone(it)&&it.sets.length>0;
function changeSheet(i){const it=S.active.items[i];if(!it)return hide();const k=wayOf(it),lt=k&&lightTill();
 sheet(exBy(it.ex).name,`${canStyle(it)?`<h3 class="h3" style="margin-top:2px">How you do the sets</h3><div class="seg">${[['','Normal'],['top','Top set'],['drop','Drop set']].map(([v,n])=>`<button data-do="style:${i}:${v}" aria-pressed="${k===v}">${n}</button>`).join('')}</div><p class="sub" style="margin-top:12px">${SAY[k]}${lt?` Your first weeks are light on purpose, so it fits better from ${dateTxt(lt)}.`:''}</p>`:''}<ul class="group" style="margin-top:${canStyle(it)?18:4}px">${kitRow('swapNow:'+i,moves(it)?'Swap it, keep the sets':'Swap it for another')}${kitRow('noteSheet:'+i,it.unote?'Change the note':'Add a note')}${kitRow('rmEx:'+i,'Remove it')}</ul>`)}
function pickStyle(i,k){const it=S.active.items[i],had=it.dp;S.style={...S.style,[it.ex]:{k,t:Date.now()}};delete it.way;wheelsForget();if(k!=='drop')cancelDrop(it);tidySets(it);save();
 if(i===UI.cur&&!U.rest&&!C.on&&(had||mainSets(it).length))load();redraw();changeSheet(i)}
