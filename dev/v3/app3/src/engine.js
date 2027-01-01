/* ===== RepKit engine: copied line for line from the working 2.1.0 app by engine.py. Do not edit here. ===== */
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
/* ready-made plans: days of [exercise, sets, reps or seconds, options]
   options: rng = rep range shown, note = cue under the name, w = starting weight in kg (used until
   there is history), step = how much heavier "one step up" is on that kit, in kg (default 2.5) */
const PPL_DAYS={
 push:{name:'Push',focus:'Chest, shoulders & triceps',wu:['armcirc','armswing','wallslide','deadhang','bwsquat','hip9090'],cd:['chest','tri','breathe'],items:[
  ['machinepress',3,10,{rng:'8–10',w:17.5,note:'Weight is per side'}],
  ['incdb',3,10,{rng:'10',w:10,note:'Weight is per dumbbell'}],
  ['dbpress',3,12,{rng:'10–12',w:7.5,note:'Seated. Weight is per dumbbell'}],
  ['lat',3,12,{rng:'12',w:7.5}],
  ['pecdeck',3,12,{rng:'10–12',w:35,step:5,note:'Machine fly'}],
  ['pushdown',3,12,{rng:'10–12',w:35,step:5}],
  ['plank',3,30,{rng:'30 s'}]]},
 pull:{name:'Pull',focus:'Back, biceps & grip',wu:['armcirc','armswing','wallslide','deadhang','bwsquat','hip9090'],cd:['lat','child','bicep'],items:[
  ['pullup',3,7,{rng:'7',note:'Aim for 7. Use the assisted machine if needed'}],
  ['latpd',3,12,{rng:'10–12',w:45.5,step:4.5}],
  ['cablerow',3,10,{rng:'10',w:36.1,step:4.5,note:'Wide grip. One step up from 31.6 kg'}],
  ['backext',3,12,{rng:'12'}],
  ['preacher',3,12,{rng:'10–12',w:17.5,note:'EZ bar. One step up from 15 kg'}],
  ['inchammer',3,12,{rng:'12',w:7.5,note:'Seated on an incline bench'}],
  ['wristcurl',2,15,{rng:'15',w:10,note:'10 kg bar'}],
  ['revwrist',2,15,{rng:'15',w:10,note:'10 kg bar'}],
  ['hangknee',3,10,{rng:'10'}]]},
 legs:{name:'Legs',focus:'Quads, hamstrings & calves',wu:['hip9090','bwsquat','legfb','deadhang','armcirc'],cd:['quad','ham','calf'],items:[
  ['legpress',3,12,{rng:'10–12',w:70,step:5}],
  ['dbrdl',3,10,{rng:'10',w:10,note:'Weight is per dumbbell'}],
  ['legcurl',3,12,{rng:'10–12',w:35,step:5}],
  ['stepup',3,10,{rng:'10 per leg',w:10,step:2,note:'Kettlebells. Weight is per hand'}],
  ['legext',3,12,{rng:'12',w:31.8,step:4.5}],
  ['calf',3,15,{rng:'15'}]]}};
const pplDay=k=>JSON.parse(JSON.stringify(PPL_DAYS[k]));
const SIX={id:'six',name:'6 Day PPL',per:'6 days a week · Sunday rest',lvl:2,goal:'Push, pull and legs, each twice a week',
 about:'Monday and Thursday push, Tuesday and Friday pull, Wednesday and Saturday legs, Sunday rest. Stop every set 1–2 reps short of failure. When you reach the top of the rep range on every set, go one step heavier next time. Finish each day with a 10–15 minute incline walk and log it under Cardio.',
 days:[pplDay('push'),pplDay('pull'),pplDay('legs'),pplDay('push'),pplDay('pull'),pplDay('legs')]};
