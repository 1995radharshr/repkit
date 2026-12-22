// Rebuild test: the same saved state is read identically by the original 6 Day preview and the rebuild,
// every screen renders, and the one-tap logging flow works (log, superset hand-off, fix a set, PB moment, finish).
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const day=864e5,now=Date.now();
const stored={v:4,unit:'kg',goal:'muscle',custom:[{id:'c1',name:'My band press',kind:'reps',part:'Chest',custom:true}],t3:{},vname:'female',vmode:'count',down:false,
 plans:[{id:'p1',name:'Mine',days:[{name:'Day 1',items:[['bench',3,8],['c1',3,12]]}]}],plan:{id:'six',next:1},body:{h:175,log:[{d:now-3*day,kg:88}]},
 streaks:[{id:'s1',name:'3 days a week',type:'weekly',n:3,part:'Any'}],name:'Test',cfg:{sets:3,reps:10,restSet:75,restEx:180,smart:false,stepGoal:8000,wu:true,sfx:false},
 workouts:[{start:now-day,end:now-day+3e6,name:'Pull A',items:[{ex:'pullup',sets:[{r:7,t:now-day},{r:6,t:now-day+1}],target:3},{ex:'facepull',sets:[{w:20,u:'kg',r:12,t:now-day+2}]}]},
   {start:now-8*day,end:now-8*day+2e6,items:[{ex:'incdb',sets:[{w:18,u:'kg',r:10,t:now-8*day}]},{ex:'plank',sets:[{s:45,t:now-8*day+5}]}]}],
 active:{start:now-6e5,name:'Pull A',items:[{ex:'pullup',g:'A1',rng:'6–10',note:'Full hang',rest:null,sets:[{r:8,t:now-5e5}],target:3},{ex:'facepull',g:'A2',rest:60,sets:[],target:3},{ex:'plank',g:'C',rest:30,sets:[],target:2}],wuDone:{w:true}},
 sched:[{id:'w1',date:new Date(now+day).toISOString().slice(0,10),name:'Legs & Core A',items:[['hack',3,8]],planDay:{id:'six',day:2},block:'b1',blockName:'6 Day'}],
 cardio:[{t:now-day,type:'walk',mins:30,km:2.5}],steps:{}};
function load(file,st){const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e)));vc.on('error',e=>errs.push(String(e)));
  let html=fs.readFileSync(file,'utf8');const i=html.lastIndexOf('}',html.lastIndexOf('</script>'));
  html=html.slice(0,i)+';window.__T={S:()=>S,act,view,openSheet,closeAll,allEx,PLANS,UI,PB};'+html.slice(i);
  const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/#home',pretendToBeVisual:true,virtualConsole:vc,
    beforeParse(w){w.localStorage.setItem('repkit',JSON.stringify(st||stored));w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.HTMLElement.prototype.scrollIntoView=function(){};w.scrollTo=()=>{};w.speechSynthesis={cancel(){},speak(){},getVoices(){return[]}};w.fetch=()=>Promise.reject('offline')}});
  return {dom,errs}}
const A=load(process.argv[2]),B=load(process.argv[3]);
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
setTimeout(()=>{const a=A.dom.window.__T,b=B.dom.window.__T,w=B.dom.window,d=w.document,$=s=>d.querySelector(s);
  ok(JSON.stringify(a.S())===JSON.stringify(b.S()),'saved data is read exactly the same as the original preview');
  let n=0;for(const tab of ['home','library','profile']){w.location.hash='#'+tab;b.view();n++}
  w.location.hash='#library';for(const sub of ['plans','mine','wu','ex']){b.act.lsub({k:sub});n++}
  for(const p of b.PLANS){b.openSheet({t:'plan',id:p.id});n++}b.closeAll();
  let ex=0;for(const e of b.allEx()){b.openSheet({t:'ex',id:e.id});ex++;b.closeAll()}
  w.location.hash='#home';b.view();
  ok(!!$('.ss-go')&&$('.ss-go').dataset.i==='1','session page first; Continue points at the superset partner with fewer sets ('+($('.ss-go')||{dataset:{}}).dataset.i+')');
  ok(d.querySelectorAll('.ov-ex').length===3&&/Superset A/.test($('main').textContent),'session list shows every exercise and the superset pair');
  b.act.focus({i:'1'});ok(!!$('.xe-hero')&&/face pull/i.test($('.xe-t h2').textContent),'tap drills into the exercise page');
  ok($('#sw1_0').value==='20','weight prefilled from last time: '+$('#sw1_0').value);
  ok($('#sr1_0').value==='12','reps prefilled from last time: '+$('#sr1_0').value);
  ok(/20 × 12/.test($('.xt-r.cur .xt-p').textContent),'last time shown beside the set');
  $('#sw1_0').value='22.5';$('#sw1_0').dispatchEvent(new w.Event('input',{bubbles:true}));
  b.act.check({i:'1',k:'0'});const S=b.S();ok(S.active.items[1].sets[0].w===22.5&&S.active.items[1].sets[0].r===12,'one tap on the tick logged 22.5 × 12');
  ok(b.UI.cur===0&&/pull-up/i.test($('.xe-t h2').textContent),'after A2, round 2 goes straight to A1 ('+b.UI.cur+')');
  ok(!!$('#pbpop.on'),'heavier face pull triggers the personal best moment');
  b.act.tolist();ok(!!$('.ss-go'),'back button returns to the session page');
  b.act.focus({i:'1'});ok(/\+2\.5 kg on last time/.test($('.xt-gain').textContent),'set row says +2.5 kg on last time');
  ok(!!$('.xt-r.done.pb .xt-n svg'),'the record set shows the trophy icon');
  b.UI.menu={i:1,k:0};b.act.sfix();ok(S.active.items[1].sets.length===0&&$('#sw1_0').value==='22.5','change numbers puts the set back to edit');
  b.act.check({i:'1',k:'0'});
  b.act.addset({i:'1'});ok(S.active.items[1].target===4,'+ Add set adds a row');S.active.items[1].target=3;
  for(let g=0;g<30;g++){const go=$('.xt-ok.go');if(go){b.act.check({i:go.dataset.i,k:go.dataset.k});continue}const c=$('.ss-go');if(!c)break;b.act.focus({i:c.dataset.i})}
  ok(/All sets done/.test($('main').textContent),'all sets done card shows');
  ok(d.querySelectorAll('.ov-ex.full').length===3,'every exercise is ticked on the session page');
  b.act.finish();ok(!S.active&&S.workouts.length===3,'finish banks the workout');ok(/Workout complete|new record/.test($('#sbody').textContent),'summary shows the header');
  b.closeAll();w.location.hash='#home';b.view();ok(/Done today/.test($('main').textContent),'Today after training says Done today');
  ok(!/\bPB\b/.test($('main').textContent),'no "PB" label on Today');
  w.location.hash='#profile';b.view();ok(!!$('.ov-ring')&&!!$('.cal'),'Progress shows the week ring and calendar');ok(!/\bPB\b/.test($('main').textContent),'no "PB" label on Progress');
  S.active=null;b.UI.cur=null;
  // round trip: the original preview reads what the rebuild saved
  const saved=w.localStorage.getItem('repkit');const C=load(process.argv[2],JSON.parse(saved));
  setTimeout(()=>{ok(C.dom.window.__T.S().workouts.length===3,'original preview reads the rebuild\'s saved data');
    console.log('screens',n,'exercise pages',ex);
    console.log('errors original',A.errs.length,'rebuild',B.errs.filter(e=>!/scrollTo|not implemented/i.test(e)));process.exit(process.exitCode||0)},1200)},1500);
