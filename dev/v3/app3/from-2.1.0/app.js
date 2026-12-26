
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
const _n=new Date();const UI={lib:{q:'',mode:'muscle',part:'All',split:'',kind:'all',sub:'ex'},drafts:{},xw:{},sel:[],stk:{},cal:{y:_n.getFullYear(),m:_n.getMonth(),sel:null},editStreak:null,sfDraft:null,gnote:''};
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
const TROPHY='<svg class="troph" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3V3zm10 4v3a2 2 0 0 0 1-1.7V7h-1zM6 7v1.3A2 2 0 0 0 7 10V7H6z"/></svg>';
const FLAME='<svg class="flame" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 1.5s.7 2.6-.9 5.3c-1.2 2-3.6 3-3.6 6 0 1.5.9 2.7 2 3.2-.3-1.6.4-3 1.8-4.2.1 1.6 1.3 2.4 2.2 3.4.8.9 1.1 2 .7 3.3 1.9-.8 3.3-2.6 3.3-5 0-4.9-5.5-6.6-5.5-12zM12 22c-3.9 0-7-2.7-7-6.6 0-2.4 1.1-4.2 2.6-5.6-.1 1 .2 2.2 1 3 .2-3.3 2.4-4.6 3.8-7 .2 2.4 1.6 3.8 3 5.4 1.6 1.8 3.6 3.6 3.6 6.7C19 19.3 15.9 22 12 22z"/></svg>';
function pbHead(id){const p=PB[id];if(!p||!pbShown(id))return '';return 'best '+setText(p.s,exBy(id))}
const pbRow=l=>{const ex=exBy(l.id);return `<div data-act="info" data-id="${esc(l.id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${dstr(l.date)}${l.prev?' · was '+esc(setText(l.prev,ex)):''}</div></div><b class="num pbv">${TROPHY}${esc(setText(l.s,ex))}</b></div>`};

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
const wuIdsFor=(A,kind)=>(A.wuIds&&A.wuIds[kind])||rtFor(kind,wParts(A));
const wuTitle=(A,kind)=>A.wuIds&&A.wuIds[kind]?(kind==='w'?'Dynamic warm-up':'Decompression'):rtName(kind,wParts(A));
function wuCard(A,kind){const parts=wParts(A),ids=wuIdsFor(A,kind);
  return `<div class="card wucard ${kind}"><div class="row" style="flex-wrap:nowrap"><span class="wuico" aria-hidden="true">${kind==='w'?'↑':'↓'}</span><div class="sp"><b style="font-size:17px">${wuTitle(A,kind)}</b><div class="mute">${ids.length} moves · about ${rtMins(ids)} min${A.wuIds?'':parts.length>1&&parts.length<4?' · '+esc(parts.join(', ')):''}</div></div>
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
function mColor(i){if(i.st==='fresh')return 'var(--mfresh)';const p=i.pct;if(p>=100)return 'hsl(150 45% 50%)';const h=p<50?8+p/50*28:36+(p-50)/50*24;return `hsl(${h.toFixed(0)} 72% 62%)`}
// Simple figure, 200 x 440 viewBox: a soft silhouette with one plain shape per muscle group.
// Paths are the viewer's LEFT half; each is mirrored for the right half.
const SIL_L='M100 58 C94 58 90 60 88 64 C80 67 68 69 60 73 C52 77 48 88 47 100 C47 114 46 126 46 140 C44 152 41 164 39 178 C38 188 37 196 36 204 C33 210 32 218 35 224 C38 226 41 224 42 220 C44 214 46 208 47 202 C50 190 54 176 57 162 C59 152 61 142 62 132 C63 124 64 118 66 114 C68 126 70 140 71 154 C71 166 70 178 69 190 C68 204 67 218 67 232 C67 256 70 280 75 302 C76 312 74 322 73 334 C72 350 75 368 79 384 C80 392 79 398 76 404 C74 410 80 413 88 412 C93 411 95 407 94 400 C93 392 94 384 95 374 C97 356 98 338 96 320 C95 310 96 302 97 292 C98 270 99 248 99 228 L100 226 Z';
const ARM_U='M54 112 C51 122 50 134 52 144 C55 148 60 147 62 141 C64 130 64 120 62 110 C59 108 56 109 54 112 Z',ARM_F='M50 150 C46 162 42 176 40 190 C40 196 44 198 47 196 C51 184 56 170 59 156 C57 150 53 148 50 150 Z',
  DELT='M70 72 C60 72 52 80 50 94 C50 102 52 108 55 110 C58 100 62 92 70 86 C74 82 76 78 76 74 Z';
const FRONT=[['Shoulders',DELT],['Chest','M98 74 C90 71 80 72 74 76 C70 82 66 92 64 100 C66 108 72 114 82 116 C90 117 96 114 98 110 Z'],['Biceps',ARM_U],['Forearms',ARM_F],
  ['Core','M98 120 L84 120 C79 132 77 150 78 168 C79 182 84 194 92 202 L98 206 Z'],
  ['Quads','M73 208 C67 228 67 256 71 280 C74 292 80 300 88 302 C94 300 97 292 97 280 C98 258 97 234 94 216 C88 210 80 207 73 208 Z'],
  ['Calves','M78 320 C74 338 75 358 79 376 C81 384 84 390 86 392 L89 392 C93 372 96 350 94 330 C92 324 88 320 84 318 Z']];
const BACK=[['Shoulders',DELT],['Back','M100 58 C92 60 80 66 72 74 C68 90 69 112 73 132 C78 152 86 168 99 176 Z'],['Triceps',ARM_U],['Forearms',ARM_F],
  ['Glutes','M99 206 C92 204 82 204 75 210 C69 218 69 232 74 242 C80 250 92 250 99 244 Z'],
  ['Hamstrings','M75 250 C70 266 70 284 75 298 C79 304 88 304 95 300 C98 286 98 268 97 252 C90 254 82 252 75 250 Z'],
  ['Calves','M77 318 C71 332 72 350 77 364 C81 372 88 372 93 364 C97 350 96 332 90 320 C86 316 81 315 77 318 Z']];
const mir=d=>`<path d="${d}" transform="translate(200 0) scale(-1 1)"/>`;
function figure(view,info,label){const parts=view==='front'?FRONT:BACK;
  const g=parts.map(([p,d])=>`<g class="mg" data-act="musc" data-k="${p}" style="--m:${mColor(info[p])}"><title>${p}</title><path d="${d}"/>${mir(d)}</g>`).join('');
  return `<figure class="fig"><svg viewBox="22 6 156 414" role="img" aria-label="${label} view of the body, coloured by muscle recovery"><g class="msil"><ellipse cx="100" cy="32" rx="16" ry="20"/><path d="M92 48 C92 54 90 58 88 64 L112 64 C110 58 108 54 108 48 Z"/><path d="${SIL_L}"/>${mir(SIL_L)}</g>${g}</svg><figcaption>${label}</figcaption></figure>`}
function vBodyMap(){const info=recoverInfo(),worked=PARTS.filter(p=>info[p].st!=='fresh').sort((a,b)=>info[a].pct-info[b].pct),sel=UI.musc;
  const when=i=>i.st==='fresh'?'Not trained lately':i.st==='ready'?'Recovered':i.h<1?'Ready within the hour':`Ready in ~${i.h<24?Math.round(i.h)+' h':Math.round(i.h/24*2)/2+' days'}`;
  const line=p=>{const i=info[p];return `<button class="mrow" data-act="musc" data-k="${p}"><i style="background:${mColor(i)}"></i><b class="sp">${p}</b><span class="mute">${when(i)}</span></button>`};
  return `<div class="card bodymap"><div class="figs">${figure('front',info,'Front')}${figure('back',info,'Back')}</div>
   <div class="mleg"><span><i style="background:${mColor({st:'rest',pct:5})}"></i>Resting</span><span><i style="background:${mColor({st:'rest',pct:70})}"></i>Recovering</span><span><i style="background:${mColor({st:'ready',pct:100})}"></i>Ready</span></div>
   ${sel?`<div class="msel">${line(sel)}<button class="ghost sm" data-act="trainpart" data-k="${sel}">Exercises</button></div>`:''}
   ${worked.length?`<div class="list mlist">${worked.filter(p=>p!==sel).map(line).join('')}</div>`:`<p class="mute" style="margin:8px 0 0;font-size:14px">Muscles you train show up here and change colour as they recover.</p>`}</div>`}

/* ================= sound effects, made in code with Web Audio (no files) ================= */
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

/* ================= failure sets: a bold moment ================= */
const FAILL=[['Taken to failure','That\'s where the growth is.','fail1'],['Nothing left','Empty tank. That\'s how it\'s done.','fail2'],['All-out','Every rep past easy is a rep that counts.','fail3'],['Limit found','You just found your limit. Next time, it moves.','fail4'],['Built different','That set built you. Own it.','fail5'],['Max effort','Max effort. Respect.','fail6']];
function failPop(ex,st,pb){const [h,l,k]=pick(FAILL),wk=weekStart(todayKey()),n=allW().filter(w=>dkey(w.start)>=wk).reduce((a,w)=>a+w.items.reduce((b,i)=>b+i.sets.filter(x=>x.type==='f').length,0),0);
  const el=$('#fpop');el.innerHTML=`<div class="fbox"><div class="fburst">${FLAME}</div><div class="fk">${esc(h)}</div><div class="fl">${esc(l)}</div><div class="fs">${esc(ex.name)} · ${esc(setText(st,ex))}${pb?` · <span class="bpb">${TROPHY}New best</span>`:''}</div><div class="fn">${n} failure set${n>1?'s':''} this week</div><button class="fgo" data-act="fclose">Let's go</button></div>`;
  el.classList.add('open');sfx('fail');if(navigator.vibrate)navigator.vibrate([90,60,160]);setTimeout(()=>speak(k,'info'),380);clearTimeout(UI.ft);UI.ft=setTimeout(()=>el.classList.remove('open'),4200)}

/* ================= cardio: sessions, time and distance (logged by hand or timed) ================= */
// MET values from the Compendium of Physical Activities (typical intensities)
const CARDIO=[['walk','Walk',3.5,1],['brisk','Brisk walk',4.3,1],['jog','Jog',7.0,1],['run','Run',9.8,1],['hike','Hike',6.0,1],['cycle','Cycling',7.5,1],['bike','Indoor bike',6.8,0],['row','Rowing',7.0,1],['ellip','Elliptical',5.0,0],['stairs','Stair climber',9.0,0],['rope','Jump rope',11.0,0],['swim','Swimming',6.0,1],['hiit','HIIT',8.0,0],['dance','Dance',5.0,0],['sport','Sports',7.0,0]];
const cType=id=>CARDIO.find(c=>c[0]===id)||CARDIO[0];
const lc=x=>x===x.toUpperCase()?x:x.toLowerCase();
const cKcal=c=>cType(c.type)[2]*bodyKg()*c.mins/60;
const cardioOn=k=>S.cardio.filter(c=>dkey(c.t)===k);
const cardioKcalOn=k=>cardioOn(k).reduce((a,c)=>a+cKcal(c),0);
const distU=()=>S.unit==='kg'?'km':'mi',showD=km=>S.unit==='kg'?km:km/1.609;
function vCardio(){const tk=todayKey(),cs=cardioOn(tk),mins=cs.reduce((a,c)=>a+c.mins,0),km=cs.reduce((a,c)=>a+(c.km||0),0),L=S.cardioLive,
    wk=Array.from({length:7},(_,i)=>{const d=addDays(tk,i-6);return [d,cardioOn(d).reduce((a,c)=>a+c.mins,0)]}),mx=Math.max(30,...wk.map(x=>x[1]));
  return `<div class="row" style="margin:22px 0 10px"><h3 class="sp" style="font-size:22px">Cardio</h3>${L?'':`<button class="link" data-act="cardsheet" data-k="log">+ Log session</button>`}</div>
  <div class="card cardio steps">
   ${L?`<div class="clive"><span class="pulse" aria-hidden="true"></span><div class="sp"><b>${esc(cType(L.type)[1])}</b><div class="num" id="cardclock">${fmt((Date.now()-L.start)/1000)}</div></div><button class="pri" data-act="cardstop">Stop &amp; save</button></div>`:''}
   <div class="ctiles">
    <div class="ct"><span>Active time</span><b class="num">${mins}<small> min</small></b></div>
    <div class="ct"><span>Distance</span><b class="num">${r1(showD(km))}<small> ${distU()}</small></b></div>
    <div class="ct"><span>Cardio kcal</span><b class="num">${kc(cardioKcalOn(tk))}</b></div></div>
   ${cs.length?`<div class="list clist">${cs.map(c=>`<div><span class="cic">${esc(cType(c.type)[1].slice(0,1))}</span><div class="sp"><b>${esc(cType(c.type)[1])}</b><div class="mute">${new Date(c.t).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})} · ${c.mins} min${c.km?` · ${r1(showD(c.km))} ${distU()}`:''}</div></div><b class="num">${kc(cKcal(c))}<small class="mute"> kcal</small></b><button class="xb" data-act="cardrm" data-id="${c.id}" aria-label="Delete ${esc(cType(c.type)[1])} session">✕</button></div>`).join('')}</div>`:`<p class="mute" style="margin:12px 0 0">No cardio yet today. Log a walk, run, ride or class, or time one as you go.</p>`}
   <div class="wkbars" aria-label="Cardio minutes over the last 7 days">${wk.map(([d,m])=>`<span title="${d}: ${m} min cardio"><i style="height:${Math.max(4,m/mx*100)}%" class="${m>=30?'ok':''}"></i>${keyDate(d).toLocaleDateString(undefined,{weekday:'narrow'})}</span>`).join('')}</div>
   ${L?'':`<div class="grid2" style="margin-top:12px"><button class="pri" data-act="cardsheet" data-k="log">Log session</button><button class="ghost" data-act="cardsheet" data-k="start">Start timer</button></div>`}</div>`}
function sCardio(o){const ty=cType(o.type);
  return `<div class="ctypes" role="radiogroup" aria-label="Type of cardio">${CARDIO.map(c=>`<button role="radio" aria-checked="${c[0]===o.type}" class="${c[0]===o.type?'on':''}" data-act="ctype" data-k="${c[0]}">${esc(c[1])}</button>`).join('')}</div>
  ${o.mode==='start'?`<p class="mute">Starts a timer on Home. Stop it when you're done and it's saved with time and calories.</p><button class="pri" style="width:100%;min-height:52px" data-act="cardstart">Start ${esc(lc(ty[1]))}</button>`
  :`<div class="grid2" style="margin-top:12px"><div><label for="cm_min">Minutes</label><input id="cm_min" type="number" inputmode="numeric" placeholder="30" value="${o.mins||''}"></div><div><label for="cm_km">Distance (${distU()}, optional)</label><input id="cm_km" type="number" inputmode="decimal" placeholder="—" value="${o.km||''}"></div></div>
   <p class="mute" style="font-size:13px">About ${kc(ty[2]*bodyKg()*((+o.mins||30)/60))} kcal for ${+o.mins||30} min (estimate).</p>
   <button class="pri" style="width:100%;min-height:52px" data-act="cardsave">Save ${esc(lc(ty[1]))}</button>`}`}

