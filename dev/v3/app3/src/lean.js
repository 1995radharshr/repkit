/* ===== The lean build plans (3.3.0) and what they needed: a yoga day, a walk after the weights, and two lighter first weeks =====
   They are ordinary ready-made plans, so following, swapping, removing and auto progression work as for every other plan.
   Three new, optional fields. A plan or a day without them behaves exactly as before:
   - day.yoga   = [[move, seconds], ...] with `items` left empty. Versions before 3.3 simply see a rest day.
                  Done, it is saved as a workout {name:'Yoga', items:[], yoga:{mins}}, so history, the calendar and the backup keep it
   - day.cardio = [kind, minutes, in words]: the walk that follows the weights. It is offered on the finished page and saved as ordinary cardio
   - plan.ramp  = one entry a week from the day the plan starts: `sets` caps the sets of the 1st, 2nd, 3rd... exercise (the last number
                  counts for the rest), `on` says which of six training days are used, `say` is the line on Today */
CARDIO.splice(2,0,['incline','Incline walk',5.5,1]);
const LEAN={   // [exercise, sets, reps, options], the same shape as PPL_DAYS. w = a first weight in kg, used until you have logged your own
 incdb:n=>['incdb',n,12,{rng:'8–12',w:10,note:'Weight is per dumbbell'}],machinepress:n=>['machinepress',n,10,{rng:'8–10',w:17.5,note:'Weight is per side'}],pecdeck:n=>['pecdeck',n,12,{rng:'10–12',w:30,step:5}],
 ohext:n=>['ohext',n,15,{rng:'10–15',w:15,step:5,note:'Cable'}],pushdown:n=>['pushdown',n,12,{rng:'10–12',w:35,step:5}],dbpress:n=>['dbpress',n,12,{rng:'8–12',w:7.5,note:'Seated. Weight is per dumbbell'}],
 cablerow:n=>['cablerow',n,12,{rng:'8–12',w:36.1,step:4.5}],pullup:n=>['pullup',n,8,{rng:'5–8'}],revpecdeck:n=>['revpecdeck',n,15,{rng:'12–15',w:15,step:5}],preacher:n=>['preacher',n,12,{rng:'8–12',w:17.5,note:'EZ bar'}],inchammer:n=>['inchammer',n,12,{rng:'8–12',w:7.5,note:'Seated on an incline bench'}],
 legpress:n=>['legpress',n,12,{rng:'10–12',w:70,step:5}],dbrdl:n=>['dbrdl',n,12,{rng:'8–12',w:10,note:'Weight is per dumbbell'}],legext:n=>['legext',n,12,{rng:'10–12',w:31.8,step:4.5}],seatedcurl:n=>['seatedcurl',n,12,{rng:'8–12',w:30,step:5}],calf:n=>['calf',n,15,{rng:'10–15'}],stepup:n=>['stepup',n,10,{rng:'10 per leg',w:10,step:2,note:'Kettlebells. Weight is per hand'}],
 hangknee:n=>['hangknee',n,15,{rng:'8–15'}],cablecrunch:n=>['cablecrunch',n,15,{rng:'10–15',w:20,step:5}]};
