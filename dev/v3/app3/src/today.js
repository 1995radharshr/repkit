/* ===== Today: get ready, train one exercise at a time, finish. Everything is read from and written to the saved state S ===== */
const FULLD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],DAY3=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const wdOf=k=>(keyDate(k).getDay()+6)%7;
const onDay=t=>{const k=dkey(t),d=Math.round((keyDate(todayKey())-keyDate(k))/864e5);return d===0?'earlier today':d===1?'yesterday':d<7?FULLD[wdOf(k)]:keyDate(k).toLocaleDateString('en',{month:'short',day:'numeric'})};
const doneName=n=>/^(push|pull|legs?|upper|lower|chest|back|arms|shoulders|core)$/i.test(n)?`${n} day is done`:`${n} is done`;
const dayTitle=n=>/^(push|pull|legs?|upper|lower|chest|back|arms|core)$/i.test(n)?`${n} day`:n;
/* what the screen remembers between visits (never the training data itself) */
const keepUI=()=>{try{localStorage.setItem('repkit-ui',JSON.stringify({cur:UI.cur,rest:U.rest,said:U.said,last:U.last,yo:U.yo,keep:U.keep}))}catch(e){}};
try{const j=JSON.parse(localStorage.getItem('repkit-ui')||'null');if(j)U.yo=j.yo;if(j&&S.active){UI.cur=j.cur;U.said=j.said||'';U.last=j.last;U.keep=j.keep||{};if(j.rest&&j.rest.end>Date.now())U.rest=j.rest}}catch(e){}

const targetOf=it=>Math.max(it.target||defSets(),it.sets.length),isDone=it=>!openIt(it);
const setsDone=A=>A.items.reduce((a,x)=>a+mainSets(x).length,0),setsAll=A=>A.items.reduce((a,x)=>a+(x.done?mainSets(x).length:planned(x)),0);
/* rest: the plan's own number first, then the time you set for that body part, then your usual one */
const restSecs=(it,between)=>{const ex=exBy(it.ex);return it.rest!=null?it.rest:S.cfg.restPart&&S.cfg.restPart[ex.part]!=null?S.cfg.restPart[ex.part]:between?restExFor(ex):restFor(ex)};
/* today's target: the auto progression rule, unless you chose to stay where you are */
/* a weight you set yourself before the workout comes first (src/edit.js); reps then start low if it is heavier than the rule's own, high if lighter */
function hint(it){const f=it.ew||fromW(it.ex);if(f){const h=nextHint(it),w=sh(f),[lo,hi]=repRange(it);return{w,r:!h?hi:exBy(it.ex).kind==='hold'||h.w==null?h.r:w>h.w+.01?lo:w<h.w-.01?hi:h.r}}
 const h=nextHint(it);if(!h)return null;const st=S.stay&&S.stay[it.ex],ls=lastStart(it.ex);if(st&&st.at===ls&&h.w!=null&&st.w!=null&&h.w>st.w)return{w:st.w,r:repRange(it)[1]};return h}
const lastStart=id=>{const w=S.workouts.find(w=>w.items.some(x=>x.ex===id&&x.sets.length));return w?w.start:0};
const sh=(s)=>s&&s.w?Math.round(show(kg(s.w,s.u))*100)/100:0;                                 // a saved set's weight in the unit you use now
const workOnly=a=>a.filter(s=>s.type!=='w'&&!s.dr);                                                        // no warm-ups, and no drop: it belongs to the set before it
const firstGuess=g=>S.unit==='kg'?{stack:20,bar:20,db:8,kb:12}[g.t]||0:{stack:40,bar:45,db:15,kb:25}[g.t]||0;
const stepOf=it=>S.unit==='kg'?(it.step||2.5):5;
/* fill the wheels for the next set: your last set today, else today's target, else last time, else the plan */
function load(){const A=S.active,it=A&&A.items[UI.cur];if(!it)return;wheelsKeep();checkDrops(A);const ex=exBy(it.ex),g=gearOf(ex,it),prev=workOnly(prevSets(it.ex)),mine=workOnly(it.sets),n=mine.length,h=hint(it),row=(it.rows||[])[0]||{},hold=ex.kind==='hold',ls=mine.at(-1);
 /* the drop: about 20% off the set you just did; as many reps as last time's drop, else a bit over half */
 if(it.dp&&ls){const p=prevSets(it.ex).find(s=>s.dr);U.w=lighter(sh(ls),DROPCUT,it)??sh(ls);U.addW=U.w>0;U.v=p?p.r:Math.max(1,Math.round((ls.r||10)*.6));wheelsBack(it);return regrid(it,g)}
 const after=n&&wayOf(it)==='top'&&canStyle(it);                                                   // a set after the top set: lighter, at the top of the rep range
 let w=row.w!=null&&row.w!==''?+row.w:ls?sh(ls):h&&h.w!=null?h.w:prev.length?sh(prev[0]):it.w0!=null?w0In(it.w0):0;
 if(!w&&g.t!=='bw'&&!prev.length&&!ls)w=firstGuess(g);
 if(after&&n===1){const l=lighter(sh(ls),TOPCUT,it);if(l!=null)w=l}
 U.w=w;U.addW=w>0;
 U.v=Math.round(hold?(+row.s||(h?h.r:prev[n]?.s||it.reps||ex.hold||30)):(+row.r||(ls?ls.r:h?h.r:prev[n]?.r||prev.at(-1)?.r||it.reps||S.cfg.reps||10)));
 if(after&&!hold&&row.r==null)U.v=repRange(it)[1];
 wheelsBack(it);regrid(it,g)}
