# Fresh rebuild (Dec 22): new Today, logger, Progress and PB moment on the original 6 Day engine.
import re,sys
p='./app.js'
s=open(p).read()
home=open('./home5.js').read()
logger=open('./logger5.js').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n<count or n==0: sys.exit('NOT FOUND: '+old[:90])
    s=s.replace(old,new) if count=='all' else s.replace(old,new,count)
def cut(start,end,new):
    global s
    a=s.index(start);b=s.index(end,a)
    s=s[:a]+new+s[b:]
# tabs: Today / Library / Progress (the address keys stay the same, so old links still work)
rep("const TABS={home:'Home',library:'Library',profile:'Profile'};","const TABS={home:'Today',library:'Library',profile:'Progress'};")
rep("$('#title').textContent=TABS[v];","$('#title').textContent='RepKit';")
# new Today screen
cut('/* ---- home ---- */\nfunction vHome(){','function vBlocks(A){',home+'\n')
# new logger replaces the old set-table workout view
cut('function vActive(A){','const PCOL=',logger+'\n')
# Progress tab opens with the week, calendar and recovery
rep('return `<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="avatar">','return progTop()+`<div class="card"><div class="row" style="flex-wrap:nowrap"><div class="avatar">')
# library gets the same big header as the other tabs
rep("function vLib(){const L=UI.lib;\n  return `","function vLib(){const L=UI.lib;\n  return `<header class=\"tr-head\"><h2 class=\"tr-big\">Library</h2></header>")
# logging a set: remember which exercise is in focus, mark the new stamp, and give a PB its moment
rep("function addSet(i,set,rowIdx=-1){const it=S.active.items[i],ex=exBy(it.ex),t=Date.now();let got=[];",
    "function addSet(i,set,rowIdx=-1){const it=S.active.items[i],ex=exBy(it.ex),t=Date.now();let got=[];UI.cur=i;UI.drafts={};UI.fresh=t;setTimeout(()=>{if(UI.fresh===t)UI.fresh=0},900);")
rep("else if(newPB){toast(`New PB · ${ex.name} ${setText(st,ex)}`,{pb:true});sfx('pb');setTimeout(()=>speak(pick(['pb','pb2']),'info'),350)}",
    "else if(newPB){pbMoment(ex,st)}")
# supersets: move focus to the partner exercise, or back to the start of the round
rep("if(nx){const ni=A.items.indexOf(nx);","if(nx){const ni=A.items.indexOf(nx);UI.cur=ni;view();")
rep("const again=blk.find(open),r0=it.rest!=null?it.rest:restFor(ex);","const again=blk.find(open),r0=it.rest!=null?it.rest:restFor(ex);UI.cur=again?S.active.items.indexOf(again):null;view();")
# after the last set of an exercise, scroll the next one into view
rep("rest(left>0?restFor(ex):restExFor(ex),",
    "if(left<=0&&!it.g){UI.cur=null;requestAnimationFrame(()=>window.scrollTo(0,0))}\n  rest(left>0?restFor(ex):restExFor(ex),")
# unchecking a set brings it back into focus for editing
rep("if(k<n){const s=it.sets.splice(k,1)[0];","if(k<n){UI.cur=i;const s=it.sets.splice(k,1)[0];")
# new actions: focus an exercise, nudge a number, fix a set, week strip, close the PB moment
rep("  mclose(){$('#menu').classList.remove('open')},",
"""  mclose(){$('#menu').classList.remove('open')},
  // tap a line on "the card": work on that exercise (a finished one gets one more set)
  focus(d){const A=S.active,i=+d.i,it=A&&A.items[i];if(!it)return;if(it.done){if(!canEditDay(it.doneAt||Date.now()))return;it.done=false}
    if(it.sets.length>=(it.target||3))it.target=it.sets.length+1;UI.cur=i;save();view();window.scrollTo(0,0)},\n  // back from an exercise to the session page\n  tolist(){UI.cur=null;UI.xnote=null;view();window.scrollTo(0,0)},\n  // one more set on this exercise\n  addset(d){const it=S.active&&S.active.items[+d.i];if(!it)return;if(it.done){it.done=false}it.target=Math.max(it.target||3,it.sets.length)+1;save();view()},
  // − / + beside the big numbers; goes through the normal input path so the value is kept
  bump(d){const el=$('#'+d.t);if(!el)return;const cur=el.value!==''?+el.value:(+el.placeholder||0);el.value=Math.max(0,r1(cur+(+d.s)));el.dispatchEvent(new Event('input',{bubbles:true}))},
  // "Change numbers" in the set menu: the set goes back into the entry row with its values
  sfix(){const {i,k}=UI.menu,it=S.active.items[i];act.mclose();if(k>=it.sets.length)return;UI.drafts={};act.check({i,k})},
  wkday(d){const [y,m]=d.k.split('-').map(Number);UI.cal.y=y;UI.cal.m=m-1;UI.cal.sel=d.k;if(curTab()==='profile')view();else location.hash='#profile';setTimeout(()=>$('#calsel')?.scrollIntoView({block:'start',behavior:'smooth'}),80)},
  pbclose(){$('#pbpop').classList.remove('on')},""")
