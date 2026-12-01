{
/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nid=()=>Math.random().toString(36).slice(2,9);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const fmt=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtR=s=>s%60===0?(s/60)+' min':s+' s';
const r1=n=>Math.round(n*10)/10;
const dstr=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'});

/* ================= library data ================= */
const D=JSON.parse($('#data').textContent);
const PAT=D.pat;
const WU=D.warm;
const LIB=D.ex.map(e=>({...e,def:e.def_}));
const PARTS=['Chest','Back','Shoulders','Biceps','Triceps','Forearms','Quads','Hamstrings','Glutes','Calves','Core'];
const BIG=['Back','Quads','Hamstrings','Glutes','Chest'];
const KIND={reps:'Weighted',bw:'Bodyweight',hold:'Isometric'};
const LVL=['','Beginner','Intermediate','Advanced'];
const REST={big:{strength:180,muscle:120,endurance:60},mid:{strength:150,muscle:90,endurance:45},small:{strength:90,muscle:60,endurance:30},hold:{strength:90,muscle:60,endurance:30}};
const GOALS=[['strength','Strength'],['muscle','Build muscle'],['endurance','Endurance']];
/* splits: how muscle groups are trained together */
const SPLITS=[
 {id:'push',name:'Push',parts:['Chest','Shoulders','Triceps'],about:'Pressing muscles: chest, shoulders, triceps.'},
 {id:'pull',name:'Pull',parts:['Back','Biceps','Forearms'],about:'Pulling muscles: back, biceps, grip.'},
 {id:'legs',name:'Legs',parts:['Quads','Hamstrings','Glutes','Calves'],about:'Everything below the waist.'},
 {id:'upper',name:'Upper body',parts:['Chest','Back','Shoulders','Biceps','Triceps'],about:'Push and pull in one session.'},
 {id:'lower',name:'Lower body',parts:['Quads','Hamstrings','Glutes','Calves','Core'],about:'Legs plus core.'},
 {id:'arms',name:'Arms',parts:['Biceps','Triceps','Forearms'],about:'Biceps, triceps and grip.'},
 {id:'core',name:'Core',parts:['Core'],about:'Abs, obliques and bracing holds.'},
 {id:'full',name:'Full body',parts:PARTS,about:'One big move per area, every session.'}];
/* ready-made plans: days of [exercise, sets, reps or seconds] */
const PLANS=[
 {id:'fb3',name:'Full body starter',per:'3 days a week',lvl:1,goal:'Build a base of strength',about:'Three different full-body days. Great first plan: every muscle twice or more a week.',days:[
  {name:'Day A',items:[['squat',3,8],['bench',3,8],['row',3,10],['lat',2,15],['plank',3,30]]},
  {name:'Day B',items:[['rdl',3,8],['ohp',3,8],['latpd',3,10],['legcurl',2,12],['splank',2,30]]},
  {name:'Day C',items:[['goblet',3,10],['dbbench',3,10],['cablerow',3,12],['curl',2,12],['pushdown',2,12],['hollow',2,20]]}]},
 {id:'ppl',name:'Push Pull Legs',per:'3 or 6 days a week',lvl:2,goal:'Muscle and strength',about:'Run the three days once a week, or twice for faster progress.',days:[
  {name:'Push',items:[['bench',4,6],['ohp',3,8],['incdb',3,10],['lat',3,15],['pushdown',3,12],['ohext',2,12]]},
  {name:'Pull',items:[['dead',3,5],['pullup',4,6],['row',3,8],['facepull',3,15],['curl',3,10],['hammer',2,12]]},
  {name:'Legs',items:[['squat',4,6],['rdl',3,8],['legpress',3,10],['legcurl',3,12],['calf',4,15],['plank',3,30]]}]},
 {id:'ul',name:'Upper / Lower',per:'4 days a week',lvl:2,goal:'Strength and size',about:'Two upper and two lower days, each muscle hit twice a week.',days:[
  {name:'Upper A',items:[['bench',4,6],['row',4,8],['dbpress',3,10],['latpd',3,10],['bbcurl',2,10],['skull',2,10]]},
  {name:'Lower A',items:[['squat',4,6],['rdl',3,8],['split',3,8],['calf',4,12],['abwheel',3,8]]},
  {name:'Upper B',items:[['inclinebench',4,8],['chestrow',3,10],['arnold',3,10],['chinup',3,6],['lat',3,15],['pushdown',3,12]]},
  {name:'Lower B',items:[['dead',3,5],['hack',3,10],['hipthrust',3,10],['seatedcurl',3,12],['seatedcalf',3,15],['pallof',3,10]]}]},
 {id:'bro',name:'Body-part split',per:'5 days a week',lvl:2,goal:'Muscle size',about:'One muscle group a day with lots of variety.',days:[
  {name:'Chest',items:[['bench',4,8],['incdb',3,10],['machinepress',3,12],['fly',3,12],['dip',3,8]]},
  {name:'Back',items:[['dead',3,5],['pullup',3,8],['tbarrow',3,10],['latpd',3,12],['sapd',2,12],['backext',2,12]]},
  {name:'Shoulders',items:[['ohp',4,6],['arnold',3,10],['lat',4,15],['reardelt',3,15],['shrug',3,12]]},
  {name:'Legs',items:[['squat',4,8],['legpress',3,12],['rdl',3,10],['legext',3,12],['legcurl',3,12],['calf',4,15]]},
  {name:'Arms',items:[['bbcurl',3,10],['cgbench',3,8],['inclinecurl',3,10],['ohext',3,12],['hammer',3,12],['pushdown',3,12],['wristcurl',2,15]]}]},
 {id:'home',name:'Home bodyweight',per:'3 days a week',lvl:1,goal:'Fitness with no equipment',about:'No gym needed: a bench or sturdy chair is the only kit.',days:[
  {name:'Day 1',items:[['pushup',3,12],['squatbw',3,20],['revlunge',3,10],['superman',3,20],['plank',3,30]]},
  {name:'Day 2',items:[['pikepushup',3,8],['lunge',3,10],['gbridge',3,15],['diamond',3,10],['deadbug',3,10],['splank',2,30]]},
  {name:'Day 3',items:[['inclinepushup',3,15],['wallsit',3,45],['singlecalf',3,12],['benchdip',3,12],['hollow',3,20],['russian',3,20]]}]},
 {id:'iso',name:'Isometric strength',per:'2–3 days a week',lvl:1,goal:'Joint-friendly strength',about:'Holds only. Builds tendon and positional strength, easy on the joints.',days:[
  {name:'Hold A',items:[['wallsit',3,45],['pushuphold',3,20],['superman',3,20],['plank',3,30],['calfhold',3,30],['curlhold',2,30]]},
  {name:'Hold B',items:[['splithold',3,30],['hambridge',3,30],['hang',3,30],['splank',2,30],['hollow',3,20],['lathold',2,20]]}]}];
const QUICK={push:PLANS[1].days[0],pull:PLANS[1].days[1],legs:PLANS[1].days[2],upper:PLANS[2].days[0],lower:PLANS[2].days[1],full:PLANS[0].days[0],arms:PLANS[3].days[4],
 core:{name:'Core',items:[['cablecrunch',3,15],['legraise',3,10],['abwheel',3,8],['pallof',3,10],['plank',3,30],['splank',2,30]]}};

/* ================= state ================= */
let S={v:4,unit:'kg',goal:'muscle',custom:[],t3:{},workouts:[],active:null,vname:'ryan',vmode:'coach',down:false,plans:[],plan:null,body:{h:0,log:[]},streaks:[{id:'s1',name:'3 days a week',type:'weekly',n:3,part:'Any'}],name:''};
try{const j=localStorage.getItem('repkit');if(j)S=Object.assign(S,JSON.parse(j))}catch(e){}
function norm(){S.cfg=Object.assign({sets:3,reps:10,restSet:60,restEx:180,smart:false,stepGoal:8000,wu:true},S.cfg||{});S.wuPref=S.wuPref||{};S.steps=S.steps||{};S.sched=S.sched||[];S.body=S.body||{h:0,log:[]};S.body.log=S.body.log||[];S.streaks=S.streaks||[];S.t3=S.t3||{};S.plans=S.plans||[];S.custom=S.custom||[];S.workouts=S.workouts||[];if(!['coach','count','off'].includes(S.vmode))S.vmode='coach';if(!['ryan','lessac'].includes(S.vname))S.vname=S.coach||'ryan'}
norm();
const _n=new Date();const UI={lib:{q:'',mode:'muscle',part:'All',split:'',kind:'all',sub:'ex'},drafts:{},xw:{},sel:[],cal:{y:_n.getFullYear(),m:_n.getMonth(),sel:null},editStreak:null,sfDraft:null,gnote:''};
{const h=location.hash.slice(1);if(h==='today'||h==='progress'||h==='plans')location.replace('#'+(h==='today'?'home':h==='plans'?'library':'profile'));if(h==='plans')UI.lib.sub='plans'}
const FB={ready:false,user:null,state:'',api:null,sent:{}};
let undoSnap=null,ref=null,writing=false,pending=false,saveT=null;

const fixEx=e=>Object.assign({part:'Core',pri:'',sec:'',equip:'',rc:e.kind==='hold'?'hold':'mid',def:e.kind==='hold'?30:10,cues:[],sides:'',lvl:1,tips:[],pat:e.kind==='hold'?null:'squat',hold:30},e);
const allEx=()=>LIB.concat(S.custom.map(fixEx));
let EXMAP=null;const exBy=id=>{if(!EXMAP||EXMAP._n!==S.custom.length){EXMAP=new Map(allEx().map(e=>[e.id,e]));EXMAP._n=S.custom.length}return EXMAP.get(id)||fixEx({id,name:'Unknown exercise',kind:'reps'})};
function phasesOf(ex,secs){const base=PAT[ex.pat]||PAT.squat,own=secs||S.t3[ex.id];return base.map(([n,d,k],i)=>({n,k,d:own&&own[i]!=null?own[i]:d}))}
const countAt=ph=>{let c=-1;ph.forEach((p,i)=>{if(p.k==='m'&&p.d>0)c=i});return c};
const smartRest=ex=>REST[ex.rc]?.[S.goal]||90;
const restFor=ex=>S.cfg&&!S.cfg.smart?S.cfg.restSet:smartRest(ex);
const restExFor=ex=>S.cfg&&!S.cfg.smart?S.cfg.restEx:smartRest(ex);
const kg=(w,u)=>!w?0:(u==='lb'?w*0.45359:w);
const show=k=>S.unit==='kg'?k:k/0.45359;
const wTxt=k=>`${r1(show(k))} ${S.unit}`;
const sideTxt=ex=>ex.sides==='each'?' each side':ex.sides==='alt'?' alternating':'';
const goalName=()=>GOALS.find(g=>g[0]===S.goal)[1];
const abbr=p=>({Chest:'CH',Back:'BK',Shoulders:'SH',Biceps:'BI',Triceps:'TR',Forearms:'FA',Quads:'QD',Hamstrings:'HS',Glutes:'GL',Calves:'CV',Core:'CO'})[p]||'••';
function strip(ph,on=-1,pct=0){const ci=countAt(ph);return ph.map((p,i)=>p.d?`<span class="${p.k}${i===on?' on':''}" style="--p:${i===on?pct:0}%">${esc(p.n)} ${p.d}s</span>${i===ci?'<i>+1</i>':''}`:'').join('')}
function setText(s,ex){const sd=ex.sides==='each'?'/side':'',w=s.w?wTxt(kg(s.w,s.u)):'';
  if(ex.kind==='hold')return fmt(s.s)+sd+(w?` · +${w}`:'');
  if(ex.kind==='bw')return `${s.r} reps${sd}`+(w?` · +${w}`:'');
  return `${w||'0 '+S.unit} × ${s.r}${sd}`}
const vol=w=>w.items.reduce((a,it)=>a+it.sets.reduce((b,s)=>b+(s.r?kg(s.w,s.u)*s.r:0),0),0);

/* ================= personal bests: replayed from every set you have ever logged ================= */
const PBK={w:'Heaviest',e1:'Est. 1-rep max',r:'Most reps',v:'Best set volume',s:'Longest hold'};
let PB={},PBLOG=[];
function evalSet(ex,s){const w=kg(s.w,s.u),o={};
  if(ex.kind==='hold'){if(s.s)o.s=s.s;if(w)o.w=w}
  else{if(s.r)o.r=s.r;if(w){o.w=w;o.v=w*s.r;if(s.r<=12)o.e1=w*(1+s.r/30)}}
  return o}
function bump(id,ex,s,date,log){const p=PB[id]||(PB[id]={rm:{},n:0}),o=evalSet(ex,s),got=[];p.n++;
  for(const k in o){const prev=p[k];if(!prev||o[k]>prev[0]+1e-9){if(prev&&log)got.push(k);p[k]=[o[k],date]}}
  if(ex.kind!=='hold'&&s.r&&o.w)for(let r=1;r<=Math.min(20,s.r);r++)if(!p.rm[r]||o.w>p.rm[r][0])p.rm[r]=[o.w,date];
  if(log)got.forEach(k=>PBLOG.push({id,k,val:o[k],date}));return got}
function rebuildPB(){PB={};PBLOG=[];
  const ws=[...S.workouts].sort((a,b)=>a.start-b.start);if(S.active)ws.push(S.active);
  for(const w of ws)for(const it of w.items){const ex=exBy(it.ex);for(const s of it.sets)if(s.type!=='w')bump(it.ex,ex,s,s.t||w.start,true)}
  PBLOG.reverse()}
function pbVal(k,v,ex){return k==='s'?fmt(v):k==='r'?`${v} reps`:k==='v'?`${Math.round(show(v))} ${S.unit}`:wTxt(v)}
function pbHead(id){const p=PB[id],ex=exBy(id);if(!p)return '';
  if(ex.kind==='hold')return p.s?'PB '+fmt(p.s[0]):'';if(ex.kind==='bw')return p.r?`PB ${p.r[0]} reps`+(p.w?` · +${wTxt(p.w[0])}`:''):'';
  return p.w?`PB ${wTxt(p.w[0])}`+(p.e1?` · 1RM ≈ ${wTxt(p.e1[0])}`:''):''}

/* ================= saving: this device + your account ================= */
function save(){S.updatedAt=Date.now();try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,700)}
async function push(){if(FB.user)return fbPush();if(!ref)return;if(writing){pending=true;return}
  writing=true;try{await ref.set({v:4,json:JSON.stringify(S),at:Date.now()});sync('cloud')}catch(e){sync('local')}
  writing=false;if(pending){pending=false;push()}}
function sync(m){$('#sync').textContent=m==='cloud'?'● Synced':m==='local'?'○ This device':''}
function toast(msg,{undo=false,pb=false}={}){const t=$('#toast');$('#tmsg').textContent=msg;$('#tundo').style.display=undo?'':'none';t.classList.toggle('pb',pb);t.style.display='flex';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',pb?4500:5000)}
function snapshot(msg){undoSnap=JSON.stringify(S);toast(msg,{undo:true})}

/* ================= calories: MET x body weight (kg) x hours =================
   METs from the Compendium of Physical Activities: vigorous resistance training 6.0, moderate lifting 3.5-5,
   calisthenics moderate 3.8 / vigorous 7.5, light core work and planks 2.8. Rest between sets is counted at 1.5 MET.
   Work time per set = reps x the exercise's rep timing (or the hold time). These are estimates. */
const bodyKg=()=>{const l=S.body&&S.body.log;return l&&l.length?l[l.length-1].kg:70};
function metOf(ex){if(ex.kind==='hold')return ex.part==='Core'?2.8:3.0;
  if(ex.kind==='bw'){if(/jump|swing|thruster|muscleup/.test(ex.pat||'')||/plyo|jump|burpee/i.test(ex.name))return 7.5;return ex.part==='Core'?2.8:3.8}
  return ex.part==='Core'?3.0:{big:6.0,mid:5.0,small:3.5}[ex.rc]||4.5}
function setSecs(ex,s){if(ex.kind==='hold')return Math.max(5,s.s||0);const per=ex.pat&&PAT[ex.pat]?PAT[ex.pat].reduce((a,p)=>a+p[1],0):3;return Math.max(10,(s.r||0)*per)}
function setKcal(ex,s){const kgb=bodyKg(),w=setSecs(ex,s),extra=s.w&&ex.kind!=='reps'?1+Math.min(.5,kg(s.w,s.u)/kgb):1;
  return (metOf(ex)*extra*kgb*w/3600)+(1.5*kgb*restFor(ex)/3600)}
const itemKcal=it=>{const ex=exBy(it.ex);return it.sets.reduce((a,s)=>a+setKcal(ex,s),0)};
const wKcal=w=>w.items.reduce((a,it)=>a+itemKcal(it),0);
const stepKcal=n=>n*0.04*bodyKg()/70;
const kc=v=>Math.round(v).toLocaleString();
function dayKcal(k){return wOn(k).reduce((a,w)=>a+wKcal(w),0)}

/* ================= steps: counted with the phone's motion sensor while RepKit is open, or added by hand ================= */
const STEP={on:false,last:0,avg:9.8,above:false,n:0,handler:null};
const stepsOn=k=>(S.steps&&S.steps[k])||0;
async function stepStart(){try{
  if(typeof DeviceMotionEvent==='undefined'){toast('This device has no motion sensor. Add steps by hand instead.');return}
  if(typeof DeviceMotionEvent.requestPermission==='function'){const p=await DeviceMotionEvent.requestPermission();if(p!=='granted'){toast('Motion access was not allowed.');return}}
  let got=false;STEP.handler=e=>{const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;got=true;
    const m=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);STEP.avg=STEP.avg*0.95+m*0.05;const d=m-STEP.avg,now=performance.now();
    if(!STEP.above&&d>1.2&&now-STEP.last>280){STEP.above=true;STEP.last=now;const k=todayKey();S.steps[k]=stepsOn(k)+1;STEP.n++;if(STEP.n%10===0){save();stepPaint()}else stepPaint()}
    else if(STEP.above&&d<0.3)STEP.above=false};
  window.addEventListener('devicemotion',STEP.handler);STEP.on=true;wake(true);view();
  setTimeout(()=>{if(STEP.on&&!got){stepStop();toast('No motion data from this device. Add steps by hand instead.')}},3000)}
 catch(e){toast('Step counting is not available here. Add steps by hand instead.')}}