function regrid(it,g){const st=stepOf(it);if(g.t==='stack'&&U.w>0)setStack(st);U.grid=gridFor(U.w||st,st);if(g.t==='bw')U.grid=[0,...gridFor(U.w||st,st)]}
/* one quiet line under the exercise: how this set compares, or what the plan says */
function note(it,ex){if(it.dp)return 'As many as you can';const prev=workOnly(prevSets(it.ex)),mine=workOnly(it.sets),n=mine.length;if(n&&wayOf(it)==='top'&&U.w<sh(mine[0])-.01)return 'Lighter than your top set';const hold=ex.kind==='hold',day=prev.length?onDay(lastStart(it.ex)):'';
 if(!prev.length)return n?'':it.w0!=null&&it.sets.length===0?'First time. Start here.':gearOf(ex,it).t==='bw'?'New to you. Take it steady.':'New to you. Start light.';
 const p=prev[n];if(!n)return `Last time, ${setTxt(prev[0],ex,1)}`;
 const d=mine.reduce((a,s,j)=>a+(prev[j]&&Math.abs(sh(s)-sh(prev[j]))<.05?((hold?s.s:s.r)||0)-((hold?prev[j].s:prev[j].r)||0):0),0),up=mine.some((s,j)=>prev[j]&&sh(s)-sh(prev[j])>.05);
 return up?`Heavier than ${day}`:d>0?`${hold?`${d} s`:many(d,'rep')} ahead of ${day}`:d<0?'Steady is fine':`Level with ${day}`}
/* a set in words: "10 reps at 50 kg", "40 s", or short: "50 kg × 10" */
function setTxt(s,ex,long){const w=sh(s),e=ex.sides==='each'?' a side':'';if(ex.kind==='hold')return `${s.s} s${e}${w?` with ${num(w)} ${S.unit}`:''}`;
 if(long)return `${many(s.r,'rep')}${e}${w?` at ${num(w)} ${S.unit}`:''}`;return w?`${num(w)} ${S.unit} × ${s.r}`:many(s.r,'rep')+e}
const rngTxt=(x,ex)=>{const o=x[3]||{},r=String(o.rng||(x[2]||(ex.kind==='hold'?ex.hold:S.cfg.reps))).replace('–',' to ').replace(/ s$/,'');return ex.kind==='hold'?`${r} s`:/leg|side/.test(r)?r.replace(' per ',' reps a '):`${r} reps`};
/* what you'll lift today, for a planned exercise that isn't started yet */
function targetLine(x){const ex=exBy(x[0]),w=planW(x),way=wayOf({ex:x[0],way:(x[3]||{}).way});
 return `${many(x[1]||defSets(),'set')} of ${rngTxt(x,ex)}${w?`, ${num(w)} ${S.unit}`:''}${way?way==='top'?', top set':', drop set':''}`}
const itemAsPlan=it=>[it.ex,it.target,it.reps,{rng:it.rng,note:it.note,step:it.step,w:it.w0,g:it.g,ew:it.ew,way:it.way}];
const ssTag=g=>g?`<span class="ss" aria-label="Superset ${g}">${esc(g)}</span>`:'';