# finishing a workout clears the focus
rep("S.active=null;rebuildPB();save();clearInterval(R.t);","S.active=null;UI.cur=null;rebuildPB();save();clearInterval(R.t);")
# no "PB" label anywhere: the trophy icon says it
rep("${pb?` <span class=\"bpb\">${TROPHY}PB</span>`:''}","${pb?` <span class=\"bpb\">${TROPHY}best</span>`:''}")
rep("function pbHead(id){const p=PB[id];if(!p||!pbShown(id))return '';return 'PB '+setText(p.s,exBy(id))}","function pbHead(id){const p=PB[id];if(!p||!pbShown(id))return '';return 'best '+setText(p.s,exBy(id))}")
rep('<span style="color:var(--pb)">●</span> PB day','<span style="color:var(--pb)">●</span> record day')
rep('<div class="mute">PBs set</div>','<div class="mute">Records set</div>')
rep('<h3 class="sec">Latest PBs</h3>','<h3 class="sec">Latest records</h3>')
# workout summary: a "banked" header with the stamp
rep("<div class=\"sumhero\"><div class=\"mute\">${esc(wTitle(w))} · ${esc(dayName(dkey(w.start)))}</div><h2>${pbs.length?`${pbs.length} new personal best${pbs.length>1?'s':''}!`:'Great session'}</h2></div>",
    "<div class=\"sumhero tr-sum\"><div class=\"tr-donemark${pbs.length?' pb':''}\">${pbs.length?TROPHY:STAMPMARK}</div><h2 class=\"tr-big\">${pbs.length?`${pbs.length} new record${pbs.length>1?'s':''}`:'Workout complete'}</h2><div class=\"tr-day\">${esc(wTitle(w))} · ${esc(dayName(dkey(w.start)))}</div></div>")
open(p,'w').write(s);print('ok',len(s))
# second pass: last visible "PB" wording
s=open(p).read()
rep("${pb?` · <span class=\"bpb\">${TROPHY}New PB</span>`:''}","${pb?` · <span class=\"bpb\">${TROPHY}New best</span>`:''}")
rep("L.push(`🏆 ${t.pbs.length} PB${t.pbs.length>1?'s':''}:","L.push(`🏆 ${t.pbs.length} personal best${t.pbs.length>1?'s':''}:")
open(p,'w').write(s);print('ok2')
# third pass (Dec 22): gap-check features and game features
s=open(p).read()
feat=open('./features4.js').read()
rep("/* Progress tab: the week,",feat+"\n/* Progress tab: the week,")
# swap sheet
rep("  else if(o.t==='pick'){t='Add exercises';b=sPick(o)}","  else if(o.t==='pick'){t='Add exercises';b=sPick(o)}\n  else if(o.t==='swap'){t='Swap exercise';b=sSwap(o)}")
# new actions
rep("  pbclose(){$('#pbpop').classList.remove('on')},",
"""  pbclose(){$('#pbpop').classList.remove('on')},
  swap(d){openSheet({t:'swap',i:+d.i})},
  // replace the exercise; sets already logged stay with the old one, the rest move to the new one
  swapto(d){const o=SH[SH.length-1],A=S.active,it=A&&A.items[o.i];if(!it)return;const name=exBy(d.id).name;snapshot(`Swapped to ${name}`);
    if(it.sets.length){const left=Math.max(1,(it.target||3)-it.sets.length),nw={ex:d.id,sets:[],target:left,reps:it.reps||0};if(it.g)nw.g=it.g;if(it.rest!=null)nw.rest=it.rest;if(it.rng)nw.rng=it.rng;
      it.target=it.sets.length;it.done=true;it.doneAt=Date.now();A.items.splice(o.i+1,0,nw);UI.cur=o.i+1}
    else{it.ex=d.id;it.rows=[];delete it.note;UI.cur=o.i}
    closeAll();UI.drafts={};rebuildPB();save();view();requestAnimationFrame(()=>$('.tr-focus')?.scrollIntoView({block:'start',behavior:'smooth'}))},
  xnote(d){UI.xnote=+d.i;view();requestAnimationFrame(()=>$('#xnote'+d.i)?.focus())},
  bkdown(){dl(`repkit-backup-${todayKey()}.json`,JSON.stringify({app:'RepKit',saved:new Date().toISOString(),data:S}),'application/json');toast('Backup downloaded')},
  bkcsv(){dl(`repkit-workouts-${todayKey()}.csv`,csvOf(),'text/csv');toast('Spreadsheet downloaded')},
  async install(){if(!INSTALL)return;INSTALL.prompt();try{await INSTALL.userChoice}catch(e){}INSTALL=null;view()},""")