function stepStop(){if(STEP.handler)window.removeEventListener('devicemotion',STEP.handler);STEP.on=false;STEP.handler=null;wake(false);save();view()}
function stepPaint(){const k=todayKey(),n=stepsOn(k),el=$('#stepn');if(el){el.textContent=n.toLocaleString();$('#stepbar').style.width=Math.min(100,n/S.cfg.stepGoal*100)+'%';$('#steppc').textContent=Math.min(999,Math.round(n/S.cfg.stepGoal*100))+'%';const t=$('#kcsteps');if(t)t.textContent=kc(stepKcal(n))}}
function vSteps(){const k=todayKey(),n=stepsOn(k),g=S.cfg.stepGoal,wk=Array.from({length:7},(_,i)=>{const d=addDays(k,i-6);return [d,stepsOn(d)]}),mx=Math.max(g,...wk.map(x=>x[1]));
  return `<div class="card steps"><div class="row" style="flex-wrap:nowrap;align-items:flex-end"><div class="sp"><div class="mute">Steps today</div><div><b class="num" id="stepn" style="font-size:40px">${n.toLocaleString()}</b> <span class="mute">/ ${g.toLocaleString()}</span></div></div>
   <div style="text-align:right"><b class="num" id="steppc" style="font-size:22px">${Math.min(999,Math.round(n/g*100))}%</b><div class="mute">of goal</div></div></div>
   <div class="bar"><i id="stepbar" style="width:${Math.min(100,n/g*100)}%"></i></div>
   <div class="wkbars" aria-label="Steps over the last 7 days">${wk.map(([d,v])=>`<span title="${d}: ${v} steps"><i style="height:${Math.max(4,v/mx*100)}%" class="${v>=g?'ok':''}"></i>${keyDate(d).toLocaleDateString(undefined,{weekday:'narrow'})}</span>`).join('')}</div>
   <div class="grid2" style="margin-top:10px">${STEP.on?`<button class="pri" data-act="stepstop">Stop counting</button>`:`<button class="pri" data-act="stepstart">Count steps</button>`}<button class="ghost" data-act="stepadd">+ Add steps</button></div>
   ${STEP.on?`<p class="mute" style="margin:8px 0 0;font-size:13px">Counting with your phone's motion sensor. Keep RepKit open; the screen stays on.</p>`:UI.stepAdd?`<div class="row" style="margin-top:10px;flex-wrap:nowrap"><input id="stepin" type="number" inputmode="numeric" placeholder="Steps from your phone's health app" aria-label="Steps to add"><button class="pri" data-act="stepsave">Add</button></div>`:''}</div>`}

/* ================= warm-up and cool-down =================
   Warm-ups: light cardio, then dynamic moves for the muscles about to work. Cool-downs: easy breathing, then 30 s stretches. */
const WK={w:'Warm-up',c:'Cool-down'};
const mvSecs=id=>{const m=WU.moves[id];return m.s*(m.side?2:1)};
function rtFor(kind,parts){parts=(parts||[]).filter(p=>WU.rt[p]);
  if(!parts.length||parts.includes('Full body')||parts.length>=4)return WU.rt['Full body'][kind].slice();
  if(parts.length===1)return WU.rt[parts[0]][kind].slice();
  const lists=parts.map(p=>WU.rt[p][kind]),out=[lists[0][0]];
  for(let k=1;out.length<7&&lists.some(l=>l[k]);k++)for(const l of lists)if(l[k]&&!out.includes(l[k])&&out.length<7)out.push(l[k]);
  return out}
const rtMins=ids=>Math.max(1,Math.round(ids.reduce((a,id)=>a+mvSecs(id),0)/60));
const rtName=(kind,parts)=>`${parts.length===1?parts[0]+' ':parts.length>=4||parts.includes('Full body')||!parts.length?'Full-body ':''}${WK[kind].toLowerCase()}`.replace(/^./,c=>c.toUpperCase());
// which parts a workout trains
const wParts=A=>[...new Set(A.items.map(i=>exBy(i.ex).part))];
// is warm-up / cool-down switched on for this workout (plan setting, or the Profile default)
function wuOn(A,kind){if(A.wu&&A.wu[kind]!=null)return !!A.wu[kind];return !!S.cfg.wu}
const wuPref=pid=>Object.assign({w:S.cfg.wu,c:S.cfg.wu},S.wuPref[pid]||{});

/* the guided player */
const WP={steps:[],i:0,left:0,run:false,t:null,last:0,kind:'w',title:'',ctx:null,said:{}};
function wpOpen(kind,ids,title,ctx){WP.kind=kind;WP.title=title;WP.ctx=ctx||null;WP.steps=[];
  ids.forEach(id=>{const m=WU.moves[id];if(m.side){WP.steps.push({id,side:1,s:m.s},{id,side:2,s:m.s})}else WP.steps.push({id,side:0,s:m.s})});
  WP.i=0;WP.left=WP.steps[0].s;WP.run=false;WP.said={};ensureAC();loadVoice(S.vname);
  $('#wplay').classList.add('open');lockBody();wpDraw()}
function wpStep(){return WP.steps[WP.i]}
function wpDraw(){const st=wpStep(),m=WU.moves[st.id],nx=WP.steps.slice(WP.i+1).find(x=>x.id!==st.id),tot=WP.steps.reduce((a,x)=>a+x.s,0),done=WP.steps.slice(0,WP.i).reduce((a,x)=>a+x.s,0)+(st.s-WP.left);
  $('#wtitle').textContent=WP.title;
  $('#wbig').textContent=Math.ceil(WP.left);
  $('#wname').textContent=m.n;
  $('#wside').textContent=st.side?(st.side===1?'First side':'Second side'):`${WP.i+1} of ${WP.steps.length}`;
  $('#whow').textContent=m.how;
  $('#wnext').innerHTML=nx?`Up next: <b>${esc(WU.moves[nx.id].n)}</b>`:`Last move · ${fmt(Math.max(0,tot-done))} left`;
  $('#warc').style.strokeDashoffset=552.9*(1-(st.s-WP.left)/st.s);
  $('#wprog').innerHTML=WP.steps.map((x,i)=>`<i class="${i<WP.i?'d':i===WP.i?'on':''}"></i>`).join('');
  $('#wgo').textContent=WP.run?'Pause':WP.i===0&&WP.left===st.s?'Start':'Resume';$('#wgo').className=WP.run?'ghost':'pri'}
function wpGo(){if(WP.run){WP.run=false;clearInterval(WP.t);wake(false);wpDraw();return}
  WP.run=true;ensureAC();wake(true);WP.last=performance.now();
  if(WP.i===0&&WP.left===wpStep().s&&!WP.said.start){WP.said.start=1;speak(WP.kind==='w'?'wm_warm':'wm_cool','info');setTimeout(()=>WP.run&&wpIntro(),2600)}else if(!WP.said['m'+WP.i])wpIntro();
  WP.t=setInterval(wpTick,200);wpDraw()}
function wpIntro(){const st=wpStep();if(WP.said['m'+WP.i])return;WP.said['m'+WP.i]=1;speak(st.side===2?'wm_switch':'wm_'+st.id,'info')}
function wpTick(){const now=performance.now(),dt=(now-WP.last)/1000;WP.last=now;const before=Math.ceil(WP.left);WP.left=Math.max(0,WP.left-dt);const after=Math.ceil(WP.left);
  if(after!==before&&after>0&&after<=3)speak('n'+after,'count');
  if(after!==before&&after===10&&wpStep().s>=30)speak('wm_10','cue');
  if(WP.left<=0){if(WP.i>=WP.steps.length-1){wpFinish(true);return}WP.i++;WP.left=wpStep().s;wpIntro();if(navigator.vibrate)navigator.vibrate(60)}
  wpDraw()}
function wpMove(d){const n=Math.max(0,Math.min(WP.steps.length-1,WP.i+d));if(n===WP.i&&d>0){wpFinish(true);return}WP.i=n;WP.left=wpStep().s;delete WP.said['m'+WP.i];if(WP.run)wpIntro();wpDraw()}
function wpFinish(done){clearInterval(WP.t);const was=WP.run;WP.run=false;wake(false);$('#wplay').classList.remove('open');lockBody();
  if(done){speak(WP.kind==='w'?'wm_wdone':'wm_cdone','info');toast(`${WK[WP.kind]} done`);
    if(WP.ctx==='active'&&S.active){S.active.wuDone=Object.assign({},S.active.wuDone,{[WP.kind]:true});save()}
    else if(WP.ctx&&WP.ctx.start){const w=S.workouts.find(x=>x.start===WP.ctx.start);if(w){w.wuDone=Object.assign({},w.wuDone,{[WP.kind]:true});save()}}}
  view(false);if(SH.length)renderSheet(false)}

/* routine detail sheet */
function sWu(o){const ids=o.ids||rtFor(o.kind,o.parts),mins=rtMins(ids);
  return `<p class="mute" style="margin:0 0 12px">${ids.length} moves · about ${mins} min · ${o.kind==='w'?'Easy cardio first, then moves that loosen up the muscles you are about to train.':'Let your breathing settle, then hold each stretch gently. No bouncing.'}</p>
  <button class="pri" style="width:100%;margin-bottom:14px" data-act="wustart">Start ${WK[o.kind].toLowerCase()}</button>
  <div class="card list" style="padding:2px 14px">${ids.map((id,i)=>{const m=WU.moves[id];return `<div class="mv"><span class="mvn num">${i+1}</span><div class="sp"><b>${esc(m.n)}</b><div class="mute" style="font-size:14px">${esc(m.how)}</div></div><span class="num mvt">${m.s}s${m.side?'<small>each side</small>':''}</span></div>`}).join('')}</div>
  <p class="mute" style="font-size:13px">Stop any move that causes pain. Stretches should feel like mild tension, not discomfort.</p>`}
function wuCard(A,kind){const parts=wParts(A),ids=rtFor(kind,parts);
  return `<div class="card wucard ${kind}"><div class="row" style="flex-wrap:nowrap"><span class="wuico" aria-hidden="true">${kind==='w'?'↑':'↓'}</span><div class="sp"><b style="font-size:17px">${rtName(kind,parts)}</b><div class="mute">${ids.length} moves · about ${rtMins(ids)} min${parts.length>1&&parts.length<4?' · '+esc(parts.join(', ')):''}</div></div>
   <button class="xb" data-act="wuskip" data-k="${kind}" aria-label="Skip ${WK[kind].toLowerCase()}">✕</button></div>
   <div class="grid2" style="margin-top:10px"><button class="ghost" data-act="wuview" data-k="${kind}">See moves</button><button class="pri" data-act="wuplay" data-k="${kind}">Start</button></div></div>`}
function vWarm(){const card=(k,kind)=>{const ids=WU.rt[k][kind];return `<button class="wub" data-act="wuopen" data-k="${esc(k)}" data-kind="${kind}"><b>${WK[kind]}</b><span class="mute">${rtMins(ids)} min · ${ids.length} moves</span></button>`};
  return `<p class="mute" style="margin:4px 0 12px">Guided routines with a timer and voice. Warm up before you lift; cool down after.</p>
  <div class="card wufull"><b style="font-size:22px">Full body</b><p class="mute" style="margin:4px 0 12px">Good before any workout, or for mixed sessions.</p><div class="grid2">${card('Full body','w')}${card('Full body','c')}</div></div>
  <h3 class="sec">By body part</h3>
  <div class="card list wulist" style="padding:2px 14px">${PARTS.map(p=>`<div class="wurow"><b class="sp">${p}</b>${['w','c'].map(k=>`<button class="wup ${k}" data-act="wuopen" data-k="${p}" data-kind="${k}" aria-label="${p} ${WK[k].toLowerCase()}, ${rtMins(WU.rt[p][k])} minutes">${k==='w'?'↑ Warm':'↓ Cool'} <span class="num">${rtMins(WU.rt[p][k])}m</span></button>`).join('')}</div>`).join('')}</div>`}

/* ================= anatomy map: worked vs resting muscles ================= */
function recoverInfo(){const rc=recovery(),now=Date.now(),out={};
  PARTS.forEach(p=>{const r=rc[p];if(!r.last){out[p]={st:'fresh',pct:100,h:0};return}const full=Math.min(120,36+8*r.sets),h=Math.max(0,full-(now-r.last)/36e5);out[p]={st:r.pct>=100?'ready':'rest',pct:r.pct,h,sets:r.sets,last:r.last}});return out}
function mColor(i){if(i.st==='fresh')return 'var(--mfresh)';const p=i.pct;if(p>=100)return 'hsl(146 52% 44%)';const h=p<50?4+p/50*34:38+(p-50)/50*30;return `hsl(${h.toFixed(0)} 82% 56%)`}
// paths for the viewer's left half of a 200 x 430 figure; mirrored for the right half
const BODY={front:[
  ['Shoulders','M66 72 C54 72 44 80 42 96 C50 98 60 96 70 90 Z'],
  ['Chest','M98 74 C84 70 72 74 68 88 C66 104 74 116 98 116 Z'],
  ['Biceps','M42 100 C38 112 38 130 42 144 C48 146 54 142 56 132 C58 118 58 106 56 98 C52 99 46 100 42 100 Z'],
  ['Forearms','M41 148 C36 164 34 184 36 198 C40 200 44 200 47 198 C51 184 54 166 55 150 C50 152 45 151 41 148 Z'],
  ['Core','M98 120 L78 120 C76 140 76 166 80 188 L98 192 Z'],
  ['Quads','M98 206 C88 204 78 206 74 214 C70 242 72 272 80 296 L95 298 C99 270 100 236 98 206 Z'],
  ['Calves','M80 320 C75 342 76 366 82 392 L91 392 C95 366 96 342 94 320 Z']],
 back:[
  ['Shoulders','M66 72 C54 72 44 80 42 96 C50 98 60 96 70 90 Z'],
  ['Back','M98 64 C86 66 74 72 70 90 C70 112 76 140 84 166 L98 172 Z'],
  ['Triceps','M42 100 C38 112 38 130 42 144 C48 146 54 142 56 132 C58 118 58 106 56 98 C52 99 46 100 42 100 Z'],
  ['Forearms','M41 148 C36 164 34 184 36 198 C40 200 44 200 47 198 C51 184 54 166 55 150 C50 152 45 151 41 148 Z'],
  ['Back','M98 174 L84 170 C82 178 82 186 84 192 L98 194 Z'],
  ['Glutes','M98 196 L80 194 C70 202 70 222 80 232 C88 236 96 232 98 226 Z'],
  ['Hamstrings','M97 238 C88 238 80 236 76 236 C72 262 76 288 82 300 L95 300 C99 278 99 256 97 238 Z'],
  ['Calves','M80 320 C70 340 72 364 82 386 L92 386 C99 364 100 340 94 320 Z']]};
const BASE='<ellipse cx="100" cy="30" rx="17" ry="21"/><path d="M90 48 h20 v14 h-20z"/><circle cx="40" cy="206" r="7"/><circle cx="160" cy="206" r="7"/><path d="M78 190 L122 190 L124 208 L76 208 Z"/><circle cx="87" cy="309" r="8"/><circle cx="113" cy="309" r="8"/><ellipse cx="86" cy="402" rx="10" ry="6"/><ellipse cx="114" cy="402" rx="10" ry="6"/>';
function figure(view,info,label){const g=BODY[view].map(([p,d])=>{const c=mColor(info[p]);return `<g class="mg" data-act="musc" data-k="${p}" style="--m:${c}"><title>${p}</title><path d="${d}"/><path d="${d}" transform="translate(200 0) scale(-1 1)"/></g>`}).join('');
  return `<figure class="fig"><svg viewBox="20 0 160 416" role="img" aria-label="${label} view of the body, coloured by muscle recovery"><g class="mbase">${BASE}</g>${g}</svg><figcaption>${label}</figcaption></figure>`}
function vBodyMap(){const info=recoverInfo(),worked=PARTS.filter(p=>info[p].st!=='fresh').sort((a,b)=>info[a].pct-info[b].pct),sel=UI.musc;
  const line=p=>{const i=info[p];return `<button class="mrow" data-act="musc" data-k="${p}"><i style="background:${mColor(i)}"></i><b class="sp">${p}</b><span class="mute">${i.st==='fresh'?'Fresh':i.st==='ready'?'Recovered':i.h<1?'Ready within the hour':`Resting · ready in ~${i.h<24?Math.round(i.h)+' h':Math.round(i.h/24*2)/2+' days'}`}</span></button>`};
  return `<div class="card bodymap"><div class="figs">${figure('front',info,'Front')}${figure('back',info,'Back')}</div>
   <div class="mleg"><span><i style="background:${mColor({st:'rest',pct:5})}"></i>Just worked</span><span><i style="background:${mColor({st:'rest',pct:70})}"></i>Recovering</span><span><i style="background:${mColor({st:'ready',pct:100})}"></i>Recovered</span><span><i style="background:var(--mfresh)"></i>Not trained lately</span></div>
   ${sel?`<div class="msel">${line(sel)}<button class="ghost" data-act="trainpart" data-k="${sel}" style="min-height:38px">Exercises</button></div>`:''}
   ${worked.length?`<div class="list mlist">${worked.filter(p=>p!==sel).map(line).join('')}</div>`:`<p class="mute" style="margin:8px 0 0">Log a workout and the muscles you trained light up here, then cool down to green as they recover.</p>`}</div>`}

/* ================= dates, today, streaks ================= */
const IMGS=JSON.parse(document.getElementById('imgs').textContent);
const pad=n=>String(n).padStart(2,'0');
const dkey=t=>{const d=new Date(t);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const todayKey=()=>dkey(Date.now());
const keyDate=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=keyDate(k);d.setDate(d.getDate()+n);return dkey(d)};
const weekStart=k=>{const d=keyDate(k),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return dkey(d)};
const dayName=k=>keyDate(k).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'});
/* all logged workouts, plus today's open one if it has sets */
function allW(){const ws=[...S.workouts];if(S.active&&S.active.items.some(i=>i.sets.length))ws.unshift(S.active);return ws}
const wOn=k=>allW().filter(w=>dkey(w.start)===k);
function todaySets(){const k=todayKey(),ids=new Set(),days=new Set();
  for(const w of S.workouts.filter(w=>dkey(w.start)===k).concat(S.active?[S.active]:[])){w.items.forEach(i=>ids.add(i.ex));(w.planDays||[]).forEach(p=>days.add(p.id+':'+p.day))}
  return {ids,days}}
const partsOf=w=>[...new Set(w.items.filter(i=>i.sets.length).map(i=>exBy(i.ex).part))];
function trainedDays(part){const s=new Set();for(const w of allW()){if(part&&part!=='Any'&&!partsOf(w).includes(part))continue;if(w.items.some(i=>i.sets.length))s.add(dkey(w.start))}return s}
/* a streak is either daily (train every day) or weekly (train N days in each Mon–Sun week) */
function streakOf(g){const days=trainedDays(g.part),tk=todayKey();
  if(g.type==='daily'){let cur=0,k=days.has(tk)?tk:addDays(tk,-1);while(days.has(k)){cur++;k=addDays(k,-1)}
    let best=0,run=0;[...days].sort().forEach((d,i,a)=>{run=i&&addDays(a[i-1],1)===d?run+1:1;best=Math.max(best,run)});
    const last7=Array.from({length:7},(_,i)=>{const k=addDays(tk,i-6);return {k,on:days.has(k),lab:keyDate(k).toLocaleDateString(undefined,{weekday:'narrow'})}});
    return {cur,best:Math.max(best,cur),unit:cur===1?'day':'days',dots:last7,note:days.has(tk)?'Done today':'Train today to keep it going'}}
  const n=g.n||3,cnt={};days.forEach(d=>{const w=weekStart(d);cnt[w]=(cnt[w]||0)+1});
  const thisW=weekStart(tk),doneNow=cnt[thisW]||0;let cur=doneNow>=n?1:0,w=addDays(thisW,-7);while((cnt[w]||0)>=n){cur++;w=addDays(w,-7)}
  let best=0,run=0;const ws=Object.keys(cnt).sort();let prev=null;for(const x of ws){if(cnt[x]>=n){run=prev&&addDays(prev,7)===x?run+1:1;prev=x;best=Math.max(best,run)}else{run=0;prev=null}}
  const dots=Array.from({length:7},(_,i)=>{const k=addDays(thisW,i);return {k,on:days.has(k),lab:keyDate(k).toLocaleDateString(undefined,{weekday:'narrow'}),fut:k>tk}});
  return {cur,best:Math.max(best,cur),unit:cur===1?'week':'weeks',dots,note:doneNow>=n?`This week's ${n} done`:`${doneNow} of ${n} this week`}}

/* ================= views ================= */
const TABS={home:'Home',library:'Library',profile:'Profile'};
const curTab=()=>{const h=(location.hash||'#home').slice(1);return TABS[h]?h:'home'};
function view(keep=true){const v=curTab(),y=window.scrollY;
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  $('#title').textContent=TABS[v];
  $('#view').innerHTML=v==='library'?vLib():v==='profile'?vProfile():vHome();
  for(const id in UI.drafts){const el=document.getElementById(id);if(el)el.value=UI.drafts[id]}
  selBar();if(keep)window.scrollTo(0,y)}
function planById(id){return PLANS.find(p=>p.id===id)||S.plans.find(p=>p.id===id)}
const img=(id,i=0,cls='ph')=>IMGS[id]&&IMGS[id][i]?`<img class="${cls}" src="img/${IMGS[id][i]}" alt="" loading="lazy" decoding="async">`:'';
const thumb=e=>IMGS[e.id]?`<div class="thumb img">${img(e.id,IMGS[e.id].length>1?1:0,'')}</div>`:`<div class="thumb">${abbr(e.part)}</div>`;
const chipP=p=>`<span class="badge">${esc(p)}</span>`;

/* ---- home ---- */
function vHome(){const tk=todayKey(),A=S.active,doneToday=S.workouts.filter(w=>dkey(w.start)===tk),g=S.streaks[0],st=g?streakOf(g):null;
  const fp=S.plan&&planById(S.plan.id),nd=fp?fp.days[S.plan.next%fp.days.length]:null,ndKey=fp?fp.id+':'+(S.plan.next%fp.days.length):'',tsd=todaySets();
  return `<div class="row" style="margin-bottom:12px;flex-wrap:nowrap"><div class="sp"><div class="mute">${esc(dayName(tk))}</div><h2 style="font-size:32px">Today</h2></div>${st?`<button class="streak" data-act="tab" data-k="profile"><b class="num">${st.cur}</b><span>${esc(g.name)}</span></button>`:''}</div>
  ${A?vActive(A):`<div class="hero">${doneToday.length?`<h2>Nice work today</h2><p>${doneToday.length} workout${doneToday.length>1?'s':''} logged. Add more from the library any time.</p>`:`<h2>Nothing logged yet</h2><p>Add exercises or a plan day from the library, or start an empty workout.</p>`}
    <div class="grid2" style="margin-top:14px"><button class="go" data-act="tab" data-k="library">Open library</button><button class="go" style="background:rgba(255,255,255,.18);color:#fff" data-act="start">Empty workout</button></div></div>`}
  ${fp&&!tsd.days.has(ndKey)?`<div class="card row" style="flex-wrap:nowrap;margin-top:12px"><div class="sp"><div class="mute">Up next in ${esc(fp.name)}</div><b style="font-size:18px">${esc(nd.name)}</b><div class="mute">${nd.items.length} exercises</div></div><button class="pri" data-act="addday" data-p="${esc(fp.id)}" data-d="${S.plan.next%fp.days.length}">Add to today</button></div>`:''}
  ${(()=>{const wk=dayKcal(tk),sk=stepKcal(stepsOn(tk));return `<div class="today3"><div><b class="num">${kc(wk+sk)}</b><span>kcal burned</span></div><div><b class="num">${kc(wk)}</b><span>from training</span></div><div><b class="num" id="kcsteps">${kc(sk)}</b><span>from steps</span></div></div>`})()}
  ${vSteps()}
  ${S.sched.filter(x=>x.date===tk&&!x.done).map(x=>`<div style="margin-top:12px">${schedCard(x)}</div>`).join('')}
  <div class="row" style="margin:22px 0 10px"><h3 class="sp" style="font-size:22px">Upcoming</h3>${schedUpcoming().length>1?`<button class="link" data-act="upplan">Save as plan</button>`:''}<button class="link" data-act="newsched" data-k="${addDays(tk,1)}">+ Schedule</button></div>
  ${schedUpcoming().length?schedUpcoming().slice(0,3).map(x=>schedCard(x,{day:1})).join('')+(schedUpcoming().length>3?`<p class="mute" style="margin:0 0 8px">+${schedUpcoming().length-3} more in the calendar</p>`:''):`<div class="card mute" style="margin-bottom:0">Plan ahead: schedule a workout for any day, once or every week.</div>`}
  ${doneToday.length?`<h3 class="sec">Finished today</h3>${doneToday.map(w=>`<div class="card">${wCard(w)}</div>`).join('')}`:''}
  <div class="row" style="margin:22px 0 10px"><h3 class="sp" style="font-size:22px">Muscle recovery</h3><button class="link" data-act="tab" data-k="profile">Body map ›</button></div>${vRecovery()}
  <h3 class="sec">Last 2 days</h3>
  <div class="card list" style="padding:2px 14px">${[1,2].map(n=>{const k=addDays(tk,-n),ws=wOn(k),parts=[...new Set(ws.flatMap(partsOf))],sets=ws.reduce((a,w)=>a+w.items.reduce((b,i)=>b+i.sets.length,0),0);
    return `<div data-act="calday" data-k="${k}"><div class="sp"><b>${n===1?'Yesterday':esc(keyDate(k).toLocaleDateString(undefined,{weekday:'long'}))}</b><div style="margin-top:4px">${parts.length?parts.map(chipP).join(' '):'<span class="mute">Rest day</span>'}</div></div>${sets?`<span class="mute">${sets} sets</span>`:''}</div>`}).join('')}</div>
  <h3 class="sec">Calendar</h3>${vCal()}`}
function vActive(A){const parts=[...new Set(A.items.map(i=>exBy(i.ex).part))],done=A.items.reduce((a,i)=>a+i.sets.length,0),plan=A.items.reduce((a,i)=>a+Math.max(i.target||3,i.sets.length),0);
  return `<div class="wbar"><div class="row" style="flex-wrap:nowrap"><div class="sp"><b style="font-size:18px">${esc(A.name||'Workout')}</b><div class="mute"><span class="num" id="wclock">${fmt((Date.now()-A.start)/1000)}</span> · ${done}/${plan} sets · ${kc(wKcal(A))} kcal${parts.length?' · '+esc(parts.join(', ')):''}</div></div><button class="pri" data-act="finish">Finish</button></div></div>
  ${A.items.length&&wuOn(A,'w')&&!(A.wuDone&&A.wuDone.w)&&!A.items.some(i=>i.sets.length)?wuCard(A,'w'):''}
  ${A.items.length?A.items.map((it,i)=>exCard(it,i)).join(''):`<div class="empty">No exercises yet.</div>`}
  ${wuOn(A,'c')&&!(A.wuDone&&A.wuDone.c)&&A.items.some(i=>i.sets.length)?wuCard(A,'c'):''}
  <div class="grid2"><button class="ghost" style="min-height:52px" data-act="openpick">+ Exercise</button><button class="ghost" style="min-height:52px" data-act="tab" data-k="library" data-sub="plans">+ Plan day</button></div>
  <button class="link" style="width:100%;margin-top:6px" data-act="discard">Discard workout</button>`}
/* ================= scheduled (future) workouts ================= */
const schedOn=k=>S.sched.filter(x=>x.date===k);
const schedUpcoming=()=>{const tk=todayKey();return S.sched.filter(x=>x.date>tk&&!x.done).sort((a,b)=>a.date<b.date?-1:1)};
const shortDay=k=>{const tk=todayKey();return k===tk?'Today':k===addDays(tk,1)?'Tomorrow':keyDate(k).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})};
function schedCard(x,opts={}){const tk=todayKey(),past=x.date<tk&&!x.done,today=x.date===tk;
  return `<div class="card sched${x.done?' isdone':''}"><div class="row" style="flex-wrap:nowrap"><div class="sp"><div class="mute">${opts.day?esc(shortDay(x.date))+' · ':''}${x.done?'Done':past?'Missed':today?'Scheduled for today':'Scheduled'}</div><b style="font-size:18px">${esc(x.name)}</b><div class="mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.items.length} exercises · ${esc(x.items.slice(0,3).map(i=>exBy(i[0]).name).join(', '))}${x.items.length>3?'…':''}</div></div>
   ${today&&!x.done?`<button class="pri" data-act="startsched" data-id="${x.id}">Start</button>`:`<button class="xb" data-act="editsched" data-id="${x.id}" aria-label="Edit">✎</button>`}</div></div>`}