/* ================= share your activity: an image card and a short text ================= */
function shareRange(per){const tk=todayKey();if(per==='day')return [tk,tk,'Today',dayName(tk)];
  if(per==='week'){const a=weekStart(tk),b=addDays(a,6);return [a,b,'This week',`${keyDate(a).toLocaleDateString(undefined,{day:'numeric',month:'short'})} – ${keyDate(b).toLocaleDateString(undefined,{day:'numeric',month:'short'})}`]}
  const d=keyDate(tk),a=dkey(new Date(d.getFullYear(),d.getMonth(),1)),b=dkey(new Date(d.getFullYear(),d.getMonth()+1,0));return [a,b,'This month',d.toLocaleDateString(undefined,{month:'long',year:'numeric'})]}
function shareStats(per){const [a,b,label,sub]=shareRange(per),inR=k=>k>=a&&k<=b,ws=allW().filter(w=>inR(dkey(w.start))),cs=S.cardio.filter(c=>inR(dkey(c.t)));
  const sets=ws.reduce((x,w)=>x+w.items.reduce((y,i)=>y+i.sets.filter(s=>s.type!=='w').length,0),0),fails=ws.reduce((x,w)=>x+w.items.reduce((y,i)=>y+i.sets.filter(s=>s.type==='f').length,0),0);
  const parts={};ws.forEach(w=>w.items.forEach(i=>{const p=exBy(i.ex).part;parts[p]=(parts[p]||0)+i.sets.length}));
  const days=new Set([...ws.map(w=>dkey(w.start)),...cs.map(c=>dkey(c.t))]);
  const pbs=PBLOG.filter(l=>inR(dkey(l.date)));
  return {label,sub,per,workouts:ws.length,sets,fails,vol:ws.reduce((x,w)=>x+vol(w),0),kcal:ws.reduce((x,w)=>x+wKcal(w),0)+cs.reduce((x,c)=>x+cKcal(c),0),
    cmin:cs.reduce((x,c)=>x+c.mins,0),km:cs.reduce((x,c)=>x+(c.km||0),0),days:days.size,span:per==='day'?1:per==='week'?7:keyDate(b).getDate(),pbs,
    parts:Object.entries(parts).sort((x,y)=>y[1]-x[1]).slice(0,5),streak:S.streaks[0]?streakOf(S.streaks[0]):null,name:S.name||''}}
function shareText(t){const L=[`💪 ${t.label} on RepKit (${t.sub})`];
  L.push(`${t.workouts} workout${t.workouts===1?'':'s'}${t.per!=='day'?` · ${t.days} active day${t.days===1?'':'s'}`:''}`);
  if(t.sets)L.push(`${t.sets} sets · ${Math.round(show(t.vol)).toLocaleString()} ${S.unit} lifted`);
  L.push(`🔥 ${kc(t.kcal)} kcal burned (est.)`);
  if(t.cmin)L.push(`🏃 ${t.cmin} min cardio${t.km?` · ${r1(showD(t.km))} ${distU()}`:''}`);
  if(t.pbs.length)L.push(`🏆 ${t.pbs.length} personal best${t.pbs.length>1?'s':''}: ${t.pbs.slice(0,3).map(l=>exBy(l.id).name+' '+setText(l.s,exBy(l.id))).join(', ')}`);
  if(t.fails)L.push(`☠️ ${t.fails} set${t.fails>1?'s':''} to failure`);
  if(t.parts.length)L.push(`Trained: ${t.parts.map(p=>p[0]).join(', ')}`);
  return L.join('\n')}
async function shareCanvas(t){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  try{await document.fonts.load('800 60px Archivo');await document.fonts.load('600 30px Archivo')}catch(e){}
  const F=(w,s)=>`${w} ${s}px Archivo, system-ui, sans-serif`;
  const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b0f24');g.addColorStop(.55,'#14205e');g.addColorStop(1,'#2f5bff');x.fillStyle=g;x.fillRect(0,0,W,H);
  // big diagonal stripes for energy
  x.save();x.globalAlpha=.07;x.fillStyle='#fff';for(let i=-2;i<8;i++){x.beginPath();x.moveTo(i*220,H);x.lineTo(i*220+120,H);x.lineTo(i*220+620,0);x.lineTo(i*220+500,0);x.fill()}x.restore();
  // header
  x.fillStyle='#fff';x.font=F(800,34);x.fillText('REPKIT',72,96);x.fillStyle='#ff5a5f';x.fillRect(72,112,64,6);
  x.fillStyle='rgba(255,255,255,.7)';x.font=F(600,30);x.textAlign='right';x.fillText(t.sub,W-72,96);x.textAlign='left';
  x.fillStyle='#fff';x.font=F(800,112);x.fillText(t.label.toUpperCase(),68,250);
  // hero numbers
  x.font=F(800,230);x.fillText(String(t.per==='day'?t.sets:t.days),62,500);const hw=x.measureText(String(t.per==='day'?t.sets:t.days)).width;
  x.font=F(700,40);x.fillStyle='rgba(255,255,255,.8)';x.fillText(t.per==='day'?'sets done':'active days',84+hw,420);x.font=F(600,32);x.fillText(t.per==='day'?`${t.workouts} workout${t.workouts===1?'':'s'}`:`out of ${t.span}`,84+hw,468);
  // tiles
  const tiles=[[kc(t.kcal),'kcal burned'],[Math.round(show(t.vol)).toLocaleString(),S.unit+' lifted'],[t.cmin+'','cardio min'],[t.workouts+'','workouts'],[t.pbs.length+'','new bests'],[t.fails+'','to failure']];
  tiles.forEach(([v,l],i)=>{const cx=72+(i%3)*318,cy=560+Math.floor(i/3)*190;x.fillStyle='rgba(255,255,255,.09)';x.beginPath();x.roundRect(cx,cy,294,166,28);x.fill();
    x.fillStyle=i===4&&t.pbs.length?'#ffcf4a':i===5&&t.fails?'#ff6b5a':'#fff';x.font=F(800,v.length>6?58:72);x.fillText(v,cx+28,cy+92);x.fillStyle='rgba(255,255,255,.7)';x.font=F(600,28);x.fillText(l,cx+28,cy+138)});
  // muscles trained
  let y=990;if(t.parts.length){x.fillStyle='#fff';x.font=F(700,34);x.fillText('Muscles trained',72,y);y+=26;const mx=t.parts[0][1];
    t.parts.slice(0,4).forEach(([p,n])=>{y+=48;x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.roundRect(300,y-28,700,30,15);x.fill();x.fillStyle=PCOL[p]||'#fff';x.beginPath();x.roundRect(300,y-28,Math.max(30,700*n/mx),30,15);x.fill();
      x.fillStyle='#fff';x.font=F(600,30);x.fillText(p,72,y-2)})}
  else if(t.pbs.length===0){x.fillStyle='rgba(255,255,255,.8)';x.font=F(600,34);x.fillText(t.cmin?`${t.cmin} min of cardio`:'Rest and recovery count too.',72,y+20)}
  if(t.pbs.length){y=Math.max(y+70,1210);x.fillStyle='#ffcf4a';x.font=F(700,32);const l=t.pbs[0],ex=exBy(l.id);x.fillText(`🏆 ${ex.name} · ${setText(l.s,ex)}${t.pbs.length>1?`  +${t.pbs.length-1} more`:''}`,72,Math.min(y,1250))}
  x.fillStyle='rgba(255,255,255,.55)';x.font=F(600,26);x.fillText(t.name?`${t.name} · tracked with RepKit`:'Tracked with RepKit',72,H-60);
  return c}
function sShare(o){return `<div class="seg seg3" role="tablist" style="margin-bottom:12px">${[['day','Today'],['week','This week'],['month','This month']].map(([k,l])=>`<button role="tab" aria-selected="${o.per===k}" class="${o.per===k?'on':''}" data-act="sharep" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="shimg" id="shimg"><div class="mute" style="padding:40px;text-align:center">Making your card…</div></div>
  <div class="grid2" style="margin-top:12px"><button class="pri" data-act="shareimg">Share image</button><button class="ghost" data-act="sharetxt">Copy text</button></div>
  <pre class="shtxt" id="shtxt">${esc(shareText(shareStats(o.per)))}</pre>`}
async function sharePaint(){const o=SH[SH.length-1];if(!o||o.t!=='share')return;const c=await shareCanvas(shareStats(o.per));UI.shareC=c;const el=$('#shimg');if(el)el.innerHTML=`<img src="${c.toDataURL('image/png')}" alt="Your ${esc(o.per==='day'?"day's":o.per==='week'?"week's":"month's")} activity card">`}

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
    return {cur,best:Math.max(best,cur),unit:cur===1?'day':'days',dots:last7,note:days.has(tk)?'Done today':'Not trained yet today'}}
  const n=g.n||3,cnt={};days.forEach(d=>{const w=weekStart(d);cnt[w]=(cnt[w]||0)+1});
  const thisW=weekStart(tk),doneNow=cnt[thisW]||0;let cur=doneNow>=n?1:0,w=addDays(thisW,-7);while((cnt[w]||0)>=n){cur++;w=addDays(w,-7)}
  let best=0,run=0;const ws=Object.keys(cnt).sort();let prev=null;for(const x of ws){if(cnt[x]>=n){run=prev&&addDays(prev,7)===x?run+1:1;prev=x;best=Math.max(best,run)}else{run=0;prev=null}}
  const dots=Array.from({length:7},(_,i)=>{const k=addDays(thisW,i);return {k,on:days.has(k),lab:keyDate(k).toLocaleDateString(undefined,{weekday:'narrow'}),fut:k>tk}});
  return {cur,best:Math.max(best,cur),unit:cur===1?'week':'weeks',dots,note:doneNow>=n?`This week's ${n} done`:`${doneNow} of ${n} this week`}}

/* ================= views ================= */
const TABS={home:'Today',library:'Library',profile:'Progress'};
const curTab=()=>{const h=(location.hash||'#home').slice(1);return TABS[h]?h:'home'};
function view(keep=true){const v=curTab(),y=window.scrollY;
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  $('#title').textContent='RepKit';
  $('#view').innerHTML=v==='library'?vLib():v==='profile'?vProfile():vHome();
  for(const id in UI.drafts){const el=document.getElementById(id);if(el)el.value=UI.drafts[id]}
  selBar();if(keep)window.scrollTo(0,y);keepCurVisible()}
function keepCurVisible(){if(!document.body.classList.contains('resting'))return;const r=document.querySelector('.xt-r.cur'),b=document.getElementById('rest');if(!r||!b)return;
  const gap=r.getBoundingClientRect().bottom-b.getBoundingClientRect().top+12;if(gap>0)window.scrollBy(0,gap)}
function planById(id){return PLANS.find(p=>p.id===id)||S.plans.find(p=>p.id===id)}
const img=(id,i=0,cls='ph')=>IMGS[id]&&IMGS[id][i]?`<img class="${cls}" src="img/${IMGS[id][i]}" alt="" loading="lazy" decoding="async">`:'';
/* moving pictures: loop between the start and finish photos, paced by the exercise's own rep timing */
const cycle=e=>{const p=e.pat&&PAT[e.pat];return Math.min(5,Math.max(2.4,p?p.reduce((a,x)=>a+x[1],0)*0.8:3))};
const anim=(e,big)=>{const f=IMGS[e.id];if(!f)return '';if(f.length<2)return `<img src="img/${f[0]}" alt="${big?esc(e.name)+' position':''}" loading="lazy" decoding="async">`;
  return `<span class="mv2${big?' big':''}" style="--t:${cycle(e).toFixed(1)}s"${big?` role="img" aria-label="${esc(e.name)}: moving between the start and finish positions"`:''}><img src="img/${f[0]}" alt="" loading="lazy" decoding="async"><img class="b" src="img/${f[1]}" alt="" loading="lazy" decoding="async"></span>`};
const thumb=e=>IMGS[e.id]?`<div class="thumb img">${anim(e)}</div>`:`<div class="thumb">${abbr(e.part)}</div>`;
const chipP=p=>`<span class="badge">${esc(p)}</span>`;

/* ================= TODAY: the workout page (RepKit 2.0, "plan, then drill in") =================
   Built from the Dec 2026 research:
   - Open on the answer: today's plan day fills the screen, with one Start button.
   - Before you start you can see the whole session: how long, which muscles it works and whether they
     have recovered (the recovery-map idea), and the exercises in their superset pairs (A1, A2...).
   - The week is a ring you fill on any days you like. Missing a day or a week never resets anything.
   - Everything else (calendar, records, charts) lives on the Progress tab. */
function todayPick(){const tk=todayKey(),fp=S.plan&&planById(S.plan.id),tsd=todaySets();
  const sc=S.sched.find(x=>x.date===tk&&!x.done);
  if(sc)return {kind:'sched',name:sc.name,items:sc.items,sub:sc.block?`${sc.blockName||'Plan'} · day ${(sc.planDay?.day??0)+1} of ${blockOf(sc.block).length}`:'Scheduled for today',act:`data-act="startsched" data-id="${sc.id}"`};
  if(fp){const di=S.plan.next%fp.days.length,nd=fp.days[di];if(!tsd.days.has(fp.id+':'+di))return {kind:'plan',name:nd.name,focus:nd.focus,items:nd.items,sub:`Day ${di+1} of ${fp.days.length}`,act:`data-act="addday" data-p="${esc(fp.id)}" data-d="${di}"`}}
  return null}
/* rough length of a workout: about 2.5 minutes per set, including rest */
const estMins=items=>Math.max(10,Math.round(items.reduce((a,i)=>a+(i[1]||defSets()),0)*2.5/5)*5);
const STAMPMARK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* the app's own body drawing, with today's muscles in the accent colour */
function bodyFig(view,hot){const parts=view==='front'?FRONT:BACK;
  return `<svg class="bfig" viewBox="22 6 156 414" aria-hidden="true"><g class="bsil"><ellipse cx="100" cy="32" rx="16" ry="20"/><path d="M92 48 C92 54 90 58 88 64 L112 64 C110 58 108 54 108 48 Z"/><path d="${SIL_L}"/>${mir(SIL_L)}</g>${parts.map(([p,d])=>`<g class="${hot.includes(p)?'bhot':'bm'}"><path d="${d}"/>${mir(d)}</g>`).join('')}</svg>`}
/* muscles a list of exercises works, each with whether it has recovered since you last trained it */
function muscleCard(ids){const hot=[...new Set(ids.map(id=>exBy(id)?.part).filter(Boolean))],info=recoverInfo();
  const st=p=>{const i=info[p];return !i||i.st==='fresh'||i.st==='ready'?'Ready':i.h<1?'Ready soon':`${Math.round(i.pct)}% recovered`};
  const allOk=hot.every(p=>st(p)==='Ready');
  return `<div class="ov-mus"><div class="ov-figs">${bodyFig('front',hot)}${bodyFig('back',hot)}</div><div class="sp"><div class="t13 m">${allOk?'Muscles today, all recovered':'Muscles today'}</div>${hot.slice(0,5).map(p=>`<div class="ov-mr"><i></i><span class="sp">${esc(p)}</span><span class="t13 m">${esc(st(p))}</span></div>`).join('')}</div></div>`}