const PLANS=[SIX,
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
const QUICK={push:PLANS[2].days[0],pull:PLANS[2].days[1],legs:PLANS[2].days[2],upper:PLANS[3].days[0],lower:PLANS[3].days[1],full:PLANS[1].days[0],arms:PLANS[4].days[4],
 core:{name:'Core',items:[['cablecrunch',3,15],['legraise',3,10],['abwheel',3,8],['pallof',3,10],['plank',3,30],['splank',2,30]]}};

/* ================= state ================= */
let S={v:4,unit:'kg',goal:'muscle',custom:[],t3:{},workouts:[],active:null,vname:'male',vmode:'coach',down:false,plans:[],plan:null,body:{h:0,log:[]},streaks:[{id:'s1',name:'3 days a week',type:'weekly',n:3,part:'Any'}],name:''};
try{const j=localStorage.getItem('repkit');if(j)S=Object.assign(S,JSON.parse(j))}catch(e){}
function norm(){S.cfg=Object.assign({sets:3,reps:10,restSet:60,restEx:180,smart:false,stepGoal:8000,wu:true,sfx:true},S.cfg||{});S.cardio=S.cardio||[];if(S.vname==='ryan')S.vname='male';if(S.vname==='lessac')S.vname='female';S.wuPref=S.wuPref||{};S.steps=S.steps||{};S.sched=S.sched||[];S.body=S.body||{h:0,log:[]};S.body.log=S.body.log||[];S.streaks=S.streaks||[];S.t3=S.t3||{};S.plans=S.plans||[];S.custom=S.custom||[];S.workouts=S.workouts||[];if(!['coach','count','off'].includes(S.vmode))S.vmode='coach';if(!['male','female'].includes(S.vname))S.vname='male'}
norm();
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
const r2=n=>Math.round(n*100)/100,wIn=s=>(s.u||'kg')===S.unit?r2(s.w):r1(show(kg(s.w,s.u))),w0In=k=>S.unit==='kg'?r2(k):r1(show(k));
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
/* One personal best per exercise: your best working set.
   Weighted: heaviest weight, then most reps. Bodyweight: reps, with extra weight counted. Holds: longest hold.
   Warm-up sets never count. A PB is shown once the exercise has been done in more than one workout. */
let PB={},PBLOG=[];
function pbScore(ex,s){const w=kg(s.w,s.u);
  if(ex.kind==='hold')return s.s?s.s*1000+w:0;
  if(ex.kind==='bw')return s.r?(70+w)*(1+Math.min(s.r,40)/30):0;
  return s.r?(w?w*1000+s.r:s.r):0}
function rebuildPB(){PB={};PBLOG=[];
  const ws=[...S.workouts].sort((a,b)=>a.start-b.start);if(S.active)ws.push(S.active);
  for(const w of ws)for(const it of w.items){const ex=exBy(it.ex);for(const s of it.sets){if(s.type==='w')continue;const sc=pbScore(ex,s);if(!sc)continue;
    const date=s.t||w.start,p=PB[it.ex];
    if(!p){PB[it.ex]={sc,s,date,n:1,ws:new Set([w.start]),first:w.start};continue}
    p.n++;p.ws.add(w.start);if(sc>p.sc+1e-9){if(w.start!==p.first)PBLOG.push({id:it.ex,s,date,prev:p.s});p.sc=sc;p.s=s;p.date=date}}}
  PBLOG.reverse()}
// the record is shown once you have done the exercise in an earlier workout
const pbShown=id=>{const p=PB[id];return !!p&&(p.ws.size>1||!S.active||p.first!==S.active.start)};
const isPB=(id,s)=>pbShown(id)&&PB[id].s===s&&PB[id].ws.size>1;
/* ================= saving: this device + your account ================= */
function save(){markPlans();S.updatedAt=Date.now();try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,700)}
async function push(){if(FB.user)return fbPush();if(!ref)return;if(writing){pending=true;return}
  writing=true;try{await ref.set({v:4,json:JSON.stringify(S),at:Date.now()});sync('cloud')}catch(e){sync('local')}
  writing=false;if(pending){pending=false;push()}}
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
const kc=v=>Math.round(v).toLocaleString();
function dayKcal(k){return wOn(k).reduce((a,w)=>a+wKcal(w),0)}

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
const wuIdsFor=(A,kind)=>(A.wuIds&&A.wuIds[kind])||rtFor(kind,wParts(A));
const wuTitle=(A,kind)=>A.wuIds&&A.wuIds[kind]?(kind==='w'?'Dynamic warm-up':'Decompression'):rtName(kind,wParts(A));
function sfx(kind){if(!S.cfg.sfx)return;try{ensureAC();const ac=AC,t0=ac.currentTime+0.01,out=ac.createGain();out.gain.value=0.5;out.connect(ac.destination);
  const note=(f,t,dur,vol,type='sine')=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+0.004);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.05)};
  // a struck bar: fundamental plus the 4x partial that marimbas and kalimbas have, decaying faster
  const bar=(f,t,v=0.5,d=0.55)=>{note(f,t,d,v);note(f*4,t,d*0.35,v*0.18);note(f*2.01,t,d*0.5,v*0.08)};
  const noise=(t,dur,vol,lp,hp=20)=>{const n=ac.createBufferSource(),b=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
    n.buffer=b;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;const h=ac.createBiquadFilter();h.type='highpass';h.frequency.value=hp;const g=ac.createGain();g.gain.value=vol;n.connect(f);f.connect(h);h.connect(g);g.connect(out);n.start(t)};
  if(kind==='set'){noise(t0,0.05,0.5,2600,600);bar(660,t0,0.35,0.22)}
  else if(kind==='complete'){bar(784,t0,0.45);bar(1175,t0+0.09,0.45,0.7)}
  else if(kind==='pb'){[523,659,784,1047].forEach((f,i)=>bar(f,t0+i*0.085,0.42,0.6));bar(1568,t0+0.36,0.28,1.1);noise(t0+0.34,0.5,0.08,9000,4000)}
  else if(kind==='fail'){// a heavy plate dropped on rubber: low thump, a body, then grit
    const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t0);o.frequency.exponentialRampToValueAtTime(38,t0+0.45);g.gain.setValueAtTime(1,t0);g.gain.exponentialRampToValueAtTime(0.0001,t0+0.6);o.connect(g);g.connect(out);o.start(t0);o.stop(t0+0.7);
    noise(t0,0.35,1.2,900,40);noise(t0+0.01,0.12,0.5,4000,1200);bar(196,t0+0.03,0.25,0.5)}
  else if(kind==='rest'){bar(1046,t0,0.35,1.2);bar(1568,t0+0.16,0.3,1.4)}
  else if(kind==='done'){[392,494,587,784].forEach((f,i)=>bar(f,t0+i*0.07,0.32,1.2));noise(t0+0.25,0.6,0.06,9000,5000)}
  else if(kind==='tap'){noise(t0,0.03,0.4,3000,900)}
}catch(e){}}
// MET values from the Compendium of Physical Activities (typical intensities)
const CARDIO=[['walk','Walk',3.5,1],['brisk','Brisk walk',4.3,1],['jog','Jog',7.0,1],['run','Run',9.8,1],['hike','Hike',6.0,1],['cycle','Cycling',7.5,1],['bike','Indoor bike',6.8,0],['row','Rowing',7.0,1],['ellip','Elliptical',5.0,0],['stairs','Stair climber',9.0,0],['rope','Jump rope',11.0,0],['swim','Swimming',6.0,1],['hiit','HIIT',8.0,0],['dance','Dance',5.0,0],['sport','Sports',7.0,0]];
const cType=id=>CARDIO.find(c=>c[0]===id)||CARDIO[0];
const lc=x=>x===x.toUpperCase()?x:x.toLowerCase();
const cKcal=c=>cType(c.type)[2]*bodyKg()*c.mins/60;
const cardioOn=k=>S.cardio.filter(c=>dkey(c.t)===k);
const cardioKcalOn=k=>cardioOn(k).reduce((a,c)=>a+cKcal(c),0);
const distU=()=>S.unit==='kg'?'km':'mi',showD=km=>S.unit==='kg'?km:km/1.609;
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
function trainedDays(part){const s=new Set();for(const w of allW()){if(part&&part!=='Any'&&!partsOf(w).includes(part))continue;if(w.yoga||w.items.some(i=>i.sets.length))s.add(dkey(w.start))}return s}
/* a streak is either daily (train every day) or weekly (train N days in each Mon–Sun week) */
function planById(id){return PLANS.find(p=>p.id===id)||S.plans.find(p=>p.id===id)}
const estMins=items=>Math.max(10,Math.round(items.reduce((a,i)=>a+(i[1]||defSets()),0)*2.5/5)*5);
function groupItems(items){const out=[];items.forEach((x,i)=>{const g=x.g!=null?x.g:(x[3]&&x[3].g)||'',L=g?g[0]:'';const last=out[out.length-1];
  if(L&&last&&last.L===L)last.list.push([x,i]);else out.push({L,list:[[x,i]]})});return out}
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
/* ---- next weight: a simple progressive-overload rule ----
   If every working set of an exercise reached the top of its rep range last time, suggest the next
   weight step (2.5 kg or 5 lb) and the bottom of the range. Bodyweight moves get one more rep instead. */
