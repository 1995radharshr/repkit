// ROOT=/home/user/r/ node tests/turn.mjs <id>: a film that comes back another way (loop), in the app, with the finger held at 9 places: up, the turn, down.
// Pictures /tmp/rk/t/<id>-<k>.png; then it is left to play and watched for jumps in the numbers the slider reports
import {start,ok,w} from './lib.mjs';import {state} from './state.mjs';import fs from 'fs';fs.mkdirSync('/tmp/rk/t',{recursive:true});const id=process.argv[2],t=await start('tn'+id),g=await t.page(state({active:false}));const q=(f,a)=>g.evaluate(f,a);
await g.e(`explain('${id}')`);for(let i=0;i<90&&!await q(()=>{const c=document.querySelector('.fm canvas');return c&&c.width>300});i++)await w(100);await w(2500);
const X=await q(i=>fetch(`film/${i}/film.json`).then(r=>r.json()),id),b=await q(()=>{const r=document.querySelector('.fm-stage').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,h:r.height,s:new DOMMatrix(getComputedStyle(document.querySelector('.fm-pic')).transform).a}}),M=g.mouse,d=X.travel*b.s,s=Math.sign(d),val=()=>q(()=>+document.querySelector('.fm-stage').getAttribute('aria-valuenow'));
const y0=b.y-d/2;await M.move(b.x,y0);await M.down();await M.move(b.x,y0+s*8);await M.move(b.x,y0-d*1.3,{steps:5});await w(150);await M.move(b.x,y0-d*.3,{steps:3});
// the finger is past the start by now, so the start is wherever the film stands at 0
let k=0,y=y0-d*.3;const seen=[];const snap=async()=>{await w(150);seen.push(await val());await g.screenshot({path:`/tmp/rk/t/${id}-${k++}.png`,clip:{x:0,y:34,width:393,height:701}})};
await M.move(b.x,y-=d*1.2,{steps:3});await snap();for(let i=0;i<4;i++){await M.move(b.x,y+=d*.25,{steps:3});await snap()}await M.move(b.x,y+=d*.02);for(let i=0;i<4;i++){await M.move(b.x,y-=d*.25,{steps:3});await snap()}
await M.up();console.log(id,seen.join(' '));const o=[];for(let i=0;i<60;i++){o.push(await val());await w(80)}console.log('after letting go',o.join(' '));await t.end();