/* one lifting day: `like` lends its warm-up and cool-down, `l` is 'exercise sets, ...'. Two minutes of rest on the first two exercises, 75 seconds on the others */
const leanDay=(name,focus,like,l,o={})=>({name,focus,...(like?{wu:[...PPL_DAYS[like].wu],cd:[...PPL_DAYS[like].cd]}:{}),items:l.split(', ').map((t,j)=>{const [id,n]=t.split(' '),x=LEAN[id](+n);x[3].rest=j<2?120:75;return x}),cardio:['incline',15,'10 to 15 minutes at 5 to 8%, about 4.5 km/h'],...o});
const EASY=['Easy first week: 2 sets each. Stop each set when you could still do 3 more.','Second week: full sets on the first two exercises, 2 on the rest. Stop when you could still do 2 or 3 more.'];
/* about 30 minutes, slowly: hips, hamstrings, chest and upper back, the parts this week tightens. The moves, their words and their voice are the warm-up library's */
const FLOW=[['breathe',90],['catcow',90],['tspine',60],['child',90],['pushpike',60],['cobra',60],['wgs',60],['hipflex',60],['ham',60],['hip9090',90],['butterfly',90],['fig4',60],['chest',45],['lat',45],['supine',75],['knees',60],['breathe',240]];
PLANS.splice(1,0,
 {id:'leanmix',name:'Lean build, mixed week',per:'6 days a week · Sunday rest',lvl:2,goal:'Four lifting days, core with a long walk, and yoga',
  about:'Push, pull, legs, core, full body and yoga, 70 sets a week. The first two weeks are lighter. After that, stop each set 1 or 2 reps short of failure. Hit the top of the range on every set and RepKit goes a step heavier next time. Weights are first guesses until you log your own. No seated leg curl or reverse pec deck at your gym? Swap in the lying leg curl or the reverse fly.',
  ramp:[{sets:[2],say:EASY[0]},{sets:[9,9,2],say:EASY[1]}],days:[
  leanDay('Push','Chest, triceps & shoulders','push','incdb 3, machinepress 3, pecdeck 3, ohext 3, pushdown 2, dbpress 2'),
  leanDay('Pull','Back, rear shoulders & biceps','pull','cablerow 3, pullup 3, revpecdeck 3, preacher 3, inchammer 3'),
  leanDay('Legs','Quads, hamstrings & calves','legs','legpress 4, dbrdl 3, legext 3, seatedcurl 3, calf 4'),
  leanDay('Core','Abs, then a long incline walk','','hangknee 3, cablecrunch 3',{cardio:['incline',40,'40 minutes at 5 to 8%, about 4.5 km/h']}),
  leanDay('Full body','Every big muscle once more','','legpress 3, incdb 3, cablerow 3, seatedcurl 3, preacher 2, ohext 2',{tip:'Short on time? Alternate the press with the row, and the curl with the triceps extension.'}),
  {name:'Yoga',focus:'Hips, hamstrings, chest & upper back',items:[],yoga:FLOW}]},
 {id:'leansix',name:'Lean build, six days',per:'6 days a week · Sunday rest',lvl:2,goal:'Push, pull and legs twice, in shorter sessions',
  about:'Push, pull and legs, each twice, 80 sets a week. You build up to it: 4 lighter days in the first week, 5 in the second, then all 6. After that, stop each set 1 or 2 reps short of failure. Hit the top of the range on every set and RepKit goes a step heavier next time. Weights are first guesses until you log your own. No seated leg curl or reverse pec deck at your gym? Swap in the lying leg curl or the reverse fly.',
  ramp:[{sets:[2],on:[0,1,3,5],say:EASY[0]},{sets:[9,9,2],on:[0,1,2,4,5],say:EASY[1]}],days:[
  leanDay('Push A','Chest first, then triceps','push','incdb 3, machinepress 3, pecdeck 3, ohext 3'),
  leanDay('Pull A','Rows first, then biceps & abs','pull','cablerow 3, pullup 3, revpecdeck 2, preacher 3, hangknee 3'),
  leanDay('Legs A','Quads first','legs','legpress 4, seatedcurl 3, legext 3, calf 4'),
  leanDay('Push B','Chest, triceps & shoulders','push','machinepress 3, incdb 3, pushdown 3, dbpress 2'),
  leanDay('Pull B','Back, biceps & abs','pull','cablerow 3, preacher 3, inchammer 3, revpecdeck 2, cablecrunch 3'),
  leanDay('Legs B','Hamstrings & glutes first','legs','dbrdl 3, stepup 3, seatedcurl 3, legext 2, calf 4')]});

