/* ===== Count with me: the voice-paced set. Timing, words and rules are the working app's; only what it draws is new ===== */
const C={on:false,i:0,ex:null,run:false,count:0,side:1,s1:0,el:0,last:0,lead:0,brace:0,sw:0,pi:0,pt:0,hit:false,done:false,ph:[],ci:-1,tip:null,pend:null,said:{},timer:0,
 /* how high the weight is right now, 0 to 1: up on the short, strong part, down on the slow one */
 h(){if(C.lead>0||C.sw>0||!C.ph.length)return C.ex&&C.ex.kind==='hold'&&C.el>0?1:C.top?1:0;const p=C.ph[C.pi],f=p.d?Math.min(1,C.pt/p.d):1,e=f*f*(3-2*f);return p.k==='h'?(C.up(C.pi)?1:0):C.dir(p)>0?e:1-e},
 dir(p){return /lower|down|return|release|hinge back|step back|stretch|open|bend|dip|roll out|reach|hike/i.test(p.n)&&!/push down/i.test(p.n)?-1:1},
 up(i){for(let k=1;k<=C.ph.length;k++){const q=C.ph[(i-k+C.ph.length*2)%C.ph.length];if(q.k==='m')return C.dir(q)>0}return false}};
const tgtV=()=>Math.max(1,U.v);
function startCount(){const it=S.active.items[UI.cur],ex=exBy(it.ex);ensureAC();loadVoice(S.vname);
 Object.assign(C,{on:true,i:UI.cur,ex,run:true,count:0,side:1,s1:0,el:0,lead:4,brace:0,sw:0,pi:0,pt:0,hit:false,done:false,tip:null,pend:null,said:{},last:performance.now()});
 C.ph=ex.kind==='hold'?[]:phasesOf(ex);C.ci=ex.kind==='hold'?-1:countAt(C.ph);C.top=C.ph.length&&C.ph[0].k==='m'&&C.dir(C.ph[0])<0;
 speak('ready','info');wake(true);clearInterval(C.timer);C.timer=setInterval(tickC,50);today();$('#p-today').scrollTop=0}
function stopCount(){if(!C.on)return;C.on=false;C.run=false;clearInterval(C.timer);VG.busy=0;try{VG.src&&VG.src.stop()}catch(e){}try{speechSynthesis.cancel()}catch(e){}}
/* stopped or finished: the wheel takes the number you really did, and Log set is waiting */
function endCount(){const hold=C.ex.kind==='hold',cur=hold?Math.round(C.el):C.count,v=C.ex.sides==='each'&&C.side===2?Math.min(C.s1,cur)||C.s1:cur;stopCount();if(v>0)U.v=v;today()}
function drawC(){if(!C.on)return;const hold=C.ex.kind==='hold',tg=tgtV(),b=$('#rp'),o=$('#ro'),p=$('#cph');if(!b)return;
 const big=C.sw>0?Math.ceil(C.sw):C.lead>0?Math.min(3,Math.ceil(C.lead)):hold?fmt(C.el):S.down?Math.max(0,tg-C.count):C.count;
 if(b.textContent!==String(big))hold&&!C.lead&&!C.sw?b.textContent=big:roll(b,big,1);
 const ot=C.lead>0||C.sw>0?'':hold?`of ${fmt(tg)}`:S.down?'to go':`of ${tg}`;if(o.textContent!==ot)o.textContent=ot;
 const t=C.sw>0?'Switch sides':C.lead>0?'Get ready':hold?(C.brace>0?'Brace':C.el>=tg?'Keep going':'Hold'):C.ph[C.pi].n,s=t+(C.ex.sides==='each'&&!C.sw?`, side ${C.side}`:'');if(p.textContent!==s)p.textContent=s}
function phaseStart(){const p=C.ph[C.pi];C.tip=null;C.pend=null;
  let k=cueKey(p.n);if(C.pi===0&&C.ex.sides==='alt'){const a=`alt_${slug(p.n)}_${C.count%2?'r':'l'}`;if(VG.clips&&VG.clips[a]||VG.text[a])k=a}
  if(!speak(k,'cue'))C.pend={k,pi:C.pi};
  if(p.d>=2&&S.vmode!=='off'){const tg=tgtV(),ch=C.count?cheerKey(C.count,tg,tg-C.count):'';let tip=ch||null;
    if(!tip&&S.vmode==='coach'){if(C.count===1&&!C.said.t0){tip=`tip_${C.ex.id}_0`;C.said.t0=1}else if(C.count===Math.max(3,tg-3)&&!C.said.t1){tip=`tip_${C.ex.id}_1`;C.said.t1=1}else if(C.count>=2&&Math.random()<.3)tip=p.k==='h'?'g_tight':pick(['g_slow','g_control','g_smooth'])}
    if(tip)C.tip={k:tip,at:Math.min(p.d-.9,1)}}}