const act=h=>{const a=$('#act');a.innerHTML=h;a.hidden=!h||U.tab!=='today'};
let raf=0,liftTill=0;
function today(){const p=$('#p-today');cancelAnimationFrame(raf);const A=S.active;
 if(!A){U.rest=null;const dn=!U.again&&doneToday();if(dn)return finished(dn);return ready()}
 if(!A.items.length)return emptyActive();checkDrops(A);
 if(UI.cur==null||!A.items[UI.cur]){const f=focusIdx(A);UI.cur=f<0?A.items.length-1:f;load()}
 const it=A.items[UI.cur],ex=exBy(it.ex),g=gearOf(ex,it),i=mainSets(it).length,shut=early(it),tg=shut?i:planned(it),dp=it.dp&&!U.rest,resting=!!U.rest,hold=ex.kind==='hold',full=isDone(it);
 if(!U.grid.length)load();
 const nxI=resting?focusIdx2(A):-1,nw=nxI>=0&&nxI!==UI.cur?A.items[nxI]:null,li=resting&&U.last?A.items[U.last.i]:null,ls=li&&li.sets.at(-1);
 const segs=`<div class="segs" role="group" aria-label="${shut?`Complete, ${many(i,'set')} done`:`${i} of ${tg} sets done`}">${Array.from({length:Math.max(1,tg)},(_,j)=>`<i class="${dp&&j===i-1?'n':shut||j<i?'d':j===i?'n':''}"></i>`).join('')}</div>`;
 const lv=C.on?C:null,stop=resting&&!nw&&!full;   // resting with sets left: you can also stop here
 const setN=dp?'Drop set, no rest':shut?i?`${many(i,'set')} done`:'No sets logged':`${it.g?`Superset ${it.g}, set`:'Set'} ${Math.min(i+1,tg)} of ${tg}`;
 const left=resting?`<h1 class="sd">${esc(U.said)}</h1><p class="sub">${ls?failBtn(setTxt(ls,exBy(li.ex),1),failed(ls),isPB(li.ex,ls)):''}</p><div class="dials" style="width:auto"><div><div class="big clock" id="rt" role="timer">${fmt(Math.max(0,(U.rest.end-Date.now())/1e3))}</div><p class="sub" style="margin-top:8px">${nw?`Rest, then ${esc(lc1(exBy(nw.ex).name))}`:`Rest, then set ${i+1} of ${tg}`}</p><div style="display:flex;gap:8px;margin-top:16px"><button class="cap" data-do="more">Add 30 s</button><button class="cap" data-do="undoSet">Undo</button></div></div></div>`
 :`<h1><button data-do="how:${esc(it.ex)}" aria-label="${esc(ex.name)}, how to do it">${esc(ex.name)}${play_}</button></h1><p class="sub">${full?setN:failBtn(setN,failOn())}<br><span id="snt">${esc(noteNow())}</span></p>
  <div class="dials">${g.t==='bw'&&!U.addW?`<div class="big bw"><span>Body<br>weight</span><button class="cap" data-do="addW">Add weight</button></div>`:wheel('w','Weight',U.grid,nearIdx(U.grid,U.w),()=>unitOf(ex,it)+(g.t==='bw'?' added':''),v=>setW(v,0,1),1)}
  ${lv?`<div class="cnt_"><div class="big"><span id="rp"></span><em id="ro"></em></div><p class="sub" id="cph"></p></div>`:hold?wheel('v','Seconds',holdGrid(U.v),nearIdx(holdGrid(U.v),U.v),v=>ex.sides==='each'?'s a side':'seconds',v=>{U.v=v},1):wheel('v','Reps',Array.from({length:100},(_,i)=>i+1),Math.max(0,U.v-1),repsUnit(ex),v=>{U.v=v},1)}</div>`;
 const then=A.items.map((y,j)=>[y,j]).filter(([y,j])=>j!==UI.cur&&openIt(y)),had=A.items.map((y,j)=>[y,j]).filter(([y,j])=>j!==UI.cur&&!openIt(y));
 const kept=p.querySelector('.rig'),key=it.ex+g.t+(g.t==='stack'?U.per+'/'+U.off:''),same=kept&&kept.dataset.k===key&&g.t==='stack';
 const prev=workOnly(prevSets(it.ex));
 p.innerHTML=`<div class="bar"><span id="ck">${clockTxt(A)}</span><b>${esc(dayTitle(wTitle(A)))}</b><button data-do="finAsk">Finish</button></div>
 <section class="studio st ${g.t==='stack'?'':'wide'}">${segs}<div class="left">${left}</div><div class="rig"></div></section>
 <div class="sec" style="padding-top:22px"><div class="hh"><h2>Sets</h2>${tickBtn(UI.cur,i&&!full&&!stop&&!dp)}</div><ul>${Array.from({length:it.sets.length+(dp?1:0)+Math.max(0,tg-i)},(_,j)=>{const L=it.sets.length,s=it.sets[j],drop=dp&&j===L,nowS=j===L&&!full,q=i+j-L-(dp?1:0),pv=drop?prevSets(it.ex).find(x=>x.dr):prev[s?j:q],nm=s?setLabel(it,j):drop?'Drop':nowS?(resting?'Up next':'Now'):`Set ${q+1}`,
   lt=!s&&!drop&&q>0&&wayOf(it)==='top'&&canStyle(it)&&!(pv&&pv.b),t0=lt&&workOnly(it.sets)[0],lw=t0&&lighter(sh(t0),TOPCUT,it);
  return `<li>${s?`<button class="row set" data-do="setSheet:${UI.cur}:${j}" aria-label="${nm}, ${esc(setTxt(s,ex,1))}${isPB(it.ex,s)?', your best':''}${failed(s)?', to failure':''}. Change it">`:`<div class="row set ${nowS?'now':'todo'}">`}<div><b>${nm}</b>${s&&(s.type&&!s.dr||failed(s))?`<small>${failed(s)?'To failure':{w:'Warm-up',d:'Drop set'}[s.type]||''}</small>`:''}</div><span class="r">${s?`${marks(it.ex,[s])}<span class="v">${esc(setTxt(s,ex))}</span>`:lt?(lw!=null?`Aim for ${esc(setTxt({w:lw,u:S.unit,r:repRange(it)[1]},ex))}`:t0?`Aim for ${esc(rngTxt(itemAsPlan(it),ex))}`:'About 10% lighter'):pv?`Last time ${esc(setTxt(pv,ex))}`:drop?`Aim for ${esc(U.w>0?`${num(U.w)} ${S.unit}`:'body weight')}`:`Aim for ${esc(rngTxt(itemAsPlan(it),ex))}`}</span>${s?'</button>':'</div>'}</li>`}).join('')}</ul>
 <div class="caps"><button class="cap" data-do="addSet">Add set</button><button class="cap" data-do="change:${UI.cur}">Change</button></div>${it.unote?`<p class="sub nt">${esc(it.unote)}</p>`:''}</div>
 <div class="sec th"><h2>${then.length?'Still to come':'That’s the last one'}</h2><ul>${wuRow(A,'w')}${then.map(([y,j])=>`<li class="ck"><button class="row" data-do="now:${j}" aria-label="Do ${esc(exBy(y.ex).name)} now">${ico(exBy(y.ex),y)}<div><b>${esc(exBy(y.ex).name)}</b><small>${y.sets.length?`${esc(sumSets(y,exBy(y.ex)))}. ${many(planned(y)-mainSets(y).length,'set')} left`:esc(targetLine(itemAsPlan(y)))}</small></div>${ssTag(y.g)}</button>${tickBtn(j)}</li>`).join('')}${walkRow(walkAfter(A.planDays))}<li><button class="row add" data-do="addEx"><i class="pl">${plus_}</i><div>Add an exercise</div></button></li></ul></div>
 ${had.length?`<div class="sec th"><h2>Done</h2><ul>${had.map(([y,j])=>{const e=exBy(y.ex);return `<li class="ck"><button class="row dn" data-do="now:${j}" aria-label="${esc(e.name)}, complete, ${esc(didTxt(y))}${y.sets.some(s=>isPB(y.ex,s))?', your best':''}${y.sets.some(failed)?', to failure':''}. Open it">${ico(e,y)}<div><b>${esc(e.name)}</b><small>${esc(didTxt(y))}</small></div>${marks(y.ex,y.sets)}</button>${tickBtn(j)}</li>`}).join('')}</ul></div>`:''}`;
 act(resting?`${stop?'<button class="alt" data-do="finEx">Finish exercise</button>':''}<button class="go" data-do="skip">${nw?'Start '+esc(lc1(exBy(nw.ex).name)):`Start set ${i+1}`}</button>`:lv?`<button class="go" data-do="stopCount">${hold?'Stop':'Stop counting'}</button>`:dp?'<button class="alt" data-do="skipDrop">Skip it</button><button class="go" data-do="log">Log drop</button>':full?`<button class="go" data-do="onward">${then.length?'Next exercise':'Finish'}</button>`:`<button class="alt" data-do="count">${hold?'Time it with me':'Count with me'}</button><button class="go" data-do="log">Log set</button>`);
 const r=$('.rig');if(same){r.replaceWith(kept);plates();pinAt(pinHome());if(!resting&&!lv)move(0)}else draw();$('.rig').dataset.k=key;fitLeft();placeWheels();if(lv)drawC();if(resting||lv)tick()}
