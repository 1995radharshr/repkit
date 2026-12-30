/* ===== Shared parts: motion, number wheels and the photographed equipment (same as the approved mock-up) ===== */
const $$=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,app=$('.app');
const A=k=>`gear/${k}.webp`;                                   // every picture is its own small file, kept on the phone after the first visit
const num=k=>+(+k).toFixed(2),many=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const star='<svg class="star" viewBox="0 0 24 24" role="img" aria-label="Your best"><path d="M12 1.800c.5 0 .8.300 1 .7l2.500 5.600 6 .7c1 .1 1.300 1.200.6 1.900l-4.500 4.100 1.200 6c.2.900-.7 1.600-1.500 1.100L12 18.900l-5.300 3c-.8.500-1.700-.2-1.500-1.100l1.200-6-4.500-4.100c-.7-.7-.4-1.800.6-1.900l6-.7L11 2.500c.2-.4.500-.7 1-.7z"/></svg>';
/* the two stars beside a set: black is your best, red is a set taken to failure. Same shape, so each also has its own spoken name.
   `ss` can be one set or a whole exercise's sets */
const failed=s=>s.type==='f'||!!s.f,redStar=star.replace('class="star"','class="star f"').replace('Your best','Taken to failure');
const marks=(id,ss)=>{const h=(ss.some(s=>isPB(id,s))?star:'')+(ss.some(failed)?redStar:'');return h&&`<span class="mk">${h}</span>`};
/* the line that explains the stars, naming only the ones on the page */
const starKey=items=>{const b=items.some(x=>x.sets.some(s=>isPB(x.ex,s))),f=items.some(x=>x.sets.some(failed));return b&&f?'Black star: a new best. Red star: taken to failure.':b?'A black star marks a new best.':f?'A red star marks a set taken to failure.':''};
const chev='<svg class="chev" viewBox="0 0 8 14" aria-hidden="true"><path d="M1.200 1.200L6.800 7l-5.600 5.800"/></svg>';
const play_='<svg class="how" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.500"/><path d="M9.800 8v8l6.400-4z"/></svg>';
const updown='<svg viewBox="0 0 11 16" aria-hidden="true"><path d="M2 5.500l3.500-3.500L9 5.500M2 10.500L5.500 14 9 10.500"/></svg>',tick_='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 8.500l3.500 3.700 7.500-8.700"/></svg>';
const minus_='<svg viewBox="0 0 18 18"><path d="M2.500 9h13"/></svg>',plus_='<svg viewBox="0 0 18 18"><path d="M2.500 9h13M9 2.500v13"/></svg>';
/* everything on screen right now that is not saved training data */
const UI={cur:null,gnote:''};   // the two screen notes the engine reads: which exercise you are on, and a sign-in message
const U={tab:'today',w:0,v:0,rest:null,said:'',last:null,lift:null,again:false,fresh:false,month:null,off:0,per:5,grid:[],addW:false,ob:false};

/* ---- springs: always start from where the thing is, keep the finger's speed, can be stopped any time ----
   damping 1 settles without a bounce; response is roughly how many seconds it takes to get there */