/* plan items grouped the way the plan is written: superset pairs together, the rest one by one */
function groupItems(items){const out=[];items.forEach((x,i)=>{const g=x.g!=null?x.g:(x[3]&&x[3].g)||'',L=g?g[0]:'';const last=out[out.length-1];
  if(L&&last&&last.L===L)last.list.push([x,i]);else out.push({L,list:[[x,i]]})});return out}
const grpLabel=gr=>gr.L?(gr.list.length>1?`Superset ${gr.L}`:gr.L==='C'?'Finisher':`Block ${gr.L}`):'';
function vPlanList(items){return groupItems(items).map(gr=>`${gr.L?`<div class="ov-gl"><span>${esc(grpLabel(gr))}</span>${gr.list.length>1?'<span>No rest between</span>':''}</div>`:''}<div class="ov-card">${gr.list.map(([x])=>{const ex=exBy(x[0]),o=x[3]||{},prev=prevSets(x[0]),p=prev[0],lv=liftLevel(x[0]);
  return `<button class="ov-ex" data-act="info" data-id="${esc(ex.id)}"><span class="ov-tag">${esc(o.g||'')}</span>${thumb(ex)}<span class="sp"><b>${esc(ex.name)}</b><span class="t15 m">${x[1]||defSets()} × ${esc(o.rng||(ex.kind==='hold'?(x[2]||ex.hold)+' s':(x[2]||S.cfg.reps)))}${(t=>t?` · ${esc(t)}`:p?` · ${esc(prevTxt(p,ex))}`:'')(targetTxt(x))}</span></span>${lv>1?`<span class="ov-lv">Level ${lv}</span>`:''}</button>`}).join('')}</div>`).join('')}
/* the week as a ring: fills on any days you train, toward your own goal; nothing resets */
function weekStrip(){const tk=todayKey(),ws=weekStart(tk),days=trainedDays(),g=weekGoal(),n=[...days].filter(k=>k>=ws&&k<=addDays(ws,6)).length,f=Math.min(1,n/g),C=2*Math.PI*40;
  const cells=Array.from({length:7},(_,i)=>{const k=addDays(ws,i),on=days.has(k);return `<button class="wk${on?' on':''}${k===tk?' tod':''}" data-act="wkday" data-k="${k}" aria-label="${esc(dayName(k))}${on?', trained':''}">${esc(keyDate(k).toLocaleDateString(undefined,{weekday:'narrow'}))}</button>`}).join('');
  const left=Math.max(0,g-n);
  return `<section class="ov-ring"><svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" class="rb"/>${n?`<circle cx="48" cy="48" r="40" class="rf" stroke-dasharray="${(f*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 48 48)"/>`:''}</svg><div class="rnum num">${n}<small>of ${g}</small></div>
   <div class="sp"><div class="t17 w6">${n>=g?'Week done':'This week'}</div><div class="t15 m">${n>=g?'Ring filled. Anything more is a bonus.':`Any ${left} more day${left>1?'s':''} fills the ring. A missed week never resets anything.`}</div><div class="wkrow">${cells}</div></div></section>`}
/* one light nudge after a full week without training (only for people who have trained before) */
function quietWeek(){if(!S.workouts.length||S.active)return '';const last=Math.max(...S.workouts.map(w=>w.start));if(Date.now()-last<7*864e5)return '';
  if(S.sched.some(x=>!x.done&&x.date>=todayKey()))return '';
  return `<div class="ov-nudge"><div class="sp"><b>It's been a week.</b><span>When's the next session?</span></div><button class="ghost sm" data-act="newsched" data-k="${addDays(todayKey(),1)}">Pick a day</button></div>`}
function vHome(){const tk=todayKey(),A=S.active,doneToday=S.workouts.filter(w=>dkey(w.start)===tk);
  if(A)return vActive(A);
  const p=todayPick(),dayTxt=esc(keyDate(tk).toLocaleDateString(undefined,{weekday:'long'}));
  let top;
  if(p&&!doneToday.length){const ex0=exBy(p.items[0][0]),sets=p.items.reduce((a,i)=>a+(i[1]||defSets()),0);
    top=`<div class="ov-hero">${IMGS[ex0.id]?`<img src="img/${IMGS[ex0.id][0]}" alt="">`:''}</div>
    <div class="ov-pad"><div class="t13 m w6">${esc(p.sub)} · ${dayTxt}</div><h2 class="t34">${esc(p.name)}</h2>${p.focus?`<div class="t15 m">${esc(p.focus)}</div>`:''}
     <div class="ov-pills"><span>${estMins(p.items)} min</span><span>${p.items.length} exercises</span><span>${sets} sets</span></div>
     ${muscleCard(p.items.map(i=>i[0]))}${vPlanList(p.items)}</div>
    <div class="ov-dock"><button class="btnp" ${p.act}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>Start workout</button></div>`}
  else if(doneToday.length){const w=doneToday[0],sets=w.items.reduce((a,i)=>a+i.sets.length,0),pbs=PBLOG.filter(l=>dkey(l.date)===tk).length;
    top=`<div class="ov-pad ov-top"><div class="t13 m w6">${dayTxt}</div><h2 class="t34">Done today</h2>
     <button class="ov-donecard" data-act="sumopen" data-start="${w.start}"><span class="ov-tick">${STAMPMARK}</span><span class="sp"><b>${esc(wTitle(w))}</b><span class="t15 m">${sets} sets${pbs?` · ${pbs} new record${pbs>1?'s':''}`:''}</span></span><span class="t15 acc">Summary</span></button>
     ${p?`<div class="ov-gl"><span>Up next</span></div><button class="ov-row" ${p.act}><span class="sp"><b>${esc(p.name)}</b><span class="t15 m">${p.items.length} exercises · about ${estMins(p.items)} min</span></span><span class="t15 acc">Start</span></button>`:`<button class="ghost wide" data-act="start">Train again</button>`}</div>`}
  else top=`<div class="ov-pad ov-top"><div class="t13 m w6">${dayTxt}</div><h2 class="t34">Nothing planned</h2><div class="t15 m">Follow a plan and the next day shows up here, ready to start.</div>
    <button class="btnp wide" data-act="tab" data-k="library" data-sub="plans">Choose a plan</button><button class="ghost wide" data-act="start">Start an empty workout</button></div>`;
  const up=schedUpcoming();
  return top+`<div class="ov-pad">${quietWeek()}${weekStrip()}
   ${up.length?`<div class="ov-gl"><span>Coming up</span></div><div class="ov-card">${up.slice(0,3).map(x=>`<button class="ov-row" data-act="editsched" data-id="${x.id}"><span class="t15 m ov-when">${esc(shortDay(x.date))}</span><span class="sp"><b>${esc(x.name)}</b></span><span class="t13 m">${x.items.length} ex</span></button>`).join('')}</div>`:''}
   ${vCardio()}</div>`}

function vBlocks(A){const order=[];A.items.forEach((it,i)=>{const k=it.g?it.g[0]:'·';let g=order.find(x=>x.k===k);if(!g)order.push(g={k,ix:[]});g.ix.push(i)});
  return order.map(g=>{const its=g.ix.map(i=>A.items[i]),dn=its.filter(i=>i.done).length,sets=its.reduce((a,i)=>a+i.sets.length,0),tg=its.reduce((a,i)=>a+Math.max(i.target||3,i.sets.length),0),closed=UI.stk[g.k],
      kind=g.k==='·'?'Other exercises':its.length>1?`Superset ${g.k}`:`${g.k} · Finisher`,rest=its[its.length-1].rest;
    return `<section class="stack ss${closed?' closed':''}${dn===its.length?' alldone':''}" style="--pc:${g.k==='A'?'#2f5bff':g.k==='B'?'#8b5cf6':g.k==='C'?'#ff5a5f':'var(--mute)'}">
     <button class="stk-h" data-act="stk" data-k="${esc(g.k)}" aria-expanded="${!closed}"><span class="sslab big">${esc(g.k==='·'?'+':g.k)}</span><span class="sp"><b>${esc(kind)}</b><span class="ssub">${its.length>1?'Back to back, no rest between':'One exercise'}${rest!=null?` · rest ${rest}s after`:''}</span></span><span class="stk-n">${dn===its.length?'✓ Done':`${sets}/${tg} sets`}</span><svg class="chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
     <div class="stk-b">${g.ix.map(i=>exCard(A.items[i],i)).join('')}</div></section>`}).join('')}
function vStacks(A){if(A.items.some(i=>i.g))return vBlocks(A);const order=[];A.items.forEach((it,i)=>{const p=exBy(it.ex).part;let g=order.find(x=>x.p===p);if(!g)order.push(g={p,ix:[]});g.ix.push(i)});
  return order.map(g=>{const its=g.ix.map(i=>A.items[i]),dn=its.filter(i=>i.done).length,sets=its.reduce((a,i)=>a+i.sets.length,0),tg=its.reduce((a,i)=>a+Math.max(i.target||3,i.sets.length),0),closed=UI.stk[g.p];
    return `<section class="stack${closed?' closed':''}${dn===its.length?' alldone':''}" style="--pc:${PCOL[g.p]||'var(--blue)'}">
     <button class="stk-h" data-act="stk" data-k="${esc(g.p)}" aria-expanded="${!closed}"><span class="stk-dot"></span><b class="sp">${esc(g.p)}</b><span class="stk-n">${dn===its.length?'✓ Done':`${dn}/${its.length} done · ${sets}/${tg} sets`}</span><svg class="chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
     <div class="stk-b">${g.ix.map(i=>exCard(A.items[i],i)).join('')}</div></section>`}).join('')}
/* ================= THE WORKOUT (RepKit 2.0, "plan, then drill in") =================
   Built from the Dec 2026 research:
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
   <div class="xt"><div class="xt-h"><span>Set</span><span>Last time</span><span>${S.unit}</span><span>${unit==='reps/side'?'Reps':unit==='sec'?'Sec':'Reps'}</span><span></span></div>${rows.join('')}</div>
   ${UI.xnote===i||it.unote?`<input id="xnote${i}" class="xnote" placeholder="Note for this exercise" value="${esc(it.unote||'')}" aria-label="Note for ${esc(ex.name)}">`:''}
   <div class="xe-links"><button class="lk" data-act="addset" data-i="${i}">+ Add set</button><button class="lk" data-act="count" data-i="${i}">Guided set</button>${bw&&!xw?`<button class="lk" data-act="xw" data-i="${i}">+ Weight</button>`:`<button class="lk" data-act="xnote" data-i="${i}">Note</button>`}</div></div>`}
// an exercise stays open while it has sets left; when it is full you land back on the session page
function vActive(A){if(UI.cur!=null&&A.items[UI.cur]&&openIt(A.items[UI.cur]))return vExercise(A,UI.cur);return vSession(A)}
/* a personal best gets a short moment on screen (and the voice says so); nothing is sent to your phone */
function pbMoment(ex,st){const el=$('#pbpop');if(!el)return;el.innerHTML=`<div class="pbin"><div class="pbring">${TROPHY}</div><div class="pbl">New personal best</div><b>${esc(setText(st,ex))}</b><span>${esc(ex.name)} · now level ${liftLevel(ex.id)}</span></div>`;
  el.classList.add('on');sfx('pb');setTimeout(()=>speak(pick(['pb','pb2']),'info'),350);clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)}
/* ================= Dec 22: features from the competitor gap check, plus game features =================
   Gap check against Strong, Hevy and Fitbod (their App Store listings, Dec 22) found six things worth adding:
   install on the home screen and work offline, swap an exercise mid-workout, a next-weight suggestion,
   progress charts, notes, and a backup file. The game features follow the research on what motivates
   without pressure: lift levels from your own records, milestones, a forgiving weekly goal and a
   monthly recap. None of them adds a tap to logging a set, and none sends a notification.
   Everything new is stored in new, optional fields, so older saved data loads exactly as before. */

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


/* ---- lift levels: every exercise levels up each time you beat your own best ---- */
const liftLevel=id=>PB[id]?1+PBLOG.filter(l=>l.id===id).length:0;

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
    for(const it of w.items)for(const s of it.sets){st.sets++;if(s.r&&s.w)st.kg+=kg(s.w,s.u)*s.r}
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
  let sets=0,vol=0;const parts={};for(const w of ws)for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){sets++;parts[p]=(parts[p]||0)+1;if(s.r&&s.w)vol+=kg(s.w,s.u)*s.r}}
  const recs=PBLOG.filter(l=>dkey(l.date).startsWith(pre)),top=Object.entries(parts).sort((a,b)=>b[1]-a[1])[0];
  const lvl={};recs.forEach(l=>lvl[l.id]=(lvl[l.id]||0)+1);const best=Object.entries(lvl).sort((a,b)=>b[1]-a[1])[0];
  return {name:new Date(y,m,1).toLocaleDateString(undefined,{month:'long'}),ws:ws.length,days:new Set(ws.map(w=>dkey(w.start))).size,sets,vol,recs:recs.length,top:top&&top[0],best:best&&exBy(best[0]).name}}
function vRecap(){const n=new Date(),cur=recapOf(n.getFullYear(),n.getMonth()),pm=new Date(n.getFullYear(),n.getMonth()-1,1),last=recapOf(pm.getFullYear(),pm.getMonth());
  const card=(r,title,share)=>`<div class="rc"><div class="rch"><b>${esc(title)}</b>${share?`<button class="lk" data-act="share" data-k="month">Share</button>`:''}</div>
    <div class="rcg"><div><b class="num">${r.days}</b><span>training days</span></div><div><b class="num">${r.sets}</b><span>sets</span></div><div><b class="num">${kc(show(r.vol))}</b><span>${S.unit} lifted</span></div><div><b class="num">${r.recs}</b><span>records</span></div></div>
    ${r.top||r.best?`<p class="rcl">${r.top?`Most trained: <b>${esc(r.top)}</b>`:''}${r.top&&r.best?' · ':''}${r.best?`Biggest climb: <b>${esc(r.best)}</b>`:''}</p>`:''}</div>`;
  if(!cur&&!last)return '';
  return `<div class="tr-lab tr-gap">Monthly recap</div>${cur?card(cur,`${cur.name} so far`,true):''}${last?card(last,`${last.name}`,!cur):''}`}