/* long exercise names: a size smaller, then the wheels give way, so nothing ever overlaps */
function fitLeft(){const l=$('.left'),h=l&&l.querySelector('h1');if(!h)return;h.style.fontSize='';l.style.removeProperty('--num');const one=()=>h.getBoundingClientRect().height<parseFloat(getComputedStyle(h).fontSize)*1.7;
 for(const f of ['',.88,.78]){h.style.fontSize=f?`calc(var(--h1)*${f})`:'';if(one())break}if(!one())h.style.fontSize='calc(var(--h1)*.88)';
 const over=()=>{const d=l.querySelector('.dials');return d.getBoundingClientRect().bottom-l.getBoundingClientRect().bottom};let n=css('--num');for(let i=0;i<9&&over()>1;i++){n-=3;l.style.setProperty('--num',n+'px')}}
const lc1=n=>/^[A-Z][a-z]/.test(n)&&!/^(Arnold|Bulgarian|Romanian|Smith|Zottman|Bayesian|Copenhagen|Cossack|Pallof|Nordic|Svend|Tate|Roman)/.test(n)?n[0].toLowerCase()+n.slice(1):n;
const holdGrid=v=>{const o=[];for(let s=5;s<=300;s+=5)o.push(s);if(v&&!o.includes(v)){o.push(v);o.sort((a,b)=>a-b)}return o};
const clockTxt=A=>{const s=(Date.now()-A.start)/1e3;return s>6*3600?onDay(A.start).replace(/^./,c=>c.toUpperCase()):s>=3600?`${Math.floor(s/3600)} h ${Math.floor(s%3600/60)} min`:fmt(s)};
function sumSets(it,ex){const w=workOnly(it.sets);if(!w.length)return many(it.sets.length,'warm-up set');const ks=[...new Set(w.map(sh))],dr=it.sets.some(s=>s.dr)?', then a drop':'';if(ex.kind==='hold')return w.map(s=>s.s).join(', ')+' s';
 return `${w.map(s=>s.r).join(', ')} reps${ks.length===1?(ks[0]?` at ${num(ks[0])} ${S.unit}`:''):`, up to ${num(Math.max(...ks))} ${S.unit}`}${dr}`}
const draw=from=>{const A=S.active,it=A&&A.items[UI.cur];if(!it)return;const g=gearOf(exBy(it.ex),it);$('.rig').innerHTML=rig(g,from);if(g.t==='stack'){plates();pinAt(pinHome())}};
/* where to go after this set: the partner in a superset, this exercise again, or the next one */
function focusIdx2(A){const c=UI.cur;if(A.items[c]&&A.items[c].dp)return c;UI.cur=null;const it=A.items[c];let f;if(it&&openIt(it)&&!it.g)f=c;else if(it&&it.g){const blk=A.items.map((x,j)=>[x,j]).filter(([x])=>x.g&&x.g[0]===it.g[0]&&openIt(x));blk.sort((a,b)=>a[0].sets.length-b[0].sets.length||a[1]-b[1]);f=blk.length?blk[0][1]:-1}else f=-1;
 if(f<0){for(let k=1;k<=A.items.length;k++){const j=(c+k)%A.items.length;if(openIt(A.items[j])){f=j;break}}}UI.cur=c;return f}
