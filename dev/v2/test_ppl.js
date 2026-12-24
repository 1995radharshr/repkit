// New push pull legs plan: old 6 Day history stays, plan shows 6 days, weights prefill, step-up hint follows the plan's step.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const day=864e5,now=Date.now();
const set=(w,r,t)=>({w,u:'kg',r,t});
const stored={v:4,unit:'kg',goal:'muscle',custom:[],t3:{},vname:'female',vmode:'count',down:false,plans:[],plan:{id:'six',next:1},body:{h:175,log:[]},streaks:[],name:'T',
 cfg:{sets:3,reps:10,restSet:75,restEx:180,smart:false,stepGoal:8000,wu:false,sfx:false},
 workouts:[{start:now-3*day,end:now-3*day+3e6,name:'Pull A',items:[{ex:'pullup',sets:[{r:7,t:now-3*day},{r:7,t:now-3*day+1},{r:7,t:now-3*day+2}],target:3},{ex:'facepull',sets:[set(20,12,now-3*day+3)]}]},
   {start:now-2*day,end:now-2*day+3e6,name:'Pull B',items:[{ex:'latpd',sets:[set(45.5,12,now-2*day),set(45.5,12,now-2*day+1),set(45.5,12,now-2*day+2)],target:3}]}],
 sched:[],cardio:[],steps:{}};
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e)));
let html=fs.readFileSync(process.argv[2],'utf8');const i=html.lastIndexOf('}',html.lastIndexOf('</script>'));
html=html.slice(0,i)+';window.__T={S:()=>S,act,view,openSheet,closeAll,allEx,PLANS,UI,exBy};'+html.slice(i);
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/#home',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.localStorage.setItem('repkit',JSON.stringify(stored));w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.HTMLElement.prototype.scrollIntoView=function(){};w.scrollTo=()=>{};w.scrollBy=()=>{};w.speechSynthesis={cancel(){},speak(){},getVoices(){return[]}};w.fetch=()=>Promise.reject('offline')}});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
setTimeout(()=>{const b=dom.window.__T,w=dom.window,d=w.document,$=s=>d.querySelector(s);
 const six=b.PLANS.find(p=>p.id==='six');
 ok(six.days.map(x=>x.name).join(',')==='Push,Pull,Legs,Push,Pull,Legs','plan days: '+six.days.map(x=>x.name).join(','));
 ok(six.days.every(dd=>dd.items.every(([id])=>b.exBy(id)&&b.exBy(id).id===id)),'every plan exercise is in the library');
 ok(!!b.exBy('hangknee')&&b.exBy('hangknee').name==='Hanging knee raise','hanging knee raise added');
 ok(b.S().workouts.length===2&&b.S().workouts[0].name==='Pull A','old 6 Day workouts still in history');
 w.location.hash='#home';b.view();
 ok(/Pull/.test($('main').textContent)&&/Lat pulldown/.test($('main').textContent),'Today shows the Pull day');
 $('.ov-dock .btnp').click();const A=b.S().active;
 ok(A&&A.items.length===9,'Pull day starts with 9 exercises ('+(A&&A.items.length)+')');
 const idx=id=>A.items.findIndex(x=>x.ex===id);
 b.act.focus({i:String(idx('cablerow'))});ok($('#sw'+idx('cablerow')+'_0').value==='36.1','seated row prefilled with plan start 36.1: '+$('#sw'+idx('cablerow')+'_0').value);
 b.act.tolist();b.act.focus({i:String(idx('latpd'))});ok($('#sw'+idx('latpd')+'_0').value==='50','lat pulldown: hit 12 on every set at 45.5, next step 50: '+$('#sw'+idx('latpd')+'_0').value);
 ok(/Try 50 kg/.test(($('.xt-hint')||{}).textContent||''),'hint says Try 50 kg: '+(($('.xt-hint')||{}).textContent));
 b.act.tolist();b.act.focus({i:String(idx('pullup'))});ok($('#sr'+idx('pullup')+'_0').value==='8','pull-ups: hit 7 every set, hint 8 reps: '+$('#sr'+idx('pullup')+'_0').value);
 b.act.tolist();b.act.focus({i:String(idx('preacher'))});ok($('#sw'+idx('preacher')+'_0').value==='17.5','preacher prefilled 17.5');
 b.openSheet({t:'plan',id:'six'});ok(/Sunday rest/.test(d.body.textContent)&&/incline walk/.test(d.body.textContent),'plan sheet explains schedule and walk');b.closeAll();
 b.openSheet({t:'ex',id:'hangknee'});ok(/Knees to chest|Bring both knees/.test(d.body.textContent),'knee raise page opens');b.closeAll();
 console.log('errors',errs.filter(e=>!/scrollTo|not implemented/i.test(e)));process.exit(process.exitCode||0)},1500);