/* ---- progress charts: weekly volume and sets per muscle this week ---- */
function vCharts(){const tk=todayKey(),ws0=weekStart(tk),weeks=Array.from({length:8},(_,i)=>addDays(ws0,(i-7)*7)),vol={},parts={};
  for(const w of allW()){const wk=weekStart(dkey(w.start));for(const it of w.items){const p=exBy(it.ex).part;for(const s of it.sets){if(s.r&&s.w)vol[wk]=(vol[wk]||0)+kg(s.w,s.u)*s.r;if(wk===ws0&&s.type!=='w')parts[p]=(parts[p]||0)+1}}}
  const vs=weeks.map(k=>vol[k]||0),mx=Math.max(1,...vs),W=320,H=120,bw=W/8;
  const bars=vs.map((v,i)=>{const h=v?Math.max(3,v/mx*(H-24)):0;return `<rect x="${(i*bw+6).toFixed(1)}" y="${(H-18-h).toFixed(1)}" width="${(bw-12).toFixed(1)}" height="${h.toFixed(1)}" rx="3" class="${i===7?'cur':''}"/><text x="${(i*bw+bw/2).toFixed(1)}" y="${H-4}" text-anchor="middle">${keyDate(weeks[i]).getDate()}</text>`}).join('');
  const ps=Object.entries(parts).sort((a,b)=>b[1]-a[1]),pm=Math.max(10,...ps.map(p=>p[1]));
  return `<div class="tr-lab tr-gap">Volume per week<span>${kc(show(vs[7]))} ${S.unit} this week</span></div>
   <div class="card chartc"><svg viewBox="0 0 ${W} ${H}" class="vbars" role="img" aria-label="Weight lifted per week for the last 8 weeks">${bars}</svg><p class="mute cap">Weeks starting on the date shown. Weighted sets only.</p></div>
   <div class="tr-lab tr-gap">Sets per muscle this week<span>10 or more is a common target</span></div>
   <div class="card">${ps.length?ps.map(([p,n])=>`<div class="mbar"><span>${esc(p)}</span><i><b style="width:${(n/pm*100).toFixed(1)}%"></b><em style="left:${(10/pm*100).toFixed(1)}%"></em></i><span class="num">${n}</span></div>`).join(''):'<p class="mute" style="margin:0">No sets yet this week.</p>'}</div>`}

