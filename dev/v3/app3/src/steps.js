/* ===== Steps (3.10.0): the day's total against 10,000, typed in by you, one total for every day =====
   A website can't read the phone's Health app, so the number comes from you. The total you save for a day replaces the one before it: it is never added up.
   Saved as S.steps = {'2026-12-29': {n: 7000, t: when you saved it}}. RepKit 1.1.0 kept plain numbers in the same place; those are read as they are.
   A total you cleared is kept as n: 0, so an older copy in Google can't bring it back */
const STEP_GOAL=10000,STEP_MAX=150000,nTxt=n=>n.toLocaleString('en');
const stepsNum=x=>{const n=Math.round(+(x&&typeof x==='object'?x.n:x));return n>0?n:0},stepsAt=x=>x&&typeof x==='object'&&+x.t||0;
const stepsOn=k=>stepsNum((S.steps||{})[k]);
/* two copies come together day by day: the total saved last wins, whichever phone it was typed on */
function mergeSteps(a={},b={}){const o={...a};for(const k in b||{})if(!(k in o)||stepsAt(b[k])>stepsAt(o[k])||stepsAt(b[k])===stepsAt(o[k])&&stepsNum(b[k])>stepsNum(o[k]))o[k]=b[k];return o}
/* a backup file only adds: days it has and you don't. A day you have here keeps your number */
function backSteps(d){for(const k in d||{}){const n=stepsNum(d[k]);if(/^\d{4}-\d\d-\d\d$/.test(k)&&n&&n<=STEP_MAX&&!stepsOn(k))S.steps[k]={n,t:Date.now()}}}

/* ---- the line on Today: before and after a workout and on rest days, never while you train ---- */
const stepLine=()=>{const n=stepsOn(todayKey());return `<button class="sline" data-do="steps" aria-label="Steps today, ${nTxt(n)} of ${nTxt(STEP_GOAL)}. Change it"><span>Steps</span><span class="n"><b>${nTxt(n)}</b>/${nTxt(STEP_GOAL)}</span>${chev}<i style="--p:${Math.min(100,n/STEP_GOAL*100)}%"></i></button>`};

/* ---- typing a day's total. `list`: came from the list of days, and goes back to it ---- */
const stepsDay=k=>{const d=Math.round((keyDate(todayKey())-keyDate(k))/864e5);return d===0?'today':d===1?'yesterday':'on '+(d<7?FULLD[wdOf(k)]:keyDate(k).toLocaleDateString('en',{month:'short',day:'numeric',...(k.slice(0,4)!==todayKey().slice(0,4)?{year:'numeric'}:{})}))};
function stepsSheet(k=todayKey(),list){const n=stepsOn(k);sheet('Steps '+stepsDay(k),`<div class="typ"><input id="sn" class="sn" inputmode="numeric" autocomplete="off" maxlength="9" value="${n?nTxt(n):''}" placeholder="0" aria-label="Steps ${stepsDay(k)}"><span>/${nTxt(STEP_GOAL)}</span></div><p class="sub" id="snt" role="status">The day’s total, from your phone’s Health app.</p>
 <div class="pair"><button class="go" data-do="stepsSave:${k}${list?':1':''}">Save</button></div>${list?'':`<ul class="group" style="margin-top:14px">${kitRow('stepsList','Past days')}</ul>`}`,list?{go:stepsList}:null);const e=$('#sn');e.focus();e.select()}
/* 7000, 7,000, 7 000 and 6,999.6 are all understood. Nothing typed clears the day */
const stepsRead=v=>{v=String(v).trim();if(!v)return 0;if(/^\d{1,3}([.,'’\s]\d{2,3})*[.,'’\s]\d{3}$/.test(v))return +v.replace(/\D/g,'');const n=/^\d+([.,]\d+)?$/.test(v)?parseFloat(v.replace(',','.')):/^\d{1,3}(,\d{2,3})*,\d{3}\.\d+$/.test(v)?parseFloat(v.replace(/,/g,'')):NaN;return Math.round(n)};
function stepsSave(k,list){const e=$('#sn'),n=stepsRead(e.value),was=stepsOn(k);if(!(n>=0&&n<=STEP_MAX)){$('#snt').textContent=n>STEP_MAX?'That’s more than anyone walks in a day. Check the number.':'Just the number, like 7000.';e.focus();return e.select()}
 noUndo();if(n||was||(S.steps||{})[k]){S.steps={...S.steps,[k]:{n,t:Date.now()}};save()}   // an Undo still on screen must never take these steps with it
 redraw();if(list)stepsList();else hide();if(n>=STEP_GOAL&&was<STEP_GOAL)sfx('complete');toast(n>=STEP_GOAL&&was<STEP_GOAL?`${nTxt(STEP_GOAL)} reached`:n?`${nTxt(n)} steps saved`:'No steps saved for that day')}

/* ---- every day: the last seven, so a missed one can still be filled in, then every older day that has a total ---- */
let stepsAll=0;const STEP_SHOW=30;
function stepsList(all){if(all!=null)stepsAll=all;const tk=todayKey(),wk=Array.from({length:7},(_,i)=>addDays(tk,-i)),old=Object.keys(S.steps||{}).filter(k=>k<wk[6]&&stepsOn(k)).sort().reverse(),show=stepsAll?old:old.slice(0,STEP_SHOW);
 const row=k=>{const n=stepsOn(k),d=stepsDay(k).replace(/^on /,'').replace(/^./,c=>c.toUpperCase());return `<li><button class="row sday" data-do="steps:${k}:1" aria-label="${d}, ${n?nTxt(n)+' steps':'nothing saved'}${n>=STEP_GOAL?', goal reached':''}. Change it"><div>${d}</div><span class="r${n?' v':''}">${n>=STEP_GOAL?tick_:''}${n?nTxt(n):'Add'}</span></button></li>`};
 sheet('Steps',`<ul>${wk.map(row).join('')}</ul>${old.length?`<h3 class="h3">Earlier</h3><ul>${show.map(row).join('')}</ul>${old.length>show.length?`<button class="link" data-do="stepsList:1">See all ${nTxt(old.length)}</button>`:''}`:''}`)}

/* midnight with one of these open: a total you are typing stays with the day it was opened for, and its title says so */
const stepsNight=()=>{if(!dlg.open||closing||document.hidden)return;const b=$('[data-do^="stepsSave:"]'),l=$('.sday');if(b)$('#ti').textContent='Steps '+stepsDay(b.dataset.do.split(':')[1]);else if(l&&l.dataset.do!==`steps:${todayKey()}:1`)stepsList()};
for(const [o,t] of [[document,'visibilitychange'],[window,'pageshow'],[window,'focus']])o.addEventListener(t,()=>stepsNight());setInterval(()=>stepsNight(),15e3);
