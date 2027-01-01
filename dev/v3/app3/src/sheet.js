/* ===== The sheet: follows the finger, can be thrown away. Explainer, library, set editor and the small choices live in it ===== */
const dlg=$('#dlg'),shE=$('.sheet'),scrim=$('.scrim');let sy=0,ss_=null,backTo=null,film=null,redo=null;
const sheetAt=y=>{sy=y;const h=shE.offsetHeight-40,p=Math.max(0,Math.min(1,1-y/h));shE.style.transform=`translateY(${y}px)`;scrim.style.opacity=p*.32;if(innerWidth<600){app.style.transform=p?`scale(${1-.045*p}) translateY(${10*p}px)`:'';app.style.borderRadius=p?'38px':'';document.documentElement.style.background=p?'#000':''}};
/* the same title again means "same sheet, fresh numbers": it keeps its place */
function sheet(t,b,back=null){const same=dlg.open&&$('#ti').textContent===t&&!closing,y=$('.in').scrollTop;film?.();film=null;backTo=back;$('#bk').hidden=!back;shE.classList.toggle('tall',b===''||!!back?.tall);$('#ti').textContent=t;const n=$('.in');n.classList.remove('x3');n.innerHTML=b;n.scrollTop=same?y:0;
 if(!dlg.open){dlg.showModal();$('#ti').focus();sy=shE.offsetHeight-40}if(same&&!ss_)return;closing=false;let v=0;if(ss_)[,v]=ss_.stop();sheetAt(sy);ss_=spring({from:sy,to:0,v,damping:1,response:.36,step:sheetAt,end(){ss_=null}})}
let closing=false;
function hide(v=0){if(!dlg.open)return;closing=true;if(ss_)[,v]=ss_.stop();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();ss_=spring({from:sy,to:shE.offsetHeight-40,v,damping:1,response:.3,eps:5,step:sheetAt,end(){ss_=null;closing=false;dlg.close();film?.();film=null;backTo=null;wpStop();app.style.transform=app.style.borderRadius='';document.documentElement.style.background=''}})}
dlg.addEventListener('cancel',e=>{e.preventDefault();hide()});
{let g=null;const G=$('.grab');G.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;if(ss_){ss_.stop();ss_=null}G.setPointerCapture(e.pointerId);g={o:e.clientY-sy,s:speed()}});
 G.addEventListener('pointermove',e=>{if(!g)return;const y=e.clientY-g.o;g.s.add(e.clientY);sheetAt(y<0?rubber(y,400):y)});
 for(const u of ['pointerup','pointercancel'])G.addEventListener(u,()=>{if(!g)return;const v=g.s.get();g=null;const h=shE.offsetHeight-40;sy+project(v,.99)>h*.5?hide(v):ss_=spring({from:sy,to:0,v,damping:.86,response:.34,step:sheetAt,end(){ss_=null}})})}
/* a short line at the top; `undo` offers to take the last thing back (the engine's snapshot() uses it) */
let tt;function toast(t,{undo=false}={}){const e=$('.toast');e.innerHTML=`<span>${esc(t)}</span>${undo?'<button data-do="undo">Undo</button>':''}`;e.classList.toggle('u',undo);e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),undo?6000:2600)}

/* ---- how to do it: the 3D film where there is one, else the equipment, the steps and your own numbers ---- */
/* the exercises that have a film: build.py fills this in from explainer-film/films. The pictures load only when one is opened */
const FILM=/*FILMS*/[];
const look3d=()=>$('#xpc')?.ready||new Promise((y,n)=>{const l=document.createElement('link');l.id='xpc';l.rel='stylesheet';l.href='film/film.css';l.onload=y;l.onerror=()=>{l.remove();n(Error('style'))};document.head.append(l)}).then(()=>{$('#xpc').ready=1});
function explain(id,back=null){const ex=exBy(id);if(back)back.tall=back.tall||0;
 if(FILM.includes(id)){sheet(ex.name,'',back);const failed=e=>{console.error(e);if($('#ti').textContent!==ex.name)return;shE.classList.remove('tall');about(ex,back)};
  return void Promise.all([import('./film/film.js'),fetch(`film/${id}/film.json`).then(r=>r.ok?r.json():Promise.reject(Error('film '+r.status))),look3d()]).then(([m,x])=>{if(!dlg.open||$('#ti').textContent!==ex.name)return;$('.in').classList.add('x3');const p=m.mount($('.in'),{base:`film/${id}/`,pack:true,exercise:x,last:back&&back.pick?{label:'Add it',go:()=>libPick.cb(id)}:null,onclose:()=>backTo?backTo.go():hide()});film=()=>p.close()}).catch(failed)}
 about(ex,back)}
