// Auto progression rules and the Settings switch.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const day=864e5,now=Date.now();
const S0=(workouts,cfg={})=>({v:4,unit:'kg',goal:'muscle',custom:[],t3:{},vname:'female',vmode:'count',plans:[],plan:{id:'six',next:1},body:{h:175,log:[]},streaks:[],name:'T',
 cfg:Object.assign({sets:3,reps:10,restSet:75,restEx:180,smart:false,stepGoal:8000,wu:false,sfx:false},cfg),workouts,sched:[],cardio:[],steps:{}});
const W=(ago,ex,sets)=>({start:now-ago*day,end:now-ago*day+3e6,items:[{ex,sets:sets.map((s,i)=>Object.assign({t:now-ago*day+i},s.w?{u:'kg'}:{},s)),target:sets.length}]});
function load(st){const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e)));
 let html=fs.readFileSync(process.argv[2],'utf8');const i=html.lastIndexOf('}',html.lastIndexOf('</script>'));
 html=html.slice(0,i)+';window.__T={S:()=>S,act,view,nextHint,targetTxt,PLANS,UI};'+html.slice(i);
 return new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/#home',pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){w.localStorage.setItem('repkit',JSON.stringify(st));w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.HTMLElement.prototype.scrollIntoView=function(){};w.scrollTo=()=>{};w.scrollBy=()=>{};w.speechSynthesis={cancel(){},speak(){},getVoices(){return[]}};w.fetch=()=>Promise.reject('offline')}})}
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
const it={ex:'latpd',rng:'10–12',reps:12,step:4.5};
const cases=[
 ['top of range on every set: one step heavier, back to 10',[W(1,'latpd',[{w:45.5,r:12},{w:45.5,r:12},{w:45.5,r:12}])],{},h=>h&&h.w===50&&h.r===10],
 ['inside the range: same weight, one more rep',[W(1,'latpd',[{w:45.5,r:11},{w:45.5,r:10},{w:45.5,r:10}])],{},h=>h&&h.w===45.5&&h.r===11],
 ['under the range once: hold the weight',[W(1,'latpd',[{w:50,r:10},{w:50,r:9},{w:50,r:8}]),W(4,'latpd',[{w:45.5,r:12},{w:45.5,r:12}])],{},h=>h&&h.w===50&&h.r===10],
 ['under the range twice at that weight: one step lighter',[W(1,'latpd',[{w:50,r:9},{w:50,r:8}]),W(4,'latpd',[{w:50,r:9},{w:50,r:8}])],{},h=>h&&h.w===45.5&&h.r===10],
 ['one set only: repeat last time',[W(1,'latpd',[{w:45.5,r:12}])],{},h=>h===null],
 ['switched off: no target',[W(1,'latpd',[{w:45.5,r:12},{w:45.5,r:12}])],{prog:false},h=>h===null]];
let k=0;const next=()=>{if(k>=cases.length)return more();const [m,wk,cfg,f]=cases[k++];const d=load(S0(wk,cfg));
 setTimeout(()=>{const h=d.window.__T.nextHint(it);ok(f(h),m+': '+JSON.stringify(h));next()},900)};
function more(){const d=load(S0([W(1,'plank',[{s:30},{s:32},{s:30}]),W(2,'pullup',[{r:7},{r:7},{r:7}]),W(3,'latpd',[{w:45.5,r:12},{w:45.5,r:12},{w:45.5,r:12}])]));
 setTimeout(()=>{const b=d.window.__T,doc=d.window.document;
  const hp=b.nextHint({ex:'plank',rng:'30 s',reps:30});ok(hp&&hp.r===35,'hold: 30 s on every set, next 35 s: '+JSON.stringify(hp));
  const hb=b.nextHint({ex:'pullup',rng:'7',reps:7});ok(hb&&hb.r===8&&hb.w==null,'bodyweight: 7 on every set, next 8 reps: '+JSON.stringify(hb));
  b.view();ok(/Next 50 kg × 10/.test(doc.querySelector('main').textContent),'Today list shows Next 50 kg × 10 for lat pulldown');
  ok(/Next 8 reps/.test(doc.querySelector('main').textContent),'Today list shows Next 8 reps for pull-ups');
  ok(/Start 36\.1 kg/.test(doc.querySelector('main').textContent),'Today list shows the plan start weight for a new exercise');
  d.window.location.hash='#profile';b.view();const t=doc.querySelector('[data-cf="prog"]');ok(t&&t.checked,'Settings has Auto progression, on by default');
  t.click();ok(b.S().cfg.prog===false,'turning it off is saved');
  ok(JSON.parse(d.window.localStorage.getItem('repkit')).cfg.prog===false,'and kept in saved data');
  process.exit(process.exitCode||0)},1200)}
next();