# notes are typed straight into the workout and saved as you type
rep("  if(id==='pname'){","  if(id==='wnote'&&S.active){S.active.unote=t.value.slice(0,500);save()}\n  {const m=id.match(/^xnote(\\d+)$/);if(m&&S.active&&S.active.items[+m[1]]){S.active.items[+m[1]].unote=t.value.slice(0,200);save()}}\n  if(id==='pname'){")
# restore from a backup file
rep("document.addEventListener('change',e=>{const id=e.target.id;","document.addEventListener('change',e=>{const id=e.target.id;\n  if(id==='bkfile'&&e.target.files[0]){const f=e.target.files[0];f.text().then(t=>{const n=restoreFrom(JSON.parse(t));toast(n?`Restored ${n} workout${n>1?'s':''}`:'Nothing new in that backup');view()}).catch(()=>toast('That file is not a RepKit backup'));e.target.value='';return}")
# summary: notes and milestones reached in this workout
rep("  <div class=\"chips\" style=\"flex-wrap:wrap\">${partsOf(w).map(chipP).join('')}</div>",
    "  ${(()=>{const m=msIn(w);return m.length?`<div class=\"msnew\">${m.map(t=>`<span>${STAMPMARK}${esc(t)}</span>`).join('')}</div>`:''})()}\n  ${w.unote?`<p class=\"wnote-s\">${esc(w.unote)}</p>`:''}\n  <div class=\"chips\" style=\"flex-wrap:wrap\">${partsOf(w).map(chipP).join('')}</div>")
# workout cards in history show notes
rep("const ex=exBy(it.ex);return `<div style=\"margin-top:4px\">${esc(ex.name)} <span class=\"mute\">— ${it.sets.map(s=>`<span class=\"${isPB(it.ex,s)?'pbtxt':s.type==='f'?'ftxt':''}\">${isPB(it.ex,s)?TROPHY:s.type==='f'?FLAME:''}${esc(setText(s,ex))}</span>`).join(', ')}</span></div>`}).join('')}`}",
    "const ex=exBy(it.ex);return `<div style=\"margin-top:4px\">${esc(ex.name)} <span class=\"mute\">— ${it.sets.map(s=>`<span class=\"${isPB(it.ex,s)?'pbtxt':s.type==='f'?'ftxt':''}\">${isPB(it.ex,s)?TROPHY:s.type==='f'?FLAME:''}${esc(setText(s,ex))}</span>`).join(', ')}</span>${it.unote?`<div class=\"mute\" style=\"font-size:13px\">${esc(it.unote)}</div>`:''}</div>`}).join('')}${w.unote?`<div class=\"mute\" style=\"margin-top:6px;font-size:14px\">${esc(w.unote)}</div>`:''}`}")
# no guilt: a daily streak doesn't nag
rep("note:days.has(tk)?'Done today':'Train today to keep it going'","note:days.has(tk)?'Done today':'Not trained yet today'")
open(p,'w').write(s);print('ok3')