function vCal(){const c=UI.cal,tk=todayKey(),first=new Date(c.y,c.m,1),off=(first.getDay()+6)%7,n=new Date(c.y,c.m+1,0).getDate(),days=trainedDays(),pbd=new Set(PBLOG.map(l=>dkey(l.date)));
  const cells=[];for(let i=0;i<off;i++)cells.push('<span></span>');
  const sch=new Set(S.sched.filter(x=>!x.done).map(x=>x.date));
  for(let d=1;d<=n;d++){const k=`${c.y}-${pad(c.m+1)}-${pad(d)}`;cells.push(`<button class="${days.has(k)?'on ':''}${sch.has(k)&&!days.has(k)?'sch ':''}${k===tk?'tod ':''}${k===c.sel?'sel':''}" data-act="calday" data-k="${k}" aria-label="${k}">${d}${pbd.has(k)?'<i></i>':''}</button>`)}
  const mw=[...days].filter(k=>k.startsWith(`${c.y}-${pad(c.m+1)}`)).length,sel=c.sel,ws=sel?wOn(sel):[];
  return `<div class="card"><div class="row" style="flex-wrap:nowrap"><button class="xb" data-act="calm" data-k="-1" aria-label="Previous month">‹</button><b class="sp" style="text-align:center">${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="xb" data-act="calm" data-k="1" aria-label="Next month">›</button></div>
   <div class="cal">${['M','T','W','T','F','S','S'].map(x=>`<em>${x}</em>`).join('')}${cells.join('')}</div>
   <div class="mute" style="text-align:center;margin-top:6px">${mw} training day${mw===1?'':'s'} this month · <span style="color:var(--pb)">●</span> PB day · <span class="schkey"></span> scheduled</div></div>
  ${sel?`<div id="calsel"><div class="row" style="margin:18px 0 10px;flex-wrap:nowrap"><h3 class="sp" style="font-size:18px">${esc(dayName(sel))}</h3>${sel>=tk?`<button class="link" data-act="newsched" data-k="${sel}">+ Schedule</button>`:''}</div>
    ${schedOn(sel).filter(x=>!x.done||!ws.length).map(x=>schedCard(x)).join('')}${ws.map(w=>`<div class="card">${wCard(w)}</div>`).join('')}
    ${!ws.length&&!schedOn(sel).length?`<div class="card mute">${sel>tk?'Nothing planned yet. Tap “+ Schedule” to plan a workout for this day.':sel===tk?'Nothing logged yet today.':'No workout logged.'}</div>`:''}</div>`:''}`}
/* bodyweight = no load by default; weight is an optional extra */
const isBW=ex=>ex.kind==='bw'||(ex.kind==='hold'&&!/dumbbell|plate|kettlebell|barbell|\bweights?\b/i.test(ex.equip));
/* the last finished session's sets for this exercise: shown in the PREVIOUS column */
function prevSets(id){for(const w of S.workouts){const it=w.items.find(x=>x.ex===id&&x.sets.length);if(it)return it.sets}return []}
const prevTxt=(s,ex)=>!s?'—':ex.kind==='hold'?fmt(s.s)+(s.w?` +${r1(show(kg(s.w,s.u)))}`:''):s.w?`${r1(show(kg(s.w,s.u)))} × ${s.r}`:`${s.r} reps`;
/* suggested values for set k: your last set today, else the same set last session, else the plan */
function sug(it,k){const ex=exBy(it.ex),n=it.sets.length,prev=prevSets(it.ex),base=it.sets[n-1]||prev[k]||prev[prev.length-1]||{};
  return {w:base.w?r1(show(kg(base.w,base.u))):'',v:ex.kind==='hold'?(base.s||it.reps||ex.hold||ex.def):(base.r||it.reps||S.cfg.reps||10)}}
function typeLabels(it,tg){let n=0;return Array.from({length:tg},(_,k)=>{const t=k<it.sets.length?it.sets[k].type:((it.rows||[])[k-it.sets.length]||{}).type;
  return t==='w'?['W','w']:t==='d'?['D','d']:t==='f'?['F','f']:[String(++n),'']})}
function exCard(it,i){const ex=exBy(it.ex),hold=ex.kind==='hold',bw=isBW(ex),n=it.sets.length,tg=Math.max(it.target||3,n),prev=prevSets(it.ex);
  const xw=bw&&(UI.xw[i]||it.sets.some(s=>s.w)||(it.rows||[]).some(r=>+r.w)),showW=!bw||xw,labs=typeLabels(it,tg),cols=showW?'st5':'st4';
  const rows=Array.from({length:tg},(_,k)=>{const [lab,tc]=labs[k];
    if(k<n){const s=it.sets[k];return `<div class="st ${cols} done"><button class="sn ${tc}" data-act="smenu" data-i="${i}" data-k="${k}" aria-label="Set ${k+1} options">${lab}</button><span class="pv">${esc(prevTxt(prev[k],ex))}</span>${showW?`<span class="val">${s.w?r1(show(kg(s.w,s.u))):bw?'—':0}</span>`:''}<span class="val">${hold?fmt(s.s):s.r}${s.pb?'<em>PB</em>':''}</span><button class="ck on" data-act="check" data-i="${i}" data-k="${k}" aria-label="Uncheck set ${k+1}">✓</button></div>`}
    const row=(it.rows||[])[k-n]||{},g=sug(it,k);
    return `<div class="st ${cols}"><button class="sn ${tc}" data-act="smenu" data-i="${i}" data-k="${k}" aria-label="Set ${k+1} options">${lab}</button><span class="pv">${esc(prevTxt(prev[k],ex))}</span>${showW?`<input id="sw${i}_${k}" type="number" inputmode="decimal" placeholder="${g.w||(bw?'0':'0')}" value="${row.w??''}" aria-label="Set ${k+1} ${bw?'extra ':''}weight">`:''}<input id="sr${i}_${k}" type="number" inputmode="numeric" placeholder="${g.v}" value="${(hold?row.s:row.r)??''}" aria-label="Set ${k+1} ${hold?'seconds':'reps'}"><button class="ck" data-act="check" data-i="${i}" data-k="${k}" aria-label="Complete set ${k+1}">✓</button></div>`}).join('');
  return `<div class="card ex-card">
    <div class="row exhead" data-act="info" data-id="${esc(ex.id)}">${thumb(ex)}<div class="sp"><h3>${esc(ex.name)}</h3><div class="mute">${esc(ex.part)} · rest ${fmtR(restFor(ex))}${n?` · ${kc(itemKcal(it))} kcal`:''}${sideTxt(ex)?' ·'+sideTxt(ex):''}${pbHead(it.ex)?' · '+esc(pbHead(it.ex)):''}</div></div><button class="xb" data-act="rmitem" data-i="${i}" aria-label="Remove exercise">✕</button></div>
    <div class="stable"><div class="st ${cols} hd"><span>Set</span><span>Previous</span>${showW?`<span>${bw?'+'+S.unit:S.unit}</span>`:''}<span>${hold?'Sec':'Reps'}</span><span></span></div>${rows}</div>
    <div class="exfoot"><button class="link" data-act="tinc" data-i="${i}">+ Add set</button>${bw&&!xw?`<button class="link" data-act="xw" data-i="${i}">+ Extra weight</button>`:''}<span class="sp"></span><button class="guide" data-act="count" data-i="${i}" aria-label="Voice-guided set"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Guided set</button></div>
  </div>`}
function wCard(w){return `<div class="row"><b class="sp">${esc(w.name||'Workout')}</b><span class="mute">${new Date(w.start).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}${w.end?` · ${Math.max(1,Math.round((w.end-w.start)/60000))} min`:' · in progress'} · ${kc(wKcal(w))} kcal</span></div>
  ${w.items.filter(i=>i.sets.length).map(it=>{const ex=exBy(it.ex);return `<div style="margin-top:4px">${esc(ex.name)} <span class="mute">— ${it.sets.map(s=>esc(setText(s,ex))+(s.pb?' ★':'')).join(', ')}</span></div>`}).join('')}`}