function topReps(it){const s=String(it.rng||''),m=s.match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return +m[2];const one=s.match(/^\s*(\d+)\s*$/);if(one)return +one[1];return it.reps||S.cfg.reps||10}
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
  if(it){const s=it.sets.filter(x=>x.type!=='w'&&x.type!=='d'&&!x.b);s.top=it.sets.some(x=>x.b);if(s.length)out.push(s);if(out.length>=n)break}}return out}
function repRange(it){const s=String(it.rng||''),m=s.match(/(\d+)\s*[–-]\s*(\d+)/);if(m)return [+m[1],+m[2]];
  const one=s.match(/^\s*(\d+)/);if(one)return [+one[1],+one[1]];const r=it.reps||S.cfg.reps||10;return [r,r]}
function nextHint(it){if(!progOn())return null;const ex=exBy(it.ex),[last,before]=workSessions(it.ex,2);if(!last||last.length<2&&!last.top)return null;  // one set is too little to judge; repeat last time
  const [lo,hi]=repRange(it),u=S.unit;
  if(ex.kind==='hold'){const lowS=Math.min(...last.map(s=>s.s||0));
    return lowS>=hi?{r:lowS+5,txt:`You held ${lowS} s on every set. Try ${lowS+5} s.`}:{r:hi,txt:`Aim to hold ${hi} s on every set.`}}
  const reps=last.map(s=>s.r||0),low=Math.min(...reps),wt=Math.max(...last.map(s=>s.w?kg(s.w,s.u):0));
  if(!(wt>0)){const r=low>=lo?low+1:lo;return {r,txt:low>=lo?`You got ${low}+ on every set. Aim for ${r} reps.`:`Aim for ${r} reps on every set.`}}
  const step=u==='kg'?(it.step||2.5):5,cur=wIn(last.find(s=>s.w&&kg(s.w,s.u)===wt));
  if(low>=hi&&!(last.top&&wayOf(it)!=='top')){const nw=r2(cur+step);return {w:nw,r:lo,txt:`You hit ${hi} on every set last time. Try ${nw} ${u} for ${lo} reps.`}}
  if(low<lo){const wb=before?Math.max(...before.map(s=>s.w?kg(s.w,s.u):0)):0,missedBefore=before&&Math.min(...before.map(s=>s.r||0))<lo&&wb>=wt;
    if(missedBefore&&cur-step>0){const nw=r2(cur-step);return {w:nw,r:lo,txt:`Short of ${lo} reps two sessions running. Drop to ${nw} ${u} and build back up.`}}
    return {w:cur,r:lo,txt:`Stay at ${cur} ${u} and aim for ${lo} reps on every set.`}}
  const r=Math.min(hi,low+1);return {w:cur,r,txt:`Stay at ${cur} ${u} and aim for ${r} reps on every set.`}}