function finishSet(key){speak(key,'count');const busy=VG.busy;endCount();VG.busy=busy}
function tickC(){if(!C.on||!C.run)return;const now=performance.now(),dt=Math.min(1,(now-C.last)/1000);C.last=now;const tgt=tgtV(),hold=C.ex.kind==='hold';
  if(C.lead>0){const b=Math.ceil(C.lead);C.lead-=dt;const n=Math.ceil(C.lead);
    if(C.lead<=0){C.lead=0;if(hold){C.brace=2.2;speak('brace','info')}else{C.pi=0;C.pt=0;phaseStart()}}
    else if(n<b&&n<=3&&C.side===1)speak('n'+n,'count')}
  else if(C.sw>0){C.sw-=dt;
    if(C.sw<=0){C.sw=0;C.side=2;C.count=0;C.el=0;C.hit=false;C.said={};
      if(hold){C.brace=2.2;speak('otherhold','info')}else{C.pi=0;C.pt=0;speak('other','info');C.lead=1.4}}}
  else if(hold){
    if(C.brace>0){C.brace-=dt;if(C.brace<=0)C.brace=0}
    else{const b=Math.floor(C.el);C.el+=dt;const n=Math.floor(C.el),rem=tgt-n;
      if(n>b&&!C.hit){if(rem>0&&rem<=5)speak('n'+rem,'count');else if(rem===10&&tgt>=20)speak('tenleft','info');else if(tgt>=20&&n===Math.round(tgt/2))speak('halfhold','info');
        else if(n%10===0&&rem>5)speak('sec'+Math.min(120,n),'count');else if(n===5&&!C.said.t0){C.said.t0=1;speak(`tip_${C.ex.id}_0`,'tip')}
        else if(n===Math.round(tgt*.75)&&!C.said.t1&&rem>6){C.said.t1=1;speak(`tip_${C.ex.id}_1`,'tip')}}
      if(n>b&&C.hit&&n%10===0)speak('sec'+Math.min(120,n),'cue');
      if(!C.hit&&C.el>=tgt){C.hit=true;
        if(C.ex.sides==='each'&&C.side===1){C.s1=Math.round(C.el);C.sw=5;speak('holdswitch','info')}
        else if(C.ex.sides==='each'){C.el=Math.max(tgt,Math.min(C.el,C.s1||tgt));finishSet('holdtime');return}
        else{speak('holdtime','info');setTimeout(()=>{if(C.run)speak('keep','cue')},1700)}}}}
  else{C.pt+=dt;let p=C.ph[C.pi];
    if(C.pend&&AC&&AC.currentTime>=VG.busy){if(C.pend.pi===C.pi&&p.d-C.pt>.35)speak(C.pend.k,'cue');C.pend=null}
    if(C.tip&&C.pt>=C.tip.at&&!C.pend&&AC&&AC.currentTime>=VG.busy){if(p.d-C.pt>.5)speak(C.tip.k,/^e_/.test(C.tip.k)?'info':'tip');C.tip=null}
    let guard=0;while(C.run&&C.pt>=p.d&&guard++<12){C.pt-=p.d;
      if(C.pi===C.ci){C.count++;const left=tgt-C.count;
        if(left<=0){if(C.ex.sides==='each'&&C.side===1){C.s1=C.count;C.sw=5;speak('switch','info');C.pi=0;C.pt=0;drawC();return}
          finishSet(C.ex.sides==='each'?'doneeach'+Math.min(20,C.count):'done'+Math.min(30,C.count));return}
        speak(repKey(C.count,tgt,left),'count')}
      C.pi=(C.pi+1)%C.ph.length;p=C.ph[C.pi];if(p.d>0)phaseStart()}}
  drawC()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C.run)C.last=performance.now()});