const pbRow=l=>{const ex=exBy(l.id);return `<div data-act="info" data-id="${esc(l.id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${PBK[l.k]} · ${dstr(l.date)}</div></div><b class="num" style="font-size:20px">${esc(pbVal(l.k,l.val,ex))}</b></div>`};

/* ---- library: exercises, plans, my plans ---- */
function vLib(){const L=UI.lib;
  return `<div class="seg3">${[['ex','Exercises'],['plans','Plans'],['mine','My plans'],['wu','Warm-ups']].map(([k,l])=>`<button class="${L.sub===k?'on':''}" data-act="lsub" data-k="${k}">${l}</button>`).join('')}</div>
  ${L.sub==='plans'?vPlans(false):L.sub==='mine'?vPlans(true):L.sub==='wu'?vWarm():vLibEx()}`}
function vLibEx(){const L=UI.lib,sp=SPLITS.find(s=>s.id===L.split);
  return `<input id="libq" type="search" placeholder="Search ${allEx().length} exercises, muscles or equipment" value="${esc(L.q)}" autocomplete="off" style="margin-bottom:10px">
  <div class="seg"><button class="${L.mode==='muscle'?'on':''}" data-act="lmode" data-k="muscle">By muscle</button><button class="${L.mode==='split'?'on':''}" data-act="lmode" data-k="split">By split</button></div>
  ${L.mode==='muscle'?`<div class="chips">${['All',...PARTS].map(p=>`<button class="${L.part===p?'on':''}" data-act="lpart" data-k="${p}">${p}</button>`).join('')}</div>`
   :`<div class="chips">${SPLITS.map(s=>`<button class="${L.split===s.id?'on':''}" data-act="lsplit" data-k="${s.id}">${esc(s.name)}</button>`).join('')}</div>${sp?`<div class="card" style="margin-top:6px"><div class="row" style="flex-wrap:nowrap"><div class="sp"><h3 style="font-size:22px">${esc(sp.name)}</h3><p class="mute" style="margin:4px 0 0">${esc(sp.about)}</p></div><button class="pri" data-act="addsplit" data-k="${sp.id}">Add ${QUICK[sp.id].items.length} to today</button></div></div>`:''}`}
  <div class="chips">${[['all','All types'],['reps','Weighted'],['bw','Bodyweight'],['hold','Isometric']].map(([k,l])=>`<button class="${L.kind===k?'on':''}" data-act="lkind" data-k="${k}">${l}</button>`).join('')}</div>
  ${L.mode==='muscle'&&L.part!=='All'?partCard(L.part):''}
  <div id="libres">${libRes()}</div>
  <details class="card" style="margin-top:16px"><summary>Add your own exercise</summary>
  <div class="fields"><input id="nname" placeholder="Exercise name"><select id="nkind"><option value="reps">Weighted</option><option value="bw">Bodyweight</option><option value="hold">Isometric</option></select><select id="npart">${PARTS.map(p=>`<option>${p}</option>`).join('')}</select><select id="npat">${[['squat','Squat: down, drive up'],['bench','Press: lower, press'],['ohp','Overhead: press, lower'],['pull','Pull: pull, lower'],['row','Row: row, lower'],['curl','Curl: curl, lower'],['raise','Raise: raise, lower'],['hinge','Hinge: hinge, stand'],['pushd','Push down: push, return']].map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
  <button class="pri" style="width:100%" data-act="newex">Add exercise</button></details>`}
function libRes(){const L=UI.lib,sp=SPLITS.find(s=>s.id===L.split),parts=L.mode==='split'&&sp?sp.parts:L.part==='All'?PARTS:[L.part],q=L.q.trim().toLowerCase(),hide=todaySets().ids;
  const base=allEx().filter(e=>parts.includes(e.part)&&(L.kind==='all'||e.kind===L.kind)&&(!q||(e.name+' '+e.pri+' '+e.sec+' '+e.part+' '+e.equip).toLowerCase().includes(q)));
  const list=base.filter(e=>!hide.has(e.id)),hid=base.length-list.length;
  return (hid?`<p class="mute" style="margin:8px 0 0">${hid} exercise${hid>1?'s':''} already in today's training ${hid>1?'are':'is'} hidden.</p>`:'')+
   (parts.map(p=>[p,list.filter(e=>e.part===p)]).filter(g=>g[1].length).map(([p,xs])=>`<div class="grp">${esc(p)} · ${xs.length}</div><div class="list">${xs.map(e=>libRow(e)).join('')}</div>`).join('')||'<div class="empty">No exercises match.</div>')}
const tickMark=on=>`<span class="tg${on?' on':''}" aria-hidden="true">${on?'✓':'+'}</span>`;
const libRow=e=>{const on=UI.sel.includes(e.id);return `<div data-act="info" data-id="${esc(e.id)}" class="${on?'picked':''}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||'Custom')} · ${KIND[e.kind]}${e.sides?' ·'+sideTxt(e):''}</div></div>${PB[e.id]?'<span class="badge b-pb">PB</span>':''}<button class="tgb" data-act="lsel" data-id="${esc(e.id)}" aria-pressed="${on}" aria-label="Select ${esc(e.name)}">${tickMark(on)}</button></div>`};
function selBar(){const b=$('#selbar'),n=UI.sel.length,show=n&&curTab()==='library';b.classList.toggle('on',!!show);document.body.classList.toggle('selecting',!!show);if(!show)return;
  b.innerHTML=`<div class="in"><div class="row" style="flex-wrap:nowrap"><div class="sp"><b>${n} selected</b><div class="mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(UI.sel.map(id=>exBy(id).name).join(', '))}</div></div><button class="link" data-act="selclear">Clear</button></div><div class="grid2" style="margin-top:8px"><button class="ghost" data-act="selsched">Schedule</button><button class="pri" data-act="seladd">Add ${n} to today</button></div></div>`}
const exRow=(e,act='info')=>`<div data-act="${act}" data-id="${esc(e.id)}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||'Custom')} · ${KIND[e.kind]}${e.sides?' ·'+sideTxt(e):''}</div></div>${PB[e.id]?'<span class="badge b-pb">PB</span>':''}</div>`;
function partCard(p){const xs=LIB.filter(e=>e.part===p),rs=[...new Set(xs.map(restFor))].sort((a,b)=>a-b),inS=SPLITS.filter(s=>s.parts.includes(p)&&s.id!=='full').map(s=>s.name);
  return `<div class="card" style="margin-top:6px"><p style="margin:0">${BIG.includes(p)?'Large muscle group: compound lifts tire the whole body, so rest longer.':'Smaller muscle group: recovers quickly between sets, so keep rest shorter.'}</p>
  <p class="mute" style="margin:6px 0 0">Rest for ${goalName().toLowerCase()}: ${rs.map(fmtR).join(' – ')} · 48–72 h before training it hard again · Trained in: ${esc(inS.join(', '))}</p></div>`}
function planCard(p,mine){const on=S.plan&&S.plan.id===p.id,tsd=todaySets().days,left=p.days.filter((d,i)=>!tsd.has(p.id+':'+i)).length;
  return `<div class="card" data-act="plan" data-id="${esc(p.id)}" style="cursor:pointer"><div class="row" style="flex-wrap:nowrap"><div class="sp"><h3 style="font-size:22px">${esc(p.name)}</h3><div class="mute">${esc(p.per||p.days.length+' days')}${p.lvl?' · '+LVL[p.lvl]:''}</div></div>${on?'<span class="badge" style="background:var(--blue);color:#fff">Following</span>':''}</div>
  ${p.about?`<p style="margin:8px 0 0">${esc(p.about)}</p>`:''}<div class="chips" style="margin-top:8px">${p.days.map((d,i)=>tsd.has(p.id+':'+i)?'':`<span class="badge">${esc(d.name)}</span>`).join('')}${left<p.days.length?`<span class="mute" style="font-size:13px;align-self:center">${p.days.length-left} in today</span>`:''}</div></div>`}
