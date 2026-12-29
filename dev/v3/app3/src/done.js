/* ===== Marking an exercise complete yourself (3.8.0) =====
   Every exercise in the workout you're in has a round tick: beside "Sets" for the one you're on, at the end of the row for the others.
   Tap it to mark the exercise complete, also with sets left; tap it again to open it up. Completed ones turn grey wherever the workout is listed.
   Nothing is ever added for you: only the sets you logged count in history, bests, totals and the spreadsheet.
   It is saved as item.done and item.doneAt, which every version has always had, so older versions, backups and Google read it as they are */
const mark_='<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12"/><path d="M8.200 13.500l3.300 3.300 6.400-7.200"/></svg>';
/* `say`: with the words "Finish exercise" in front, once there is a set in the exercise you're on. While you rest the words are on the button below instead */
const tickBtn=(i,say)=>{const it=S.active.items[i],n=esc(exBy(it.ex).name);return `<button class="tk${say?' tl':''}" data-do="tick:${i}" aria-pressed="${isDone(it)}" aria-label="${say?`Finish exercise, ${n}`:`${n} complete`}">${say?'<span>Finish exercise</span>':''}${mark_}</button>`};
/* closed by hand while sets were still planned */
const early=it=>!!it.done&&openIt({...it,done:false});
/* what was logged, for a completed exercise. Words, so it never depends on the grey alone */
const didTxt=it=>it.sets.length?sumSets(it,exBy(it.ex)):'No sets logged';
/* one more set, on top of what is planned; after an early finish, on top of what was done */
const oneMore=it=>{it.target=(early(it)?it.sets.length:targetOf(it))+1;it.done=false;delete it.doneAt};
function tickEx(i){const A=S.active,it=A&&A.items[i];if(!it)return;const cur=i===UI.cur,b=$(`[data-do="tick:${i}"]`),kb=!!b&&document.activeElement===b;
 /* the tick fills first, then the row moves to its new place; the keyboard stays on the same tick */
 const show=()=>{b&&b.setAttribute('aria-pressed',isDone(it));setTimeout(()=>{if(S.active!==A||U.tab!=='today')return;redraw();if(kb)$(`[data-do="tick:${i}"]`)?.focus({preventScroll:true})},calm||cur?0:240)};
 /* open again: the sets that were left are back; with none left, there is room for one more */
 if(isDone(it)){noUndo();it.done=false;delete it.doneAt;if(!openIt(it))oneMore(it);save();if(cur&&!U.rest)load();keepUI();return show()}
 const was={snap:JSON.stringify(S),cur:UI.cur,rest:U.rest,last:U.last,said:U.said};
 if(cur)stopCount();cancelDrop(it);U.fail=null;it.done=true;it.doneAt=Date.now();save();ensureAC();sfx('set');try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
 const over=A.items.every(x=>!openIt(x));
 if(over&&!A.items.some(x=>x.sets.length)){show();return DO.finAsk()}                    // nothing logged at all: ask, never close the workout by itself
 /* the last one ends the workout, and the one you're on hands over to the next, just as after its last set: the rest counts from that set */
 if(cur||over){const l=it.sets.at(-1);if(cur&&!over&&!(U.last&&U.last.i===i)){U.last={i};U.said='Good set'}moveOn(it,false,l&&l.t||0)}else{keepUI();show()}
 undoSnap=was.snap;U.back=was;toast(`${exBy(it.ex).name} is done`,{undo:true})}
/* Undo brings back the exercise you were on and the rest that was running */
function tickBack(){const b=U.back;U.back=null;if(!b||!S.active)return;UI.cur=b.cur;U.last=b.last;U.said=b.said;if(b.rest&&b.rest.end>Date.now())U.rest=b.rest;keepUI();wake(true)}