/* a wheel, the pin or typing changes the weight; the picture follows */
function setW(v,drag,fromWheel){const it=S.active&&S.active.items[UI.cur],g=it&&gearOf(exBy(it.ex),it);v=Math.max(0,Math.round(v*100)/100);if(v===U.w)return;const was=U.w;U.w=v;const wk=wheels.w;if(wk&&!fromWheel)wk.go(nearIdx(wk.vals,v));if(!g)return;
 if(g.t==='stack'){plates();if(!drag){const [,vv]=pinS?pinS.stop():[pinY,0];pinS=spring({from:pinY,to:pinHome(),v:vv,response:.3,step:pinAt,end(){pinS=null}})}}
 else if(g.t==='bar'){const a=platesFor(was,g),b=platesFor(v,g);if(a.join()===b.join())return;let i=0;while(i<a.length&&a[i]===b[i])i++;draw(i)}
 else if($('#dbi')){const d=$('#dbi');d.style.transition='transform .35s cubic-bezier(.22,1,.36,1)';d.style.transform=`scale(${dbs()})`}}

/* ---- the frame loop: the weight settles as you rest, and moves with the count ---- */
function tick(){cancelAnimationFrame(raf);
 if(U.rest){const l=(U.rest.end-Date.now())/1e3;if(l<=0)return restOver();if(l<=10&&l>8.5&&!U.rest.w&&U.rest.len>25){U.rest.w=1;speak('rest10','info')}
  const e=$('#rt');if(e){const s=fmt(Math.ceil(l));if(e.textContent!==s)e.textContent=s}if(!calm&&performance.now()>liftTill)move(LIFT*Math.min(1,l/U.rest.len))}
 else if(C.on){if(!calm)move(LIFT*C.h())}
 else return;raf=requestAnimationFrame(tick)}
function restOver(){sfx('rest');if(!U.rest.ex)speak('restover','info');try{navigator.vibrate&&navigator.vibrate([60,60,60])}catch(e){}advance()}
function advance(){const A=S.active;if(!A)return;const l=U.rest?(U.rest.end-Date.now())/1e3:0,y=U.rest?LIFT*Math.max(0,Math.min(1,l/U.rest.len)):0,was=UI.cur,f=focusIdx2(A);U.rest=null;if(f>=0)UI.cur=f;load();keepUI();today();$('#p-today').scrollTop=0;
 if(UI.cur===was&&y>2&&!calm)spring({from:y,to:0,damping:.7,response:.3,step:v=>move(Math.max(0,v))})}
/* the rest runs on the clock, so it is right even after the phone was locked */
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(U.rest)tick()});
setInterval(()=>{if(U.rest&&document.hidden&&U.rest.end<=Date.now())restOver()},1000);

/* ---- log one set. The saved shape is the same as always: {w,u,r or s,t,type} ---- */
function log(extra={}){noUndo();   // an Undo still on screen must never take this set with it
 const A=S.active,i=UI.cur,it=A.items[i],ex=exBy(it.ex),hold=ex.kind==='hold',n=workOnly(it.sets).length,pv=workOnly(prevSets(it.ex))[n],t=Date.now(),row=(it.rows||[])[0]||{};ensureAC();
 const st={u:S.unit,t};if(U.w>0)st.w=U.w;else st.w=0;if(hold)st.s=U.v;else st.r=U.v;if(row.type)st.type=row.type;const drop=it.dp;if(drop){st.type='d';st.dr=1;if(failOn())st.f=1;delete it.dp}else if(failOn())st.type='f';U.fail=null;Object.assign(st,extra);
 it.sets.push(st);it.rows=(it.rows||[]).slice(1);if(it.sets.length>(it.target||defSets()))it.target=it.sets.length;it.done=false;tidySets(it);
 rebuildPB();const best=PBLOG.find(l=>l.s===st),had=prevSets(it.ex).length>0,d=pv?(hold?st.s-(pv.s||0):st.r-(pv.r||0)):0,dw=pv?sh(st)-sh(pv):0,day=had?onDay(lastStart(it.ex)):'';
 U.said=best?'Your best yet':drop?'Drop done':!had?(n?'Good set':'Good start'):!pv?'One more than last time':dw>.05?`Heavier than ${day}`:dw<-.05?'Good set':d>0?`${d} ${hold?'s ':''}more than ${day}`:d===0?`Level with ${day}`:'That one counts';
 U.last={i};save();if(best){sfx('pb');setTimeout(()=>speak(pick(['pb','pb2']),'info'),350)}else sfx('set');try{navigator.vibrate&&navigator.vibrate(best?[20,50,20]:12)}catch(e){}
 /* the last set of an exercise that ends with a drop: no rest, the lighter weight is ready */
 if(!drop&&wantsDrop(it)){it.dp=1;it.target=targetOf(it)+1;save();load();keepUI();today();$('#p-today').scrollTop=0;return toast(`${U.said}. Now the drop, no rest`)}
 moveOn(it,best,t)}
/* after a set: finish, go to the superset partner, or rest. The rest counts from `t`, when the set was logged */
function moveOn(it,best,t){const A=S.active;
 if(A.items.every(x=>!openIt(x))){if(!best)speak('alldone','info');return finish()}
 const nf=focusIdx2(A),nx=A.items[nf];
 if(it.g&&nx!==it&&nx.g&&nx.g[0]===it.g[0]&&nx.sets.length<it.sets.length){UI.cur=nf;load();keepUI();today();$('#p-today').scrollTop=0;toast(`${U.said}. Now ${lc1(exBy(nx.ex).name)}, no rest`);setTimeout(()=>speak('ssnext','info'),best?900:200);return}
 const another=nx!==it,len=restSecs(it,another&&!it.g);if(len<=0||t+len*1e3<=Date.now()){UI.cur=nf;load();keepUI();return today()}
 U.rest={end:t+len*1e3,len,ex:another?1:0};liftTill=performance.now()+420;keepUI();if(!best)setTimeout(()=>speak(another?'nextex':pick(['rest1','rest2','rest3']),'cue'),300);
 today();$('#p-today').scrollTop=0;if(!calm)spring({from:0,to:LIFT,damping:.85,response:.36,step:move})}