function vPlans(mine){const fp=S.plan&&planById(S.plan.id);
  if(mine)return `<div class="row" style="margin:4px 0 10px"><h3 class="sp" style="font-size:22px">My plans</h3><button class="pri" data-act="newplan" style="min-height:38px">+ New plan</button></div>
   ${S.plans.length?S.plans.map(p=>planCard(p,true)).join(''):`<div class="card"><p style="margin:0">Build your own plan: name the days, pick exercises, set sets and reps.</p><p class="mute" style="margin:8px 0 0">Or open any ready-made plan and choose “Copy and edit”.</p></div>`}`;
  return `${fp?`<p class="mute" style="margin:4px 0 8px">You're following ${esc(fp.name)}. Its next day shows on Home.</p>`:`<p class="mute" style="margin:4px 0 8px">Follow a plan and Home will show the next day each time.</p>`}${PLANS.map(p=>planCard(p,false)).join('')}`}

/* ---- profile ---- */
function vProfile(){const b=S.body,lastW=b.log[b.log.length-1],bmi=lastW&&b.h?lastW.kg/((b.h/100)**2):0,W=S.workouts,wk=weekStart(todayKey()),ids=Object.keys(PB).filter(id=>PB[id].n);
  return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="avatar">${esc((S.name||'You').slice(0,1).toUpperCase())}</div><div class="sp"><input id="pname" value="${esc(S.name||'')}" placeholder="Your name" aria-label="Your name" style="font-weight:650"></div></div>
   ${FB.user?`<div class="row" style="margin-top:12px;flex-wrap:nowrap">${FB.user.photoURL?`<img src="${esc(FB.user.photoURL)}" alt="" class="gphoto" referrerpolicy="no-referrer">`:''}<div class="sp"><b>${esc(FB.user.displayName||'Signed in')}</b><div class="mute">${esc(FB.user.email||'')}</div></div><button class="ghost" data-act="gout">Sign out</button></div>
     <p class="mute" style="margin:8px 0 0">${FB.state==='synced'?'Synced with your Google account. Sign in on any device to see the same data.':FB.state==='saving'?'Saving…':FB.state==='error'?'Could not reach the server; changes are kept on this device and will sync when you are back online.':'Syncing…'}</p>`
   :`<button class="gbtn" data-act="google" ${FB.ready?'':'disabled'}><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>Sign in with Google</button>
     <p class="mute" id="gnote" style="margin:8px 0 0">${UI.gnote?esc(UI.gnote):FB.ready?'Sign in to back up your training and use it on every device. Without signing in, it stays on this device.':`Your training is saved ${ref?'and synced to your account on every device you use':'on this device'}.`}</p>`}
</div>
  <div class="row" style="margin:22px 0 10px"><h3 class="sp" style="font-size:22px">Muscle map</h3><span class="mute" style="font-size:13px">Tap a muscle</span></div>
  ${vBodyMap()}
  <h3 class="sec">Body</h3>
  <div class="card"><div class="grid2"><div><label for="bw">Weight (${S.unit})</label><input id="bw" type="number" inputmode="decimal" value="${lastW?r1(show(lastW.kg)):''}" placeholder="—"></div><div><label for="bh">Height (cm)</label><input id="bh" type="number" inputmode="decimal" value="${b.h||''}" placeholder="—"></div></div>
   <button class="pri" style="width:100%;margin-top:10px" data-act="savebody">Save</button>
   ${bmi?`<p style="margin:10px 0 0"><b class="num" style="font-size:22px">${r1(bmi)}</b> <span class="mute">BMI · ${bmi<18.5?'below the healthy range':bmi<25?'in the healthy range':bmi<30?'above the healthy range':'well above the healthy range'} (a rough guide; it doesn't account for muscle)</span></p>`:''}
   ${b.log.length>1?`<div class="mute" style="margin-top:10px">Weight log</div>${b.log.slice(-5).reverse().map(l=>`<div class="row" style="flex-wrap:nowrap;margin-top:4px"><span class="sp">${dstr(l.t)}</span><b class="num">${wTxt(l.kg)}</b></div>`).join('')}`:''}</div>
  <div class="row" style="margin:22px 0 10px"><h3 class="sp" style="font-size:22px">Streaks</h3><button class="link" data-act="addstreak">+ Add streak</button></div>
  ${S.streaks.map((g,i)=>{const s=streakOf(g);return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="sp"><b style="font-size:18px">${esc(g.name)}</b><div class="mute">${g.type==='daily'?'Resets daily: train every day':`Resets weekly: ${g.n} day${g.n>1?'s':''} each Mon–Sun week`}${g.part&&g.part!=='Any'?` · ${esc(g.part)} only`:''}</div></div><button class="xb" data-act="editstreak" data-i="${i}" aria-label="Edit">✎</button></div>
    <div class="row" style="margin-top:10px;align-items:flex-end"><div><span class="num" style="font-size:44px">${s.cur}</span> <span class="mute">${s.unit} · best ${s.best}</span></div></div>
    <div class="dots">${s.dots.map(d=>`<span class="${d.on?'on':''}${d.fut?' fut':''}${d.k===todayKey()?' tod':''}"><i></i>${esc(d.lab)}</span>`).join('')}</div><p class="mute" style="margin:6px 0 0">${esc(s.note)}</p>
    ${UI.editStreak===i?streakForm(g,i):''}</div>`}).join('')}
  ${UI.editStreak==='new'?`<div class="card">${streakForm(UI.sfDraft||{name:'',type:'weekly',n:3,part:'Any'},'new')}</div>`:''}
  <div class="stats" style="margin-top:22px"><div><div class="num">${W.length}</div><div class="mute">Workouts</div></div><div><div class="num">${trainedDays().size}</div><div class="mute">Training days</div></div><div><div class="num">${PBLOG.length}</div><div class="mute">PBs set</div></div></div>
  <div class="card row" style="flex-wrap:nowrap"><div class="sp"><div class="mute">Total burned (estimate)</div><b class="num" style="font-size:28px">${kc(allW().reduce((a,w)=>a+wKcal(w),0)+Object.values(S.steps).reduce((a,n)=>a+stepKcal(n),0))} kcal</b></div><div class="mute" style="text-align:right">${kc(allW().reduce((a,w)=>a+wKcal(w),0))} kcal training<br>${kc(Object.values(S.steps).reduce((a,n)=>a+stepKcal(n),0))} kcal steps</div></div>
  <h3 class="sec">Personal bests</h3>
  ${ids.length?PARTS.map(p=>{const xs=ids.filter(id=>exBy(id).part===p);return xs.length?`<div class="grp">${p}</div><div class="card list" style="padding:2px 14px">${xs.map(id=>{const ex=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${esc(pbHead(id).replace(/^PB /,''))}</div></div><span class="mute">›</span></div>`}).join('')}</div>`:''}).join('')
   :`<div class="card mute">Every set you log is checked against your history. Heaviest weight, estimated 1-rep max, most reps, best set volume and longest hold for each exercise show up here.</div>`}
  ${PBLOG.length?`<h3 class="sec">Latest PBs</h3><div class="card list" style="padding:2px 14px">${PBLOG.slice(0,8).map(pbRow).join('')}</div>`:''}
  <h3 class="sec">Workout defaults</h3>
  <div class="card"><div class="grid2">
   <div><label for="cf_sets">Sets per exercise</label><select id="cf_sets" data-cf="sets">${[1,2,3,4,5,6].map(n=>`<option ${n===S.cfg.sets?'selected':''}>${n}</option>`).join('')}</select></div>
   <div><label for="cf_reps">Reps per set</label><select id="cf_reps" data-cf="reps">${[5,6,8,10,12,15,20].map(n=>`<option ${n===S.cfg.reps?'selected':''}>${n}</option>`).join('')}</select></div>
   <div><label for="cf_rs">Rest between sets</label><select id="cf_rs" data-cf="restSet" ${S.cfg.smart?'disabled':''}>${[30,45,60,90,120,180].map(n=>`<option value="${n}" ${n===S.cfg.restSet?'selected':''}>${fmtR(n)}</option>`).join('')}</select></div>
   <div><label for="cf_re">Rest between exercises</label><select id="cf_re" data-cf="restEx" ${S.cfg.smart?'disabled':''}>${[60,120,180,240,300].map(n=>`<option value="${n}" ${n===S.cfg.restEx?'selected':''}>${fmtR(n)}</option>`).join('')}</select></div>
   <div><label for="cf_sg">Daily step goal</label><select id="cf_sg" data-cf="stepGoal">${[5000,6000,8000,10000,12000,15000].map(n=>`<option value="${n}" ${n===S.cfg.stepGoal?'selected':''}>${n.toLocaleString()}</option>`).join('')}</select></div></div>
   <label class="tgl"><input type="checkbox" id="cf_smart" data-cf="smart" ${S.cfg.smart?'checked':''}><span><b>Smart rest</b><br><span class="mute">Set rest by muscle size and training goal instead of the times above</span></span></label>
   <label class="tgl"><input type="checkbox" data-cf="wu" ${S.cfg.wu?'checked':''}><span><b>Warm-up and cool-down</b><br><span class="mute">Suggest a routine matched to your muscles at the start and end of each workout. Plans can override this.</span></span></label>
   <button class="link" style="padding:0;margin-top:6px" data-act="cfreset">Reset to 3 × 10, 1 min and 3 min</button></div>
  <h3 class="sec">Voice guide</h3>
  <div class="card"><label class="tgl" style="margin-top:0"><input type="checkbox" data-vc="on" ${S.vmode!=='off'?'checked':''}><span><b>Voice counting</b><br><span class="mute">Counts reps, times holds and calls each move. Turn off to train with the on-screen counter only.</span></span></label>
   ${S.vmode!=='off'?`<div class="grid2" style="margin-top:12px"><div><label for="vc_mode">What it says</label><select id="vc_mode" data-vc="mode"><option value="coach" ${S.vmode==='coach'?'selected':''}>Counts and cues</option><option value="count" ${S.vmode==='count'?'selected':''}>Counts only</option></select></div>
   <div><label for="vc_voice">Voice</label><select id="vc_voice" data-vc="voice">${VOICES.map(([v,l])=>`<option value="${v}" ${S.vname===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
   <button class="link" style="padding:0;margin-top:8px" data-act="vcplay">▶ Play a sample</button>`:''}</div>
  <h3 class="sec">Settings</h3>
  <div class="card"><label>Units</label><div class="seg" style="margin:4px 0 12px"><button class="${S.unit==='kg'?'on':''}" data-act="setunit" data-k="kg">kg</button><button class="${S.unit==='lb'?'on':''}" data-act="setunit" data-k="lb">lb</button></div>
   <label>Training goal (used by smart rest)</label><div class="chips" style="margin-top:4px">${GOALS.map(([k,l])=>`<button class="${S.goal===k?'on':''}" data-act="goal" data-k="${k}">${l}</button>`).join('')}</div></div>`}
function streakForm(g,i){return `<div class="sform" style="margin-top:12px;border-top:1px solid var(--line);padding-top:12px">
  <label for="sf_name">Name</label><input id="sf_name" value="${esc(g.name)}" placeholder="e.g. Gym 3× a week">
  <label style="margin-top:10px">Resets</label><div class="seg" style="margin:4px 0 0"><button class="${g.type==='daily'?'on':''}" data-act="sftype" data-k="daily" data-i="${i}">Daily</button><button class="${g.type==='weekly'?'on':''}" data-act="sftype" data-k="weekly" data-i="${i}">Weekly</button></div>
  <div class="grid2" style="margin-top:10px">${g.type==='weekly'?`<div><label for="sf_n">Days per week</label><select id="sf_n">${[1,2,3,4,5,6,7].map(n=>`<option ${n===g.n?'selected':''}>${n}</option>`).join('')}</select></div>`:''}<div><label for="sf_part">Counts</label><select id="sf_part">${['Any',...PARTS].map(p=>`<option value="${p}" ${p===(g.part||'Any')?'selected':''}>${p==='Any'?'Any workout':p+' days only'}</option>`).join('')}</select></div></div>
  <div class="row" style="margin-top:12px"><button class="pri sp" data-act="savestreak" data-i="${i}">Save streak</button>${i!=='new'?`<button class="ghost" data-act="delstreak" data-i="${i}">Delete</button>`:`<button class="ghost" data-act="cancelstreak">Cancel</button>`}</div></div>`}

/* ================= sheets (detail, plan, editor, picker) ================= */
const SH=[];
function openSheet(o){SH.push(o);renderSheet(true)}
function closeSheet(){SH.pop();if(SH.length)renderSheet(false);else{$('#sheet').classList.remove('open');lockBody()}}
function closeAll(){SH.length=0;$('#sheet').classList.remove('open');lockBody()}
function lockBody(){document.body.classList.toggle('lock',$('#sheet').classList.contains('open')||$('#counter').classList.contains('open')||$('#wplay').classList.contains('open'))}
function renderSheet(top){const o=SH[SH.length-1],sb=$('#sbody'),y=sb.scrollTop;let t='',a='',b='';
  if(o.t==='ex'){const e=exBy(o.id);t=e.name;b=sEx(e)}
  else if(o.t==='plan'){const p=planById(o.id);if(!p){closeSheet();return}t=p.name;b=sPlan(p);if(S.plans.includes(p))a=`<button class="link" data-act="editplan" data-id="${esc(p.id)}">Edit</button>`}
  else if(o.t==='edit'){t=o.d.name||'New plan';a=`<button class="pri" data-act="saveplan" style="min-height:38px">Save</button>`;b=sEdit(o)}
  else if(o.t==='pick'){t='Add exercises';b=sPick(o)}
  else if(o.t==='sched'){t=o.isNew?'Schedule a workout':'Scheduled workout';a=`<button class="pri" data-act="savesched" style="min-height:38px">Save</button>`;b=sSched(o)}
  else if(o.t==='wu'){t=o.title;b=sWu(o)}
  else if(o.t==='sum'){const w=S.workouts.find(x=>x.start===o.start);if(!w){closeSheet();return}t='Workout complete';b=sSum(w)}
  $('#stitle').textContent=t;$('#sact').innerHTML=a;sb.firstElementChild.innerHTML=b;$('#sheet').classList.add('open');lockBody();
  sb.scrollTop=top?0:y}
function sEx(e){const p=PB[e.id],ph=e.kind==='hold'?null:phasesOf(e),ci=ph?countAt(ph):-1,hist=[],inToday=todaySets().ids.has(e.id),ims=IMGS[e.id]||[];
  for(const w of allW()){for(const it of w.items)if(it.ex===e.id&&it.sets.length)hist.push([w.start,it.sets]);if(hist.length>=5)break}
  const pbs=p?Object.keys(PBK).filter(k=>p[k]).map(k=>`<div><div class="lab">${PBK[k]}</div><div class="num">${esc(pbVal(k,p[k][0],e))}</div><div class="lab">${dstr(p[k][1])}</div></div>`).join(''):'';
  const rms=p&&e.kind==='reps'?[1,3,5,8,10,12].filter(r=>p.rm[r]):[];
  return `${ims.length?`<div class="photos${ims.length===1?' one':''}">${ims.map((f,i)=>`<figure><img src="img/${f}" alt="${esc(e.name)} ${ims.length>1?(i?'finish':'start'):''} position"><figcaption>${ims.length>1?(i?'Finish':'Start'):(e.kind==='hold'?'Hold this position':'Position')}</figcaption></figure>`).join('')}</div>`:''}
  <div class="row" style="margin-top:${ims.length?12:0}px"><span class="badge k-${e.kind}">${KIND[e.kind]}</span><span class="badge">${esc(e.part)}</span><span class="badge">${LVL[e.lvl||1]}</span>${e.sides?`<span class="badge">${sideTxt(e).trim()}</span>`:''}</div>
  <button class="pri" style="width:100%;margin-top:14px" data-act="pickex" data-id="${esc(e.id)}" ${inToday?'disabled':''}>${inToday?'Already in today':'Add to today'}</button>
  ${e.cues.length?`<h3 class="sec">How to do it</h3><ol class="cues">${e.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}
  <h3 class="sec">Personal bests</h3>
  ${pbs?`<div class="pbgrid">${pbs}</div>`:`<p class="mute">No sets logged yet. Your bests are recorded automatically from your first set.</p>`}
  ${rms.length?`<table class="rm"><tr><th>Reps</th>${rms.map(r=>`<th>${r}</th>`).join('')}</tr><tr><td>Best ${S.unit}</td>${rms.map(r=>`<td>${r1(show(p.rm[r][0]))}</td>`).join('')}</tr></table>`:''}
  ${e.kind==='hold'?`<h3 class="sec">Timing</h3><div class="tempo"><span>Get ready</span><span class="m">Brace 2s</span><span class="h">Hold ${e.hold||e.def}s</span></div>`
  :`<h3 class="sec">One rep, in order</h3><div class="tempo">${strip(ph)}</div><p class="mute">The rep counts after “${esc(ph[ci].n)}”, when you're back at the start.${e.sides==='each'?' Finish one side, then switch.':e.sides==='alt'?' Sides alternate every rep.':''}</p>`}
  <dl class="dl"><dt>Main muscles</dt><dd>${esc(e.pri||'—')}</dd><dt>Also works</dt><dd>${esc(e.sec||'—')}</dd><dt>Equipment</dt><dd>${esc(e.equip||'—')}</dd>
  <dt>${e.kind==='hold'?'Hold target':'Default reps'}</dt><dd>${e.kind==='hold'?fmt(e.hold||e.def):e.def+' reps'}${sideTxt(e)}</dd>
  <dt>Rest</dt><dd>${S.cfg.smart?GOALS.map(([k,l])=>`${l} ${fmtR(REST[e.rc][k])}`).join(' · '):`${fmtR(S.cfg.restSet)} between sets`}</dd>
  <dt>Calories</dt><dd>≈ ${kc(setKcal(e,e.kind==='hold'?{s:e.hold||e.def}:{r:S.cfg.reps}))} kcal per ${e.kind==='hold'?'hold':'set of '+S.cfg.reps}, including rest</dd></dl>
  ${chartFor(e)}
  ${hist.length?`<h3 class="sec">Recent sessions</h3><div class="card">${hist.map(([t,ss])=>`<div class="row" style="flex-wrap:nowrap"><span class="mute" style="width:5em">${dstr(t)}</span><span class="sp">${ss.map(s=>esc(setText(s,e))+(s.pb?' ★':'')).join(', ')}</span></div>`).join('')}</div>`:''}
  ${ims.length?`<p class="mute" style="font-size:12px;margin-top:16px">Photos: Free Exercise DB, public domain.</p>`:''}
  ${e.custom?`<button class="link" style="width:100%;margin-top:8px" data-act="rmex" data-id="${esc(e.id)}">Delete this exercise</button>`:''}`}
function sSched(o){const d=o.d,tk=todayKey();
  const src=[...PLANS,...S.plans].map(p=>p.days.map((day,di)=>`<option value="${esc(p.id)}|${di}">${esc(p.name)} · ${esc(day.name)}</option>`).join('')).join('');
  return `<div class="grid2"><div><label for="sc_date">Date</label><input id="sc_date" type="date" min="${tk}" value="${d.date}" data-sc="date"></div><div><label for="sc_name">Name</label><input id="sc_name" value="${esc(d.name)}" placeholder="e.g. Leg day" data-sc="name"></div></div>
  <label for="sc_rep" style="margin-top:10px">Repeat</label><select id="sc_rep" data-sc="rep" ${o.isNew?'':'disabled'}>${[[0,'Just this day'],[4,'Every week for 4 weeks'],[8,'Every week for 8 weeks'],[12,'Every week for 12 weeks']].map(([v,l])=>`<option value="${v}" ${+d.rep===v?'selected':''}>${l}</option>`).join('')}</select>
  <label for="sc_src" style="margin-top:10px">Fill from a plan day or split</label><select id="sc_src"><option value="">Choose…</option><optgroup label="Plan days">${src}</optgroup><optgroup label="Splits">${SPLITS.map(x=>`<option value="split|${x.id}">${esc(x.name)}</option>`).join('')}</optgroup></select>
  <h3 class="sec">Exercises</h3>
  ${d.items.length?`<div class="pe-day"><div class="pe-it mute" style="font-size:12px"><span>Exercise</span><span style="text-align:center">Sets</span><span style="text-align:center">Reps/s</span><span></span></div>
   ${d.items.map((it,ii)=>`<div class="pe-it"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(exBy(it[0]).name)}</span><input type="number" inputmode="numeric" data-sc="sets" data-ii="${ii}" value="${it[1]}" aria-label="Sets"><input type="number" inputmode="numeric" data-sc="reps" data-ii="${ii}" value="${it[2]}" aria-label="Reps or seconds"><button class="xb" data-act="sc_rmit" data-ii="${ii}" aria-label="Remove">✕</button></div>`).join('')}</div>`:`<div class="card mute">No exercises yet. Fill from a plan above, or add them one by one.</div>`}
  <button class="ghost" style="width:100%" data-act="sc_add">+ Add exercise</button>
  ${d.items.length?`<button class="ghost" style="width:100%;margin-top:10px" data-act="schedplan">Save as a plan</button>`:''}
  ${o.isNew?'':`<button class="link" style="width:100%;margin-top:14px" data-act="delsched" data-id="${d.id}">Remove from calendar</button>`}`}
function sSum(w){const mins=Math.max(1,Math.round((w.end-w.start)/60000)),sets=w.items.reduce((a,i)=>a+i.sets.length,0),pbs=PBLOG.filter(l=>l.date>=w.start&&l.date<=w.end+5000);
  return `<div class="sumhero"><div class="mute">${esc(w.name||'Workout')} · ${esc(dayName(dkey(w.start)))}</div><h2>${pbs.length?`${pbs.length} new personal best${pbs.length>1?'s':''}!`:'Great session'}</h2></div>
  <div class="stats"><div><div class="num">${mins}</div><div class="mute">minutes</div></div><div><div class="num">${sets}</div><div class="mute">sets</div></div><div><div class="num">${kc(wKcal(w))}</div><div class="mute">kcal (est.)</div></div></div>
  ${!(w.wuDone&&w.wuDone.c)?`<button class="ghost" style="width:100%;margin:0 0 12px" data-act="sumcool" data-start="${w.start}">↓ Start ${rtName('c',wParts(w)).toLowerCase()} · ${rtMins(rtFor('c',wParts(w)))} min</button>`:''}
  <p class="mute" style="margin:-4px 0 12px;font-size:13px">${Math.round(show(vol(w))).toLocaleString()} ${S.unit} lifted. Calories are an estimate from exercise intensity and your body weight${S.body.log.length?'':' (70 kg assumed; add yours in Profile)'}.</p>
  <div class="chips" style="flex-wrap:wrap">${partsOf(w).map(chipP).join('')}</div>
  ${pbs.length?`<h3 class="sec">Personal bests</h3><div class="card list" style="padding:2px 14px">${pbs.map(pbRow).join('')}</div>`:''}
  <h3 class="sec">Exercises</h3><div class="card list" style="padding:2px 14px">${w.items.map(it=>{const ex=exBy(it.ex),best=[...it.sets].filter(s=>s.type!=='w').sort((a,b)=>(ex.kind==='hold'?b.s-a.s:kg(b.w,b.u)*b.r-kg(a.w,a.u)*a.r))[0]||it.sets[0];
    return `<div data-act="info" data-id="${esc(ex.id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${it.sets.length} sets · best ${esc(setText(best,ex))}</div></div></div>`}).join('')}</div>
  <button class="pri" style="width:100%;margin-top:16px;min-height:52px" data-act="back">Done</button>`}
function chartFor(e){const ws=[...S.workouts].reverse();if(S.active)ws.push(S.active);const pts=[];
  for(const w of ws){let best=0;for(const it of w.items)if(it.ex===e.id)for(const s of it.sets){if(s.type==='w')continue;const x=kg(s.w,s.u),v=e.kind==='hold'?s.s:e.kind==='bw'?s.r:(s.r<=12?x*(1+s.r/30):x);if(v>best)best=v}if(best)pts.push([w.start,best])}
  if(pts.length<2)return '';const W=320,H=110,vs=pts.map(p=>p[1]),mn=Math.min(...vs),mx=Math.max(...vs),rg=mx-mn||1;
  const xy=pts.map((p,i)=>`${(8+i*(W-16)/(pts.length-1)).toFixed(1)},${(H-10-(p[1]-mn)/rg*(H-20)).toFixed(1)}`).join(' ');
  const f=v=>e.kind==='hold'?fmt(v):e.kind==='bw'?`${v} reps`:wTxt(v),lab=e.kind==='hold'?'Longest hold':e.kind==='bw'?'Most reps':'Estimated 1-rep max';
  return `<h3 class="sec">Progress</h3><div class="card"><div class="row"><span class="mute sp">${lab}, per session</span><b class="num" style="font-size:20px">${esc(f(vs[vs.length-1]))}</b></div>
   <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${lab} over ${pts.length} sessions, from ${esc(f(vs[0]))} to ${esc(f(vs[vs.length-1]))}"><polyline points="${xy}" fill="none" stroke="var(--blue)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
   <div class="row mute" style="font-size:12px"><span class="sp">${dstr(pts[0][0])}</span><span>${pts.length} sessions · ${dstr(pts[pts.length-1][0])}</span></div></div>`}
/* muscle recovery estimate: time since a muscle was last trained, scaled by how many hard sets it got (Fitbod-style) */
function recovery(){const now=Date.now(),res={};PARTS.forEach(p=>res[p]={pct:100,last:0,sets:0});
  for(const w of allW())for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){if(s.type==='w')continue;const t=s.t||w.start;if(now-t<120*36e5){res[p].sets++;res[p].last=Math.max(res[p].last,t)}}}
  PARTS.forEach(p=>{const r=res[p];if(r.last){const full=Math.min(120,36+8*r.sets);r.pct=Math.max(0,Math.min(100,Math.round((now-r.last)/36e5/full*100)))}});return res}
function vRecovery(){const rc=recovery(),ready=PARTS.filter(p=>rc[p].pct>=90);
  return `<div class="card"><div class="rgrid" style="margin-top:0">${PARTS.map(p=>{const v=rc[p].pct,c=v>=90?'ok':v>=50?'mid':'low';return `<button class="rt ${c}" data-act="trainpart" data-k="${p}"><span>${p}</span><b class="num">${v}%</b><i style="--v:${v}%"></i></button>`}).join('')}</div>
  <p class="mute" style="margin:10px 0 0;font-size:13px">${ready.length===PARTS.length?'Everything is fresh. Tap a muscle to see its exercises.':`Ready to train: ${esc(ready.join(', ')||'nothing fully recovered yet')}.`}</p></div>`}
function sPlan(p){const on=S.plan&&S.plan.id===p.id,mine=S.plans.includes(p),tsd=todaySets().days,hid=p.days.filter((d,i)=>tsd.has(p.id+':'+i)).length;
  return `<p style="margin:0 0 4px">${esc(p.about||'')}</p><p class="mute" style="margin:0">${esc(p.per||'')}${p.lvl?' · '+LVL[p.lvl]:''}${p.goal?' · '+esc(p.goal):''}</p>
  <div class="row" style="margin:14px 0"><button class="${on?'ghost':'pri'} sp" data-act="follow" data-id="${esc(p.id)}">${on?'Stop following':'Follow this plan'}</button>${mine?'':`<button class="ghost" data-act="copyplan" data-id="${esc(p.id)}">Copy and edit</button>`}</div>
  <div class="card wuopt"><b>Warm-up and cool-down</b><p class="mute" style="margin:2px 0 6px;font-size:14px">Matched to the muscles each day trains. They appear in your workout when you add a day.</p>
   <label class="tgl"><input type="checkbox" data-wp="w" data-id="${esc(p.id)}" ${wuPref(p.id).w?'checked':''}><span>Warm-up before each day</span></label>
   <label class="tgl"><input type="checkbox" data-wp="c" data-id="${esc(p.id)}" ${wuPref(p.id).c?'checked':''}><span>Cool-down after each day</span></label></div>
  ${hid?`<p class="mute">${hid} day${hid>1?'s':''} already added to today ${hid>1?'are':'is'} hidden.</p>`:''}
  ${p.days.map((d,di)=>tsd.has(p.id+':'+di)?'':`<div class="card"><div class="row" style="flex-wrap:nowrap"><h3 class="sp" style="font-size:22px">${esc(d.name)}${on&&S.plan.next%p.days.length===di?' <span class="badge" style="background:var(--blue);color:#fff">Next</span>':''}</h3><button class="ghost" data-act="schedday" data-p="${esc(p.id)}" data-d="${di}" style="min-height:38px;padding:0 12px">Schedule</button><button class="pri" data-act="addday" data-p="${esc(p.id)}" data-d="${di}" style="min-height:38px">Add to today</button></div>
   ${(()=>{const pr=wuPref(p.id),pts=[...new Set(d.items.map(([id])=>exBy(id).part))],bits=[pr.w?`${rtMins(rtFor('w',pts))} min warm-up`:'',pr.c?`${rtMins(rtFor('c',pts))} min cool-down`:''].filter(Boolean);return bits.length?`<div class="mute" style="font-size:13px;margin-top:4px">+ ${bits.join(' · ')}</div>`:''})()}
   <div class="list" style="margin-top:6px">${d.items.map(([id,s,r])=>{const e=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.part)}</div></div><span class="num" style="font-size:18px">${s} × ${e.kind==='hold'?r+'s':r}</span></div>`}).join('')}</div></div>`).join('')}
  ${mine?`<button class="link" style="width:100%" data-act="delplan" data-id="${esc(p.id)}">Delete this plan</button>`:''}`}
function sEdit(o){const d=o.d;
  return `<label for="pe_name">Plan name</label><input id="pe_name" data-pe="name" value="${esc(d.name)}" placeholder="e.g. My 4-day split">
  <label for="pe_per" style="margin-top:10px">How often</label><input id="pe_per" data-pe="per" value="${esc(d.per||'')}" placeholder="e.g. 4 days a week">
  <h3 class="sec">Days</h3>
  ${d.days.map((day,di)=>`<div class="pe-day"><div class="row" style="flex-wrap:nowrap"><input data-pe="day" data-di="${di}" value="${esc(day.name)}" aria-label="Day name" style="font-weight:650"><button class="xb" data-act="pe_rmday" data-di="${di}" aria-label="Remove day">✕</button></div>
   ${day.items.length?`<div class="pe-it mute" style="font-size:12px;margin-top:8px"><span>Exercise</span><span style="text-align:center">Sets</span><span style="text-align:center">Reps/s</span><span></span></div>`:''}
   ${day.items.map((it,ii)=>`<div class="pe-it"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(exBy(it[0]).name)}</span><input type="number" inputmode="numeric" data-pe="sets" data-di="${di}" data-ii="${ii}" value="${it[1]}" aria-label="Sets"><input type="number" inputmode="numeric" data-pe="reps" data-di="${di}" data-ii="${ii}" value="${it[2]}" aria-label="Reps or seconds"><button class="xb" data-act="pe_rmit" data-di="${di}" data-ii="${ii}" aria-label="Remove">✕</button></div>`).join('')}
   <button class="link" style="margin-top:6px;padding:0" data-act="pe_add" data-di="${di}">+ Add exercise</button></div>`).join('')}
  <button class="ghost" style="width:100%" data-act="pe_day">+ Add day</button>`}
function pickList(o){const q=(o.q||'').toLowerCase(),part=o.part||'All',hide=o.for==='workout'?todaySets().ids:o.for==='sched'?new Set((SH.find(x=>x.t==='sched')?.d.items||[]).map(i=>i[0])):new Set((SH.find(x=>x.t==='edit')?.d.days[o.di]?.items||[]).map(i=>i[0]));
  const xs=allEx().filter(e=>!hide.has(e.id)&&(part==='All'||e.part===part)&&(!q||(e.name+' '+e.pri+' '+e.part+' '+e.equip).toLowerCase().includes(q)));
  o.sel=o.sel||[];return xs.map(e=>{const on=o.sel.includes(e.id);return `<div data-act="psel" data-id="${esc(e.id)}" class="${on?'picked':''}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.part)} · ${esc(e.pri||'Custom')}</div></div>${tickMark(on)}</div>`}).join('')||'<div class="empty">No match.</div>'}
function pickFoot(o){const n=(o.sel||[]).length;return `<button class="pri" data-act="padd" ${n?'':'disabled'}>${n?`Add ${n} exercise${n>1?'s':''}`:'Tap exercises to select'}</button>`}
function sPick(o){return `<input id="psearch" type="search" placeholder="Search exercises" value="${esc(o.q||'')}" autocomplete="off"><div class="chips" style="margin-top:8px">${['All',...PARTS].map(p=>`<button class="${(o.part||'All')===p?'on':''}" data-act="ppart" data-k="${p}">${p}</button>`).join('')}</div>
  <div class="list" id="plist">${pickList(o)}</div><div class="pfoot" id="pfoot">${pickFoot(o)}</div>`}


/* ================= voice guide: pre-recorded natural voice clips ================= */
let AC=null;
function ensureAC(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();try{if(navigator.audioSession)navigator.audioSession.type='transient'}catch(e){}}if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
const VG={name:'',buf:null,clips:null,text:{},src:null,busy:0,state:'idle'};
const VOICES=[['ryan','Male voice'],['lessac','Female voice']];
async function loadVoice(name){if(VG.name===name&&(VG.buf||VG.state==='loading'))return;VG.name=name;VG.buf=null;VG.state='loading';vStatus();
  try{const [j,a]=await Promise.all([fetch(`voice/${name}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}),fetch(`voice/${name}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]);
    const ctx=ensureAC(),buf=await new Promise((res,rej)=>ctx.decodeAudioData(a,res,rej));
    if(VG.name===name){VG.buf=buf;VG.clips=j.clips;VG.text=j.text||{};VG.state='ready'}}catch(e){if(VG.name===name)VG.state='failed'}vStatus()}
function vStatus(){const el=$('#vstat');if(el)el.textContent=VG.state==='ready'?'Voice ready':VG.state==='loading'?'Loading voice…':VG.state==='failed'?'Voice could not load; using your device voice':''}
/* 'count' and 'info' cut in; 'cue' and 'tip' are extras that wait their turn */
function speak(key,level='cue'){if(!key||S.vmode==='off')return false;if(S.vmode==='count'&&(level==='cue'||level==='tip'))return false;
  const ctx=ensureAC(),now=ctx?ctx.currentTime:0;if(now<VG.busy&&(level==='cue'||level==='tip'))return false;
  if(VG.buf&&VG.clips&&VG.clips[key]){const [off,dur]=VG.clips[key];try{VG.src&&VG.src.stop()}catch(e){}
    const s=ctx.createBufferSource();s.buffer=VG.buf;s.connect(ctx.destination);s.start(0,Math.max(0,off-.01),dur+.08);VG.src=s;VG.busy=now+dur+.05;return true}
  const t=VG.text[key];if(!t)return false;
  try{const ss=speechSynthesis;if(ss.speaking||ss.pending){if(level==='cue'||level==='tip')return false;ss.cancel()}const u=new SpeechSynthesisUtterance(t);u.rate=1.05;ss.speak(u);return true}catch(e){return false}}
const slug=n=>n.toLowerCase().replace(/ /g,'_');
const cueKey=n=>'cue_'+slug(n);
const repKey=(n,t,left)=>S.down&&left>0?'left'+Math.min(30,left):n>30?'':'n'+n;
function cheerKey(n,t,left){if(left===1)return 'e_last';if(left===2)return 'e_two';if(left===3&&t>=8)return 'e_three';if(t>=8&&n===Math.floor(t/2))return 'e_half';return ''}
let WL=null;async function wake(on){try{if(on&&!WL&&navigator.wakeLock){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}else if(!on&&WL){await WL.release();WL=null}}catch(e){}}

/* ================= set counter ================= */
const C={i:0,ex:null,run:false,count:0,side:1,s1:0,el:0,last:0,lead:0,brace:0,sw:0,pi:0,pt:0,hit:false,done:false,ph:[],ci:-1,tip:null,pend:null,said:{},timer:0};
const curSecs=()=>phasesOf(C.ex).map((p,i)=>{const el=$('#t'+i);return el?Math.max(0,Math.min(10,+el.value||0)):p.d});
const tapMode=()=>C.ex.kind!=='hold'&&($('#cm')?.value==='tap'||C.ci<0);
const tgtV=()=>Math.max(1,+($('#ct')?.value)||1);
function rebuild(){if(C.ex.kind!=='hold'){C.ph=phasesOf(C.ex,curSecs());C.ci=countAt(C.ph)}}
function openC(i){const it=S.active.items[i],ex=exBy(it.ex),n=it.sets.length,row=(it.rows||[])[0]||{},g=sug(it,n),hold=ex.kind==='hold',ph=hold?[]:phasesOf(ex);
  const prev={w:row.w!==undefined&&row.w!==''?+row.w:(+g.w||0),u:S.unit,r:+(row.r||g.v),s:+(row.s||g.v)};
  Object.assign(C,{i,ex,run:false,count:0,side:1,s1:0,el:0,lead:0,brace:0,sw:0,pi:0,pt:0,hit:false,done:false,tip:null,pend:null,said:{}});
  $('#cname').textContent=`${ex.name} · set ${it.sets.length+1} of ${Math.max(it.target||3,it.sets.length+1)}`;
  const tg=hold?prev.s:prev.r;
  $('#cfields').innerHTML=`${(IMGS[ex.id]||[]).length?`<div class="photos sm">${IMGS[ex.id].map((f,k)=>`<figure><img src="img/${f}" alt="" loading="lazy"><figcaption>${IMGS[ex.id].length>1?(k?'Finish':'Start'):'Position'}</figcaption></figure>`).join('')}</div>`:''}<div class="fields"><div><label for="ct">${hold?'Target hold (sec)':'Target reps'}${ex.sides==='each'?' per side':''}</label><input id="ct" type="number" inputmode="numeric" value="${tg}"></div>
    ${hold?'':`<div><label for="cm">Counting</label><select id="cm"><option value="pace">Paced by voice</option><option value="tap">I tap each rep</option></select></div>`}
    ${isBW(ex)?`<div><label>Extra weight</label><button class="ghost" id="cxwb" data-act="cxw" style="width:100%" ${prev.w?'hidden':''}>+ Add weight</button><div id="cwbox" ${prev.w?'':'hidden'}><input id="cw" type="number" inputmode="decimal" value="${prev.w?r1(show(kg(prev.w,prev.u))):''}" placeholder="0" aria-label="Extra weight in ${S.unit}"></div></div>`
      :`<div><label for="cw">Weight (${S.unit})</label><input id="cw" type="number" inputmode="decimal" value="${prev.w?r1(show(kg(prev.w,prev.u))):''}" placeholder="0"></div>`}
    <div><label for="cvm">Voice guide</label><select id="cvm"><option value="coach">Full guidance</option><option value="count">Counts only</option><option value="off">Off</option></select></div>
    <div><label for="cvo">Voice</label><select id="cvo">${VOICES.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>
    ${hold?'':`<div><label for="cdn">Count style</label><select id="cdn"><option value="0">Reps done</option><option value="1">Reps to go</option></select></div>`}</div>
    <button class="ghost" style="width:100%" data-act="vtest">Hear the voice</button><p class="mute" id="vstat" style="margin:4px 0 10px;text-align:center;min-height:21px"></p>
    ${hold?'':`<label>Seconds for each part of the rep</label><div class="tf" style="grid-template-columns:repeat(${ph.length},minmax(0,1fr))">${ph.map((p,k)=>`<div><label for="t${k}" style="font-weight:500">${esc(p.n)}</label><input id="t${k}" type="number" inputmode="numeric" min="0" max="10" value="${p.d}"></div>`).join('')}</div>`}`;
  $('#cvm').value=S.vmode;$('#cvo').value=S.vname;if($('#cdn'))$('#cdn').value=S.down?'1':'0';
  $('#chint').textContent=hold?`Counts you in, says when to brace, calls the time and counts down the last five seconds.${ex.sides==='each'?' Switches sides at your target.':''}`
    :`Counts you in, calls each part of the rep, and counts when you're back at the start.${ex.sides==='each'?' Switches sides at your target.':ex.sides==='alt'?' Alternates sides every rep.':''}`;
  $('#toast').style.display='none';loadVoice(S.vname);vStatus();$('#counter').classList.add('open');lockBody();$('#counter .sb').scrollTop=0;rebuild();drawC()}
function drawC(){const hold=C.ex.kind==='hold',tgt=tgtV();let frac=0,inner=0,big,sub,ph='',secs='';
  if(C.sw>0){big=Math.ceil(C.sw);sub='switch sides';ph='Switch sides'}
  else if(hold){big=C.lead>0?Math.min(3,Math.ceil(C.lead)):fmt(C.el);frac=Math.min(1,C.el/tgt);inner=C.brace>0?1-C.brace/2.2:(C.el%10)/10;
    sub=C.lead>0?'get ready':C.ex.sides==='each'?(C.side===1?'first side':'second side'):`target ${fmt(tgt)}`;
    ph=C.lead>0?'Get ready':C.brace>0?'Brace':C.run?(C.el>=tgt?'Keep going':'Hold'):C.done?'Done':C.el?'Paused':'Press Start'}
  else{const left=Math.max(0,tgt-C.count);big=C.lead>0?Math.min(3,Math.ceil(C.lead)):S.down&&!C.done?left:C.count;
    sub=C.lead>0?'get ready':S.down&&!C.done?'to go':`of ${tgt} reps`;if(C.ex.sides==='each')sub+=C.side===1?' · side 1':' · side 2';
    if(C.lead>0)ph='Get ready';else if(C.done)ph='Set complete';else if(tapMode())ph=C.run?'Tap each rep':C.count?'Paused':'Press Start';
    else if(C.run||C.pt||C.pi||C.count){const p=C.ph[C.pi];ph=C.run?p.n:'Paused';if(C.run)secs=Math.max(1,Math.ceil(p.d-C.pt));
      const tot=C.ph.reduce((a,q)=>a+q.d,0)||1,before=C.ph.slice(0,C.pi).reduce((a,q)=>a+q.d,0);inner=(before+C.pt)/tot}else ph='Press Start';
    frac=Math.min(1,C.count/tgt)}
  $('#cbig').textContent=big;$('#csub').textContent=sub;$('#cphase').innerHTML=esc(ph)+(secs?`<small>${secs}</small>`:'');
  if(hold)$('#cstrip').innerHTML=`<span class="${C.lead>0?'on':''}" style="--p:100%">Get ready</span><span class="m${C.brace>0?' on':''}" style="--p:${C.brace>0?(1-C.brace/2.2)*100:0}%">Brace</span><span class="h${C.run&&!C.lead&&!C.brace&&!C.sw?' on':''}" style="--p:${frac*100}%">Hold ${fmt(tgt)}</span>`;
  else $('#cstrip').innerHTML=tapMode()?'<span>Tap the dial for each rep</span>':strip(C.ph,C.run&&!C.lead&&!C.sw?C.pi:-1,C.ph[C.pi]&&C.ph[C.pi].d?C.pt/C.ph[C.pi].d*100:0);
  $('#arc').style.strokeDashoffset=552.9*(1-frac);$('#arc2').style.strokeDashoffset=452.4*(1-inner);
  $('#cgo').textContent=C.run?'Pause':(C.count||C.el||C.pt)&&!C.done?'Resume':'Start'}
function phaseStart(){const p=C.ph[C.pi];C.tip=null;C.pend=null;
  let k=cueKey(p.n);if(C.pi===0&&C.ex.sides==='alt'){const a=`alt_${slug(p.n)}_${C.count%2?'r':'l'}`;if(VG.clips&&VG.clips[a]||VG.text[a])k=a}
  if(!speak(k,'cue'))C.pend={k,pi:C.pi};
  if(p.d>=2&&S.vmode!=='off'){const tg=tgtV(),ch=C.count?cheerKey(C.count,tg,tg-C.count):'';let tip=ch||null;
    if(!tip&&S.vmode==='coach'){if(C.count===1&&!C.said.t0){tip=`tip_${C.ex.id}_0`;C.said.t0=1}else if(C.count===Math.max(3,tg-3)&&!C.said.t1){tip=`tip_${C.ex.id}_1`;C.said.t1=1}else if(C.count>=2&&Math.random()<.3)tip=p.k==='h'?'g_tight':pick(['g_slow','g_control','g_smooth'])}
    if(tip)C.tip={k:tip,at:Math.min(p.d-.9,1)}}}
function finishSet(key){C.run=false;C.done=true;stopTimer();speak(key,'count');wake(false);drawC()}
function stopTimer(){clearInterval(C.timer);C.timer=0}
function tick(){if(!C.run){stopTimer();return}const now=performance.now(),dt=Math.min(1,(now-C.last)/1000);C.last=now;const tgt=tgtV(),hold=C.ex.kind==='hold';
  if(C.lead>0){const b=Math.ceil(C.lead);C.lead-=dt;const n=Math.ceil(C.lead);
    if(C.lead<=0){C.lead=0;if(hold){C.brace=2.2;speak('brace','info')}else if(tapMode())speak('go','info');else{C.pi=0;C.pt=0;phaseStart()}}
    else if(n<b&&n<=3&&C.side===1)speak('n'+n,'count')}
  else if(C.sw>0){C.sw-=dt;
    if(C.sw<=0){C.sw=0;C.side=2;C.count=0;C.el=0;C.hit=false;C.said={};
      if(hold){C.brace=2.2;speak('otherhold','info')}else if(!tapMode()){C.pi=0;C.pt=0;speak('other','info');C.lead=1.4}else speak('other','info')}}
  else if(hold){
    if(C.brace>0){C.brace-=dt;if(C.brace<=0)C.brace=0}
    else{const b=Math.floor(C.el);C.el+=dt;const n=Math.floor(C.el),rem=tgt-n;
      if(n>b&&!C.hit){if(rem>0&&rem<=5)speak('n'+rem,'count');else if(rem===10&&tgt>=20)speak('tenleft','info');else if(tgt>=20&&n===Math.round(tgt/2))speak('halfhold','info');
        else if(n%10===0&&rem>5)speak('sec'+Math.min(120,n),'count');else if(n===5&&!C.said.t0){C.said.t0=1;speak(`tip_${C.ex.id}_0`,'tip')}
        else if(n===Math.round(tgt*.75)&&!C.said.t1&&rem>6){C.said.t1=1;speak(`tip_${C.ex.id}_1`,'tip')}}
      if(n>b&&C.hit&&n%10===0)speak('sec'+Math.min(120,n),'cue');
      if(!C.hit&&C.el>=tgt){C.hit=true;
        if(C.ex.sides==='each'&&C.side===1){C.s1=Math.round(C.el);C.sw=5;speak('holdswitch','info')}
        else if(C.ex.sides==='each'){C.el=Math.max(tgt,Math.min(C.el,C.s1||tgt));finishSet('holdtime');return}
        else{speak('holdtime','info');setTimeout(()=>{if(C.run)speak('keep','cue')},1700)}}}}
  else if(!tapMode()){C.pt+=dt;let p=C.ph[C.pi];
    if(C.pend&&AC&&AC.currentTime>=VG.busy){if(C.pend.pi===C.pi&&p.d-C.pt>.35)speak(C.pend.k,'cue');C.pend=null}
    if(C.tip&&C.pt>=C.tip.at&&!C.pend&&AC&&AC.currentTime>=VG.busy){if(p.d-C.pt>.5)speak(C.tip.k,/^e_/.test(C.tip.k)?'info':'tip');C.tip=null}
    let guard=0;while(C.run&&C.pt>=p.d&&guard++<12){C.pt-=p.d;
      if(C.pi===C.ci){C.count++;const left=tgt-C.count;
        if(left<=0){if(C.ex.sides==='each'&&C.side===1){C.s1=C.count;C.sw=5;speak('switch','info');C.pi=0;C.pt=0;drawC();return}
          finishSet(C.ex.sides==='each'?'doneeach'+Math.min(20,C.count):'done'+Math.min(30,C.count));return}
        speak(repKey(C.count,tgt,left),'count')}
      C.pi=(C.pi+1)%C.ph.length;p=C.ph[C.pi];if(p.d>0)phaseStart()}}
  drawC()}
function readPrefs(){S.vmode=$('#cvm').value;S.vname=$('#cvo').value;if($('#cdn'))S.down=$('#cdn').value==='1'}
function goC(){ensureAC();readPrefs();loadVoice(S.vname);
  if(C.run){C.run=false;stopTimer();VG.busy=0;try{VG.src&&VG.src.stop()}catch(e){}wake(false);drawC();return}
  if(C.done)act.creset();rebuild();C.run=true;C.last=performance.now();wake(true);
  if(!C.count&&!C.el&&!C.pt&&!C.pi&&C.side===1){C.lead=4;speak('ready','info')}else if(!tapMode()&&C.ex.kind!=='hold')phaseStart();
  stopTimer();C.timer=setInterval(tick,50);drawC()}
function stopC(){C.run=false;stopTimer();VG.busy=0;try{VG.src&&VG.src.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}wake(false)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C.run){C.last=performance.now()}});

/* ================= rest timer ================= */
const R={end:0,len:90,t:0,warned:false,last:false};
function rest(sec,label,last,quiet){document.body.classList.add('resting');R.len=sec;R.end=Date.now()+sec*1000;R.warned=false;R.last=last;$('#rlab').textContent=label;$('#rest').classList.add('on');clearInterval(R.t);R.t=setInterval(tickR,250);tickR();
  if(!quiet)setTimeout(()=>speak(last?'nextex':pick(['rest1','rest2','rest3']),'cue'),300)}
function tickR(){const left=(R.end-Date.now())/1000;$('#rnum').textContent=fmt(left);$('#rfill').style.width=Math.max(0,left/R.len*100)+'%';
  if(left<=10&&left>9&&!R.warned&&!R.last){R.warned=true;speak('rest10','info')}
  if(left<=0){clearInterval(R.t);if(!R.last)speak('restover','info');$('#rest').classList.remove('on');document.body.classList.remove('resting')}}

/* ================= actions ================= */
const defSets=()=>S.cfg.sets||3;
/* add exercises (and optionally a plan day) to today's workout; anything already in today is skipped */
function addToToday(items,name,planDay){const had=todaySets().ids;
  if(!S.active)S.active={start:Date.now(),name:'',items:[],planDays:[]};const A=S.active;A.planDays=A.planDays||[];
  const add=items.filter(([id])=>!had.has(id)&&!A.items.some(i=>i.ex===id));
  add.forEach(([ex,sets,reps])=>A.items.push({ex,sets:[],target:sets||defSets(),reps:reps||0}));
  if(planDay){A.planDays.push(planDay);const pr=wuPref(planDay.id);A.wu={w:(A.wu&&A.wu.w)||pr.w,c:(A.wu&&A.wu.c)||pr.c}}
  A.name=!A.name||A.name==='Workout'?name:(A.name.includes(name)?A.name:`${A.name} + ${name}`).slice(0,60);
  rebuildPB();save();closeAll();UI.drafts={};
  toast(add.length?`Added ${add.length} exercise${add.length>1?'s':''} to today`:'Already in today');
  location.hash='#home';view(false);
  requestAnimationFrame(()=>{const cs=document.querySelectorAll('.ex-card');const el=cs[A.items.length-add.length];if(el)el.scrollIntoView({block:'start',behavior:'smooth'})})}
function addSet(i,set,rowIdx=-1){const it=S.active.items[i],ex=exBy(it.ex),t=Date.now();let got=[];
  const st=Object.assign({u:S.unit,t},set);if(!st.type)delete st.type;it.sets.push(st);it.rows=it.rows||[];if(rowIdx>=0)it.rows.splice(rowIdx,1);
  rebuildPB();const g=PBLOG.filter(l=>l.id===it.ex&&l.date===t).map(l=>l.k);if(g.length){st.pb=1;got=g}
  if(it.sets.length>(it.target||3))it.target=it.sets.length;save();view();
  const tg=it.target||3,left=tg-it.sets.length,next=it.rows[0]||{},allDone=S.active.items.every(x=>x.sets.length>=(x.target||3));
  got.sort((a,b)=>'wsre1v'.indexOf(a)-'wsre1v'.indexOf(b));
  if(got.length){const l=PBLOG.find(x=>x.id===it.ex&&x.k===got[0]);toast(`New PB · ${PBK[got[0]]} ${pbVal(got[0],l?l.val:0,ex)}${got.length>1?` · +${got.length-1} more`:''}`,{pb:true});setTimeout(()=>speak(pick(['pb','pb2']),'info'),250)}
  if(left>0&&next.type==='d'){toast('Drop set next: no rest');return}
  if(allDone){clearInterval(R.t);$('#rest').classList.remove('on');document.body.classList.remove('resting');if(!got.length)speak('alldone','info');return}
  rest(left>0?restFor(ex):restExFor(ex),left>0?`Rest · next set ${it.sets.length+1} of ${tg}`:'Rest · next exercise',left<=0,got.length>0)}
function sfRead(){return {name:($('#sf_name').value.trim()||'My streak').slice(0,40),n:+($('#sf_n')?.value||3),part:$('#sf_part').value}}
const act={
  tab(d){if(d.sub)UI.lib.sub=d.sub;location.hash='#'+d.k},
  setunit(d){S.unit=d.k;save();view()},
  goal(d){S.goal=d.k;save();view()},
  start(){if(!S.active)S.active={start:Date.now(),name:'Workout',items:[],planDays:[]};save();act.openpick()},
  addsplit(d){const q=QUICK[d.k];addToToday(q.items,SPLITS.find(s=>s.id===d.k).name)},
  addday(d){const p=planById(d.p),day=p.days[+d.d];addToToday(day.items,day.name,{id:p.id,day:+d.d})},
  finish(){const A=S.active;if(A.items.some(i=>i.sets.length)){A.end=Date.now();A.items=A.items.filter(i=>i.sets.length);if(!A.name)A.name='Workout';S.workouts.unshift(A);UI.sum=A.start;
      const pd=(A.planDays||[]).filter(x=>S.plan&&x.id===S.plan.id);if(pd.length){const p=planById(S.plan.id);S.plan.next=(Math.max(...pd.map(x=>x.day))+1)%p.days.length}speak('wdone','info')}
    S.active=null;rebuildPB();save();clearInterval(R.t);$('#rest').classList.remove('on');document.body.classList.remove('resting');UI.drafts={};UI.xw={};view(false);window.scrollTo(0,0);if(UI.sum){openSheet({t:'sum',start:UI.sum});UI.sum=0}},
  discard(){snapshot('Workout discarded');S.active=null;rebuildPB();save();view(false)},
  openpick(){openSheet({t:'pick',for:'workout'})},
  ppart(d){const o=SH[SH.length-1];o.part=d.k;renderSheet(false)},
  info(d){openSheet({t:'ex',id:d.id})},back(){closeSheet()},
  pickex(d){const o=SH[SH.length-1],e=exBy(d.id);
    if(o&&o.t==='pick'&&o.for==='sched'){SH.pop();SH[SH.length-1].d.items.push([d.id,defSets(),e.kind==='hold'?(e.hold||e.def):S.cfg.reps]);renderSheet(false);return}
    if(o&&o.t==='pick'&&o.for==='plan'){SH.pop();const ed=SH[SH.length-1];ed.d.days[o.di].items.push([d.id,defSets(),e.kind==='hold'?(e.hold||e.def):S.cfg.reps]);renderSheet(false);return}
    addToToday([[d.id,defSets(),0]],S.active?.name||'Workout')},
  rmitem(d){snapshot('Exercise removed');UI.xw={};UI.drafts={};act.mclose();S.active.items.splice(+d.i,1);rebuildPB();save();view()},
  rmset(d){snapshot('Set deleted');S.active.items[+d.i].sets.splice(+d.j,1);rebuildPB();save();view()},
  rmex(d){snapshot('Exercise deleted');S.custom=S.custom.filter(e=>e.id!==d.id);save();closeSheet();view()},
  undo(){if(undoSnap){S=JSON.parse(undoSnap);norm();undoSnap=null;rebuildPB();save();view()}$('#toast').style.display='none'},
  count(d){openC(+d.i)},
  dup(d){const s=S.active.items[+d.i].sets.slice(-1)[0];if(s){const{pb,t,...c}=s;addSet(+d.i,c)}},
  manual(d){const i=+d.i,ex=exBy(S.active.items[i].ex),w=+($('#w'+i)?.value)||0,n=+$('#r'+i).value||0;if(!n){$('#r'+i).focus();return}
    addSet(i,ex.kind==='hold'?{w,s:n}:{w,r:n})},
  xw(d){UI.xw[+d.i]=true;view()},
  check(d){const i=+d.i,k=+d.k,it=S.active.items[i],n=it.sets.length,ex=exBy(it.ex);it.rows=it.rows||[];
    if(k<n){const s=it.sets.splice(k,1)[0];const row={w:s.w?r1(show(kg(s.w,s.u))):'',type:s.type};if(ex.kind==='hold')row.s=s.s;else row.r=s.r;it.rows.splice(0,0,row);rebuildPB();save();view();toast('Set unchecked');return}
    const wE=$(`#sw${i}_${k}`),vE=$(`#sr${i}_${k}`),w=wE?(wE.value!==''?+wE.value:+wE.placeholder||0):0,v=vE.value!==''?+vE.value:+vE.placeholder||0;
    if(!v){vE.focus();return}const row=it.rows[k-n]||{};
    addSet(i,ex.kind==='hold'?{w,s:v,type:row.type}:{w,r:v,type:row.type},k-n)},
  smenu(d){UI.menu={i:+d.i,k:+d.k};const it=S.active.items[+d.i],n=it.sets.length,k=+d.k,t=k<n?it.sets[k].type:((it.rows||[])[k-n]||{}).type;
    $('#menu .mt').textContent=`${exBy(it.ex).name} · set ${k+1}`;document.querySelectorAll('#menu [data-act=stype]').forEach(b=>b.classList.toggle('on',(b.dataset.k||'')===(t||'')));$('#menu').classList.add('open')},
  mclose(){$('#menu').classList.remove('open')},
  stype(d){const {i,k}=UI.menu,it=S.active.items[i],n=it.sets.length;it.rows=it.rows||[];
    if(k<n){if(d.k)it.sets[k].type=d.k;else delete it.sets[k].type}else{const j=k-n;while(it.rows.length<=j)it.rows.push({});if(d.k)it.rows[j].type=d.k;else delete it.rows[j].type}
    act.mclose();rebuildPB();save();view()},
  srm(){const {i,k}=UI.menu,it=S.active.items[i],n=it.sets.length;act.mclose();snapshot('Set removed');
    if(k<n){it.sets.splice(k,1)}else{(it.rows||[]).splice(k-n,1)}it.target=Math.max(1,it.sets.length,(it.target||3)-1);rebuildPB();save();view()},
  cxw(){$('#cwbox').hidden=false;$('#cxwb').hidden=true;$('#cw').focus()},
  tinc(d){const it=S.active.items[+d.i];it.target=Math.max(it.target||3,it.sets.length)+1;save();view()},
  tdec(d){const it=S.active.items[+d.i];it.target=Math.max(1,it.sets.length,(it.target||3)-1);save();view()},
  lsub(d){UI.lib.sub=d.k;view(false);window.scrollTo(0,0)},
  lmode(d){UI.lib.mode=d.k;if(d.k==='split'&&!UI.lib.split)UI.lib.split='push';view()},lpart(d){UI.lib.part=d.k;view()},lsplit(d){UI.lib.split=d.k;view()},lkind(d){UI.lib.kind=d.k;view()},
  newex(){const n=$('#nname').value.trim();if(!n){$('#nname').focus();return}const k=$('#nkind').value;
    S.custom.push({id:'c'+nid(),name:n.slice(0,60),kind:k,part:$('#npart').value,pat:k==='hold'?null:$('#npat').value,custom:true,rc:k==='hold'?'hold':'mid'});save();toast('Exercise added');view()},
  newsched(d){openSheet({t:'sched',isNew:true,d:{id:'w'+nid(),date:d.k||addDays(todayKey(),1),name:'',items:[],rep:0}})},
  schedday(d){const p=planById(d.p),day=p.days[+d.d];openSheet({t:'sched',isNew:true,d:{id:'w'+nid(),date:addDays(todayKey(),1),name:day.name,items:JSON.parse(JSON.stringify(day.items)),planDay:{id:p.id,day:+d.d},rep:0}})},
  editsched(d){const x=S.sched.find(y=>y.id===d.id);if(x)openSheet({t:'sched',d:JSON.parse(JSON.stringify(x))})},
  sc_add(){openSheet({t:'pick',for:'sched'})},
  sc_rmit(d){SH[SH.length-1].d.items.splice(+d.ii,1);renderSheet(false)},
  savesched(){const o=SH[SH.length-1],d=o.d;if(!d.items.length){toast('Add at least one exercise');return}if(!d.date){$('#sc_date').focus();return}
    if(!d.name.trim())d.name=[...new Set(d.items.map(i=>exBy(i[0]).part))].slice(0,2).join(' & ')+' workout';
    const n=o.isNew?(+d.rep||1):1,{rep,...base}=d;
    if(o.isNew){for(let k=0;k<n;k++)S.sched.push({...JSON.parse(JSON.stringify(base)),id:k?'w'+nid():base.id,date:addDays(base.date,7*k),series:n>1?base.id:undefined})}
    else{const i=S.sched.findIndex(y=>y.id===base.id);if(i>=0)S.sched[i]=base}
    const [y,m]=base.date.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=base.date;
    save();closeAll();if(curTab()!=='home')location.hash='#home';else view();toast(n>1?`Scheduled weekly × ${n}, starting ${shortDay(base.date)}`:`Scheduled · ${shortDay(base.date)}`)},
  delsched(d){snapshot('Removed from calendar');S.sched=S.sched.filter(y=>y.id!==d.id);save();closeAll();view()},
  startsched(d){const x=S.sched.find(y=>y.id===d.id);if(!x)return;x.done=true;addToToday(x.items,x.name,x.planDay)},
  lsel(d){const i=UI.sel.indexOf(d.id);if(i>=0)UI.sel.splice(i,1);else UI.sel.push(d.id);
    document.querySelectorAll(`#libres [data-act=info][data-id="${CSS.escape(d.id)}"]`).forEach(row=>{const on=UI.sel.includes(d.id);row.classList.toggle('picked',on);const b=row.querySelector('.tgb');b.setAttribute('aria-pressed',on);b.innerHTML=tickMark(on)});selBar()},
  selclear(){UI.sel=[];view()},
  seladd(){const ids=UI.sel.slice();UI.sel=[];const nm=S.active?.name||[...new Set(ids.map(id=>exBy(id).part))].slice(0,2).join(' & ');addToToday(ids.map(id=>[id,defSets(),0]),nm)},
  selsched(){const ids=UI.sel.slice();UI.sel=[];selBar();openSheet({t:'sched',isNew:true,d:{id:'w'+nid(),date:addDays(todayKey(),1),name:'',items:ids.map(id=>{const e=exBy(id);return [id,defSets(),e.kind==='hold'?(e.hold||e.def):S.cfg.reps]}),rep:0}})},
  psel(d){const o=SH[SH.length-1];o.sel=o.sel||[];const i=o.sel.indexOf(d.id);if(i>=0)o.sel.splice(i,1);else o.sel.push(d.id);
    const row=document.querySelector(`#plist [data-id="${CSS.escape(d.id)}"]`),on=o.sel.includes(d.id);if(row){row.classList.toggle('picked',on);row.querySelector('.tg').outerHTML=tickMark(on)}$('#pfoot').innerHTML=pickFoot(o)},
  padd(){const o=SH[SH.length-1],ids=(o.sel||[]).slice();if(!ids.length)return;
    const item=id=>{const e=exBy(id);return [id,defSets(),e.kind==='hold'?(e.hold||e.def):S.cfg.reps]};
    if(o.for==='sched'){SH.pop();SH[SH.length-1].d.items.push(...ids.map(item));renderSheet(false);return}
    if(o.for==='plan'){SH.pop();SH[SH.length-1].d.days[o.di].items.push(...ids.map(item).map(x=>[x[0],defSets(),x[2]]));renderSheet(false);return}
    addToToday(ids.map(id=>[id,defSets(),0]),S.active?.name||[...new Set(ids.map(id=>exBy(id).part))].slice(0,2).join(' & '))},
  wuopen(d){const parts=d.k==='Full body'?['Full body']:[d.k];openSheet({t:'wu',kind:d.kind,parts,title:rtName(d.kind,parts)})},
  wustart(){const o=SH[SH.length-1],ids=o.ids||rtFor(o.kind,o.parts);wpOpen(o.kind,ids,o.title,o.ctx||null)},
  wuview(d){const A=S.active,parts=wParts(A);openSheet({t:'wu',kind:d.k,parts,title:rtName(d.k,parts),ctx:'active'})},
  wuplay(d){const A=S.active,parts=wParts(A);wpOpen(d.k,rtFor(d.k,parts),rtName(d.k,parts),'active')},
  wuskip(d){const A=S.active;A.wuDone=Object.assign({},A.wuDone,{[d.k]:true});save();view(false);toast(`${WK[d.k]} hidden for this workout`)},
  sumcool(d){const w=S.workouts.find(x=>x.start===+d.start);if(!w)return;const parts=wParts(w);wpOpen('c',rtFor('c',parts),rtName('c',parts),{start:w.start})},
  wpgo(){wpGo()},wpnext(){wpMove(1)},wpprev(){wpMove(-1)},wpclose(){wpFinish(false)},
  musc(d){UI.musc=UI.musc===d.k?null:d.k;view(false)},
  vcplay(){ensureAC();loadVoice(S.vname).then(()=>{['n1','n2','e_two'].forEach((k,i)=>setTimeout(()=>speak(k,'count'),i*900))})},
  stepstart(){stepStart()},stepstop(){stepStop()},
  stepadd(){UI.stepAdd=!UI.stepAdd;view();if(UI.stepAdd)$('#stepin')?.focus()},
  stepsave(){const n=Math.round(+$('#stepin').value||0);if(n<=0||n>100000){$('#stepin').focus();return}const k=todayKey();S.steps[k]=stepsOn(k)+n;UI.stepAdd=false;save();view();toast(`Added ${n.toLocaleString()} steps`)},
  cfreset(){Object.assign(S.cfg,{sets:3,reps:10,restSet:60,restEx:180,smart:false});save();view();toast('Defaults restored')},
  schedplan(){const o=SH[SH.length-1],d=o.d,nm=(d.name||'').trim()||[...new Set(d.items.map(i=>exBy(i[0]).part))].slice(0,2).join(' & ')||'My workout';
    const p={id:'p'+nid(),name:nm,per:'',about:'Saved from a scheduled workout.',days:[{name:nm,items:JSON.parse(JSON.stringify(d.items))}]};
    S.plans.push(p);save();toast(`Saved “${nm}” to My plans`)},
  upplan(){const seen=new Set(),days=[];for(const x of schedUpcoming()){const key=x.series||x.id;if(seen.has(key))continue;seen.add(key);days.push({name:x.name,items:JSON.parse(JSON.stringify(x.items))});if(days.length>=7)break}
    if(!days.length)return;const p={id:'p'+nid(),name:'My upcoming plan',per:days.length+' days',about:'Saved from your scheduled workouts.',days};
    S.plans.push(p);save();UI.lib.sub='mine';openSheet({t:'plan',id:p.id});toast(`Saved ${days.length} workouts as a plan`)},
  trainpart(d){UI.lib.sub='ex';UI.lib.mode='muscle';UI.lib.part=d.k;location.hash='#library'},
  calm(d){const c=UI.cal;c.m+=+d.k;if(c.m<0){c.m=11;c.y--}if(c.m>11){c.m=0;c.y++}view()},
  calday(d){const [y,m]=d.k.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=UI.cal.sel===d.k?null:d.k;view();if(UI.cal.sel)requestAnimationFrame(()=>$('#calsel')?.scrollIntoView({block:'nearest',behavior:'smooth'}))},
  plan(d){openSheet({t:'plan',id:d.id})},
  follow(d){S.plan=S.plan&&S.plan.id===d.id?null:{id:d.id,next:0};save();renderSheet(false);view()},
  copyplan(d){const p=planById(d.id);openSheet({t:'edit',d:{id:'p'+nid(),name:p.name+' (my copy)',per:p.per,about:p.about,days:JSON.parse(JSON.stringify(p.days))},isNew:true})},
  newplan(){openSheet({t:'edit',d:{id:'p'+nid(),name:'',per:'',about:'',days:[{name:'Day 1',items:[]}]},isNew:true})},
  editplan(d){const p=planById(d.id);openSheet({t:'edit',d:JSON.parse(JSON.stringify(p))})},
  delplan(d){snapshot('Plan deleted');S.plans=S.plans.filter(p=>p.id!==d.id);if(S.plan&&S.plan.id===d.id)S.plan=null;save();closeSheet();view()},
  saveplan(){const o=SH[SH.length-1],p=o.d;if(!p.name.trim()){$('#pe_name').focus();return}p.days=p.days.filter(d=>d.items.length);if(!p.days.length){toast('Add at least one exercise to a day');p.days=[{name:'Day 1',items:[]}];renderSheet(false);return}
    const i=S.plans.findIndex(x=>x.id===p.id);if(i>=0)S.plans[i]=p;else S.plans.push(p);save();SH.pop();if(o.isNew){SH.length=0;UI.lib.sub='mine';openSheet({t:'plan',id:p.id})}else renderSheet(false);view();toast('Plan saved')},
  pe_day(){const o=SH[SH.length-1];o.d.days.push({name:'Day '+(o.d.days.length+1),items:[]});renderSheet(false)},
  pe_rmday(d){const o=SH[SH.length-1];o.d.days.splice(+d.di,1);renderSheet(false)},
  pe_rmit(d){const o=SH[SH.length-1];o.d.days[+d.di].items.splice(+d.ii,1);renderSheet(false)},
  pe_add(d){openSheet({t:'pick',for:'plan',di:+d.di})},
  google(){if(FB.ready){fbSignIn();return}UI.gnote='Google sign-in switches on when RepKit runs on its own website. Until then your training is kept '+(ref?'in your account and synced across your devices.':'on this device.');view()},
  gout(){fbSignOut()},
  savebody(){const w=+$('#bw').value,h=+$('#bh').value;if(h>0)S.body.h=Math.round(h*10)/10;
    if(w>0){const k=kg(w,S.unit),last=S.body.log[S.body.log.length-1];if(last&&dkey(last.t)===todayKey())last.kg=k,last.t=Date.now();else S.body.log.push({t:Date.now(),kg:k})}
    save();view();toast('Saved')},
  addstreak(){UI.editStreak='new';view()},editstreak(d){UI.editStreak=UI.editStreak===+d.i?null:+d.i;view()},cancelstreak(){UI.editStreak=null;view()},
  sftype(d){const v=sfRead();if(d.i==='new'){UI.sfDraft={...v,type:d.k}}else{Object.assign(S.streaks[+d.i],v,{type:d.k});save()}if(UI.sfDraft&&UI.sfDraft.name==='My streak')UI.sfDraft.name='';view()},
  savestreak(d){const v=sfRead(),type=document.querySelector('.sform .seg .on')?.dataset.k||'weekly';
    if(d.i==='new')S.streaks.push({id:nid(),type,...v});else Object.assign(S.streaks[+d.i],v,{type});UI.editStreak=null;UI.sfDraft=null;save();view();toast('Streak saved')},
  delstreak(d){snapshot('Streak deleted');S.streaks.splice(+d.i,1);UI.editStreak=null;save();view()},
  vtest(){ensureAC();readPrefs();save();loadVoice(S.vname).then(()=>{const ks=C.ex.kind==='hold'?['brace','sec10','halfhold']:[...C.ph.filter(p=>p.d).map(p=>cueKey(p.n)),'n7','e_two'];
    speak('test','info');let t=2400;ks.forEach(k=>{setTimeout(()=>speak(k,'info'),t);t+=(VG.clips&&VG.clips[k]?VG.clips[k][1]*1000:900)+350})})},
  tap(){if(C.ex.kind==='hold'||!C.run||C.lead>0||C.sw>0||!tapMode())return;C.count++;const tgt=tgtV(),left=tgt-C.count;
    if(left<=0){if(C.ex.sides==='each'&&C.side===1){C.s1=C.count;C.sw=5;speak('switch','info');drawC();return}finishSet(C.ex.sides==='each'?'doneeach'+Math.min(20,C.count):'done'+Math.min(30,C.count))}
    else speak(repKey(C.count,tgt,left),'count');drawC()},
  cgo(){goC()},
  creset(){stopC();Object.assign(C,{count:0,side:1,s1:0,el:0,lead:0,brace:0,sw:0,pi:0,pt:0,hit:false,done:false,tip:null,pend:null,said:{}});drawC()},
  csave(){const w=+($('#cw')?.value)||0,hold=C.ex.kind==='hold',cur=hold?Math.round(C.el):C.count;
    const val=C.ex.sides==='each'&&C.side===2?Math.min(C.s1,cur)||C.s1:cur;
    if(val<1){$('#chint').textContent='Nothing counted yet. Press Start first.';return}
    stopC();readPrefs();if(!hold){const t=curSecs(),d=(PAT[C.ex.pat]||PAT.squat).map(p=>p[1]);if(t.join()!==d.join())S.t3[C.ex.id]=t;else delete S.t3[C.ex.id]}
    $('#counter').classList.remove('open');lockBody();const rw=(S.active.items[C.i].rows||[])[0]||{};addSet(C.i,hold?{w,s:val,type:rw.type}:{w,r:val,type:rw.type},0)},
  closec(){stopC();$('#counter').classList.remove('open');lockBody()},
  'rest-15'(){R.end-=15000;tickR()},'rest+15'(){R.end+=15000;R.len+=15;tickR()},restskip(){R.end=Date.now();tickR()}
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&SH.length&&!$('#counter').classList.contains('open')&&!$('#wplay').classList.contains('open')){e.preventDefault();closeSheet()}});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;if(el.closest('button')&&el.closest('button')!==el&&el.closest('button').dataset.act)return;const f=act[el.dataset.act];if(f){e.preventDefault();f(el.dataset)}});
document.addEventListener('input',e=>{const t=e.target,id=t.id;
  if(/^[wr]\d+$/.test(id))UI.drafts[id]=t.value;
  {const m=id.match(/^s([wr])(\d+)_(\d+)$/);if(m&&S.active){const it=S.active.items[+m[2]],j=+m[3]-it.sets.length;if(it&&j>=0){it.rows=it.rows||[];while(it.rows.length<=j)it.rows.push({});const f=m[1]==='w'?'w':(exBy(it.ex).kind==='hold'?'s':'r');it.rows[j][f]=t.value;try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,1500)}}}
  if(id==='pname'){S.name=t.value.slice(0,40);save();const a=document.querySelector('.avatar');if(a)a.textContent=(S.name||'You').slice(0,1).toUpperCase()}
  if(id==='libq'){UI.lib.q=t.value;$('#libres').innerHTML=libRes()}
  if(id==='psearch'){const o=SH[SH.length-1];o.q=t.value;$('#plist').innerHTML=pickList(o)}
  if(t.dataset.cf){const f=t.dataset.cf;S.cfg[f]=f==='smart'||f==='wu'?t.checked:+t.value;save();if(f==='smart')view()}
  if(t.dataset.vc){const f=t.dataset.vc;if(f==='on'){if(t.checked)S.vmode=S.vprev&&S.vprev!=='off'?S.vprev:'coach';else{S.vprev=S.vmode;S.vmode='off'}toast(t.checked?'Voice counting on':'Voice counting off')}
    else if(f==='mode')S.vmode=t.value;else if(f==='voice'){S.vname=t.value;loadVoice(S.vname)}save();view()}
  if(t.dataset.wp){const id=t.dataset.id;S.wuPref[id]=Object.assign(wuPref(id),{[t.dataset.wp]:t.checked});save()}
  if(t.dataset.sc){const o=SH[SH.length-1],d=o.d,f=t.dataset.sc;if(f==='date')d.date=t.value;else if(f==='name')d.name=t.value;else if(f==='rep')d.rep=+t.value;
    else if(f==='sets')d.items[+t.dataset.ii][1]=Math.max(1,+t.value||1);else if(f==='reps')d.items[+t.dataset.ii][2]=Math.max(1,+t.value||1)}
  if(t.dataset.pe){const o=SH[SH.length-1],d=o.d,f=t.dataset.pe;if(f==='name'){d.name=t.value;$('#stitle').textContent=t.value||'New plan'}else if(f==='per')d.per=t.value;else if(f==='day')d.days[+t.dataset.di].name=t.value;
    else if(f==='sets')d.days[+t.dataset.di].items[+t.dataset.ii][1]=Math.max(1,+t.value||1);else if(f==='reps')d.days[+t.dataset.di].items[+t.dataset.ii][2]=Math.max(1,+t.value||1)}
  if(C.ex&&/^t\d$|^ct$/.test(id)){if(/^t/.test(id)&&C.run){C.pi=0;C.pt=0}rebuild();drawC()}});