/* one short line for lists: what today's target is, before you lift */
/* ---- lift levels: every exercise levels up each time you beat your own best ---- */
/* ---- milestones: replayed from your history, so nothing extra is stored ---- */
const MS=[
  ['w1','First workout',s=>s.w>=1],['w10','10 workouts',s=>s.w>=10],['w25','25 workouts',s=>s.w>=25],['w50','50 workouts',s=>s.w>=50],['w100','100 workouts',s=>s.w>=100],['w250','250 workouts',s=>s.w>=250],
  ['s100','100 sets',s=>s.sets>=100],['s500','500 sets',s=>s.sets>=500],['s1000','1,000 sets',s=>s.sets>=1000],['s5000','5,000 sets',s=>s.sets>=5000],
  ['v1','1 tonne lifted',s=>s.kg>=1000],['v10','10 tonnes lifted',s=>s.kg>=10000],['v50','50 tonnes lifted',s=>s.kg>=50000],['v100','100 tonnes lifted',s=>s.kg>=100000],['v500','500 tonnes lifted',s=>s.kg>=500000],
  ['r1','First record',s=>s.rec>=1],['r10','10 records',s=>s.rec>=10],['r50','50 records',s=>s.rec>=50],
  ['wk4','4 goal weeks',s=>s.gw>=4],['wk12','12 goal weeks',s=>s.gw>=12],['wk52','52 goal weeks',s=>s.gw>=52],
  // hidden until earned
  ['early','Early start',s=>s.early,'A workout before 7 am'],['late','Late shift',s=>s.late,'A workout after 9 pm'],
  ['back','Comeback',s=>s.back,'Back after two weeks off'],['six','Six-day week',s=>s.six,'Six training days in one week']];