/* ---- guided warm-up and cool-down, inside the sheet ---- */
const WP={steps:[],i:0,left:0,run:false,t:null,last:0,kind:'w',ctx:null,said:{}};
const wuCtx=k=>{const w=k==='c'?doneToday():S.active;if(w)return{w,ids:wuIdsFor(w,k)};const d=planOn(todayKey());const pA={items:(d?d.items:[]).map(i=>({ex:i[0]})),wuIds:d&&wuIdsOfDay(d.planDay)};return{w:null,ids:wuIdsFor(pA,k)}};
function wuSheet(k){const {ids}=wuCtx(k);wpStop();sheet(k==='w'?'Warm-up':'Cool-down',`<p class="sub">${k==='w'?'Easy moves that wake up the muscles you’re about to train.':'Let your breathing settle, then hold each stretch gently.'} About ${rtMins(ids)} minutes.</p><ul>${ids.map(id=>{const m=WU.moves[id];return `<li><div class="row"><div><b>${esc(m.n)}</b><small>${esc(m.how)}</small></div><span class="r">${m.s} s${m.side?' a side':''}</span></div></li>`}).join('')}</ul><div class="pair"><button class="alt" data-do="wuSkip:${k}">Skip it</button><button class="go" data-do="wuGo:${k}">Start</button></div>`)}
function wuGo(k){const {ids,w}=wuCtx(k);Object.assign(WP,{kind:k,ctx:w,steps:[],i:0,run:true,said:{},last:performance.now()});ids.forEach(id=>{const m=WU.moves[id];if(m.side)WP.steps.push({id,side:1,s:m.s},{id,side:2,s:m.s});else WP.steps.push({id,side:0,s:m.s})});WP.left=WP.steps[0].s;
 ensureAC();loadVoice(S.vname);wake(true);speak(k==='w'?'wm_warm':'wm_cool','info');setTimeout(()=>WP.run&&wpIntro(),2600);clearInterval(WP.t);WP.t=setInterval(wpTick,200);
 sheet(k==='w'?'Warm-up':'Cool-down',wpBody());wpDraw()}
const wpBody=()=>`<div class="wp"><div class="segs2" id="wpS"></div><h1 id="wpN"></h1><p class="sub" id="wpH"></p><div class="big clock" id="wpT" role="timer"></div><p class="sub" id="wpX"></p></div><div class="pair"><button class="alt" data-do="wuPause" id="wpP">Pause</button><button class="go" data-do="wuNext">Next move</button></div>`;
function wpDraw(){const s=WP.steps[WP.i],m=WU.moves[s.id],nx=WP.steps[WP.i+1];if(!$('#wpT'))return;$('#wpT').textContent=fmt(Math.ceil(WP.left));$('#wpN').textContent=m.n+(s.side?`, ${s.side===1?'first':'other'} side`:'');$('#wpH').textContent=m.how;$('#wpX').textContent=nx?`Then ${nx.id===s.id?'the other side':lc1(WU.moves[nx.id].n)}`:'Last one';$('#wpS').innerHTML=WP.steps.map((_,i)=>`<i class="${i<WP.i?'d':i===WP.i?'n':''}"></i>`).join('');$('#wpP').textContent=WP.run?'Pause':'Carry on'}
function wpIntro(){const s=WP.steps[WP.i];if(!s||WP.said['m'+WP.i])return;WP.said['m'+WP.i]=1;speak(s.side===2?'wm_switch':'wm_'+s.id,'info')}
function wpTick(){if(!WP.run)return;if(!$('#wpT')||!dlg.open){wpStop();if(WP.kind==='y'&&U.tab==='today'&&!S.active)today();return}   // yoga closed halfway: Today offers to carry on
 const now=performance.now(),dt=(now-WP.last)/1000;WP.last=now;const b=Math.ceil(WP.left);WP.el=(WP.el||0)+Math.min(dt,WP.left);WP.left=Math.max(0,WP.left-dt);if(WP.kind==='y'&&Math.ceil(WP.left)!==b&&b%5===0)yoSave();const a=Math.ceil(WP.left);if(a!==b&&a>0&&a<=3)speak('n'+a,'count');if(a!==b&&a===10&&WP.steps[WP.i].s>=30)speak('wm_10','cue');if(WP.left<=0)return wpNext();wpDraw()}
function wpNext(){if(WP.i>=WP.steps.length-1)return wpDone();WP.i++;WP.left=WP.steps[WP.i].s;WP.last=performance.now();if(WP.run)wpIntro();if(WP.kind==='y')yoSave();wpDraw()}
function wpStop(){WP.run=false;clearInterval(WP.t)}
function wuMark(k){const w=k==='c'?doneToday():S.active;if(w){w.wuDone=Object.assign({},w.wuDone,{[k]:true});save()}}
function wpDone(){if(WP.kind==='y')return yogaSave(Math.max(1,Math.round(WP.el/60)),WP.pd);const k=WP.kind;wpStop();speak(k==='w'?'wm_wdone':'wm_cdone','info');wuMark(k);hide();if(U.tab==='today')today();toast(k==='w'?'Warmed up':'Cooled down')}