document.addEventListener('change',e=>{const id=e.target.id;
  if(id==='sc_src'&&e.target.value){const o=SH[SH.length-1],[a,b]=e.target.value.split('|');let items,name,pd;
    if(a==='split'){items=QUICK[b].items;name=SPLITS.find(x=>x.id===b).name}else{const p=planById(a),day=p.days[+b];items=day.items;name=day.name;pd={id:p.id,day:+b}}
    const have=new Set(o.d.items.map(i=>i[0]));o.d.items.push(...JSON.parse(JSON.stringify(items)).filter(i=>!have.has(i[0])));if(!o.d.name)o.d.name=name;if(pd)o.d.planDay=pd;renderSheet(false);return}
  if(!C.ex)return;
  if(id==='cm'){rebuild();drawC()}if(id==='cdn'){S.down=e.target.value==='1';drawC()}if(id==='cvm')S.vmode=e.target.value;if(id==='cvo'){S.vname=e.target.value;loadVoice(S.vname)}});
window.addEventListener('hashchange',()=>{selBar();UI.gnote='';view(false);window.scrollTo(0,0)});
setInterval(()=>{const c=$('#wclock');if(c&&S.active)c.textContent=fmt((Date.now()-S.active.start)/1000)},1000);
let lastDay=todayKey();setInterval(()=>{if(todayKey()!==lastDay){lastDay=todayKey();view()}},60000);
rebuildPB();view(false);
setTimeout(()=>loadVoice(S.vname),500);


