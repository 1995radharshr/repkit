/* ===== Progress (3.13.0): one row in Me opens body weight, steps and days worked out, the first two from their latest seven entries, the last one for this week =====
   It only reads. Weights come from S.body.log, steps from src/steps.js, days worked out from trainedDays(), the same days the calendar marks.
   An entry is a day you saved something for: days with nothing are skipped in the first two charts, never drawn as zero */
const PG_N=7;
/* one weight a day, the last one saved that day. Entries from older versions keep their date in `d` */
function pgWeights(){const by={},tk=todayKey();for(const x of [...S.body.log].filter(x=>x&&x.kg>0).sort((a,b)=>new Date(a.t??a.d)-new Date(b.t??b.d))){const k=dkey(x.t??x.d);if(k<=tk)by[k]=r1(show(x.kg))}return Object.keys(by).sort().slice(-PG_N).map(k=>[k,by[k]])}
const pgSteps=()=>Object.keys(S.steps||{}).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k<=todayKey()&&stepsOn(k)).sort().slice(-PG_N).map(k=>[k,stepsOn(k)]);
const pgVal={bw:v=>num(v),st:v=>nTxt(v)},pgUnit={bw:()=>S.unit+' ',st:()=>''};
const pgHead=(t,x)=>`<div class="pgn"><b>${pgVal[t](x[1])}</b> <span>${pgUnit[t]()}${stepsDay(x[0])}</span></div>`;
/* the day under each entry, with the month below it once, and again when it changes */
const pgTag=(l,i)=>{const k=l[i][0];return k===todayKey()?'Today':+k.slice(8)+(!i||l[i-1][0].slice(0,7)!==k.slice(0,7)?'<br>'+keyDate(k).toLocaleDateString('en',{month:'short'}):'')};
/* seven places, filled from the left. The latest is picked; a tap on another one reads that day */
const pgCols=(t,l,y,mark)=>`<div class="pgc">${l.map((x,i)=>`<button data-do="pgAt:${t}:${i}" aria-pressed="${i===l.length-1}" aria-label="${stepsDay(x[0]).replace(/^on /,'').replace(/^./,c=>c.toUpperCase())}, ${pgVal[t](x[1])} ${t==='bw'?S.unit:'steps'}" style="--y:${(y(x[1])/100).toFixed(4)}"><i class="${mark}"></i><small>${pgTag(l,i)}</small></button>`).join('')}</div>`;
function pgBody(){const l=pgWeights(),n=l.length;if(!n)return '<p class="sub">No weight saved yet.</p><button class="cap" data-do="body">Add your weight</button>';
 /* whole numbers above and below, at least two apart, so a small change doesn't look like a big one */
 const v=l.map(x=>x[1]);let lo=Math.floor(Math.min(...v)),hi=Math.ceil(Math.max(...v));if(hi-lo<2){if(Math.min(...v)-lo<hi-Math.max(...v)||hi===lo)lo--;if(hi-lo<2)hi++}
 const y=k=>(k-lo)/(hi-lo)*100,d=r1(l[n-1][1]-l[0][1]);
 return `<div id="pg-bw">${pgHead('bw',l[n-1])}</div><p class="sub">${n===1?'Save another day’s weight and the change shows here.':`${d?`${Math.abs(d)} ${S.unit} ${d<0?'lighter':'heavier'} than`:'Same as'} ${stepsDay(l[0][0])}.`}</p>
 <div class="pgx" role="group" aria-label="Body weight, latest ${many(n,'entry').replace('entrys','entries')}"><hr style="bottom:100%"><hr style="bottom:0"><em style="bottom:100%">${hi}</em><em style="bottom:0">${lo}</em><svg viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${l.map((x,i)=>`${i*100+50},${(100-y(x[1])).toFixed(2)}`).join(' ')}"/></svg>${pgCols('bw',l,y,'dot')}</div>`}
function pgStep(){const l=pgSteps(),n=l.length;if(!n)return '<p class="sub">No steps saved yet.</p><button class="cap" data-do="steps">Add today’s steps</button>';
 const cap=Math.max(STEP_GOAL*1.15,...l.map(x=>x[1])),hit=l.filter(x=>x[1]>=STEP_GOAL).length;
 return `<div id="pg-st">${pgHead('st',l[n-1])}</div><p class="sub">${n===1?'Save another day’s steps to compare them here.':`${nTxt(Math.round(l.reduce((a,x)=>a+x[1],0)/n))} on average.${hit?` Goal reached on ${hit} of ${n} days.`:''}`}</p>
 <div class="pgx" role="group" aria-label="Steps, latest ${many(n,'day')}"><hr style="bottom:0">${pgCols('st',l,k=>k/cap*100,'col')}<hr class="gl" style="bottom:${STEP_GOAL/cap*100}%"><em style="bottom:${STEP_GOAL/cap*100}%">${nTxt(STEP_GOAL)}</em></div>`}
/* this week, Monday to Sunday: a day you trained is filled in, in the black My Plan uses for done days. Today is red until you train */
function pgDays(){const tk=todayKey(),ws=weekStart(tk),T=trainedDays(),W=Array.from({length:7},(_,i)=>addDays(ws,i)),on=W.filter(k=>k<=tk&&T.has(k));
 return `<div class="pgn"><b>${on.length}</b> <span>${on.length===1?'day':'days'} this week</span></div>
 <div class="pgw" role="img" aria-label="${on.length?`Worked out on ${on.map(k=>FULLD[wdOf(k)]).join(', ')}`:'No workouts yet this week'}">${W.map((k,i)=>`<span class="${on.includes(k)?'t':''}${k===tk?' n':''}"><i>${on.includes(k)?tick_:''}</i><small>${k===tk?'Today':DAY3[i]}</small></span>`).join('')}</div>`}
const progressSheet=()=>sheet('Progress',`<section class="pg"><h3>Body weight</h3>${pgBody()}</section><section class="pg"><h3>Steps</h3>${pgStep()}</section><section class="pg"><h3>Days worked out</h3>${pgDays()}</section>`);
function pgAt(t,i){const x=(t==='bw'?pgWeights():pgSteps())[i],h=$('#pg-'+t);if(!x||!h)return;h.innerHTML=pgHead(t,x);all(`[data-do^="pgAt:${t}:"]`).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