function undoSet(){const it=U.last&&S.active&&S.active.items[U.last.i];if(!it||!it.sets.length)return;noUndo();const s=it.sets.pop();setGone(S.active,[s]);it.done=false;if(s.dr)it.dp=1;tidySets(it);UI.cur=U.last.i;U.rest=null;rebuildPB();save();load();U.w=sh(s);U.v=s.s||s.r||U.v;U.addW=U.w>0;U.fail=failed(s)?failKey():null;regrid(it,gearOf(exBy(it.ex),it));keepUI();today()}

/* ---- to failure: the faint star after "Set 2 of 3", or after the set you just logged while you rest. One tap turns it red, another takes it back.
   It is saved as the set's type, 'f', the same mark the set sheet has always written, so older versions and backups read it too.
   Before logging, U.fail remembers which set is meant (workout, exercise, how many sets are in), so it can never slip onto another one ---- */
const failKey=()=>{const A=S.active,it=A&&A.items[UI.cur];return it?`${A.start}:${it.ex}:${it.sets.length}`:''},failOn=()=>!!U.fail&&U.fail===failKey();
const failBtn=(t,on,best)=>`<button class="fs" data-do="fail" aria-pressed="${on}" aria-label="${esc(t)}${best?', your best':''}, to failure">${esc(t)}<span class="mk" aria-hidden="true">${best?star:''}${redStar}</span></button>`;
/* the quiet line under it: what the red star means while it is on, else how this set compares */
const noteNow=()=>{const it=S.active.items[UI.cur];return isDone(it)?early(it)?'Marked complete':'All sets done':failOn()?'To failure':C.on?'':note(it,exBy(it.ex))};
function toggleFail(){const it=U.rest&&U.last&&S.active&&S.active.items[U.last.i],s=it&&it.sets.at(-1),kb=$('.fs')?.matches(':focus-visible');
 if(s){if(s.dr){if(s.f)delete s.f;else s.f=1}else if(failed(s)){if(U.last.was)s.type=U.last.was;else delete s.type}else{U.last.was=s.type;s.type='f'}rebuildPB();save();keepUI();redraw();if(kb)$('.fs')?.focus({preventScroll:true});return}
 U.fail=failOn()?null:failKey();$('.fs').setAttribute('aria-pressed',failOn());$('#snt').textContent=noteNow()}   // only the star and its line change, so a spinning number wheel isn't disturbed

/* ---- start and finish ---- */
/* the same fields the working app writes, so either version can open the workout */
function begin(items,name,planDay){const had=todaySets().ids;if(!S.active)S.active={start:Date.now(),name:'',items:[],planDays:[]};const A=S.active;A.planDays=A.planDays||[];
 const add=items.filter(([id])=>!A.items.some(i=>i.ex===id)&&(planDay||!had.has(id)));
 add.forEach(([ex,sets,reps,x])=>{const it={ex,sets:[],target:sets||defSets(),reps:reps||0};if(x){if(x.g)it.g=x.g;if(x.rest!=null)it.rest=x.rest;if(x.rng)it.rng=x.rng;if(x.note)it.note=x.note;if(x.w!=null)it.w0=x.w;if(x.step)it.step=x.step;if(x.ew)it.ew=x.ew;if(x.way!=null)it.way=x.way}A.items.push(it)});
 if(planDay){A.planDays.push(planDay);const pr=wuPref(planDay.id);A.wu={w:(A.wu&&A.wu.w)||pr.w,c:(A.wu&&A.wu.c)||pr.c};const pd=(planById(planDay.id)||{days:[]}).days[planDay.day];if(pd&&(pd.wu||pd.cd))A.wuIds={w:pd.wu,c:pd.cd}}
 A.name=!A.name||A.name==='Workout'?name:(A.name.includes(name)?A.name:`${A.name} + ${name}`).slice(0,60);
 rebuildPB();save();U.again=false;U.rest=null;return add.length}
function startDay(d){if(isYoga(d))return yogaGo(d);if(d.sched){const x=S.sched.find(y=>y.id===d.sched);if(x)x.done=true}UI.cur=null;U.grid=[];ensureAC();const own=!S.active;begin(d.items,d.name,d.planDay);if(d.sched&&own)S.active.sched=d.sched;UI.cur=0;load();keepUI();go('today');wake(true)}
function finish(){const A=S.active;if(!A)return;noUndo();if(leftOpen(A)){hide();return go('today')}stopCount();U.rest=null;   // begun on an earlier day: putAway() files it, on its own day
 if(!A.items.some(i=>i.sets.length)){unstart();goneW(A.start);S.active=null;UI.cur=null;save();U.grid=[];today();return}
 const lastT=Math.max(...A.items.flatMap(i=>i.sets.map(s=>s.t||A.start)));A.end=Date.now()-lastT>2*36e5?lastT+6e4:Date.now();   // left open overnight: it ended with its last set
 A.items=A.items.filter(i=>i.sets.length);A.items.forEach(cancelDrop);if(!A.name||A.name==='Workout'){A.name=wTitle(A);A.autoName=1}A.items.forEach(i=>{if(!i.done){i.done=true;i.doneAt=A.end}});S.workouts.unshift(A);
 const pd=(A.planDays||[]).filter(x=>S.plan&&x.id===S.plan.id);if(pd.length){const p=planById(S.plan.id);if(p)S.plan.next=(Math.max(...pd.map(x=>x.day))+1)%p.days.length}
 S.active=null;UI.cur=null;U.grid=[];rebuildPB();save();keepUI();wake(false);sfx('done');setTimeout(()=>speak('wdone','info'),500);U.fresh=true;U.again=false;hide();go('today',1);U.fresh=false;
 requestAnimationFrame(()=>requestAnimationFrame(()=>all('.after').forEach(a=>a.style.opacity=1)))}