/* ================= Google sign-in + cloud storage (Firebase), used on the RepKit website ================= */
/* Data layout in Cloud Firestore:
   users/{uid}                 -> {json: everything except workouts, updatedAt}
   users/{uid}/workouts/{start} -> {json: one finished workout}
   Each user can only read and write their own documents (see firestore.rules). */
function wid(w){return String(w.start)}
function mergeCloud(base,wks){const loc=S,byId=new Map();
  [...(loc.workouts||[]),...wks].forEach(w=>{const k=wid(w);if(!byId.has(k)||(w.end||0)>(byId.get(k).end||0))byId.set(k,w)});
  const union=(a=[],b=[],key='id')=>{const m=new Map();[...a,...b].forEach(x=>m.set(x[key],x));return [...m.values()]};
  const newer=(base.updatedAt||0)>(loc.updatedAt||0)?base:loc;
  S=Object.assign({},loc,newer,{workouts:[...byId.values()].sort((a,b)=>b.start-a.start),custom:union(loc.custom,base.custom),plans:union(loc.plans,base.plans),sched:union(loc.sched,base.sched),
    streaks:union(loc.streaks,base.streaks),body:{h:newer.body?.h||loc.body?.h||0,log:union(loc.body?.log,base.body?.log,'t').sort((a,b)=>a.t-b.t)},active:loc.active||base.active||null});norm()}
