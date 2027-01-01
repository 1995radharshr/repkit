/* ===== Looking back (3.9.0): what you did on a finished day, set by set, and the day in one line =====
   When a workout is finished it notes the exercises you planned but didn't start: w.left = [{ex, target}]. Every workout finished from this
   version on has it, also when it is empty, so what was cut short is only said where it is known. Older versions keep the note and don't use it */
/* one you opened again: an exercise added then and never started was not part of the plan, so it isn't "left out" */
function leaveOut(A){const did=new Set(A.items.filter(i=>i.sets.length).map(i=>i.ex)),m=new Map();for(const x of [...(A.left||[]),...(A.re?[]:A.items.filter(i=>!i.sets.length)).map(i=>({ex:i.ex,target:i.target||defSets()}))])if(!did.has(x.ex))m.set(x.ex,x);return [...m.values()]}
/* sets planned for one finished exercise */
const goalOf=(w,x)=>w.left&&x.target?planned(x):mainSets(x).length;
const ofN=(n,all,t)=>n<all?`${n} of ${many(all,t)}`:many(n,t);
/* a day in numbers: every workout you finished on it, added up */
function dayTotals(ws){const o={ex:0,exAll:0,sets:0,setsAll:0,min:0,kg:0};for(const w of ws){if(w.yoga){o.min+=w.yoga.mins;o.yoga=1;continue}const l=w.left||[];o.ex+=w.items.length;o.exAll+=w.items.length+l.length;o.sets+=setsDone(w);
  o.setsAll+=w.items.reduce((a,x)=>a+goalOf(w,x),0)+l.reduce((a,x)=>a+x.target,0);o.min+=minsOf(w);o.kg+=vol(w)}return o}
const kgTxt=k=>`${Math.round(show(k)).toLocaleString('en')} ${S.unit}`;
/* in one line, for My Plan */
const dayLine=ws=>ws.length===1?doneLine(ws[0]):(o=>o.sets?`${many(ws.length,'workout')}, ${ofN(o.sets,o.setsAll,'set')} in ${many(o.min,'minute')}${o.kg?`, ${kgTxt(o.kg)} lifted`:''}`:`${many(o.min,'minute')} of yoga`)(dayTotals(ws));
/* in full, on Today */
const daySum=ws=>{const o=dayTotals(ws);if(!o.ex)return `${many(o.min,'minute')} on the mat.`;return `${ofN(o.ex,o.exAll,'exercise')} and ${ofN(o.sets,o.setsAll,'set')} in ${many(o.min,'minute')}.${o.kg?` ${kgTxt(o.kg)} lifted in all.`:''}`};
/* the exercises of a finished workout, the same rows everywhere. A tap shows the sets */
const didRow=(w,x,j,k='')=>{const e=exBy(x.ex),n=mainSets(x).length,g=goalOf(w,x);return `<li><button class="row" data-do="did:${w.start}:${j}${k?':'+k:''}" aria-label="${esc(e.name)}, ${esc(sumSets(x,e))}. See the sets">${ico(e,x)}<div><b>${esc(e.name)}</b><small>${esc(sumSets(x,e))}${n<g?`. <span style="white-space:nowrap">${n} of ${many(g,'set')}</span>`:''}</small></div>${marks(x.ex,x.sets)}${chev}</button></li>`};
const leftTxt=w=>w.left&&w.left.length?`<p class="sub nt">Left out: ${esc(w.left.map((x,i)=>i?lc1(exBy(x.ex).name):exBy(x.ex).name).join(', '))}.</p>`:'';
/* every set of one exercise you did. `k`: came from that day's sheet, and goes back to it */
const didW=start=>S.workouts.find(x=>x.start===+start)||(S.active&&S.active.start===+start?S.active:null);
function didSheet(start,j,k){const w=didW(start),x=w&&w.items[j];if(!x)return hide();const e=exBy(x.ex),n=mainSets(x).length,g=goalOf(w,x);
 sheet(e.name,`<p class="sub">${esc(dayTitle(wTitle(w)))}, ${esc(onDay(w.start))}${n<g?`. ${n} of ${many(g,'set')}`:''}</p><ul style="margin-top:6px">${x.sets.map((s,i)=>`<li><div class="row set"><div><b>${setLabel(x,i)}</b>${failed(s)||s.type&&!s.dr?`<small>${failed(s)?'To failure':{w:'Warm-up',d:'Drop set'}[s.type]||''}</small>`:''}</div><span class="r">${marks(x.ex,[s])}<span class="v">${esc(setTxt(s,e))}</span></span></div></li>`).join('')}</ul>${x.unote?`<p class="sub nt">${esc(x.unote)}</p>`:''}
 <ul class="group" style="margin-top:14px">${kitRow(`howDid:${start}:${j}${k?':'+k:''}`,'How to do it')}${kitRow(`didSwap:${start}:${j}${k?':'+k:''}`,'Swap it, keep the sets')}</ul>`,k?{go:()=>daySheet(k)}:null)}