/* an exercise leaves the workout you're in: with its sets when you removed it here (`all`), without them when it only left your plan */
function dropEx(j,all){const A=S.active,it=A.items[j],kept=it.sets.length&&!all;if(kept){delete it.dp;it.target=it.sets.length;it.done=true;it.doneAt=Date.now()}else{setGone(A,it.sets);A.items.splice(j,1)}
 const gone=!kept;if(j===UI.cur){stopCount();U.rest=null;UI.cur=null;U.grid=[]}else if(gone&&UI.cur>j)UI.cur--;if(gone&&U.last)U.last=U.last.i===j?null:{i:U.last.i-(U.last.i>j?1:0)};keepUI()}
/* open today's finished workout again to add or fix a set */
function reopen(){const w=doneToday();if(!w||w.yoga||S.active)return;S.workouts=S.workouts.filter(x=>x!==w);delete w.end;w.items.forEach(i=>{i.done=true;i.doneAt=i.doneAt||w.start});
 const pd=(w.planDays||[]).filter(x=>S.plan&&x.id===S.plan.id);if(pd.length)S.plan.next=Math.max(...pd.map(x=>x.day));w.re=Date.now();S.active=w;UI.cur=w.items.length-1;U.grid=[];rebuildPB();save();load();today()}
const doneToday=()=>S.workouts.find(w=>dkey(w.start)===todayKey())||null;

/* ---- the three quiet screens: before, after, and nothing planned ---- */
const kitRow=(id,n,v='')=>`<li><button class="row" data-do="${id}"><div>${n}</div>${v?`<span class="r">${v}</span>`:''}${chev}</button></li>`;
function wuRow(A,k){if(k==='w'&&(setsDone(A)||!wuOn(A,'w')||A.wuDone&&A.wuDone.w))return '';const ids=wuIdsFor(A,k);return `<li><button class="row" data-do="wu:${k}"><img src="${A_('imat')}" alt="" width="48" height="48"><div><b>${k==='w'?'Warm-up':'Cool-down'}</b><small>${many(ids.length,'move')}, ${rtMins(ids)} min</small></div>${chev}</button></li>`}
const A_=A;
/* a milestone, said once and quietly */
const msTxt=ms=>{const m=ms.find(x=>/^[\d,]+ /.test(x));return m?` That makes ${m}.`:ms.includes('Comeback')?' Good to have you back.':ms.includes('Six-day week')?' A full six-day week.':''};
function ready(){const p=$('#p-today'),d=planOn(todayKey()),pl=S.plan&&planById(S.plan.id);
 if(!d){const nx=nextDay(),cu=cutHere(todayKey()),bl=!cu&&!doneToday()&&blankOn(todayKey()),Q=queued();p.innerHTML=`<div class="studio"><div class="top">${pl||Q||S.sched.some(x=>!x.done)?`<h1>${U.again?'Done for today':'Rest day'}</h1><p class="sub big17">${cu&&!doneToday()?`You removed ${esc(lc1(dayTitle(cu.name)))}. `:bl?`${esc(dayTitle(bl.name))} has no exercises left. `:''}${nx?`${esc(nx.name)} is next, ${esc(whenTxt(nx.k))}.`:Q?`${esc(planById(Q.id).name)} starts ${esc(whenTxt(Q.start))}.`:'Nothing planned.'}</p>`:`<h1>What do you want to train?</h1><p class="sub big17">Follow a plan and this page always knows what’s next.</p>`}</div>${pl?weekBar(weekPlates()):`<div class="rest1"><img src="${A('mat')}" alt=""></div>`}</div>
  <div class="sec"><ul class="group">${cu&&!doneToday()?kitRow('uncut:'+todayKey(),`Put ${esc(lc1(dayTitle(cu.name)))} back`):bl&&bl.id?kitRow(`dayEdit:${bl.id}:${bl.day}`,`Add exercises to ${esc(lc1(dayTitle(bl.name)))}`):''}${pl||Q?(nx?kitRow('startNext','Train today anyway',esc(nx.name)):''):kitRow('plans','Choose a plan')}${kitRow('quick','Pick a quick workout')}${kitRow('addEx','Choose exercises yourself')}${kitRow('cardio','Log cardio')}</ul></div>`;
  return act(pl||Q?'':'<button class="go" data-do="plans">Choose a plan</button>')}
 if(isYoga(d))return yogaReady(d);
 const x0=d.items[0],ex=exBy(x0[0]),fake={ex:x0[0],note:(x0[3]||{}).note,rng:(x0[3]||{}).rng,step:(x0[3]||{}).step,reps:x0[2],w0:(x0[3]||{}).w,ew:(x0[3]||{}).ew,sets:[]},g=gearOf(ex,fake),h=hint(fake),pv=workOnly(prevSets(x0[0]))[0];
 U.w=h&&h.w!=null?h.w:pv?sh(pv):fake.w0!=null?w0In(fake.w0):firstGuess(g);if(g.t==='stack')setStack(stepOf(fake));
 const parts=[...new Set(d.items.map(i=>exBy(i[0]).part))],pA={items:d.items.map(i=>({ex:i[0],sets:[]})),wu:d.planDay?wuPref(d.planDay.id):{w:S.cfg.wu},wuIds:wuIdsOfDay(d.planDay)};
 p.innerHTML=`<div class="bar"><span></span><b></b><button data-do="otherDay">Change</button></div><section class="studio st rd ${g.t==='stack'?'':'wide'}"><div class="left"><h1>${esc(dayTitle(d.name))}</h1><p class="sub">${esc(d.focus||joinParts(parts))}</p><div class="dials" style="width:150px"><div class="big">${d.items.length}<em>${d.items.length===1?'exercise':'exercises'}</em></div><p class="sub" style="margin-top:8px">About ${estMins(d.items)} minutes${d.cardio&&d.cardio[1]>=30?`, then the walk`:''}${d.planDay&&pl?`<br>Day ${d.planDay.day+1} of ${planById(d.planDay.id)?.days.length||''}`:''}</p></div></div><div class="rig"></div></section>
 ${tipCard(d)}<div class="sec th" style="padding-top:22px"><h2>Today’s exercises</h2>${d.say||d.tip?`<p class="sub">${esc([d.say,d.tip].filter(Boolean).join(' '))}</p>`:''}<ul>${wuRow(pA,'w')}${d.items.map((x,j)=>`<li><button class="row" data-do="planEdit:${d.k}:${j}" aria-label="${esc(exBy(x[0]).name)}, ${esc(targetLine(x))}. Change it">${ico(exBy(x[0]),x[3])}<div><b>${esc(exBy(x[0]).name)}</b><small>${esc(targetLine(x))}</small></div>${ssTag((x[3]||{}).g)}${chev}</button></li>`).join('')}${walkRow(d.cardio)}</ul>${goneRow(d)}</div>`;
 act(`<button class="go" data-do="start">Start ${esc(lc1(dayTitle(d.name)))}</button>`);
 $('.rig').innerHTML=rig(g);if(g.t==='stack'){plates();pinAt(pinHome());const s=$('.stack');s.classList.add('still')}}