function msReplay(){const ws=[...S.workouts].sort((a,b)=>a.start-b.start),st={w:0,sets:0,kg:0,rec:0,gw:0,early:0,late:0,back:0,six:0},got={},days={},goal=weekGoal();let prev=0;
  for(const w of ws){st.w++;
    for(const it of w.items)for(const s of it.sets){if(!s.dr)st.sets++;if(s.r&&s.w)st.kg+=kg(s.w,s.u)*s.r}
    st.rec=PBLOG.filter(l=>l.date<=(w.end||w.start)+5000).length;
    const h=new Date(w.start).getHours();if(h<7)st.early=1;if(h>=21)st.late=1;if(prev&&w.start-prev>14*864e5)st.back=1;prev=w.start;
    const k=dkey(w.start),wk=weekStart(k);days[wk]=days[wk]||new Set();days[wk].add(k);if(days[wk].size>=6)st.six=1;
    st.gw=Object.values(days).filter(d=>d.size>=goal).length;
    for(const [id,,f] of MS)if(!got[id]&&f(st))got[id]=w.start}
  return got}

/* ---- forgiving weekly goal: a "week done" mark when you reach it, and nothing at all when you don't ---- */
const weekGoal=()=>{const g=S.streaks.find(x=>x.type==='weekly');return g?(g.n||3):3};
function goalWeeks(){const goal=weekGoal(),c={};trainedDays().forEach(k=>{const w=weekStart(k);c[w]=(c[w]||0)+1});return Object.values(c).filter(n=>n>=goal).length}

/* ---- monthly recap ---- */
function recapOf(y,m){const pre=`${y}-${pad(m+1)}`,ws=allW().filter(w=>dkey(w.start).startsWith(pre));if(!ws.length)return null;
  let sets=0,vol=0;const parts={};for(const w of ws)for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){if(!s.dr){sets++;parts[p]=(parts[p]||0)+1}if(s.r&&s.w)vol+=kg(s.w,s.u)*s.r}}
  const recs=PBLOG.filter(l=>dkey(l.date).startsWith(pre)),top=Object.entries(parts).sort((a,b)=>b[1]-a[1])[0];
  const lvl={};recs.forEach(l=>lvl[l.id]=(lvl[l.id]||0)+1);const best=Object.entries(lvl).sort((a,b)=>b[1]-a[1])[0];
  return {name:new Date(y,m,1).toLocaleDateString(undefined,{month:'long'}),ws:ws.length,days:new Set(ws.map(w=>dkey(w.start))).size,sets,vol,recs:recs.length,top:top&&top[0],best:best&&exBy(best[0]).name}}
