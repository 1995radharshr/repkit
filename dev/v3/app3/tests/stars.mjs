// 3.4.0: the black star (your best) and the red star (a set taken to failure), and marking failure with one tap.
// TZ=Asia/Kolkata node tests/stars.mjs [w] [h] [folder with an older version, to show it reads the same data]
import {start,w,ok} from './lib.mjs';import {state} from './state.mjs';import fs from 'fs';
const W=+(process.argv[2]||393),H=+(process.argv[3]||735),OLD=process.argv[4],s=await start('stars'+W);
const page=async st=>{const g=await s.page(st,W,H);g.S=async()=>JSON.parse(await g.evaluate(()=>localStorage.getItem('repkit')));g.txt=q=>g.evaluate(q=>[...document.querySelectorAll(q)].map(e=>e.innerText.replace(/\s+/g,' ').trim()).join(' | '),q);
 g.on_=()=>g.evaluate(()=>document.querySelector('.fs')?.getAttribute('aria-pressed'));g.last=async i=>(await g.S()).active.items[i].sets.at(-1);
 // the stars on each row of the Sets list, b = black, r = red
 g.rows=(q='#p-today .row.set')=>g.evaluate(q=>[...document.querySelectorAll(q)].map(r=>[...r.querySelectorAll('.mk .star')].map(x=>x.classList.contains('f')?'r':'b').join('')||'-').join(' '),q);return g};
const fresh=()=>state({active:true,day:0}),keys=x=>Object.keys(x).sort().join();
/* an ordinary set: nothing changes */
{const g=await page(fresh());ok('one faint star, off',await g.on_()==='false'&&(await g.evaluate(()=>document.querySelectorAll('.fs').length))===1);await g.tap('log',300);
 ok('Log set alone: one tap, saved exactly as before',keys(await g.last(0))==='r,t,u,w',JSON.stringify(await g.last(0)));ok('no red star anywhere',!/r/.test(await g.rows()))}
/* before logging */
{const g=await page(fresh());await g.tap('fail');ok('tapped: red, and the line under it says so',await g.on_()==='true'&&/To failure/.test(await g.txt('#snt')));ok('nothing is saved yet',(await g.S()).active.items[0].sets.length===2);
 await g.tap('fail');ok('tapped again: off, and the line is back',await g.on_()==='false'&&!/To failure/.test(await g.txt('#snt')));await g.tap('fail');
 const r0=await g.e('U.v');await g.tap('spin:v:1',500);ok('the wheels still turn with it on',await g.e('U.v')===r0+1&&await g.on_()==='true');await g.tap('addSet',300);await g.tap('log',300);const l=await g.last(0);ok('logged as a failure set, with its reps',l.type==='f'&&l.r===r0+1,JSON.stringify(l));
 ok('red star beside its count, black star on the best',await g.rows()===`${await g.e('isPB(S.active.items[0].ex,S.active.items[0].sets[0])')?'b':'-'} - r -`,await g.rows());ok('said aloud too',await g.evaluate(()=>/, to failure\. Change it/.test(document.querySelector('[data-do="setSheet:0:2"]').getAttribute('aria-label'))));
 await g.tap('undoSet',300);ok('Undo: the set is off, the mark waits with its numbers',(await g.S()).active.items[0].sets.length===2&&await g.on_()==='true'&&await g.e('U.v')===r0+1);await g.tap('log',300);await g.tap('skip',400);ok('the next set starts unmarked',await g.on_()==='false');
 await g.tap('log',300);ok('and is an ordinary one',!(await g.last(0)).type)}
/* while resting */
{const g=await page(fresh());await g.tap('log',300);await g.tap('fail',200);ok('after logging: one tap while you rest',(await g.last(0)).type==='f'&&await g.on_()==='true'&&await g.e('!!U.rest'));await g.tap('fail',200);ok('and one tap back, leaving no trace',keys(await g.last(0))==='r,t,u,w');
 await g.e("S.active.items[0].sets.at(-1).type='d'");await g.tap('fail',200);await g.tap('fail',200);ok('a drop set is a drop set again after a slip',(await g.last(0)).type==='d');
 await g.tap('fail',200);await g.reload();await w(500);ok('kept after closing the app in the middle of the rest',(await g.last(0)).type==='f'&&await g.on_()==='true')}
/* another exercise, removing sets: the mark never slips onto a different set */
{const g=await page(fresh());await g.tap('fail');await g.tap('now:1',300);ok('another exercise is not marked',await g.on_()==='false');await g.tap('log',300);ok('nor is its set',!(await g.last(1)).type);await g.tap('now:0',300);
 await g.tap('log',300);await g.tap('setSheet:0:0',400);await g.tap('edRm',500);await g.e('U.rest&&advance()');await g.e('UI.cur===0||DO.now(0)');await w(200);ok('after removing a set, the next one is unmarked',await g.on_()==='false')}