/* ---- the lighter first weeks ---- */
const rampOf=(p,start,k)=>p&&p.ramp&&start&&k>=start?p.ramp[Math.floor(Math.round((keyDate(k)-keyDate(start))/864e5)/7)]||null:null;
const eased=(items,r)=>r?items.map((x,j)=>{const c=r.sets[Math.min(j,r.sets.length-1)];return x[1]>c?[x[0],c,...x.slice(2)]:x}):items;
/* which of your training days a light week uses, counted from the weekday you started on. With five days or fewer there is nothing to build up to */
const rampDays=(days,r,start)=>{if(!r||!r.on||days.length<6)return days;const s=(keyDate(start).getDay()+6)%7,o=[...days].sort((a,b)=>(a-s+7)%7-(b-s+7)%7);return r.on.map(i=>o[i])};

/* ---- the walk after the weights ---- */
const isYoga=d=>!!(d&&d.yoga&&!(d.items||[]).length),hasWork=d=>d.items.length>0||isYoga(d);
const walkAfter=pds=>{for(const x of pds||[]){const p=planById(x.id),d=p&&p.days[x.day];if(d&&d.cardio)return d.cardio}return null};
const walkSvg='<i class="pl"><svg viewBox="0 0 24 24" style="width:28px;height:28px" aria-hidden="true"><path d="M3 20.500l16.500-4M19.500 16.500L17 6h-4"/></svg></i>';
const walkRow=c=>c?`<li><div class="row">${walkSvg}<div><b>${esc(cType(c[0])[1])}</b><small>${esc(c[2]||c[1]+' minutes')}, after the weights</small></div></div></li>`:'';
/* on the finished page: start the clock or add it in one tap. Gone as soon as any cardio of that day is logged */
function walkCard(w){const c=walkAfter(w.planDays);if(!c||cardioOn(dkey(w.start)).length)return '';const L=S.cardioLive;
 return `<div class="card"><h3>${L?`${esc(cType(L.type)[1])} is running`:`Now the ${esc(lc1(cType(c[0])[1]))}`}</h3><p class="sub">${esc(c[2]||c[1]+' minutes')}.</p><div class="pair">${L?'<button class="go" data-do="cardioStop">Stop and save</button>':`<button class="alt" data-do="walkGo:${c[0]}:${c[1]}">Time it live</button><button class="go" data-do="walkAdd:${c[0]}:${c[1]}">Add ${c[1]} min</button>`}</div></div>`}

/* ---- yoga: the guided stretch player, with its own list ---- */
const yogaMins=d=>Math.round(d.yoga.reduce((a,[id,s])=>a+s*(WU.moves[id]&&WU.moves[id].side?2:1),0)/60);
const dayMins=d=>isYoga(d)?yogaMins(d):estMins(d.items);
const yogaList=d=>`<ul>${d.yoga.filter(([id])=>WU.moves[id]).map(([id,s])=>{const m=WU.moves[id];return `<li><div class="row"><div><b>${esc(m.n)}</b><small>${esc(m.how)}</small></div><span class="r">${s>=60&&s%60===0?s/60+' min':s+' s'}${m.side?' a side':''}</span></div></li>`}).join('')}</ul>`;
/* where you stopped, so closing the app halfway doesn't start it over. Kept on this phone for today only */
const yo=()=>{const y=U.yo;return y&&y.k===todayKey()?y:null};
const yoSave=()=>{U.yo={k:todayKey(),i:WP.i,left:WP.left,el:WP.el,pd:WP.pd};keepUI()};
function yogaGo(d){const pd=d.planDay||null,y=yo(),again=y&&JSON.stringify(y.pd)===JSON.stringify(pd)?y:null;wpStop();
 Object.assign(WP,{kind:'y',ctx:null,pd,steps:d.yoga.filter(([id])=>WU.moves[id]).flatMap(([id,s])=>WU.moves[id].side?[{id,side:1,s},{id,side:2,s}]:[{id,side:0,s}]),i:0,el:0,run:true,said:{},last:performance.now()});
 if(again&&WP.steps[again.i])Object.assign(WP,{i:again.i,el:again.el||0});WP.left=again&&WP.steps[again.i]?again.left:WP.steps[0].s;
 ensureAC();loadVoice(S.vname);wake(true);wpIntro();WP.t=setInterval(wpTick,200);
 sheet('Yoga',`${wpBody()}<button class="link" data-do="yogaEnd">Finish here</button>`);wpDraw();yoSave()}