function msIn(w){const got=msReplay();return MS.filter(([id])=>got[id]===w.start).map(([,t])=>t)}
/* ---- backup: download everything, export workouts as a spreadsheet, restore without losing anything ---- */
function dl(name,text,type){if(window.claude?.use){window.claude.use('downloads').then(d=>d?d.save({filename:name,data:new Blob([text],{type})}):Promise.reject()).catch(()=>toast('That file was not saved'));return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function csvOf(){const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['date','time','workout','exercise','set','type','weight','unit','reps','seconds','note']];
  for(const w of [...S.workouts].sort((a,b)=>a.start-b.start))for(const it of w.items){const ex=exBy(it.ex);it.sets.forEach((s,i)=>rows.push([dkey(w.start),new Date(w.start).toTimeString().slice(0,5),wTitle(w),ex.name,i+1,csvType(it,s),s.w?wIn(s):'',s.w?S.unit:'',s.r||'',s.s||'',i===0?(it.unote||''):'']))}
  for(const w of S.workouts)if(w.yoga)rows.push([dkey(w.start),new Date(w.start).toTimeString().slice(0,5),wTitle(w),'Yoga',1,'normal','','','',w.yoga.mins*60,'']);
  return rows.map(r=>r.map(q).join(',')).join('\n')}
/* restore merges: workouts, custom exercises, plans and body-weight entries that aren't here yet are added; nothing is removed */
function restoreFrom(j){const d=j&&j.data?j.data:j;if(!d||!Array.isArray(d.workouts))throw new Error('Not a RepKit backup');
  const have=new Set([...S.workouts,S.active].filter(Boolean).map(w=>w.start)),all_=backW(d),more=backMore(all_),add=all_.filter(w=>!have.has(w.start));for(const w of add)if((S.wgone||{})[w.start])w.ed=Date.now();S.workouts.push(...add);S.workouts.sort((a,b)=>b.start-a.start);
  const cids=new Set(S.custom.map(e=>e.id));(d.custom||[]).forEach(e=>{if(e&&e.id&&!cids.has(e.id))S.custom.push(e)});
  const pids=new Set(S.plans.map(p=>p.id));(d.plans||[]).forEach(p=>{if(p&&p.id&&!pids.has(p.id))S.plans.push(p)});
  if(d.body&&Array.isArray(d.body.log)){const bk=l=>l.d??l.t,ts=new Set(S.body.log.map(bk));d.body.log.forEach(l=>{if(l&&!ts.has(bk(l)))S.body.log.push(l)});S.body.log.sort((a,b)=>bk(a)-bk(b));if(!S.body.h&&d.body.h)S.body.h=d.body.h}
  if(d.cut)S.cut=mergeCut(S.cut,d.cut);
  if(d.rest)S.rest=mergeCut(S.rest,d.rest);
  for(const k of ['style','from','edit'])if(d[k])S[k]=mergeStyle(S[k],d[k]);
  norm();backSteps(d.steps);rebuildPB();save();return add.length+more}
/* install on the home screen: the browser's own prompt where it offers one, plain steps where it doesn't (iPhone) */
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.top===window&&!/claude|claudeusercontent/.test(location.host))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
const partsTitle=ps=>!ps.length?'Workout':ps.length>3?'Full body':ps.length===1?ps[0]:ps.slice(0,-1).join(', ')+' & '+ps[ps.length-1];
const wTitle=w=>(!w.name||w.name==='Workout'||w.autoName)?partsTitle([...new Set(w.items.map(i=>exBy(i.ex).part))]):w.name;
const canEditDay=t=>dkey(t)===todayKey();
/* ================= scheduled (future) workouts ================= */
const schedOn=k=>S.sched.filter(x=>x.date===k);
const schedUpcoming=()=>{const tk=todayKey();return S.sched.filter(x=>x.date>tk&&!x.done).sort((a,b)=>a.date<b.date?-1:1)};
const shortDay=k=>{const tk=todayKey();return k===tk?'Today':k===addDays(tk,1)?'Tomorrow':keyDate(k).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})};
/* A scheduled plan is a block: one entry per plan day on consecutive dates, sharing x.block.
   Rescheduling moves every day that isn't done yet (missed ones included) to consecutive days from a new start date. */