function spring({from,to,v=0,damping=1,response=.38,eps=.1,step,end}){if(calm){step(to);end?.();return{stop(){return[to,0]}}}
 let x=from,last=performance.now(),id;const w=2*Math.PI/response,c=2*damping*w,k=w*w;
 const f=t=>{let d=Math.min(.05,Math.max(0,t-last)/1e3);last=t;while(d>0){const h=Math.min(d,.002);v+=(-k*(x-to)-c*v)*h;x+=v*h;d-=h}
  if(Math.abs(x-to)<eps&&Math.abs(v)<40*eps){step(to);end?.();return}step(x);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return{stop(){cancelAnimationFrame(id);return[x,v]}}}
const rubber=(o,dim,c=.55)=>o*dim*c/(dim+c*Math.abs(o)),project=(v,r=.998)=>v/1e3*r/(1-r);
const speed=()=>{const h=[];return{add(y){h.push([performance.now(),y]);if(h.length>6)h.shift()},get(){const a=h[0],b=h.at(-1);return h.length<2||performance.now()-b[0]>80||b[0]===a[0]?0:(b[1]-a[1])/(b[0]-a[0])*1e3}}};
function roll(e,t,up){if(!e||e.textContent===String(t))return;e.textContent=t;if(!calm)e.animate([{transform:`translateY(${up?.32:-.32}em)`,opacity:0,filter:'blur(5px)'},{transform:'none',opacity:1,filter:'none'}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'})}

/* ---- which piece of kit an exercise is done on ----
   t: stack (cables and machines), bar (anything with plates), db (dumbbells), kb, bw (no load)
   p: the picture used when there is no load; base: what the empty bar weighs */
function gearOf(ex,o={}){const q=(ex.equip||'').toLowerCase(),nt=o.note||'';
 if(isBW(ex)||ex.kind==='bw')return{t:'bw',p:/pull-up bar|rings/.test(q)?'pull':/dip bars|parallettes/.test(q)?'dip':/bench|box|step|chair|ghd/.test(q)?'bench':'mat'};
 if(/^cable/i.test(nt))return{t:'stack'};   // the plan says which of two ways: an exercise done with a dumbbell or a cable
 if(/kettlebell/.test(q)&&!/dumbbell/.test(q))return{t:'kb'};
 if(/per side/i.test(nt))return{t:'bar',base:0,side:1};
 if(/dumbbell|plate/.test(q)&&!/barbell/.test(q))return{t:'db'};
 if(/ez bar/.test(q)&&!/barbell/.test(q))return{t:'bar',base:10};
 if(/barbell/.test(q))return{t:'bar',base:20};
 if(/smith|t-bar|leg press|pendulum|belt squat/.test(q)||/hack squat/i.test(ex.name))return{t:'bar',base:0};
 if(/wrist roller/.test(q))return{t:'db'};
 return{t:'stack'}}
/* each lift gets the picture of the thing you will actually walk up to */
function icoOf(ex,o={}){const g=gearOf(ex,o),n=ex.name,q=(ex.equip||'').toLowerCase();
 if(g.t==='bw')return{pull:'ibw',dip:'idip',bench:'iflat',mat:'imat'}[g.p];
 if(g.t==='kb')return'ikb';if(g.t==='db')return'idb';
 if(g.t==='stack')return/pulldown/i.test(n)?'ilat':/cable|rope/.test(q)?'irope':'istack';
 return/bench press/i.test(n)?'ibench':/squat/i.test(n)?'isquat':'ibar'}
const ico=(ex,o)=>`<img src="${A(icoOf(ex,o))}" alt="" width="48" height="48">`;
/* "kg", "kg each", "kg a side" */
function unitOf(ex,o={}){const nt=o.note||'',q=(ex.equip||'').toLowerCase();
 return S.unit+(/per side/i.test(nt)?' a side':/per (dumbbell|hand)/i.test(nt)||/dumbbells|kettlebells/.test(q)&&!/barbell|plate/.test(q)?' each':'')}
const repsUnit=ex=>v=>(v===1?'rep':'reps')+(ex.sides==='each'?' a side':'');

/* ---- equipment, layered from separate pictures taken with one fixed camera ---- */
const LIFT=30,PH=20.01,IMG=(k,x,y,w,h,c='')=>`<img src="${A(k)}" alt="" width="${w}" height="${h}" style="left:${(x-w/2).toFixed(2)}px;top:${(y-h/2).toFixed(2)}px;width:${w}px;height:${h}px" class="${c}">`;
const PIN=[14,6.450],PSIZE=/*SIZES*/{},THICK={20:.452,15:.392,10:.342,5:.282,2.5:.222,1.25:.182},AX=[-32.140,7.310];
/* plates on one side of the bar, for a weight in the user's own unit */
function platesFor(w,g){const k=S.unit==='kg'?w:w*.45359;let s=Math.max(0,g.side?k:(k-(g.base||0))/2);s=Math.round(s/1.25)*1.25;const o=[];for(const p of [20,15,10,5,2.5,1.25])while(s>=p-1e-6&&o.length<6){o.push(p);s-=p}return o}
const plateAt=()=>Math.max(1,Math.min(16,Math.round((U.w-U.off)/U.per)));
/* how much one plate of the stack stands for: the machine's own step, doubled until the weight fits on 16 plates */
function setStack(step,w=U.w){let p=step;while(w/p>15.5)p*=2;U.per=p;U.off=w-Math.round(w/p)*p;if(Math.abs(U.off)<1e-6)U.off=0;U.blank=!(p===5&&!U.off&&S.unit==='kg')}
function rig(g,from=99){
 if(g.t==='stack'){const k=plateAt(),pl=(f,o)=>Array.from({length:16},(_,i)=>f(i+1)).join(''),b=U.blank,nm=(c,i)=>b?(c==='a'?(i===1?'sa1':'sa'):'s'+c):c+i;
  // every plate is there twice, once in the lifted block and once in the resting one; plates() shows the right half of each
  return `<div class="stack" role="slider" tabindex="0" aria-label="Weight, drag the pin"><div class="o">${IMG('base',0,16*PH+5.400,270,110)}
   <div class="g dn">${pl(i=>i<2?'':IMG(nm('h',i),0,(i-.5)*PH,184,60))}${pl(i=>i<3?'':IMG(nm('g',i),0,(i-.5)*PH,184,60))}</div>
   <div class="g gap" style="top:${k*PH}px">${IMG('gap',0,-37.860,184,100)}</div>
   <div class="g up" id="mv">${Array.from({length:16},(_,j)=>16-j).map(i=>IMG(nm('a',i),0,(i-.5)*PH,184,60)).join('')}${IMG('head',0,-86.500,184,230,'rods')}<div class="pinhit">${IMG('pin',PIN[0],PIN[1],76,76)}</div></div></div></div>`}
 if(g.t==='bar'){let T=0,h='',b=0;platesFor(U.w,g).forEach((p,i)=>{let n=`${b}-${p}`;if(!PSIZE[n])n=`0-${p}`;const [w,H]=PSIZE[n]||[200,200];h+=`<div class="g ${i>=from?'new':''}" style="left:${T*AX[0]}px;top:${T*AX[1]}px;${i>=from?`animation-delay:${(i-from)*60}ms`:''}">${IMG('b'+n,0,0,w,H)}</div>`;T+=THICK[p];b=p});
  return `<div class="gear bar_"><div class="o"><div class="shade"></div><div class="g" id="mv">${IMG('shaft',102.800,-23.400,260,130)}${h}<div class="g ${from<99?'slide':''}" style="left:${T*AX[0]-19.300}px;top:${T*AX[1]-.520}px">${IMG('end',0,0,110,84)}</div></div></div></div>`}
 if(g.t==='db'||g.t==='kb')return `<div class="gear"><img class="solo" src="${A(g.t)}" alt="" id="dbi" style="width:calc(250px*var(--k));right:-22px;bottom:6%;transform-origin:60% 90%;transform:scale(${dbs()})"></div>`;
 if(g.p==='pull')return `<div class="gear"><img class="solo" id="mv" src="${A('pull')}" alt="" style="width:calc(240px*var(--k));right:-44px;top:-10px"></div>`;
 return `<div class="gear"><img class="solo" src="${A(g.p)}" alt="" style="width:calc(${g.p==='dip'?250:236}px*var(--k));right:-24px;bottom:${g.p==='mat'?4:7}%"></div>`}
const dbs=()=>(.8+Math.min(kg(U.w,S.unit),40)*.005).toFixed(3);
/* show the right half of each plate in the stack */
function plates(){const k=plateAt(),s=$('.stack');if(!s)return;s.setAttribute('aria-valuenow',U.w);s.setAttribute('aria-valuetext',num(U.w)+' '+S.unit);
 [...$$('.up',s).querySelectorAll(':scope>img:not(.rods)')].forEach((e,j)=>e.hidden=16-j>k);
 const im=all('.dn img',s);im.forEach((e,j)=>{e.hidden=j<15?j+2!==k+1:j-15+3<=k+1});$$('.gap',s).style.top=k*PH+'px'}
let pinY=0,pinS=null;const pinAt=y=>{pinY=y;const p=$('.pinhit');if(p)p.style.transform=`translateY(${y}px)`},pinHome=()=>(plateAt()-.5)*PH;
/* lift the thing by y pixels */
const move=y=>{const m=$('#mv');if(!m)return;m.style.transform=y?`translateY(${-y}px)`:'';const s=$('.shade');if(s)s.style.opacity=1-y/LIFT*.6};

/* ---- number wheels: spin with a finger, or tap the number above or below; tap the big one to type it ---- */
const wheels={};
function wheel(k,label,vals,i,unit,set,type){const ty=type&&/weight/i.test(label);   // every weight can be typed, and the pencil beside it says so. A long number gets its unit on two small lines to make room
 const w=wheels[k]={vals,pos:i,at:i,s:null,unit,set,type,label};
 w.place=p=>{w.pos=p;const e=$('#w-'+k);if(!e)return;const g=e.clientHeight*.36;all('.wi',e).forEach((n,j)=>{const i=Math.round(p)+j-2,d=i-p,a=Math.min(1,Math.abs(d)),v=vals[i],t=v===undefined?'':typeof v==='number'?String(num(v)):v,sp=n.firstChild,u=n.lastChild;const ut=v===undefined?'':unit(v);if(n.u!==ut||sp.textContent!==t){sp.textContent=t;u.textContent=n.u=ut;if(ty){n.classList.remove('lg','xl');if(n.offsetWidth>e.clientWidth-8){n.classList.add('lg');u.textContent=ut.replace(' ','\n');if(n.offsetWidth>e.clientWidth-8)n.classList.add('xl')}}}
  const y=Math.sign(d)*(a*g+Math.max(0,Math.abs(d)-1)*g*.45);n.style.transform=`translateY(${y.toFixed(2)}px) scale(${(1-.6*a).toFixed(4)})`;n.style.opacity=Math.max(0,Math.abs(d)>1?.34*(2-Math.abs(d)):1-.66*a);n.style.color=a>.5?'var(--ink2)':'';u.style.opacity=Math.max(0,1-a*3)})};
 w.go=(i,v=0,soft)=>{i=Math.max(0,Math.min(vals.length-1,i));if(w.s)[,v]=w.s.stop();w.aim=i;const e=$('#w-'+k);if(e){e.setAttribute('aria-valuenow',numT(vals[i]));e.setAttribute('aria-valuetext',numT(vals[i])+' '+unit(vals[i]))}w.s=spring({from:w.pos,to:i,v,damping:soft?.86:1,response:.32,eps:.002,step:w.place,end(){w.s=null}})};
 w.aim=i;
 return `<div class="wh${ty?' ty':''}" id="w-${k}" data-w="${k}" role="spinbutton" tabindex="0" aria-label="${label}" aria-valuenow="${numT(vals[i])}" aria-valuetext="${numT(vals[i])} ${unit(vals[i])}">${'<span class="wi"><span></span><em></em></span>'.repeat(5)}<button data-do="spin:${k}:-1" tabindex="-1" aria-label="Less ${label.toLowerCase()}"></button>${type?`<button class="mid" data-do="type:${k}" tabindex="-1" aria-label="Type the ${label.toLowerCase()}"></button>`:''}<button data-do="spin:${k}:1" tabindex="-1" aria-label="More ${label.toLowerCase()}"></button></div>`}
const placeWheels=()=>{for(const k in wheels)wheels[k].place(wheels[k].aim)};
/* a wheel can also hold words, like a range of reps */
const numT=v=>typeof v==='number'?num(v):v;
const nearIdx=(vals,v)=>vals.reduce((b,x,i)=>Math.abs(x-v)<Math.abs(vals[b]-v)?i:b,0);
/* the weights the wheel offers: the lift's own step, lined up with the weight you are on */
function gridFor(w,step,min=0){let lo=w-Math.floor((w-min)/step+1e-9)*step;if(lo<=0&&!min)lo=step;const top=Math.max(w*2.2,step*60),o=[];for(let v=lo;v<=top+1e-6;v+=step)o.push(Math.round(v*100)/100);return o}
const stp=(a,b,l)=>`<div class="stp"><button data-do="${a}" aria-label="Less ${l}">${minus_}</button><button data-do="${b}" aria-label="More ${l}">${plus_}</button></div>`;

/* ---- the week as plates on one bar, one for each day: black is done, red is today, grey is still to come, faint is rest ---- */
const WK_=[44.363,6.0046];
function weekBar(list){const n=Math.max(1,list.length),x0=196.5-(n-1)*WK_[0]/2+(n>6?-6:0),y0=100-(n-1)*WK_[1]/2,P=list.map((_,i)=>[x0+i*WK_[0],y0+i*WK_[1]]);
 return `<div class="week"><div class="wk">${P.map(p=>IMG('wshadow',p[0],p[1],240,150)).join('')}${IMG('wstart',x0-36.4,y0-4.93,190,60)}${list.map((d,i)=>`${d.st==='new'?IMG('wglass',...P[i],120,130,'todo')+IMG('wiron',...P[i],120,130,'after'):IMG(d.st==='done'?'wiron':d.st==='now'||d.today?'wred':'wglass',...P[i],120,130,d.st)}${IMG(i===n-1?'wend':'wseg',...P[i],120,130)}`).join('')}</div>
 ${list.map((d,i)=>`<button class="${d.st==='now'||d.today?'now':''}" style="left:${((P[i][0]+4.1)/393*100).toFixed(2)}%" data-do="day:${d.k}" aria-label="${esc(d.say)}">${esc(d.l)}</button>`).join('')}</div>`}