function about(ex,back){const p=PB[ex.id],hs=S.workouts.filter(w=>w.items.some(x=>x.ex===ex.id&&x.sets.length)).slice(0,4);
 sheet(ex.name,`<div class="soon"><img src="${A(icoOf(ex))}" alt=""></div>
 <p class="sub">Works your ${esc((ex.pri||ex.part).toLowerCase())}${ex.sec?`, with help from ${esc(ex.sec.toLowerCase())}`:''}.</p>
 ${ex.cues.length?`<ol class="steps">${ex.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}
 ${p&&pbShown(ex.id)||hs.length?`<h3 class="h3">Your numbers</h3><ul>${p&&pbShown(ex.id)?`<li><div class="row set"><div>Best</div><span class="r"><span class="mk">${star}${failed(p.s)?redStar:''}</span><span class="v">${esc(setTxt(p.s,ex))}</span></span></div></li>`:''}${hs.map(w=>`<li><div class="row set"><div>${onDay(w.start).replace(/^./,c=>c.toUpperCase())}</div><span class="r">${w.items.find(x=>x.ex===ex.id).sets.some(failed)?`<span class="mk">${redStar}</span>`:''}${esc(sumSets(w.items.find(x=>x.ex===ex.id),ex))}</span></div></li>`).join('')}</ul>`:''}
 ${back&&back.from==='lib'?`<div class="pair"><button class="go" data-do="addOne:${esc(ex.id)}">Add to today</button></div>`:''}${ex.custom?`<div class="pair"><button class="alt" data-do="rmCustom:${esc(ex.id)}">Remove this exercise</button></div>`:''}`,back)}

/* ---- the library: 3D figures by muscle, a tap opens the film. It shows every exercise that has a film (FILM), so new ones
   appear by themselves; the rest are found by name. Figures are small pictures that load as they scroll into view ---- */
let libQ='',libP='',libPick=null;const libAt={};
function library(pick=null){libPick=pick;libP='';libQ='';libAt['']=0;libDraw()}
const libTitle=()=>libPick?'Add an exercise':'Exercise library',filmed=new Set(FILM);
/* one muscle's figures: the ones you do come first, then the simpler ones */
const figsOf=p=>allEx().filter(e=>e.part===p&&filmed.has(e.id)).sort((a,b)=>(PB[b.id]?1:0)-(PB[a.id]?1:0)||(a.lvl||9)-(b.lvl||9)||FILM.indexOf(a.id)-FILM.indexOf(b.id));
function libDraw(){const back=libP?{tall:1,go(){libP='';libDraw();$('.in').scrollTop=libAt['']||0}}:libPick&&libPick.back?{tall:1,go:libPick.back}:{tall:1,none:1};
 sheet(libP||libTitle(),`${libP?'':`<input id="q" type="search" placeholder="Name, muscle or equipment" aria-label="Search every exercise" value="${esc(libQ)}" autocomplete="off" autocorrect="off">`}<div id="ll">${libList()}</div>`,back);if(back.none)$('#bk').hidden=true}
/* the muscle in everyday words */
const PLAIN={'Pectorals':'Chest','Upper pectorals':'Upper chest','Lower pectorals':'Lower chest','Outer pectorals':'Outer chest','Inner pectorals':'Inner chest','Spinal erectors':'Lower back','Brachialis':'Biceps','Brachioradialis':'Forearms','Forearm flexors':'Inner forearms','Wrist flexors':'Inner forearms','Finger flexors':'Inner forearms','Forearm extensors':'Outer forearms','Glute medius':'Side glutes','Adductors':'Inner thighs','Soleus':'Lower calves','Serratus':'Ribs, under the arm'};
const how1=p=>{const w=(p||'').split(',')[0].split('(')[0].trim();return PLAIN[w]||w};
/* under a name: which part of the muscle, or what you need for it when that would only repeat the heading */
const figSub=e=>{const m=how1(e.pri);return m&&m!==e.part?m:(e.equip||e.part).split(',')[0]};
const fig=(e,wide)=>`<li class="fg${wide?' w':''}"><button data-do="howLib:${esc(e.id)}" aria-label="${esc(e.name)}, how to do it"><img src="figures/${esc(e.id)}.webp" alt="" loading="lazy" decoding="async"><b>${esc(e.name)}</b><small>${esc(figSub(e))}</small></button>${libPick?`<button class="ad" data-do="picked:${esc(e.id)}" aria-label="Add ${esc(e.name)}">${plus_}</button>`:''}</li>`;
/* an odd one goes first and wide, so every group ends on a full row, one figure or forty */
const figs=r=>`<ul class="figs">${r.map((e,i)=>fig(e,r.length%2&&!i)).join('')}</ul>`;
const libRow=e=>`<li><button class="row" data-do="${libPick?'picked':'howLib'}:${esc(e.id)}">${filmed.has(e.id)?`<img class="ft" src="figures/${esc(e.id)}.webp" alt="" width="48" height="48" loading="lazy">`:ico(e)}<div><b>${esc(e.name)}</b><small>${esc(e.pri||e.part)}${e.equip?`, ${esc(e.equip.toLowerCase())}`:''}</small></div>${libPick?`<i class="pl">${plus_}</i>`:chev}</button></li>`;
function libList(){const q=libQ.trim().toLowerCase(),xs=allEx();
 if(q){const w=q.split(/\s+/),at=e=>{const n=e.name.toLowerCase();return (n.startsWith(q)?0:n.includes(q)?1:2)-(filmed.has(e.id)?.5:0)},r=xs.filter(e=>{const t=(e.name+' '+e.pri+' '+e.part+' '+e.equip).toLowerCase();return w.every(x=>t.includes(x))}).sort((a,b)=>at(a)-at(b)).slice(0,40);return r.length?`<ul class="th">${r.map(libRow).join('')}</ul>`:`<p class="sub" style="padding:22px 0">No exercise by that name. Try a muscle, like back.</p>`}
 if(libP)return figs(figsOf(libP));
 const G=PARTS.map(p=>[p,figsOf(p)]).filter(g=>g[1].length),mine=S.custom.filter(e=>e.name),done=libPick?[...new Set(S.workouts.flatMap(w=>w.items.map(i=>i.ex)))].filter(id=>!filmed.has(id)&&!mine.some(m=>m.id===id)&&allEx().some(e=>e.id===id)).slice(0,6).map(exBy):[];
 return `<div class="mus" role="group" aria-label="Muscles">${G.map(([p])=>`<button data-do="part:${p}">${p}</button>`).join('')}</div>${G.map(([p,r])=>`<section><div class="sh"><h3>${p}</h3>${r.length>4?`<button class="link" data-do="part:${p}">See all ${r.length}</button>`:''}</div>${figs(r.length>4?r.slice(0,3):r)}</section>`).join('')}
 ${mine.length?`<h3 class="h3">Your own</h3><ul class="th">${mine.map(libRow).join('')}</ul>`:''}${done.length?`<h3 class="h3">Ones you’ve done</h3><ul class="th">${done.map(libRow).join('')}</ul>`:''}
 ${G.reduce((n,g)=>n+g[1].length,0)<xs.length-S.custom.length?'<p class="sub end">More figures are on their way. Until then, search finds every exercise by name.</p>':''}<div class="pair"><button class="alt" data-do="newEx">Make your own exercise</button></div>`}
let nx={kind:'reps',part:'Chest'};
const newExSheet=()=>sheet('Your own exercise',`<label class="fld line">Name<input id="nxn" maxlength="60" value="${esc(nx.name||'')}" placeholder="Landmine press"></label><h3 class="h3">It’s done with</h3><div class="seg">${[['reps','Weights'],['bw','Body weight'],['hold','A hold']].map(([k,n])=>`<button data-do="nxk:${k}" aria-pressed="${nx.kind===k}">${n}</button>`).join('')}</div><h3 class="h3">It works your</h3><div class="chips">${PARTS.map(p=>`<button data-do="nxp:${p}" aria-pressed="${nx.part===p}">${p}</button>`).join('')}</div><div class="pair"><button class="go" data-do="nxSave">Save it</button></div>`,{go:libDraw});

/* ---- one logged set: change it, mark it, or remove it. Nothing changes until you tap Save; `keep` holds what you have dialled in so far ---- */
function setSheet(i,j,keep){const it=S.active.items[i],s=it.sets[j],ex=exBy(it.ex),g=gearOf(ex,it),st=stepOf(it),hold=ex.kind==='hold',{w,v}=U.ed=keep||{i,j,w:sh(s),v:hold?s.s:s.r,type:s.dr?(s.f?'f':'d'):s.type||''},gr=[0,...gridFor(w||st,st)],vs=hold?holdGrid(v):Array.from({length:Math.max(100,v)},(_,k)=>k+1);
 sheet(setLabel(it,j),`<p class="sub">${esc(ex.name)}</p><div class="wset two">${wheel('ew','Weight',gr,nearIdx(gr,w),()=>S.unit,x=>{U.ed.w=x},1)}${wheel('ev',hold?'Seconds':'Reps',vs,nearIdx(vs,U.ed.v),v=>hold?'s':v===1?'rep':'reps',x=>{U.ed.v=x},1)}</div><div class="seg">${(s.dr?[['d','Drop'],['f','To failure']]:[['','Normal'],['w','Warm-up'],['d','Drop'],['f','To failure']]).map(([k,n])=>`<button data-do="edType:${k}" aria-pressed="${U.ed.type===k}">${n}</button>`).join('')}</div><div class="pair"><button class="alt" data-do="edRm">Remove</button><button class="go" data-do="edSave">Save</button></div>`);placeWheels()}
const noteSheet=i=>{const it=S.active.items[i];sheet('Note',`<p class="sub">${esc(exBy(it.ex).name)}${it.note?`. Your plan says: ${esc(it.note)}`:''}</p><textarea id="nt" rows="3" maxlength="200" placeholder="Seat on 4, narrow grip">${esc(it.unote||'')}</textarea><div class="pair"><button class="go" data-do="noteSave:${i}">Save</button></div>`,{go:()=>changeSheet(i)})};
/* ---- typing a number on RepKit's own pad (3.12.0) ----
   Big keys for the gym, with the decimal point always in view. The phone's own keyboard stays away: on an iPhone its number keys have no Enter, and it
   could cover Done. The first digit replaces the number that was there; the point and the delete key carry on from it. #ty stays a real field, so a
   keyboard, pasting and a comma work too. Reps and seconds are whole numbers, so they have no point */
const PADNO=['v','ev'],back_='<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M8.500 1.500H20a2.500 2.500 0 012.500 2.500v10a2.500 2.500 0 01-2.500 2.500H8.500L1.500 9zM12 6l6 6M18 6l-6 6"/></svg>';
function typeSheet(k){const w=wheels[k];if(!w)return;U.typ=k;const v=w.vals[w.aim],whole=PADNO.includes(k),key=(c,t=c,l='')=>`<button data-do="pad:${c}"${l?` aria-label="${l}"`:''}>${t}</button>`;
 sheet(w.label,`<div class="typ"><input id="ty" class="new" inputmode="none" autocomplete="off" value="${num(v)}" aria-label="${w.label}"><span>${w.unit(v)||(w.label==='Weight'?S.unit:'')}</span></div><div class="npad" role="group" aria-label="Number keys">${[1,2,3,4,5,6,7,8,9].map(n=>key(n)).join('')}${whole?'<i></i>':key('dot','.','Decimal point')}${key(0)}${key('del',back_,'Delete')}</div><div class="pair"><button class="go" data-do="typed">Done</button></div>`,k==='pw'?{go:editSheet}:k==='ew'||k==='ev'?{go(){setSheet(U.ed.i,U.ed.j,U.ed)}}:k==='bw'?{go:bodySheet}:null);
 if(matchMedia('(pointer:fine)').matches){const e=$('#ty');e.focus();e.select()}}
function padKey(c){const e=$('#ty');if(!e)return;const fresh=e.classList.contains('new');let t=e.value.replace(',','.');
 if(c==='del')t=t.slice(0,-1);else if(c==='dot'){if(fresh)t=t.split('.')[0];if(!t.includes('.'))t=(t||'0')+'.'}else t=fresh||t==='0'?c:t+c;
 e.classList.remove('new');if(/^\d{0,3}(\.\d{0,2})?$/.test(t))e.value=t}                              // up to 999.99
addEventListener('input',e=>{if(e.target.id==='ty')e.target.classList.remove('new')});
const otherSheet=()=>{const p=S.plan&&planById(S.plan.id),d=planOn(todayKey());sheet('Something else today?',`${p?`<h3 class="h3" style="margin-top:4px">From your plan</h3><ul>${p.days.map((x,i)=>d&&d.planDay&&d.planDay.day===i||p.days.findIndex(y=>y.name===x.name)<i&&p.days.length===6?'':`<li><button class="row" data-do="trainDay:${p.id}:${i}"><div><b>${esc(x.name)}</b><small>${esc(x.focus||joinParts([...new Set(x.items.map(q=>exBy(q[0]).part))]))}</small></div>${chev}</button></li>`).join('')}</ul>`:''}<ul class="group" style="margin-top:16px">${kitRow('quick','A quick workout')}${joinTo('')?'':kitRow('ownNew','Choose exercises myself')}</ul>${d?`<ul class="group" style="margin-top:14px"><li><button class="row" data-do="skipDay:${todayKey()}"><div>Rest today<small>${esc(dayTitle(d.name))} waits for your next training day</small></div></button></li><li><button class="row" data-do="cutDay:${todayKey()}"><div>Remove ${esc(lc1(dayTitle(d.name)))}<small>Your plan carries on without it</small></div></button></li></ul>`:''}`)};
const quickSheet=(cb='quickGo')=>sheet('Quick workouts',`<ul>${SPLITS.map(s=>`<li><button class="row" data-do="${cb}:${s.id}"><div><b>${s.name}</b><small>${esc(s.about)}</small></div><span class="r">${estMins(QUICK[s.id].items)} min</span>${chev}</button></li>`).join('')}</ul>`,{go:hide,none:1});
