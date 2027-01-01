/* ===== What you logged and what you dialled in stays put (3.8.0) =====
   A set changes only when you change that set yourself. This file holds the rules that make sure of it. */

/* ---- the big numbers wait for you ----
   Spin the wheels, go and look at another exercise, lock the phone: they are as you left them when you come back.
   U.sg is what RepKit suggested for the set on screen; only numbers you changed yourself are kept, one pair for each waiting set */
const wheelKey=it=>`${S.active.start}:${it.ex}:${it.sets.length}${it.dp?'d':''}`;
function wheelsKeep(){const g=U.sg;if(!g)return;const K=U.keep=U.keep||{};if(U.w!==g.w||U.v!==g.v)K[g.k]=[U.w,U.v];else delete K[g.k]}
function wheelsBack(it){const k=wheelKey(it),K=U.keep=U.keep||{};for(const x in K)if(!x.startsWith(S.active.start+':'))delete K[x];U.sg={k,w:U.w,v:U.v};if(K[k]){[U.w,U.v]=K[k];U.addW=U.w>0}}
const wheelsForget=()=>{U.keep={};U.sg=null};                                                    // another way of doing the sets, or another unit: suggest again
for(const [o,t] of [[document,'visibilitychange'],[window,'pagehide']])o.addEventListener(t,()=>{if(S.active&&UI.cur!=null&&(t==='pagehide'||document.hidden)){wheelsKeep();keepUI()}});

/* ---- Undo only ever takes back the last thing ----
   It puts everything back as it was, so once you log or change a set after it, it is off: it would take that set along */
function noUndo(){if(!undoSnap&&!U.cut)return;undoSnap=null;U.back=null;U.cut=null;const t=$('.toast');if(t.classList.contains('u'))t.classList.remove('on')}

/* ---- two copies of the workout you're in come together, set by set ----
   Google keeps one copy and this phone another. Before, this phone's always won, so an older one (the phone lost its last save, or RepKit was
   open twice) wiped sets that were safely in Google. Now the copy saved last leads, and every set the other one has as well is added to it.
   A set is known by the moment you logged it (s.t). One you removed is noted in A.rm, so an older copy can't bring it back */
const setGone=(A,ss)=>{const t=ss.map(s=>s.t).filter(Boolean);if(A&&t.length)A.rm=[...(A.rm||[]),...t]};
/* the exercises of B that hold sets A doesn't have */
const setsMore=(A,B)=>{const has=new Set([...setTimes(A),...(A.rm||[])]);return B.items.map((i,j)=>[{...i,sets:i.sets.filter(s=>s.t&&!has.has(s.t))},j]).filter(([i])=>i.sets.length)};
function joinSets(A,B){const more=setsMore(A,B);if(!more.length)return A;A=JSON.parse(JSON.stringify(A));
 for(const [i,j] of JSON.parse(JSON.stringify(more))){const to=(A.items[j]||{}).ex===i.ex?A.items[j]:A.items.find(x=>x.ex===i.ex);if(!to){A.items.push(i);continue}
  to.sets=[...to.sets,...i.sets].sort((a,b)=>(a.t||0)-(b.t||0));if(to.sets.length>(to.target||0))to.target=to.sets.length;if(to.dp&&to.sets.some(s=>s.dr))delete to.dp}
 return A}
/* the workout you're in, from this phone (loc) and Google (base). `newer` is the one saved last, `gone` the workouts thrown away, `byId` the finished ones */
function mergeActive(loc,base,newer,gone,byId=new Map()){const thrown=x=>gone[x.start]>(x.ed||0),older=newer===loc?base:loc;let A=newer.active||null,B=older.active||null;
 if(base.active&&thrown(base.active)){if(A===base.active)A=null;else B=null}
 if(!A&&B){A=B;B=null}                                                                           // finished on one: decided below, by its sets
 if(A&&B){if(A.start===B.start)A=joinSets(A,B);
  else for(const w of filed(B)){const k=String(w.start),q=byId.get(k);if(!(gone[k]>(w.ed||0)))byId.set(k,q?bothOf(q,w):w)}}   // two different ones: the other goes to history, never away, and with the sets a finished copy of it has
 /* finished on one copy and still open on the other: it stays finished, unless you opened it again (A.re) or the open one has sets the finished one lacks */
 const q=A&&byId.get(String(A.start));if(q&&q.end&&!((A.re||0)>q.end)){if(!setsMore(q,A).length)return null;A=joinSets(A,q)}
 else if(q)A=keepMore(A,q);                                                                      // opened again here, and there as well: what was added there comes along
 /* left open days ago and already in history: it stays there */
 return A&&leftOpen(A)&&filed(A).length&&filed(A).every(w=>{const q=byId.get(String(w.start));return gone[w.start]>(A.ed||0)||q&&setsDone(q)>=setsDone(w)})?null:A}

/* ---- RepKit open twice in the same browser: the one you come back to picks up what the other saved, before it can write over it ---- */
function catchUp(){let j;try{j=JSON.parse(localStorage.getItem('repkit')||'null')}catch(e){}if(!j||!((j.updatedAt||0)>(S.updatedAt||0)))return;
 noUndo();wheelsKeep();S=Object.assign({},S,j);if(!j.active)S.active=null;norm();seePlans();rebuildPB();if(!S.active){U.rest=null;UI.cur=null}else if(!S.active.items[UI.cur])UI.cur=null;if(dlg.open)hide();view()}
addEventListener('storage',e=>{if(e.key==='repkit')catchUp()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)catchUp()});addEventListener('pageshow',e=>{if(e.persisted)catchUp()});