async function fbInit(cfg){try{
  const V='13.3.0',app=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),au=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),fs=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const fa=app.initializeApp(cfg),auth=au.getAuth(fa),db=fs.getFirestore(fa);FB.api={au,fs,auth,db};FB.ready=true;
  try{await au.getRedirectResult(auth)}catch(e){}
  au.onAuthStateChanged(auth,async u=>{FB.user=u;if(!u){FB.state='';sync('local');view();return}
    FB.state='syncing';view();sync('');
    try{const me=fs.doc(db,'users',u.uid),[d,ws]=await Promise.all([fs.getDoc(me),fs.getDocs(fs.collection(db,'users',u.uid,'workouts'))]);
      const base=d.exists()?JSON.parse(d.data().json||'{}'):{},wks=ws.docs.map(x=>JSON.parse(x.data().json));FB.sent={};ws.docs.forEach(x=>FB.sent[x.id]=x.data().json);
      if(!S.name&&u.displayName)S.name=u.displayName.split(' ')[0];
      mergeCloud(base,wks);try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}rebuildPB();await fbPush();view()}
    catch(e){FB.state='error';sync('local');view()}});
  view()}catch(e){FB.ready=false;console.warn('Firebase not available',e)}}
async function fbPush(){if(!FB.user)return;if(writing){pending=true;return}writing=true;FB.state='saving';
  const {fs,db}=FB.api,uid=FB.user.uid;
  try{const {workouts,...rest}=S,batch=fs.writeBatch(db);let n=0;
    batch.set(fs.doc(db,'users',uid),{json:JSON.stringify(rest),updatedAt:S.updatedAt||Date.now()});n++;
    const now=new Set();for(const w of workouts){const k=wid(w),j=JSON.stringify(w);now.add(k);if(FB.sent[k]!==j){batch.set(fs.doc(db,'users',uid,'workouts',k),{json:j});FB.sent[k]=j;n++}if(n>=450)break}
    for(const k of Object.keys(FB.sent))if(!now.has(k)){batch.delete(fs.doc(db,'users',uid,'workouts',k));delete FB.sent[k]}
    await batch.commit();FB.state='synced';sync('cloud')}
  catch(e){FB.state='error';sync('local')}
  writing=false;if(pending){pending=false;fbPush()}}
async function fbSignIn(){const {au,auth}=FB.api,pv=new au.GoogleAuthProvider();
  try{await au.signInWithPopup(auth,pv)}catch(e){if(e&&/popup-blocked|operation-not-supported/.test(e.code||''))au.signInWithRedirect(auth,pv);else if(e&&!/popup-closed|cancelled-popup/.test(e.code||'')){UI.gnote='Sign-in did not finish: '+(e.code||'unknown error');view()}}}
async function fbSignOut(){try{await fbPush()}catch(e){}await FB.api.au.signOut(FB.api.auth);FB.sent={};toast('Signed out. Your data stays on this device too.')}
if(window.REPKIT_FIREBASE&&window.REPKIT_FIREBASE.apiKey)fbInit(window.REPKIT_FIREBASE);

/* ================= account sync (when RepKit runs inside Claude) ================= */
(async()=>{if(window.REPKIT_FIREBASE&&window.REPKIT_FIREBASE.apiKey)return;sync('');const to=setTimeout(()=>sync('local'),10000);
  try{if(!window.claude||!window.claude.use){clearTimeout(to);sync('local');return}
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    if(!db||!user){clearTimeout(to);sync('local');return}
    const id=await user.id();ref=db.collection('data/users/'+id).doc('repkit');
    const snap=await ref.get();clearTimeout(to);const d=snap&&typeof snap.data==='function'?snap.data():snap;
    if(d&&d.json){try{const cloud=JSON.parse(d.json);if(cloud.workouts&&(cloud.workouts.length>=S.workouts.length||!S.active)){S=Object.assign(S,cloud);norm()}}catch(e){}}
    sync('cloud');rebuildPB();view();push()}
  catch(e){clearTimeout(to);sync('local')}})();
}