const blockOf=id=>S.sched.filter(x=>x.block===id).sort((a,b)=>(a.planDay?.day??0)-(b.planDay?.day??0));
const activeBlock=pid=>{const tk=todayKey();const ids=[...new Set(S.sched.filter(x=>x.block&&x.planDay&&x.planDay.id===pid).map(x=>x.block))];
  return ids.map(blockOf).find(b=>b.some(x=>!x.done&&x.date>=addDays(tk,-6)))||null};
const rangeTxt=b=>{const ds=b.map(x=>x.date).sort();return `${shortDay(ds[0])} – ${shortDay(ds[ds.length-1])}`};
function schedPlan(p,start){const old=activeBlock(p.id);if(old)S.sched=S.sched.filter(x=>!(x.block===old[0].block&&!x.done));
  const block='b'+nid();p.days.forEach((d,i)=>S.sched.push({id:'w'+nid(),date:addDays(start,i),name:d.name,items:JSON.parse(JSON.stringify(d.items)),planDay:{id:p.id,day:i},block,blockName:p.name}));
  return block}
function reschedBlock(id,start){const left=blockOf(id).filter(x=>!x.done);left.forEach((x,i)=>x.date=addDays(start,i));return left.length}
/* bodyweight = no load by default; weight is an optional extra */
const isBW=ex=>ex.kind==='bw'||(ex.kind==='hold'&&!/dumbbell|plate|kettlebell|barbell|\bweights?\b/i.test(ex.equip));
/* the last finished session's sets for this exercise: shown in the PREVIOUS column */
function prevSets(id){for(const w of S.workouts){const it=w.items.find(x=>x.ex===id&&x.sets.length);if(it)return it.sets}return []}
/* suggested values for set k: your last set today, else the same set last session, else the plan */
function sug(it,k){const ex=exBy(it.ex),n=it.sets.length,prev=prevSets(it.ex),base=it.sets[n-1]||prev[k]||prev[prev.length-1]||{};
  return {w:base.w?r1(show(kg(base.w,base.u))):it.w0!=null?r1(show(it.w0)):'',v:ex.kind==='hold'?(base.s||it.reps||ex.hold||ex.def):(base.r||it.reps||S.cfg.reps||10)}}
/* ================= voice guide: pre-recorded natural voice clips ================= */
let AC=null;
function ensureAC(){try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();try{if(navigator.audioSession)navigator.audioSession.type='transient'}catch(e){}}if(AC.state==='suspended')AC.resume()}catch(e){}return AC}
const VG={name:'',buf:null,clips:null,text:{},src:null,busy:0,state:'idle'};
async function loadVoice(name){if(VG.name===name&&(VG.buf||VG.state==='loading'))return;VG.name=name;VG.buf=null;VG.state='loading';vStatus();
  try{const [j,a]=await Promise.all([fetch(`voice/${name}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}),fetch(`voice/${name}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]);
    const ctx=ensureAC(),buf=await new Promise((res,rej)=>ctx.decodeAudioData(a,res,rej));
    if(VG.name===name){VG.buf=buf;VG.clips=j.clips;VG.text=j.text||{};VG.state='ready'}}catch(e){if(VG.name===name)VG.state='failed'}vStatus()}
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
const defSets=()=>S.cfg.sets||3;