const wuIdsOfDay=pd=>{const d=pd&&(planById(pd.id)||{days:[]}).days[pd.day];return d&&(d.wu||d.cd)?{w:d.wu,c:d.cd}:undefined};
const joinParts=ps=>{ps=ps.map(p=>p.toLowerCase()).slice(0,4);return (ps.length>1?ps.slice(0,-1).join(', ')+' and '+ps.at(-1):ps[0]||'').replace(/^./,c=>c.toUpperCase())};
function emptyActive(){$('#p-today').innerHTML=`<div class="studio"><div class="top"><h1>Your own workout</h1><p class="sub big17">Add the first exercise and it’s ready to log.</p></div><div class="rest1"><img src="${A('mat')}" alt=""></div></div><div class="sec"><ul class="group">${kitRow('dropActive','Never mind, close it')}</ul></div>`;act('<button class="go" data-do="addEx">Add an exercise</button>')}
function finished(w){if(w.yoga)return yogaDone(w);const kgs=vol(w),n=setsDone(w),key=starKey(w.items),ms=msIn(w),first=S.workouts.length===1,cd=wuOn(w,'c')&&!(w.wuDone&&w.wuDone.c),pl=weekPlates(U.fresh);
 $('#p-today').innerHTML=`<div class="studio"><div class="top"><h1>${first?'Day one, done':esc(doneName(wTitle(w)))}</h1><p class="sub big17">${many(n,'set')} in ${many(Math.max(1,Math.round((w.end-w.start)/6e4)),'minute')}.${kgs?` ${Math.round(show(kgs)).toLocaleString('en')} ${S.unit} lifted in all.`:''}${esc(msTxt(ms))}</p></div>${weekBar(pl)}</div>
 ${first&&!FB.user?`<div class="card"><h3>Keep it safe</h3><p class="sub">Save your plan and today’s numbers to your Google account, so a new phone never costs you your progress.</p><div class="pair"><button class="go gg" data-do="google">${G_}Save with Google</button></div></div>`:''}
 ${walkCard(w)}<div class="sec th"><h2>What you did</h2>${key?`<span class="sub">${key}</span>`:''}<ul>${w.items.map(x=>{const e=exBy(x.ex);return `<li><button class="row" data-do="how:${esc(x.ex)}">${ico(e,x)}<div><b>${esc(e.name)}</b><small>${esc(sumSets(x,e))}</small></div>${marks(x.ex,x.sets)}</button></li>`}).join('')}</ul><div class="caps"><button class="cap" data-do="doneSheet:${w.start}">Remove</button></div></div>
 <div class="sec"><ul class="group">${cd?kitRow('wu:c','Cool-down',rtMins(wuIdsFor(w,'c'))+' min'):''}${kitRow('cardio','Add cardio',cardioOn(todayKey()).length?cardioOn(todayKey()).reduce((a,c)=>a+c.mins,0)+' min':'')}${kitRow('again','Train something else')}</ul></div>`;
 act('<button class="alt" data-do="reopen">Not finished</button><button class="go" data-do="tab:plan">See my week</button>')}