/* ---- lift levels and milestones on the Progress tab ---- */
function vLevels(){const ids=Object.keys(PB).filter(id=>PB[id].ws.size>1).sort((a,b)=>liftLevel(b)-liftLevel(a)).slice(0,5);if(!ids.length)return '';
  return `<div class="tr-lab tr-gap">Lift levels<span>A level for every record you set</span></div><div class="card list lv">${ids.map(id=>{const ex=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">Best ${esc(setText(PB[id].s,ex))}</div></div><span class="lvb">Level ${liftLevel(id)}</span></div>`}).join('')}</div>`}
function vMilestones(){const got=msReplay(),n=Object.keys(got).length;
  return `<div class="tr-lab tr-gap">Milestones<span>${n} of ${MS.length}</span></div><div class="msg">${MS.map(([id,t,,hint])=>{const on=got[id];if(hint&&!on)return `<div class="ms off"><i>?</i><b>Hidden</b></div>`;
    return `<div class="ms${on?' on':' off'}"><i>${on?STAMPMARK:''}</i><b>${esc(t)}</b>${on?`<span>${dstr(on)}</span>`:''}</div>`}).join('')}</div>`}
/* milestones first reached in one workout, for its summary */
function msIn(w){const got=msReplay();return MS.filter(([id])=>got[id]===w.start).map(([,t])=>t)}

/* ---- backup: download everything, export workouts as a spreadsheet, restore without losing anything ---- */
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function csvOf(){const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['date','time','workout','exercise','set','type','weight','unit','reps','seconds','note']];
  for(const w of [...S.workouts].sort((a,b)=>a.start-b.start))for(const it of w.items){const ex=exBy(it.ex);it.sets.forEach((s,i)=>rows.push([dkey(w.start),new Date(w.start).toTimeString().slice(0,5),wTitle(w),ex.name,i+1,{w:'warm-up',d:'drop',f:'failure'}[s.type]||'normal',s.w?r1(show(kg(s.w,s.u))):'',s.w?S.unit:'',s.r||'',s.s||'',i===0?(it.unote||''):'']))}
  return rows.map(r=>r.map(q).join(',')).join('\n')}
/* restore merges: workouts, custom exercises, plans and body-weight entries that aren't here yet are added; nothing is removed */
function restoreFrom(j){const d=j&&j.data?j.data:j;if(!d||!Array.isArray(d.workouts))throw new Error('Not a RepKit backup');
  const have=new Set(S.workouts.map(w=>w.start)),add=d.workouts.filter(w=>w&&w.start&&Array.isArray(w.items)&&!have.has(w.start));S.workouts.push(...add);S.workouts.sort((a,b)=>b.start-a.start);
  const cids=new Set(S.custom.map(e=>e.id));(d.custom||[]).forEach(e=>{if(e&&e.id&&!cids.has(e.id))S.custom.push(e)});
  const pids=new Set(S.plans.map(p=>p.id));(d.plans||[]).forEach(p=>{if(p&&p.id&&!pids.has(p.id))S.plans.push(p)});
  if(d.body&&Array.isArray(d.body.log)){const bk=l=>l.d??l.t,ts=new Set(S.body.log.map(bk));d.body.log.forEach(l=>{if(l&&!ts.has(bk(l)))S.body.log.push(l)});S.body.log.sort((a,b)=>bk(a)-bk(b));if(!S.body.h&&d.body.h)S.body.h=d.body.h}
  norm();rebuildPB();save();return add.length}
/* install on the home screen: the browser's own prompt where it offers one, plain steps where it doesn't (iPhone) */
let INSTALL=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INSTALL=e;if(curTab()==='profile')view()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function vTools(){const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return `<div class="tr-lab tr-gap">Backup</div><div class="card tools">
    <button class="trow" data-act="bkdown"><span class="sp"><b>Download a backup</b><span>Everything in one file you can keep anywhere</span></span><span class="chev">›</span></button>
    <button class="trow" data-act="bkcsv"><span class="sp"><b>Export workouts as a spreadsheet</b><span>Every set, one row each (CSV)</span></span><span class="chev">›</span></button>
    <label class="trow" for="bkfile"><span class="sp"><b>Restore from a backup</b><span>Adds anything missing. Nothing here is removed.</span></span><span class="chev">›</span></label><input id="bkfile" type="file" accept=".json,application/json" hidden></div>
   ${standalone()?'':`<div class="tr-lab tr-gap">Install on your phone</div><div class="card tools">${INSTALL?`<button class="trow" data-act="install"><span class="sp"><b>Install RepKit</b><span>Opens from your home screen and works without a signal</span></span><span class="chev">›</span></button>`
     :`<div class="trow static"><span class="sp"><b>Add to your home screen</b><span>${ios?'In Safari, tap Share, then Add to Home Screen.':'In your browser menu, tap Install app or Add to Home screen.'} RepKit then opens like an app and works without a signal.</span></span></div>`}</div>`}`}
/* the offline helper: only on the real site (https), never inside a preview frame */
try{if('serviceWorker' in navigator&&location.protocol==='https:'&&window.top===window&&!/claude|claudeusercontent/.test(location.host))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}

/* ---- swap an exercise mid-workout ---- */
function sSwap(o){const A=S.active,it=A&&A.items[o.i];if(!it)return '';const ex=exBy(it.ex),inW=new Set(A.items.map(x=>x.ex));
  const xs=allEx().filter(e=>e.part===ex.part&&!inW.has(e.id)&&(e.kind===ex.kind||(e.kind!=='hold'&&ex.kind!=='hold')))
    .sort((a,b)=>(b.pat===ex.pat)-(a.pat===ex.pat)||(b.pri===ex.pri)-(a.pri===ex.pri)||a.name.localeCompare(b.name));
  return `<p class="mute" style="margin:0 0 12px">Same muscle as ${esc(ex.name)}, closest matches first.${it.sets.length?` The ${it.sets.length} set${it.sets.length>1?'s':''} you logged stay; the rest move to the new exercise.`:''}</p>
   <div class="list">${xs.map(e=>`<div data-act="swapto" data-id="${esc(e.id)}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||e.part)}${e.equip?' · '+esc(e.equip):''}</div></div></div>`).join('')||'<div class="empty">No other exercises for this muscle.</div>'}</div>`}

/* Progress tab: the week, the month, lift levels and milestones first; then charts, calendar,
   muscle recovery, backup, and your profile and settings */
function progTop(){return `<div class="ov-pad ov-top"><h2 class="t34">Progress</h2>${weekStrip()}${vRecap()}${vLevels()}${vMilestones()}${vCharts()}
  <div class="ov-gl"><span>Calendar</span></div>${vCal()}
  <div class="ov-gl"><span>Muscle recovery</span></div>${vRecovery()}${vTools()}
  <div class="ov-gl"><span>Profile and settings</span></div></div>`}

const PCOL={Chest:'#ff5a5f',Back:'#2f5bff',Shoulders:'#ff9f1c',Biceps:'#8b5cf6',Triceps:'#d946ef',Forearms:'#64748b',Quads:'#10b981',Hamstrings:'#0ea5e9',Glutes:'#f43f5e',Calves:'#14b8a6',Core:'#eab308'};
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
function vPlanSched(p){if(p.days.length<2)return '';const b=activeBlock(p.id),tk=todayKey();
  if(b){const dn=b.filter(x=>x.done).length,missed=b.filter(x=>!x.done&&x.date<tk).length;
    return `<div class="card psched on"><div class="row" style="flex-wrap:nowrap"><div class="sp"><b>On your calendar</b><div class="mute">${esc(rangeTxt(b))} · ${dn} of ${b.length} done${missed?` · <span style="color:var(--pb)">${missed} missed</span>`:''}</div></div></div>
     <div class="grid2" style="margin-top:10px"><button class="pri" data-act="resched" data-id="${b[0].block}">Reschedule</button><button class="ghost" data-act="unsched" data-id="${b[0].block}">Remove</button></div></div>`}
  return `<div class="card psched"><b>Schedule all ${p.days.length} days</b><p class="mute" style="margin:2px 0 10px;font-size:14px">Puts ${p.days.map(d=>esc(d.name)).join(', ')} on consecutive days from the start date. You can move them all later with Reschedule.</p>
   <div class="row" style="flex-wrap:nowrap;align-items:flex-end"><div class="sp"><label for="ps_date">Start date</label><input id="ps_date" type="date" min="${tk}" value="${tk}"></div><button class="pri" data-act="planall" data-id="${esc(p.id)}">Schedule ${p.days.length} days</button></div></div>`}
function sResched(o){const b=blockOf(o.id),left=b.filter(x=>!x.done),tk=todayKey(),st=o.start||tk;
  return `<p class="mute" style="margin:0 0 12px">Moves the ${left.length} day${left.length>1?'s':''} not done yet to consecutive days from the new start date. Finished days stay where they are.</p>
  <label for="rs_date">New start date</label><input id="rs_date" type="date" min="${tk}" value="${st}" data-rs="1">
  <div class="card list" style="margin-top:12px;padding:2px 14px">${left.map((x,i)=>`<div><div class="sp"><b>${esc(x.name)}</b><div class="mute">${esc(shortDay(x.date))}${x.date<tk?' · missed':''}</div></div><span class="ar" aria-hidden="true">→</span><b class="num" style="min-width:110px;text-align:right">${esc(shortDay(addDays(st,i)))}</b></div>`).join('')}</div>
  <button class="pri" style="width:100%;min-height:52px;margin-top:4px" data-act="reschedgo">Move ${left.length} day${left.length>1?'s':''}</button>`}
function schedCard(x,opts={}){const tk=todayKey(),past=x.date<tk&&!x.done,today=x.date===tk;
  return `<div class="card sched${x.done?' isdone':''}"><div class="row" style="flex-wrap:nowrap"><div class="sp"><div class="mute">${opts.day?esc(shortDay(x.date))+' · ':''}${x.done?'Done':past?'Missed':today?'Scheduled for today':'Scheduled'}${x.block?` · ${esc(x.blockName||'Plan')} day ${(x.planDay?.day??0)+1} of ${blockOf(x.block).length}`:''}</div><b style="font-size:18px">${esc(x.name)}</b><div class="mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${x.items.length} exercises · ${esc(x.items.slice(0,3).map(i=>exBy(i[0]).name).join(', '))}${x.items.length>3?'…':''}</div></div>
   ${today&&!x.done?`<button class="pri" data-act="startsched" data-id="${x.id}">Start</button>`:`<button class="xb" data-act="editsched" data-id="${x.id}" aria-label="Edit">✎</button>`}</div>
   ${x.block&&!x.done&&(past||opts.day||today)?`<button class="link" style="padding:0;margin-top:6px" data-act="resched" data-id="${x.block}">Reschedule all ${blockOf(x.block).filter(y=>!y.done).length} remaining days</button>`:''}</div>`}
function vCal(){const c=UI.cal,tk=todayKey(),first=new Date(c.y,c.m,1),off=(first.getDay()+6)%7,n=new Date(c.y,c.m+1,0).getDate(),days=trainedDays(),pbd=new Set(PBLOG.map(l=>dkey(l.date)));
  const cells=[];for(let i=0;i<off;i++)cells.push('<span></span>');
  const sch=new Set(S.sched.filter(x=>!x.done).map(x=>x.date));
  for(let d=1;d<=n;d++){const k=`${c.y}-${pad(c.m+1)}-${pad(d)}`;cells.push(`<button class="${days.has(k)?'on ':''}${sch.has(k)&&!days.has(k)?'sch ':''}${k===tk?'tod ':''}${k===c.sel?'sel':''}" data-act="calday" data-k="${k}" aria-label="${k}">${d}${pbd.has(k)?'<i></i>':''}</button>`)}
  const mw=[...days].filter(k=>k.startsWith(`${c.y}-${pad(c.m+1)}`)).length,sel=c.sel,ws=sel?wOn(sel):[];
  return `<div class="card"><div class="row" style="flex-wrap:nowrap"><button class="xb" data-act="calm" data-k="-1" aria-label="Previous month">‹</button><b class="sp" style="text-align:center">${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="xb" data-act="calm" data-k="1" aria-label="Next month">›</button></div>
   <div class="cal">${['M','T','W','T','F','S','S'].map(x=>`<em>${x}</em>`).join('')}${cells.join('')}</div>
   <div class="mute" style="text-align:center;margin-top:6px">${mw} training day${mw===1?'':'s'} this month · <span style="color:var(--pb)">●</span> record day · <span class="schkey"></span> scheduled</div></div>
  ${sel?`<div id="calsel"><div class="row" style="margin:18px 0 10px;flex-wrap:nowrap"><h3 class="sp" style="font-size:18px">${esc(dayName(sel))}</h3>${sel>=tk?`<button class="link" data-act="newsched" data-k="${sel}">+ Schedule</button>`:''}</div>
    ${schedOn(sel).filter(x=>(!x.done||!ws.length)&&!(sel===tk&&!x.done)).map(x=>schedCard(x)).join('')}${ws.map(w=>`<div class="card">${wCard(w)}</div>`).join('')}
    ${!ws.length&&!schedOn(sel).length?`<div class="card mute">${sel>tk?'Nothing planned yet. Tap “+ Schedule” to plan a workout for this day.':sel===tk?'Nothing logged yet today.':'No workout logged.'}</div>`:''}</div>`:''}`}
/* bodyweight = no load by default; weight is an optional extra */
const isBW=ex=>ex.kind==='bw'||(ex.kind==='hold'&&!/dumbbell|plate|kettlebell|barbell|\bweights?\b/i.test(ex.equip));
/* the last finished session's sets for this exercise: shown in the PREVIOUS column */
function prevSets(id){for(const w of S.workouts){const it=w.items.find(x=>x.ex===id&&x.sets.length);if(it)return it.sets}return []}
const prevTxt=(s,ex)=>!s?'—':ex.kind==='hold'?fmt(s.s)+(s.w?` +${r1(show(kg(s.w,s.u)))}`:''):s.w?`${r1(show(kg(s.w,s.u)))} × ${s.r}`:`${s.r} reps`;
/* suggested values for set k: your last set today, else the same set last session, else the plan */
function sug(it,k){const ex=exBy(it.ex),n=it.sets.length,prev=prevSets(it.ex),base=it.sets[n-1]||prev[k]||prev[prev.length-1]||{};
  return {w:base.w?r1(show(kg(base.w,base.u))):it.w0!=null?r1(show(it.w0)):'',v:ex.kind==='hold'?(base.s||it.reps||ex.hold||ex.def):(base.r||it.reps||S.cfg.reps||10)}}
function typeLabels(it,tg){let n=0;return Array.from({length:tg},(_,k)=>{const t=k<it.sets.length?it.sets[k].type:((it.rows||[])[k-it.sets.length]||{}).type;
  return t==='w'?['W','w']:t==='d'?['D','d']:t==='f'?['F','f']:[String(++n),'']})}
function exBrief(it,ex){const ws=it.sets.filter(s=>s.type!=='w'),best=[...ws].sort((a,b)=>pbScore(ex,b)-pbScore(ex,a))[0]||it.sets[0],pb=it.sets.find(s=>isPB(it.ex,s)),f=it.sets.filter(s=>s.type==='f').length;
  return `${it.sets.length} set${it.sets.length>1?'s':''}${best?` · best ${esc(setText(best,ex))}`:''} · ${kc(itemKcal(it))} kcal${pb?` <span class="bpb">${TROPHY}best</span>`:''}${f?` <span class="bfail">${FLAME}${f>1?f+' ':''}to failure</span>`:''}`}
const ssInfo=it=>it.g||it.rng||it.note?`<div class="ssinfo">${it.rng?`<b>${esc(it.rng)}${/s$|side|leg|failure/.test(it.rng)?'':' reps'}</b>`:''}${it.note?`<span>${esc(it.note)}</span>`:''}</div>`:'';
function exCard(it,i){const ex=exBy(it.ex),hold=ex.kind==='hold',bw=isBW(ex),n=it.sets.length,tg=Math.max(it.target||3,n),prev=prevSets(it.ex);
  if(it.done)return `<div class="card ex-card exdone" id="exc${i}"><div class="row exhead" style="flex-wrap:nowrap">${it.g?`<span class="sslab">${esc(it.g)}</span>`:''}${thumb(ex)}<div class="sp" data-act="info" data-id="${esc(ex.id)}"><h3>${esc(ex.name)}</h3><div class="brief"><span class="okc">✓</span> ${exBrief(it,ex)}</div></div>${canEditDay(it.doneAt||Date.now())?`<button class="ghost sm" data-act="exedit" data-i="${i}" aria-label="Edit ${esc(ex.name)}">Edit</button>`:''}</div></div>`;
  const xw=bw&&(UI.xw[i]||it.sets.some(s=>s.w)||(it.rows||[]).some(r=>+r.w)),showW=!bw||xw,labs=typeLabels(it,tg),cols=showW?'st5':'st4';
  const rows=Array.from({length:tg},(_,k)=>{const [lab,tc]=labs[k];
    if(k<n){const s=it.sets[k],pb=isPB(it.ex,s);return `<div class="st ${cols} done${pb?' pbset':''}${s.type==='f'?' failset':''}"><button class="sn ${tc}" data-act="smenu" data-i="${i}" data-k="${k}" aria-label="Set ${k+1} options${pb?', personal best':''}${s.type==='f'?', to failure':''}">${s.type==='f'?FLAME:pb?TROPHY:lab}</button><span class="pv">${esc(prevTxt(prev[k],ex))}</span>${showW?`<span class="val">${s.w?r1(show(kg(s.w,s.u))):bw?'—':0}</span>`:''}<span class="val">${hold?fmt(s.s):s.r}</span><button class="ck on" data-act="check" data-i="${i}" data-k="${k}" aria-label="Uncheck set ${k+1}">✓</button></div>`}
    const row=(it.rows||[])[k-n]||{},g=sug(it,k);
    return `<div class="st ${cols}"><button class="sn ${tc}" data-act="smenu" data-i="${i}" data-k="${k}" aria-label="Set ${k+1} options">${lab}</button><span class="pv">${esc(prevTxt(prev[k],ex))}</span>${showW?`<input id="sw${i}_${k}" type="number" inputmode="decimal" placeholder="${g.w||(bw?'0':'0')}" value="${row.w??''}" aria-label="Set ${k+1} ${bw?'extra ':''}weight">`:''}<input id="sr${i}_${k}" type="number" inputmode="numeric" placeholder="${g.v}" value="${(hold?row.s:row.r)??''}" aria-label="Set ${k+1} ${hold?'seconds':'reps'}"><button class="ck" data-act="check" data-i="${i}" data-k="${k}" aria-label="Complete set ${k+1}">✓</button></div>`}).join('');
  return `<div class="card ex-card" id="exc${i}">
    <div class="row exhead" data-act="info" data-id="${esc(ex.id)}">${it.g?`<span class="sslab">${esc(it.g)}</span>`:''}${thumb(ex)}<div class="sp"><h3>${esc(ex.name)}</h3><div class="mute">${esc(ex.part)} · ${it.g?ssRestTxt(it):'rest '+fmtR(restFor(ex))}${n?` · ${kc(itemKcal(it))} kcal`:''}${sideTxt(ex)?' ·'+sideTxt(ex):''}${pbHead(it.ex)?' · '+esc(pbHead(it.ex)):''}</div></div><button class="xb" data-act="rmitem" data-i="${i}" aria-label="Remove exercise">✕</button></div>${ssInfo(it)}
    <div class="stable"><div class="st ${cols} hd"><span>Set</span><span>Previous</span>${showW?`<span>${bw?'+'+S.unit:S.unit}</span>`:''}<span>${hold?'Sec':'Reps'}</span><span></span></div>${rows}</div>
    ${n>=tg?`<div class="allset" role="status"><div class="sp"><b>All ${n} sets done</b><div class="mute">Add another set or wrap this one up.</div></div><button class="ghost" data-act="tinc" data-i="${i}">+ Set</button><button class="pri" data-act="excomplete" data-i="${i}">Complete</button></div>`:''}
    <div class="exfoot"><button class="link" data-act="tinc" data-i="${i}">+ Add set</button>${n&&n<tg?`<button class="link" data-act="excomplete" data-i="${i}">Complete</button>`:''}${bw&&!xw?`<button class="link" data-act="xw" data-i="${i}">+ Extra weight</button>`:''}<span class="sp"></span><button class="guide" data-act="count" data-i="${i}" aria-label="Voice-guided set"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Guided set</button></div>
  </div>`}
function wCard(w){return `<div class="row"><b class="sp">${esc(wTitle(w))}</b><span class="mute">${new Date(w.start).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}${w.end?` · ${Math.max(1,Math.round((w.end-w.start)/60000))} min`:' · in progress'} · ${kc(wKcal(w))} kcal</span></div>
  ${w.items.filter(i=>i.sets.length).map(it=>{const ex=exBy(it.ex);return `<div style="margin-top:4px">${esc(ex.name)} <span class="mute">— ${it.sets.map(s=>`<span class="${isPB(it.ex,s)?'pbtxt':s.type==='f'?'ftxt':''}">${isPB(it.ex,s)?TROPHY:s.type==='f'?FLAME:''}${esc(setText(s,ex))}</span>`).join(', ')}</span>${it.unote?`<div class="mute" style="font-size:13px">${esc(it.unote)}</div>`:''}</div>`}).join('')}${w.unote?`<div class="mute" style="margin-top:6px;font-size:14px">${esc(w.unote)}</div>`:''}`}

/* ---- library: exercises, plans, my plans ---- */
function vLib(){const L=UI.lib;
  return `<header class="tr-head"><h2 class="tr-big">Library</h2></header><div class="seg3">${[['ex','Exercises'],['plans','Plans'],['mine','My plans'],['wu','Warm-ups']].map(([k,l])=>`<button class="${L.sub===k?'on':''}" data-act="lsub" data-k="${k}">${l}</button>`).join('')}</div>
  ${L.sub==='plans'?vPlans(false):L.sub==='mine'?vPlans(true):L.sub==='wu'?vWarm():vLibEx()}`}
/* equipment groups for the library filter */
const EQ=[['all','All equipment'],['machine','Machines'],['cable','Cables'],['smith','Smith machine'],['free','Free weights'],['bw','Bodyweight']];
function eqCat(e){const q=(e.equip||'').toLowerCase();
  if(q.includes('smith'))return 'smith';if(/cable|pulley/.test(q))return 'cable';
  if(/machine|leg press|ghd|pec deck|reverse hyper/.test(q))return 'machine';
  if(/barbell|dumbbell|kettlebell|ez bar|plate|wrist roller|landmine|t-bar/.test(q))return 'free';return 'bw'}
const EQL={machine:'Machine',cable:'Cable',smith:'Smith',free:'Free weight',bw:'Bodyweight'};
function vLibEx(){const L=UI.lib,sp=SPLITS.find(s=>s.id===L.split);
  return `<input id="libq" type="search" placeholder="Search ${allEx().length} exercises, muscles or equipment" value="${esc(L.q)}" autocomplete="off" style="margin-bottom:10px">
  <div class="seg"><button class="${L.mode==='muscle'?'on':''}" data-act="lmode" data-k="muscle">By muscle</button><button class="${L.mode==='split'?'on':''}" data-act="lmode" data-k="split">By split</button></div>
  ${L.mode==='muscle'?`<div class="chips">${['All',...PARTS].map(p=>`<button class="${L.part===p?'on':''}" data-act="lpart" data-k="${p}">${p}</button>`).join('')}</div>`
   :`<div class="chips">${SPLITS.map(s=>`<button class="${L.split===s.id?'on':''}" data-act="lsplit" data-k="${s.id}">${esc(s.name)}</button>`).join('')}</div>${sp?`<div class="card" style="margin-top:6px"><div class="row" style="flex-wrap:nowrap"><div class="sp"><h3 style="font-size:22px">${esc(sp.name)}</h3><p class="mute" style="margin:4px 0 0">${esc(sp.about)}</p></div><button class="pri" data-act="addsplit" data-k="${sp.id}">Add ${QUICK[sp.id].items.length} to today</button></div></div>`:''}`}
  <div class="chips">${EQ.map(([k,l])=>`<button class="${(L.eq||'all')===k?'on':''}" data-act="leq" data-k="${k}">${l}<span class="cn">${k==='all'?allEx().length:allEx().filter(e=>eqCat(e)===k).length}</span></button>`).join('')}</div>
  <div class="chips">${[['all','All types'],['reps','Weighted'],['bw','Bodyweight'],['hold','Isometric']].map(([k,l])=>`<button class="${L.kind===k?'on':''}" data-act="lkind" data-k="${k}">${l}</button>`).join('')}</div>
  ${L.mode==='muscle'&&L.part!=='All'?partCard(L.part):''}
  <div id="libres">${libRes()}</div>
  <details class="card" style="margin-top:16px"><summary>Add your own exercise</summary>
  <div class="fields"><input id="nname" placeholder="Exercise name"><select id="nkind"><option value="reps">Weighted</option><option value="bw">Bodyweight</option><option value="hold">Isometric</option></select><select id="npart">${PARTS.map(p=>`<option>${p}</option>`).join('')}</select><select id="npat">${[['squat','Squat: down, drive up'],['bench','Press: lower, press'],['ohp','Overhead: press, lower'],['pull','Pull: pull, lower'],['row','Row: row, lower'],['curl','Curl: curl, lower'],['raise','Raise: raise, lower'],['hinge','Hinge: hinge, stand'],['pushd','Push down: push, return']].map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select></div>
  <button class="pri" style="width:100%" data-act="newex">Add exercise</button></details>`}
function libRes(){const L=UI.lib,sp=SPLITS.find(s=>s.id===L.split),parts=L.mode==='split'&&sp?sp.parts:L.part==='All'?PARTS:[L.part],q=L.q.trim().toLowerCase(),hide=todaySets().ids;
  const base=allEx().filter(e=>parts.includes(e.part)&&(L.kind==='all'||e.kind===L.kind)&&(!L.eq||L.eq==='all'||eqCat(e)===L.eq)&&(!q||q.split(/\s+/).every(w=>(e.name+' '+e.pri+' '+e.sec+' '+e.part+' '+e.equip+' '+EQL[eqCat(e)]).toLowerCase().includes(w))));
  const list=base.filter(e=>!hide.has(e.id)),hid=base.length-list.length;
  return (hid?`<p class="mute" style="margin:8px 0 0">${hid} exercise${hid>1?'s':''} already in today's training ${hid>1?'are':'is'} hidden.</p>`:'')+
   (parts.map(p=>[p,list.filter(e=>e.part===p)]).filter(g=>g[1].length).map(([p,xs])=>`<div class="grp">${esc(p)} · ${xs.length}</div><div class="list">${xs.map(e=>libRow(e)).join('')}</div>`).join('')||'<div class="empty">No exercises match.</div>')}
const tickMark=on=>`<span class="tg${on?' on':''}" aria-hidden="true">${on?'✓':'+'}</span>`;
const libRow=e=>{const on=UI.sel.includes(e.id);return `<div data-act="info" data-id="${esc(e.id)}" class="${on?'picked':''}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||'Custom')} · <span class="eqt eq-${eqCat(e)}">${EQL[eqCat(e)]}</span>${e.sides?' ·'+sideTxt(e):''}</div></div>${pbShown(e.id)?`<span class="badge b-pb" title="Personal best">${TROPHY}</span>`:''}<button class="tgb" data-act="lsel" data-id="${esc(e.id)}" aria-pressed="${on}" aria-label="Select ${esc(e.name)}">${tickMark(on)}</button></div>`};
function selBar(){const b=$('#selbar'),n=UI.sel.length,show=n&&curTab()==='library';b.classList.toggle('on',!!show);document.body.classList.toggle('selecting',!!show);if(!show)return;
  b.innerHTML=`<div class="in"><div class="row" style="flex-wrap:nowrap"><div class="sp"><b>${n} selected</b><div class="mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(UI.sel.map(id=>exBy(id).name).join(', '))}</div></div><button class="link" data-act="selclear">Clear</button></div><div class="grid2" style="margin-top:8px"><button class="ghost" data-act="selsched">Schedule</button><button class="pri" data-act="seladd">Add ${n} to today</button></div></div>`}
const exRow=(e,act='info')=>`<div data-act="${act}" data-id="${esc(e.id)}">${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${esc(e.pri||'Custom')} · <span class="eqt eq-${eqCat(e)}">${EQL[eqCat(e)]}</span>${e.sides?' ·'+sideTxt(e):''}</div></div>${pbShown(e.id)?`<span class="badge b-pb" title="Personal best">${TROPHY}</span>`:''}</div>`;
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
function vProfile(){const b=S.body,lastW=b.log[b.log.length-1],bmi=lastW&&b.h?lastW.kg/((b.h/100)**2):0,W=S.workouts,wk=weekStart(todayKey()),ids=Object.keys(PB).filter(id=>PB[id].ws.size>1);
  return progTop()+`<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="avatar">${esc((S.name||'You').slice(0,1).toUpperCase())}</div><div class="sp"><input id="pname" value="${esc(S.name||'')}" placeholder="Your name" aria-label="Your name" style="font-weight:650"></div></div>
   ${FB.user?`<div class="row" style="margin-top:12px;flex-wrap:nowrap">${FB.user.photoURL?`<img src="${esc(FB.user.photoURL)}" alt="" class="gphoto" referrerpolicy="no-referrer">`:''}<div class="sp"><b>${esc(FB.user.displayName||'Signed in')}</b><div class="mute">${esc(FB.user.email||'')}</div></div><button class="ghost" data-act="gout">Sign out</button></div>
     <p class="mute" style="margin:8px 0 0">${FB.state==='synced'?'Synced with your Google account. Sign in on any device to see the same data.':FB.state==='saving'?'Saving…':FB.state==='error'?'Could not reach the server; changes are kept on this device and will sync when you are back online.':'Syncing…'}</p>`
   :`<button class="gbtn" data-act="google" ${FB.ready?'':'disabled'}><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.2C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-10l-7.9 6.2C6.6 42.6 14.6 48 24 48z"/></svg>Sign in with Google</button>
     <p class="mute" id="gnote" style="margin:8px 0 0">${UI.gnote?esc(UI.gnote):FB.ready?'Sign in to back up your training and use it on every device. Without signing in, it stays on this device.':`Your training is saved ${ref?'and synced to your account on every device you use':'on this device'}.`}</p>`}
</div>
  <button class="sharebig" data-act="share" data-k="week"><span class="sp"><b>Share your activity</b><span>Today, this week or this month, as an image or text</span></span><span aria-hidden="true">›</span></button>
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
  <div class="stats" style="margin-top:22px"><div><div class="num">${W.length}</div><div class="mute">Workouts</div></div><div><div class="num">${trainedDays().size}</div><div class="mute">Training days</div></div><div><div class="num">${PBLOG.length}</div><div class="mute">Records set</div></div></div>
  <div class="card row" style="flex-wrap:nowrap"><div class="sp"><div class="mute">Total burned (estimate)</div><b class="num" style="font-size:28px">${kc(allW().reduce((a,w)=>a+wKcal(w),0)+S.cardio.reduce((a,c)=>a+cKcal(c),0))} kcal</b></div><div class="mute" style="text-align:right">${kc(allW().reduce((a,w)=>a+wKcal(w),0))} kcal training<br>${kc(S.cardio.reduce((a,c)=>a+cKcal(c),0))} kcal cardio</div></div>
  <h3 class="sec">Personal bests</h3>
  ${ids.length?PARTS.map(p=>{const xs=ids.filter(id=>exBy(id).part===p);return xs.length?`<div class="grp">${p}</div><div class="card list" style="padding:2px 14px">${xs.map(id=>{const ex=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${dstr(PB[id].date)}</div></div><b class="num pbv">${TROPHY}${esc(setText(PB[id].s,ex))}</b></div>`}).join('')}</div>`:''}).join('')
   :`<div class="card mute">Each exercise keeps one personal best: your heaviest set (most reps for bodyweight moves, longest time for holds). It appears once you've done an exercise in two workouts.</div>`}
  ${PBLOG.length?`<h3 class="sec">Latest records</h3><div class="card list" style="padding:2px 14px">${PBLOG.slice(0,8).map(pbRow).join('')}</div>`:''}
  <h3 class="sec">Workout defaults</h3>
  <div class="card"><div class="grid2">
   <div><label for="cf_sets">Sets per exercise</label><select id="cf_sets" data-cf="sets">${[1,2,3,4,5,6].map(n=>`<option ${n===S.cfg.sets?'selected':''}>${n}</option>`).join('')}</select></div>
   <div><label for="cf_reps">Reps per set</label><select id="cf_reps" data-cf="reps">${[5,6,8,10,12,15,20].map(n=>`<option ${n===S.cfg.reps?'selected':''}>${n}</option>`).join('')}</select></div>
   <div><label for="cf_rs">Rest between sets</label><select id="cf_rs" data-cf="restSet" ${S.cfg.smart?'disabled':''}>${[30,45,60,90,120,180].map(n=>`<option value="${n}" ${n===S.cfg.restSet?'selected':''}>${fmtR(n)}</option>`).join('')}</select></div>
   <div><label for="cf_re">Rest between exercises</label><select id="cf_re" data-cf="restEx" ${S.cfg.smart?'disabled':''}>${[60,120,180,240,300].map(n=>`<option value="${n}" ${n===S.cfg.restEx?'selected':''}>${fmtR(n)}</option>`).join('')}</select></div></div>
   <label class="tgl"><input type="checkbox" id="cf_smart" data-cf="smart" ${S.cfg.smart?'checked':''}><span><b>Smart rest</b><br><span class="mute">Set rest by muscle size and training goal instead of the times above</span></span></label>
   <label class="tgl"><input type="checkbox" data-cf="wu" ${S.cfg.wu?'checked':''}><span><b>Warm-up and cool-down</b><br><span class="mute">Suggest a routine matched to your muscles at the start and end of each workout. Plans can override this.</span></span></label>
   <label class="tgl"><input type="checkbox" data-cf="prog" ${S.cfg.prog!==false?'checked':''}><span><b>Auto progression</b><br><span class="mute">Sets your next weight and reps from your last session. You can always type your own numbers.</span></span></label>
   <button class="link" style="padding:0;margin-top:6px" data-act="cfreset">Reset to 3 × 10, 1 min and 3 min</button></div>
  <h3 class="sec">Voice guide</h3>
 <div class="card"><label class="tgl" style="margin-top:0"><input type="checkbox" data-cf="sfx" ${S.cfg.sfx?'checked':''}><span><b>Sound effects</b><br><span class="mute">Short sounds for logged sets, completed exercises, personal bests, failure sets and the end of rest.</span></span></label></div>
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
  else if(o.t==='swap'){t='Swap exercise';b=sSwap(o)}
  else if(o.t==='resched'){t='Reschedule '+(blockOf(o.id)[0]?.blockName||'plan');b=sResched(o)}
  else if(o.t==='sched'){t=o.isNew?'Schedule a workout':'Scheduled workout';a=`<button class="pri" data-act="savesched" style="min-height:38px">Save</button>`;b=sSched(o)}
  else if(o.t==='wu'){t=o.title;b=sWu(o)}
  else if(o.t==='cardio'){t=o.mode==='start'?'Start cardio':'Log cardio';b=sCardio(o)}
  else if(o.t==='share'){t='Share your activity';b=sShare(o);setTimeout(sharePaint,30)}
  else if(o.t==='sum'){const w=S.workouts.find(x=>x.start===o.start);if(!w){closeSheet();return}t='Workout complete';b=sSum(w)}
  $('#stitle').textContent=t;$('#sact').innerHTML=a;sb.firstElementChild.innerHTML=b;$('#sheet').classList.add('open');lockBody();
  sb.scrollTop=top?0:y}
function sEx(e){const p=PB[e.id],ph=e.kind==='hold'?null:phasesOf(e),ci=ph?countAt(ph):-1,hist=[],inToday=todaySets().ids.has(e.id),ims=IMGS[e.id]||[];
  for(const w of allW()){for(const it of w.items)if(it.ex===e.id&&it.sets.length)hist.push([w.start,it.sets]);if(hist.length>=5)break}

  return `${ims.length?`<figure class="hero-anim" data-act="animpause">${anim(e,true)}<figcaption>${ims.length>1?'<span>Start</span><span class="ar">⇄</span><span>Finish</span><span class="sp"></span><span class="mute">Tap to pause</span>':(e.kind==='hold'?'Hold this position':'Position')}</figcaption></figure>`:''}
  <div class="row" style="margin-top:${ims.length?12:0}px"><span class="badge k-${e.kind}">${KIND[e.kind]}</span><span class="badge">${esc(e.part)}</span><span class="badge">${LVL[e.lvl||1]}</span>${e.sides?`<span class="badge">${sideTxt(e).trim()}</span>`:''}</div>
  <button class="pri" style="width:100%;margin-top:14px" data-act="pickex" data-id="${esc(e.id)}" ${inToday?'disabled':''}>${inToday?'Already in today':'Add to today'}</button>
  ${e.cues.length?`<h3 class="sec">How to do it</h3><ol class="cues">${e.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}
  <h3 class="sec">Personal best</h3>
  ${p?`<div class="pbone">${TROPHY}<div class="sp"><div class="num">${esc(setText(p.s,e))}</div><div class="mute">${dstr(p.date)} · ${e.kind==='hold'?'longest hold':e.kind==='bw'?'best set':'heaviest set'}${p.ws.size<2?' · beat it next time':''}</div></div></div>`:`<p class="mute">No sets logged yet. Your best set is recorded automatically.</p>`}
  ${e.kind==='hold'?`<h3 class="sec">Timing</h3><div class="tempo"><span>Get ready</span><span class="m">Brace 2s</span><span class="h">Hold ${e.hold||e.def}s</span></div>`
  :`<h3 class="sec">One rep, in order</h3><div class="tempo">${strip(ph)}</div><p class="mute">The rep counts after “${esc(ph[ci].n)}”, when you're back at the start.${e.sides==='each'?' Finish one side, then switch.':e.sides==='alt'?' Sides alternate every rep.':''}</p>`}
  <dl class="dl"><dt>Main muscles</dt><dd>${esc(e.pri||'—')}</dd><dt>Also works</dt><dd>${esc(e.sec||'—')}</dd><dt>Equipment</dt><dd>${esc(e.equip||'—')}</dd>
  <dt>${e.kind==='hold'?'Hold target':'Default reps'}</dt><dd>${e.kind==='hold'?fmt(e.hold||e.def):e.def+' reps'}${sideTxt(e)}</dd>
  <dt>Rest</dt><dd>${S.cfg.smart?GOALS.map(([k,l])=>`${l} ${fmtR(REST[e.rc][k])}`).join(' · '):`${fmtR(S.cfg.restSet)} between sets`}</dd>
  <dt>Calories</dt><dd>≈ ${kc(setKcal(e,e.kind==='hold'?{s:e.hold||e.def}:{r:S.cfg.reps}))} kcal per ${e.kind==='hold'?'hold':'set of '+S.cfg.reps}, including rest</dd></dl>
  ${chartFor(e)}
  ${hist.length?`<h3 class="sec">Recent sessions</h3><div class="card">${hist.map(([t,ss])=>`<div class="row" style="flex-wrap:nowrap"><span class="mute" style="width:5em">${dstr(t)}</span><span class="sp">${ss.map(s=>`<span class="${isPB(e.id,s)?'pbtxt':''}">${isPB(e.id,s)?TROPHY:''}${esc(setText(s,e))}</span>`).join(', ')}</span></div>`).join('')}</div>`:''}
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
  ${!o.isNew&&d.block?`<button class="ghost" style="width:100%;margin-top:10px" data-act="resched" data-id="${d.block}">Reschedule all ${esc(d.blockName||'plan')} days</button>`:''}
  ${o.isNew?'':`<button class="link" style="width:100%;margin-top:14px" data-act="delsched" data-id="${d.id}">Remove from calendar</button>`}`}
function sSum(w){const mins=Math.max(1,Math.round((w.end-w.start)/60000)),sets=w.items.reduce((a,i)=>a+i.sets.length,0),pbs=PBLOG.filter(l=>l.date>=w.start&&l.date<=w.end+5000);
  return `<div class="sumhero tr-sum"><div class="tr-donemark${pbs.length?' pb':''}">${pbs.length?TROPHY:STAMPMARK}</div><h2 class="tr-big">${pbs.length?`${pbs.length} new record${pbs.length>1?'s':''}`:'Workout complete'}</h2><div class="tr-day">${esc(wTitle(w))} · ${esc(dayName(dkey(w.start)))}</div></div>
  <div class="stats"><div><div class="num">${mins}</div><div class="mute">minutes</div></div><div><div class="num">${sets}</div><div class="mute">sets</div></div><div><div class="num">${kc(wKcal(w))}</div><div class="mute">kcal (est.)</div></div></div>
  ${!(w.wuDone&&w.wuDone.c)?`<button class="ghost" style="width:100%;margin:0 0 12px" data-act="sumcool" data-start="${w.start}">↓ Start ${wuTitle(w,'c').toLowerCase()} · ${rtMins(wuIdsFor(w,'c'))} min</button>`:''}
  <p class="mute" style="margin:-4px 0 12px;font-size:13px">${Math.round(show(vol(w))).toLocaleString()} ${S.unit} lifted. Calories are an estimate from exercise intensity and your body weight${S.body.log.length?'':' (70 kg assumed; add yours in Profile)'}.</p>
  ${(()=>{const m=msIn(w);return m.length?`<div class="msnew">${m.map(t=>`<span>${STAMPMARK}${esc(t)}</span>`).join('')}</div>`:''})()}
  ${w.unote?`<p class="wnote-s">${esc(w.unote)}</p>`:''}
  <div class="chips" style="flex-wrap:wrap">${partsOf(w).map(chipP).join('')}</div>
  ${pbs.length?`<h3 class="sec">Personal bests</h3><div class="card list" style="padding:2px 14px">${pbs.map(pbRow).join('')}</div>`:''}
  <h3 class="sec">Exercises</h3><div class="card list" style="padding:2px 14px">${w.items.map(it=>{const ex=exBy(it.ex),best=[...it.sets].filter(s=>s.type!=='w').sort((a,b)=>(ex.kind==='hold'?b.s-a.s:kg(b.w,b.u)*b.r-kg(a.w,a.u)*a.r))[0]||it.sets[0];
    return `<div data-act="info" data-id="${esc(ex.id)}">${thumb(ex)}<div class="sp"><b>${esc(ex.name)}</b><div class="mute">${exBrief(it,ex)}</div></div></div>`}).join('')}</div>
  <div class="grid2" style="margin-top:16px">${canEditDay(w.start)?`<button class="ghost" data-act="wedit" data-start="${w.start}">Edit workout</button>`:'<span></span>'}<button class="ghost" data-act="share" data-k="day">Share today</button></div>
  <button class="pri" style="width:100%;margin-top:10px;min-height:52px" data-act="back">Done</button>`}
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
  ${vPlanSched(p)}
  <div class="card wuopt"><b>Warm-up and cool-down</b><p class="mute" style="margin:2px 0 6px;font-size:14px">Matched to the muscles each day trains. They appear in your workout when you add a day.</p>
   <label class="tgl"><input type="checkbox" data-wp="w" data-id="${esc(p.id)}" ${wuPref(p.id).w?'checked':''}><span>Warm-up before each day</span></label>
   <label class="tgl"><input type="checkbox" data-wp="c" data-id="${esc(p.id)}" ${wuPref(p.id).c?'checked':''}><span>Cool-down after each day</span></label></div>
  ${hid?`<p class="mute">${hid} day${hid>1?'s':''} already added to today ${hid>1?'are':'is'} hidden.</p>`:''}
  ${p.days.map((d,di)=>tsd.has(p.id+':'+di)?'':`<div class="card"><div class="row" style="flex-wrap:nowrap"><h3 class="sp" style="font-size:22px">${esc(d.name)}${on&&S.plan.next%p.days.length===di?' <span class="badge" style="background:var(--blue);color:#fff">Next</span>':''}</h3><button class="ghost" data-act="schedday" data-p="${esc(p.id)}" data-d="${di}" style="min-height:38px;padding:0 12px">Schedule</button><button class="pri" data-act="addday" data-p="${esc(p.id)}" data-d="${di}" style="min-height:38px">Add to today</button></div>
   ${d.focus?`<div class="mute" style="font-size:14px;margin-top:2px">${esc(d.focus)}</div>`:''}
   ${(()=>{const pr=wuPref(p.id),pts=[...new Set(d.items.map(([id])=>exBy(id).part))],wi=d.wu||rtFor('w',pts),ci=d.cd||rtFor('c',pts),bits=[pr.w?`${rtMins(wi)} min ${d.wu?'dynamic warm-up':'warm-up'}`:'',pr.c?`${rtMins(ci)} min ${d.cd?'decompression':'cool-down'}`:''].filter(Boolean);return bits.length?`<div class="mute" style="font-size:13px;margin-top:4px">+ ${bits.join(' · ')}</div>`:''})()}
   <div class="list" style="margin-top:6px">${d.items.map(([id,s,r,x])=>{const e=exBy(id);return `<div data-act="info" data-id="${esc(id)}">${x&&x.g?`<span class="sslab">${esc(x.g)}</span>`:''}${thumb(e)}<div class="sp"><b>${esc(e.name)}</b><div class="mute">${x&&x.note?esc(x.note):esc(e.part)}${x&&x.rest!=null?` · rest ${x.rest}s`:''}</div></div><span class="num" style="font-size:17px;white-space:nowrap">${s} × ${x&&x.rng?esc(x.rng.replace(' per side','/side').replace(' per leg','/leg')):e.kind==='hold'?r+'s':r}</span></div>`}).join('')}</div></div>`).join('')}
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
const VOICES=[['male','Male voice'],['female','Female voice']];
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
  $('#cfields').innerHTML=`${(IMGS[ex.id]||[]).length?`<figure class="hero-anim sm">${anim(ex,true)}</figure>`:''}<div class="fields"><div><label for="ct">${hold?'Target hold (sec)':'Target reps'}${ex.sides==='each'?' per side':''}</label><input id="ct" type="number" inputmode="numeric" value="${tg}"></div>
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
function rest(sec,label,last,quiet){document.body.classList.add('resting');R.len=sec;R.end=Date.now()+sec*1000;R.warned=false;R.last=last;$('#rlab').textContent=label;$('#rest').classList.add('on');requestAnimationFrame(keepCurVisible);clearInterval(R.t);R.t=setInterval(tickR,250);tickR();
  if(!quiet)setTimeout(()=>speak(last?'nextex':pick(['rest1','rest2','rest3']),'cue'),300)}
function tickR(){const left=(R.end-Date.now())/1000;$('#rnum').textContent=fmt(left);$('#rfill').style.width=Math.max(0,left/R.len*100)+'%';
  if(left<=10&&left>9&&!R.warned&&!R.last){R.warned=true;speak('rest10','info')}
  if(left<=0){clearInterval(R.t);sfx('rest');if(!R.last)speak('restover','info');$('#rest').classList.remove('on');document.body.classList.remove('resting')}}

/* ================= actions ================= */
const defSets=()=>S.cfg.sets||3;
/* add exercises (and optionally a plan day) to today's workout; anything already in today is skipped */
function addToToday(items,name,planDay){const had=todaySets().ids;
  if(!S.active)S.active={start:Date.now(),name:'',items:[],planDays:[]};const A=S.active;A.planDays=A.planDays||[];
  const add=items.filter(([id])=>!had.has(id)&&!A.items.some(i=>i.ex===id));
  add.forEach(([ex,sets,reps,x])=>{const it={ex,sets:[],target:sets||defSets(),reps:reps||0};if(x){if(x.g)it.g=x.g;if(x.rest!=null)it.rest=x.rest;if(x.rng)it.rng=x.rng;if(x.note)it.note=x.note;if(x.w!=null)it.w0=x.w;if(x.step)it.step=x.step}A.items.push(it)});
  if(planDay){A.planDays.push(planDay);const pr=wuPref(planDay.id);A.wu={w:(A.wu&&A.wu.w)||pr.w,c:(A.wu&&A.wu.c)||pr.c};const pd=(planById(planDay.id)||{days:[]}).days[planDay.day];if(pd&&(pd.wu||pd.cd))A.wuIds={w:pd.wu,c:pd.cd}}
  A.name=!A.name||A.name==='Workout'?name:(A.name.includes(name)?A.name:`${A.name} + ${name}`).slice(0,60);
  rebuildPB();save();closeAll();UI.drafts={};
  toast(add.length?`Added ${add.length} exercise${add.length>1?'s':''} to today`:'Already in today');
  location.hash='#home';view(false);
  requestAnimationFrame(()=>{const cs=document.querySelectorAll('.ex-card');const el=cs[A.items.length-add.length];if(el)el.scrollIntoView({block:'start',behavior:'smooth'})})}
function addSet(i,set,rowIdx=-1){const it=S.active.items[i],ex=exBy(it.ex),t=Date.now();let got=[];UI.cur=i;UI.drafts={};UI.fresh=t;setTimeout(()=>{if(UI.fresh===t)UI.fresh=0},900);
  const st=Object.assign({u:S.unit,t},set);if(!st.type)delete st.type;it.sets.push(st);it.rows=it.rows||[];if(rowIdx>=0)it.rows.splice(rowIdx,1);
  rebuildPB();const newPB=PBLOG.find(l=>l.s===st);if(newPB)got=['pb'];
  if(it.sets.length>(it.target||3))it.target=it.sets.length;save();view();
  const tg=it.target||3,left=tg-it.sets.length,next=it.rows[0]||{},allDone=S.active.items.every(x=>x.sets.length>=(x.target||3));
  if(st.type==='f'){failPop(ex,st,!!newPB)}
  else if(newPB){pbMoment(ex,st)}
  else sfx('set');
  if(left>0&&next.type==='d'){toast('Drop set next: no rest');return}
  if(allDone){clearInterval(R.t);$('#rest').classList.remove('on');document.body.classList.remove('resting');if(!got.length)speak('alldone','info');return}
  if(it.g){// supersets: no rest inside a pair; the block's rest comes after its last exercise
    const A=S.active,blk=A.items.filter(x=>x.g&&x.g[0]===it.g[0]),pos=blk.indexOf(it),open=x=>!x.done&&x.sets.length<(x.target||3);
    const nx=blk.slice(pos+1).find(open);
    if(nx){const ni=A.items.indexOf(nx);UI.cur=ni;view();clearInterval(R.t);$('#rest').classList.remove('on');document.body.classList.remove('resting');
      toast(`Superset · now ${nx.g}: ${exBy(nx.ex).name}`);setTimeout(()=>speak('ssnext','info'),got.length?900:150);
      requestAnimationFrame(()=>{const el=$('#exc'+ni);if(el)el.scrollIntoView({block:'start',behavior:'smooth'})});return}
    const again=blk.find(open),r0=it.rest!=null?it.rest:restFor(ex);UI.cur=again?S.active.items.indexOf(again):null;view();
    if(again){rest(r0,`Rest · then round ${again.sets.length+1} of ${blk.map(x=>x.g).join(' + ')}`,false,got.length>0);return}
    rest(r0,'Rest · next block',true,got.length>0);return}
  if(left<=0&&!it.g){UI.cur=null;requestAnimationFrame(()=>window.scrollTo(0,0))}
  rest(left>0?restFor(ex):restExFor(ex),left>0?`Rest · next set ${it.sets.length+1} of ${tg}`:'Rest · next exercise',left<=0,got.length>0)}
function ssRestTxt(it){const A=S.active,blk=A?A.items.filter(x=>x.g&&x.g[0]===it.g[0]):[it],last=blk[blk.length-1]===it;
  return last?`rest ${it.rest!=null?it.rest:restFor(exBy(it.ex))}s after`:`then straight to ${esc(blk[blk.indexOf(it)+1].g)}`}
function sfRead(){return {name:($('#sf_name').value.trim()||'My streak').slice(0,40),n:+($('#sf_n')?.value||3),part:$('#sf_part').value}}
const act={
  tab(d){if(d.sub)UI.lib.sub=d.sub;location.hash='#'+d.k},
  setunit(d){S.unit=d.k;save();view()},
  goal(d){S.goal=d.k;save();view()},
  start(){if(!S.active)S.active={start:Date.now(),name:'Workout',items:[],planDays:[]};save();act.openpick()},
  addsplit(d){const q=QUICK[d.k];addToToday(q.items,SPLITS.find(s=>s.id===d.k).name)},
  addday(d){const p=planById(d.p),day=p.days[+d.d];addToToday(day.items,day.name,{id:p.id,day:+d.d})},
  finish(){const A=S.active;if(A.items.some(i=>i.sets.length)){A.end=Date.now();A.items=A.items.filter(i=>i.sets.length);if(!A.name||A.name==='Workout'){A.name=wTitle(A);A.autoName=1}A.items.forEach(i=>{if(!i.done){i.done=true;i.doneAt=A.end}});S.workouts.unshift(A);sfx('done');UI.sum=A.start;
      const pd=(A.planDays||[]).filter(x=>S.plan&&x.id===S.plan.id);if(pd.length){const p=planById(S.plan.id);S.plan.next=(Math.max(...pd.map(x=>x.day))+1)%p.days.length}speak('wdone','info')}
    S.active=null;UI.cur=null;rebuildPB();save();clearInterval(R.t);$('#rest').classList.remove('on');document.body.classList.remove('resting');UI.drafts={};UI.xw={};view(false);window.scrollTo(0,0);if(UI.sum){openSheet({t:'sum',start:UI.sum});UI.sum=0}},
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
    if(k<n){UI.cur=i;const s=it.sets.splice(k,1)[0];const row={w:s.w?r1(show(kg(s.w,s.u))):'',type:s.type};if(ex.kind==='hold')row.s=s.s;else row.r=s.r;it.rows.splice(0,0,row);rebuildPB();save();view();toast('Set unchecked');return}
    const wE=$(`#sw${i}_${k}`),vE=$(`#sr${i}_${k}`),w=wE?(wE.value!==''?+wE.value:+wE.placeholder||0):0,v=vE.value!==''?+vE.value:+vE.placeholder||0;
    if(!v){vE.focus();return}const row=it.rows[k-n]||{};
    addSet(i,ex.kind==='hold'?{w,s:v,type:row.type}:{w,r:v,type:row.type},k-n)},
  smenu(d){UI.menu={i:+d.i,k:+d.k};const it=S.active.items[+d.i],n=it.sets.length,k=+d.k,t=k<n?it.sets[k].type:((it.rows||[])[k-n]||{}).type;
    $('#menu .mt').textContent=`${exBy(it.ex).name} · set ${k+1}`;document.querySelectorAll('#menu [data-act=stype]').forEach(b=>b.classList.toggle('on',(b.dataset.k||'')===(t||'')));$('#menu').classList.add('open')},
  mclose(){$('#menu').classList.remove('open')},
  // tap a line on "the card": work on that exercise (a finished one gets one more set)
  focus(d){const A=S.active,i=+d.i,it=A&&A.items[i];if(!it)return;if(it.done){if(!canEditDay(it.doneAt||Date.now()))return;it.done=false}
    if(it.sets.length>=(it.target||3))it.target=it.sets.length+1;UI.cur=i;save();view();window.scrollTo(0,0)},
  // back from an exercise to the session page
  tolist(){UI.cur=null;UI.xnote=null;view();window.scrollTo(0,0)},
  // one more set on this exercise
  addset(d){const it=S.active&&S.active.items[+d.i];if(!it)return;if(it.done){it.done=false}it.target=Math.max(it.target||3,it.sets.length)+1;save();view()},
  // − / + beside the big numbers; goes through the normal input path so the value is kept
  bump(d){const el=$('#'+d.t);if(!el)return;const cur=el.value!==''?+el.value:(+el.placeholder||0);el.value=Math.max(0,r1(cur+(+d.s)));el.dispatchEvent(new Event('input',{bubbles:true}))},
  // "Change numbers" in the set menu: the set goes back into the entry row with its values
  sfix(){const {i,k}=UI.menu,it=S.active.items[i];act.mclose();if(k>=it.sets.length)return;UI.drafts={};act.check({i,k})},
  wkday(d){const [y,m]=d.k.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=d.k;if(curTab()==='profile')view();else location.hash='#profile';setTimeout(()=>$('#calsel')?.scrollIntoView({block:'start',behavior:'smooth'}),80)},
  pbclose(){$('#pbpop').classList.remove('on')},
  swap(d){openSheet({t:'swap',i:+d.i})},
  // replace the exercise; sets already logged stay with the old one, the rest move to the new one
  swapto(d){const o=SH[SH.length-1],A=S.active,it=A&&A.items[o.i];if(!it)return;const name=exBy(d.id).name;snapshot(`Swapped to ${name}`);
    if(it.sets.length){const left=Math.max(1,(it.target||3)-it.sets.length),nw={ex:d.id,sets:[],target:left,reps:it.reps||0};if(it.g)nw.g=it.g;if(it.rest!=null)nw.rest=it.rest;if(it.rng)nw.rng=it.rng;
      it.target=it.sets.length;it.done=true;it.doneAt=Date.now();A.items.splice(o.i+1,0,nw);UI.cur=o.i+1}
    else{it.ex=d.id;it.rows=[];delete it.note;UI.cur=o.i}
    closeAll();UI.drafts={};rebuildPB();save();view();requestAnimationFrame(()=>$('.tr-focus')?.scrollIntoView({block:'start',behavior:'smooth'}))},
  xnote(d){UI.xnote=+d.i;view();requestAnimationFrame(()=>$('#xnote'+d.i)?.focus())},
  bkdown(){dl(`repkit-backup-${todayKey()}.json`,JSON.stringify({app:'RepKit',saved:new Date().toISOString(),data:S}),'application/json');toast('Backup downloaded')},
  bkcsv(){dl(`repkit-workouts-${todayKey()}.csv`,csvOf(),'text/csv');toast('Spreadsheet downloaded')},
  async install(){if(!INSTALL)return;INSTALL.prompt();try{await INSTALL.userChoice}catch(e){}INSTALL=null;view()},
  stype(d){const {i,k}=UI.menu,it=S.active.items[i],n=it.sets.length;it.rows=it.rows||[];
    if(k<n){if(d.k)it.sets[k].type=d.k;else delete it.sets[k].type}else{const j=k-n;while(it.rows.length<=j)it.rows.push({});if(d.k)it.rows[j].type=d.k;else delete it.rows[j].type}
    act.mclose();rebuildPB();save();view()},
  srm(){const {i,k}=UI.menu,it=S.active.items[i],n=it.sets.length;act.mclose();snapshot('Set removed');
    if(k<n){it.sets.splice(k,1)}else{(it.rows||[]).splice(k-n,1)}it.target=Math.max(1,it.sets.length,(it.target||3)-1);rebuildPB();save();view()},
  cxw(){$('#cwbox').hidden=false;$('#cxwb').hidden=true;$('#cw').focus()},
  tinc(d){const it=S.active.items[+d.i];it.target=Math.max(it.target||3,it.sets.length)+1;save();view()},
  tdec(d){const it=S.active.items[+d.i];it.target=Math.max(1,it.sets.length,(it.target||3)-1);save();view()},
  lsub(d){UI.lib.sub=d.k;view(false);window.scrollTo(0,0)},
  lmode(d){UI.lib.mode=d.k;if(d.k==='split'&&!UI.lib.split)UI.lib.split='push';view()},lpart(d){UI.lib.part=d.k;view()},lsplit(d){UI.lib.split=d.k;view()},lkind(d){UI.lib.kind=d.k;view()},leq(d){UI.lib.eq=d.k;view()},animpause(d,el){el.classList.toggle('paused')},
  newex(){const n=$('#nname').value.trim();if(!n){$('#nname').focus();return}const k=$('#nkind').value;
    S.custom.push({id:'c'+nid(),name:n.slice(0,60),kind:k,part:$('#npart').value,pat:k==='hold'?null:$('#npat').value,custom:true,rc:k==='hold'?'hold':'mid'});save();toast('Exercise added');view()},
  newsched(d){openSheet({t:'sched',isNew:true,d:{id:'w'+nid(),date:d.k||addDays(todayKey(),1),name:'',items:[],rep:0}})},
  schedday(d){const p=planById(d.p),day=p.days[+d.d];openSheet({t:'sched',isNew:true,d:{id:'w'+nid(),date:addDays(todayKey(),1),name:day.name,items:JSON.parse(JSON.stringify(day.items)),planDay:{id:p.id,day:+d.d},rep:0}})},
  planall(d){const p=planById(d.id),st=$('#ps_date').value||todayKey();if(st<todayKey()){$('#ps_date').focus();return}const had=!!activeBlock(p.id);
    schedPlan(p,st);const [y,m]=st.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=st;save();renderSheet(false);view(false);sfx('complete');
    toast(`${p.name} scheduled · ${shortDay(st)} to ${shortDay(addDays(st,p.days.length-1))}${had?' (replaced the old dates)':''}`)},
  resched(d){openSheet({t:'resched',id:d.id,start:todayKey()})},
  reschedgo(){const o=SH[SH.length-1],st=$('#rs_date').value;if(!st||st<todayKey()){$('#rs_date').focus();return}const n=reschedBlock(o.id,st);
    const [y,m]=st.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=st;save();closeSheet();if(SH.length&&SH[SH.length-1].t==='sched')closeSheet();if(SH.length)renderSheet(false);view(false);
    toast(`Moved ${n} day${n>1?'s':''} · now ${shortDay(st)} to ${shortDay(addDays(st,n-1))}`)},
  unsched(d){snapshot('Plan removed from calendar');const n=S.sched.filter(x=>x.block===d.id&&!x.done).length;S.sched=S.sched.filter(x=>!(x.block===d.id&&!x.done));save();if(SH.length)renderSheet(false);view(false);toast(`Removed ${n} scheduled day${n>1?'s':''}`)},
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
  seladd(){const ids=UI.sel.slice();UI.sel=[];addToToday(ids.map(id=>[id,defSets(),0]),S.active?.name||'Workout')},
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
  wuview(d){const A=S.active,parts=wParts(A);openSheet({t:'wu',kind:d.k,parts,ids:wuIdsFor(A,d.k),title:wuTitle(A,d.k),ctx:'active'})},
  wuplay(d){const A=S.active;wpOpen(d.k,wuIdsFor(A,d.k),wuTitle(A,d.k),'active')},
  wuskip(d){const A=S.active;A.wuDone=Object.assign({},A.wuDone,{[d.k]:true});save();view(false);toast(`${WK[d.k]} hidden for this workout`)},
  sumcool(d){const w=S.workouts.find(x=>x.start===+d.start);if(!w)return;wpOpen('c',wuIdsFor(w,'c'),wuTitle(w,'c'),{start:w.start})},
  wpgo(){wpGo()},wpnext(){wpMove(1)},wpprev(){wpMove(-1)},wpclose(){wpFinish(false)},
  musc(d){UI.musc=UI.musc===d.k?null:d.k;view(false)},
  vcplay(){ensureAC();loadVoice(S.vname).then(()=>{['n1','n2','e_two'].forEach((k,i)=>setTimeout(()=>speak(k,'count'),i*900))})},
  stk(d){UI.stk[d.k]=!UI.stk[d.k];view(false)},
  excomplete(d){const A=S.active,it=A.items[+d.i];if(!it.sets.length){toast('Log at least one set first');return}it.rows=[];it.target=it.sets.length;it.done=true;it.doneAt=Date.now();save();sfx('complete');
    const all=A.items.every(x=>x.done);view(false);speak(all?'alldone':pick(['exdone1','exdone2','exdone3']),'info');toast(all?'Every exercise is done. Tap Finish when you are ready.':`${exBy(it.ex).name} complete`)},
  exedit(d){const it=S.active.items[+d.i];if(!canEditDay(it.doneAt||Date.now())){toast('Past days can\'t be edited');return}it.done=false;save();view(false)},
  wedit(d){const w=S.workouts.find(x=>x.start===+d.start);if(!w)return;if(!canEditDay(w.start)){toast('Only today\'s workouts can be edited');return}
    if(S.active&&S.active.items.length){toast('Finish or discard the current workout first');return}
    S.workouts=S.workouts.filter(x=>x!==w);delete w.end;w.items.forEach(i=>{i.done=true;i.doneAt=i.doneAt||w.start});S.active=w;rebuildPB();save();closeAll();location.hash='#home';view(false);window.scrollTo(0,0);toast('Workout reopened. Tap Edit on an exercise to change it.')},
  sumopen(d){openSheet({t:'sum',start:+d.start})},
  fclose(){$('#fpop').classList.remove('open')},
  cardsheet(d){openSheet({t:'cardio',mode:d.k,type:S.lastCardio||'walk'})},
  ctype(d){const o=SH[SH.length-1];o.mins=$('#cm_min')?.value;o.km=$('#cm_km')?.value;o.type=d.k;renderSheet(false)},
  cardsave(){const o=SH[SH.length-1],m=Math.round(+$('#cm_min').value||0),kmv=+$('#cm_km').value||0;if(m<=0||m>600){$('#cm_min').focus();return}
    const c={id:'c'+nid(),type:o.type,t:Date.now()-m*60000,mins:m};if(kmv>0)c.km=S.unit==='kg'?kmv:kmv*1.609;S.cardio.push(c);S.lastCardio=o.type;save();closeSheet();view(false);sfx('complete');toast(`Logged ${m} min ${lc(cType(c.type)[1])} · ${kc(cKcal(c))} kcal`)},
  cardstart(){const o=SH[SH.length-1];S.cardioLive={type:o.type,start:Date.now()};S.lastCardio=o.type;save();closeSheet();view(false);sfx('tap');speak('go','info')},
  cardstop(){const L=S.cardioLive;if(!L)return;const m=Math.max(1,Math.round((Date.now()-L.start)/60000)),c={id:'c'+nid(),type:L.type,t:L.start,mins:m};
    S.cardio.push(c);S.cardioLive=null;save();view(false);sfx('done');toast(`Saved ${m} min ${lc(cType(c.type)[1])} · ${kc(cKcal(c))} kcal`)},
  cardrm(d){snapshot('Cardio session deleted');S.cardio=S.cardio.filter(c=>c.id!==d.id);save();view(false)},
  share(d){openSheet({t:'share',per:d.k||'week'})},
  sharep(d){SH[SH.length-1].per=d.k;renderSheet(false)},
  async shareimg(){const o=SH[SH.length-1],c=UI.shareC;if(!c)return;const blob=await new Promise(r=>c.toBlob(r,'image/png')),name=`repkit-${o.per}-${todayKey()}.png`;
    try{const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:shareText(shareStats(o.per))});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Image saved')}catch(e){toast('Press and hold the image to save it')}},
  async sharetxt(){const o=SH[SH.length-1],tx=shareText(shareStats(o.per));try{if(navigator.share&&/Mobi|Android|iPhone/i.test(navigator.userAgent)){await navigator.share({text:tx});return}}catch(e){if(e&&e.name==='AbortError')return}
    try{await navigator.clipboard.writeText(tx);toast('Copied. Paste it anywhere.')}catch(e){toast('Select the text below to copy it')}},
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
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;if(el.closest('button')&&el.closest('button')!==el&&el.closest('button').dataset.act)return;const f=act[el.dataset.act];if(f){e.preventDefault();f(el.dataset,el)}});
document.addEventListener('input',e=>{const t=e.target,id=t.id;
  if(/^[wr]\d+$/.test(id))UI.drafts[id]=t.value;
  {const m=id.match(/^s([wr])(\d+)_(\d+)$/);if(m&&S.active){const it=S.active.items[+m[2]],j=+m[3]-it.sets.length;if(it&&j>=0){it.rows=it.rows||[];while(it.rows.length<=j)it.rows.push({});const f=m[1]==='w'?'w':(exBy(it.ex).kind==='hold'?'s':'r');it.rows[j][f]=t.value;try{localStorage.setItem('repkit',JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,1500)}}}
  if(id==='wnote'&&S.active){S.active.unote=t.value.slice(0,500);save()}
  {const m=id.match(/^xnote(\d+)$/);if(m&&S.active&&S.active.items[+m[1]]){S.active.items[+m[1]].unote=t.value.slice(0,200);save()}}
  if(id==='pname'){S.name=t.value.slice(0,40);save();const a=document.querySelector('.avatar');if(a)a.textContent=(S.name||'You').slice(0,1).toUpperCase()}
  if(id==='libq'){UI.lib.q=t.value;$('#libres').innerHTML=libRes()}
  if(id==='psearch'){const o=SH[SH.length-1];o.q=t.value;$('#plist').innerHTML=pickList(o)}
  if(t.dataset.cf){const f=t.dataset.cf;S.cfg[f]=f==='smart'||f==='wu'||f==='sfx'||f==='prog'?t.checked:+t.value;if(f==='sfx'&&t.checked)sfx('complete');save();if(f==='smart')view()}
  if(t.dataset.vc){const f=t.dataset.vc;if(f==='on'){if(t.checked)S.vmode=S.vprev&&S.vprev!=='off'?S.vprev:'coach';else{S.vprev=S.vmode;S.vmode='off'}toast(t.checked?'Voice counting on':'Voice counting off')}
    else if(f==='mode')S.vmode=t.value;else if(f==='voice'){S.vname=t.value;loadVoice(S.vname)}save();view()}
  if(t.dataset.wp){const id=t.dataset.id;S.wuPref[id]=Object.assign(wuPref(id),{[t.dataset.wp]:t.checked});save()}
  if(t.dataset.rs){const o=SH[SH.length-1];o.start=t.value;renderSheet(false);return}
  if(t.dataset.sc){const o=SH[SH.length-1],d=o.d,f=t.dataset.sc;if(f==='date')d.date=t.value;else if(f==='name')d.name=t.value;else if(f==='rep')d.rep=+t.value;
    else if(f==='sets')d.items[+t.dataset.ii][1]=Math.max(1,+t.value||1);else if(f==='reps')d.items[+t.dataset.ii][2]=Math.max(1,+t.value||1)}
  if(t.dataset.pe){const o=SH[SH.length-1],d=o.d,f=t.dataset.pe;if(f==='name'){d.name=t.value;$('#stitle').textContent=t.value||'New plan'}else if(f==='per')d.per=t.value;else if(f==='day')d.days[+t.dataset.di].name=t.value;
    else if(f==='sets')d.days[+t.dataset.di].items[+t.dataset.ii][1]=Math.max(1,+t.value||1);else if(f==='reps')d.days[+t.dataset.di].items[+t.dataset.ii][2]=Math.max(1,+t.value||1)}
  if(C.ex&&/^t\d$|^ct$/.test(id)){if(/^t/.test(id)&&C.run){C.pi=0;C.pt=0}rebuild();drawC()}});
document.addEventListener('change',e=>{const id=e.target.id;
  if(id==='bkfile'&&e.target.files[0]){const f=e.target.files[0];f.text().then(t=>{const n=restoreFrom(JSON.parse(t));toast(n?`Restored ${n} workout${n>1?'s':''}`:'Nothing new in that backup');view()}).catch(()=>toast('That file is not a RepKit backup'));e.target.value='';return}
  if(id==='sc_src'&&e.target.value){const o=SH[SH.length-1],[a,b]=e.target.value.split('|');let items,name,pd;
    if(a==='split'){items=QUICK[b].items;name=SPLITS.find(x=>x.id===b).name}else{const p=planById(a),day=p.days[+b];items=day.items;name=day.name;pd={id:p.id,day:+b}}
    const have=new Set(o.d.items.map(i=>i[0]));o.d.items.push(...JSON.parse(JSON.stringify(items)).filter(i=>!have.has(i[0])));if(!o.d.name)o.d.name=name;if(pd)o.d.planDay=pd;renderSheet(false);return}
  if(!C.ex)return;
  if(id==='cm'){rebuild();drawC()}if(id==='cdn'){S.down=e.target.value==='1';drawC()}if(id==='cvm')S.vmode=e.target.value;if(id==='cvo'){S.vname=e.target.value;loadVoice(S.vname)}});
window.addEventListener('hashchange',()=>{selBar();UI.gnote='';view(false);window.scrollTo(0,0)});
setInterval(()=>{const c=$('#wclock');if(c&&S.active)c.textContent=fmt((Date.now()-S.active.start)/1000);const cc=$('#cardclock');if(cc&&S.cardioLive)cc.textContent=fmt((Date.now()-S.cardioLive.start)/1000)},1000);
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
  const actStart=(loc.active||base.active||{}).start;
  S=Object.assign({},loc,newer,{workouts:[...byId.values()].filter(w=>w.start!==actStart).sort((a,b)=>b.start-a.start),cardio:union(loc.cardio,base.cardio),custom:union(loc.custom,base.custom),plans:union(loc.plans,base.plans),sched:union(loc.sched,base.sched),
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