/* saved like a workout: the plan moves on, the day counts as trained, and it can be removed again */
function yogaSave(mins,pd){const now=Date.now(),start=Math.max(now-mins*6e4,keyDate(todayKey()).getTime()),w={start,end:Math.max(now,start+6e4),name:'Yoga',items:[],planDays:pd?[pd]:[],yoga:{mins}};
 while(S.workouts.some(x=>x.start===w.start))w.start++;S.workouts=[w,...S.workouts].sort((a,b)=>b.start-a.start);const p=pd&&S.plan&&S.plan.id===pd.id&&planById(pd.id);if(p)S.plan.next=(pd.day+1)%p.days.length;
 wpStop();U.yo=null;U.again=false;rebuildPB();save();keepUI();wake(false);sfx('done');setTimeout(()=>speak('wdone','info'),500);U.fresh=true;hide();go('today',1);U.fresh=false;requestAnimationFrame(()=>requestAnimationFrame(()=>all('.after').forEach(a=>a.style.opacity=1)))}
let ym=45;
const yogaOwn=()=>sheet('Your own yoga',`<p class="sub">A class or a video counts just as much. How long was it?</p><div class="row"><div>${ym} minutes</div>${stp('ym:-5','ym:5','minutes')}</div><div class="pair"><button class="go" data-do="yogaAdd">Save ${ym} min</button></div>`);
function yogaReady(d){const y=yo(),on=y&&(y.i||y.el>5);
 $('#p-today').innerHTML=`<div class="bar"><span></span><b></b><button data-do="otherDay">Change</button></div><div class="studio"><div class="top" style="padding-top:64px"><h1>${esc(d.name)}</h1><p class="sub big17">About ${yogaMins(d)} slow minutes for your ${esc(d.focus?d.focus.toLowerCase().replace(' & ',' and '):'whole body')}. The voice takes you through it.</p></div><div class="rest1"><img src="${A('mat')}" alt=""></div></div><div class="sec" style="padding-top:22px"><h2>The moves</h2>${yogaList(d)}</div>`;
 act(`<button class="alt" data-do="yogaOwn">I did my own</button><button class="go" data-do="start">${on?'Carry on':'Start yoga'}</button>`)}
function yogaDone(w){const pl=weekPlates(U.fresh),cd=cardioOn(todayKey());
 $('#p-today').innerHTML=`<div class="studio"><div class="top"><h1>${esc(doneName(wTitle(w)))}</h1><p class="sub big17">${many(w.yoga.mins,'minute')} on the mat.${esc(msTxt(msIn(w)))}</p></div>${weekBar(pl)}</div>
 <div class="sec"><ul class="group">${kitRow('cardio','Add cardio',cd.length?cd.reduce((a,c)=>a+c.mins,0)+' min':'')}${kitRow('again','Train something else')}</ul><div class="caps"><button class="cap" data-do="rmWhole:${w.start}">Remove</button></div></div>`;
 act('<button class="go" data-do="tab:plan">See my week</button>')}
/* what a finished workout came to, in a few words */
const doneLine=w=>w.yoga?`${many(w.yoga.mins,'minute')} of yoga`:`${many(w.items.reduce((a,x)=>a+x.sets.length,0),'set')} in ${many(Math.max(1,Math.round((w.end-w.start)/6e4)),'minute')}${vol(w)?`, ${Math.round(show(vol(w))).toLocaleString('en')} ${S.unit} lifted`:''}`;