/* supersets move on with no rest; the last set ends the workout: marked before, both keep it */
{const st=fresh();st.active.items=[{ex:'curl',sets:[],target:1,reps:10,g:'A1'},{ex:'pushdown',sets:[],target:2,reps:10,g:'A2'}];const g=await page(st);await g.tap('fail');await g.tap('log',400);ok('superset: marked, and the partner starts unmarked',(await g.last(0)).type==='f'&&await g.e('UI.cur')===1&&await g.on_()==='false');
 await g.tap('log',300);await g.e('U.rest&&advance()');await g.tap('fail');await g.tap('log',900);const q=(await g.S()).workouts[0];ok('the last set of the day keeps its mark',q.items[1].sets.map(x=>x.type||'').join()===',f',JSON.stringify(q.items[1].sets));
 await g.evaluate(()=>document.querySelectorAll('#p-today .dbar>[aria-expanded=false]').forEach(b=>b.click()));ok('the finished page explains the stars',/red star/i.test(await g.txt('#p-today .dbar .sub')),await g.txt('#p-today .dbar .sub'));ok('and shows the red one',await g.evaluate(()=>document.querySelectorAll('#p-today .star.f').length)===2)}
/* a hold, and counting with the voice */
{const st=fresh();st.active.items=[{ex:'plank',sets:[],target:3,reps:40}];const g=await page(st);await g.tap('fail');await g.tap('log',300);const l=await g.last(0);ok('a hold can go to failure too',l.type==='f'&&l.s>0)
 const h=await page(fresh());await h.tap('count',400);await h.tap('fail');ok('works while it counts with you',await h.on_()==='true'&&await h.e('C.on'));await h.tap('stopCount',300);ok('and is still on when you stop',await h.on_()==='true')}
/* sets marked in older versions */
{const st=fresh();st.workouts[1].items[0].sets[2].type='f';st.workouts[3].items[2].sets[0].type='w';const was=JSON.stringify(st.workouts),g=await page(st);ok('opening changes nothing in history',JSON.stringify(JSON.parse(await g.e('JSON.stringify(S.workouts)')))===was);
 const id=st.workouts[1].items[0].ex,k=await g.e(`dkey(S.workouts[1].start)`);await g.e(`daySheet('${k}')`);await w(300);ok('an old failure set gets its red star in that day',await g.evaluate(()=>document.querySelectorAll('dialog .star.f').length)===1);await g.e(`about(exBy('${id}'))`);await w(300);ok('and in the exercise’s own numbers',await g.evaluate(()=>document.querySelectorAll('dialog .star.f').length)>=1);
 ok('the spreadsheet says failure',/,failure,/.test(await g.e('csvOf()')));
 // records and the next target don't care about the mark
 const st2=JSON.parse(JSON.stringify(st));delete st2.workouts[1].items[0].sets[2].type;const h=await page(st2),q=`JSON.stringify([Object.entries(PB).map(([i,p])=>[i,p.sc]),Object.keys(PB).map(i=>nextHint({ex:i,reps:10}))])`;ok('bests and next targets are the same with or without the mark',await g.e(q)===await h.e(q));
 const b=await page({...state(),workouts:[]});await b.e(`restoreFrom(${JSON.stringify({app:'RepKit',data:st})})`);ok('a backup brings the marks back',(await b.S()).workouts.some(x=>x.items.some(i=>i.sets.some(y=>y.type==='f'))))}
/* best and to failure on one set */
{const g=await page(fresh());await g.e('U.w=40');await g.tap('fail');await g.tap('log',400);ok('one set can carry both: black, then red',(await g.rows()).split(' ')[2]==='br',await g.rows());ok('both on the rest screen',await g.evaluate(()=>[...document.querySelectorAll('.fs .star')].length)===2);
 const o=await g.evaluate(()=>{const f=document.querySelector('.fs').getBoundingClientRect(),d=document.querySelector('.left .dials').getBoundingClientRect(),r=[...document.querySelectorAll('.row.set')].map(x=>x.querySelector('.r').getBoundingClientRect().left-x.querySelector('b').getBoundingClientRect().right);return[f.bottom<=d.top+12,Math.min(...r)>8,f.right<=innerWidth]});ok('and nothing overlaps',o.every(Boolean),o)}
/* an older version opens what this one saved */
if(OLD){const g=await page(fresh());await g.tap('fail');await g.tap('log',300);const d=await g.S(),html=fs.readFileSync(OLD+'/index.html','utf8'),i=html.indexOf('rebuildPB();fit();'),c=await s.b.createBrowserContext(),o=await c.newPage(),er=[];o.on('pageerror',e=>er.push(e.message));await o.setRequestInterception(true);o.on('request',r=>new URL(r.url()).pathname==='/'?r.respond({contentType:'text/html',body:html.slice(0,i)+'window.__e=c=>eval(c);'+html.slice(i)}):r.continue());
 await o.evaluateOnNewDocument(x=>localStorage.setItem('repkit',x),JSON.stringify(d));await o.goto(s.url);await w(500);ok('the older version opens it and reads the failure set',!er.length&&/3\.3\.1/.test(html)&&await o.evaluate(()=>window.__e('S.active.items[0].sets.at(-1).type'))==='f'&&/To failure/.test(await o.evaluate(()=>{window.__e('UI.cur=0;today()');return document.body.innerText})),er.join())}
await s.end();
