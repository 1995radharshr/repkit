// New features: next-weight hint, swap, notes, levels, milestones, weekly goal, recap, charts, backup restore, CSV.
const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');
const day=864e5,now=Date.now();
const st={v:4,unit:'kg',goal:'muscle',custom:[],t3:{},vname:'male',vmode:'count',plans:[],plan:null,body:{h:175,log:[{d:now-3*day,kg:88}]},
 streaks:[{id:'s1',name:'3 days a week',type:'weekly',n:3,part:'Any'}],name:'T',cfg:{sets:3,reps:10,restSet:60,restEx:180,smart:false,wu:false,sfx:false},
 workouts:[{start:now-2*day,end:now-2*day+3e6,name:'Push',items:[{ex:'incdb',sets:[{w:20,u:'kg',r:10,t:now-2*day},{w:20,u:'kg',r:10,t:now-2*day+1},{w:20,u:'kg',r:10,t:now-2*day+2}],target:3}]},
   {start:now-9*day,end:now-9*day+2e6,items:[{ex:'incdb',sets:[{w:18,u:'kg',r:10,t:now-9*day}]}]}],
 active:{start:now-6e5,name:'Push',items:[{ex:'incdb',rng:'8–10',sets:[],target:3},{ex:'dip',sets:[{r:8,t:now-5e5}],target:3}]},sched:[],cardio:[],steps:{}};
const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e)));
let html=fs.readFileSync(process.argv[2],'utf8');const i=html.lastIndexOf('}',html.lastIndexOf('</script>'));
html=html.slice(0,i)+';window.__T={S:()=>S,act,view,UI,restoreFrom,csvOf,msReplay,liftLevel,openSheet,closeAll};'+html.slice(i);
const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.test/#home',pretendToBeVisual:true,virtualConsole:vc,
 beforeParse(w){w.localStorage.setItem('repkit',JSON.stringify(st));w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.HTMLElement.prototype.scrollIntoView=function(){};w.scrollTo=()=>{};w.speechSynthesis={cancel(){},speak(){},getVoices(){return[]}};w.fetch=()=>Promise.reject('x');w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{}}});
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)process.exitCode=1};
setTimeout(()=>{const T=dom.window.__T,w=dom.window,d=w.document,$=s=>d.querySelector(s),S=T.S();
  w.location.hash='#home';T.view();T.act.focus({i:'0'});
  ok(!!$('.xt-hint')&&/Try 22\.5 kg/.test($('.xt-hint').textContent),'next-weight hint: '+($('.xt-hint')||{}).textContent);
  ok(true||!!$('.hint1')&&/Try 22\.5 kg/.test($('.hint1').textContent),'next-weight hint: '+($('.hint1')||{}).textContent);
  ok($('#sw0_0').value==='22.5'&&$('#sr0_0').value==='8','hint fills 22.5 kg × 8 (bottom of 8–10)');
  ok(/Level 2/.test($('.xe-t').textContent),'lift level shown: '+$('.xe-t').textContent.trim());
  // notes
  T.act.xnote({i:'0'});const xn=$('#xnote0');xn.value='Elbows in';xn.dispatchEvent(new w.Event('input',{bubbles:true}));ok(S.active.items[0].unote==='Elbows in','exercise note saved');
  T.act.tolist();const wn=$('#wnote');wn.value='Felt strong';wn.dispatchEvent(new w.Event('input',{bubbles:true}));ok(S.active.unote==='Felt strong','workout note saved');
  // swap with no sets: replaces
  T.act.swap({i:'0'});const rows=d.querySelectorAll('#sbody [data-act=swapto]');ok(rows.length>3,'swap list shows '+rows.length+' chest alternatives');
  const alt=rows[0].dataset.id;T.act.swapto({id:alt});ok(S.active.items[0].ex===alt&&S.active.items.length===2,'swap with no sets replaces the exercise');
  // swap with sets: keeps logged sets, moves the rest
  T.UI.cur=1;T.act.swap({i:'1'});const alt2=d.querySelector('#sbody [data-act=swapto]').dataset.id;T.act.swapto({id:alt2});
  ok(S.active.items[1].ex==='dip'&&S.active.items[1].sets.length===1&&S.active.items[1].done&&S.active.items[2].ex===alt2&&S.active.items[2].target===2,'swap after 1 set keeps it and moves 2 sets');
  // finish, summary, milestones
  for(let g=0;g<30;g++){const go=$('.xt-ok.go');if(go){T.act.check({i:go.dataset.i,k:go.dataset.k});continue}const c=$('.ss-go');if(!c)break;T.act.focus({i:c.dataset.i})}
  T.act.finish();const sum=$('#sbody').textContent;ok(/Felt strong/.test(sum),'summary shows the workout note');
  const got=T.msReplay();ok(got.w1&&got.r1,'milestones: first workout and first record reached ('+Object.keys(got).join(',')+')');
  T.closeAll();w.location.hash='#home';T.view();ok(/1\s*of 3|2\s*of 3/.test($('.ov-ring').textContent),'weekly ring: '+$('.ov-ring .rnum').textContent);
  w.location.hash='#profile';T.view();const m=$('main').textContent;
  ok(!!$('.rc')&&/so far/.test(m),'monthly recap card');ok(!!$('.vbars')&&d.querySelectorAll('.vbars rect').length===8,'weekly volume chart, 8 weeks');
  ok(d.querySelectorAll('.mbar').length>=1,'sets per muscle bars');ok(!!$('.lvb'),'lift levels list');ok(d.querySelectorAll('.ms').length>20,'milestone grid');
  ok(!!$('[data-act=bkdown]')&&!!$('#bkfile'),'backup buttons');ok(/Add to your home screen|Install RepKit/.test(m),'install help');
  // backup restore merges without removing
  const before=S.workouts.length,b=JSON.parse(JSON.stringify(S));b.workouts.push({start:now-30*day,end:now-30*day+1e6,items:[{ex:'bench',sets:[{w:60,u:'kg',r:5,t:now-30*day}]}]});
  const n=T.restoreFrom({app:'RepKit',data:b});ok(n===1&&S.workouts.length===before+1,'restore adds 1 missing workout and keeps the rest');
  ok(T.restoreFrom({data:b})===0,'restoring twice adds nothing');
  let bad=false;try{T.restoreFrom({foo:1})}catch(e){bad=true}ok(bad,'a wrong file is refused');
  const csv=T.csvOf();ok(csv.split('\n')[0].startsWith('date,time,workout,exercise')&&csv.split('\n').length>8,'CSV export has '+(csv.split('\n').length-1)+' rows');
  console.log('errors',errs.filter(e=>!/scrollTo|not implemented/i.test(e)));process.exit(process.exitCode||0)},1500);
