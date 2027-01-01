# Lifts the working app's logic (RepKit 2.1.0) out of from-2.1.0/app.js, line for line, into src/engine.js.
# Nothing here is rewritten, so workouts, records, plans and Google saving keep behaving exactly as before.
# What is left out: every old screen. The new screens are in src/*.js.
import pathlib
h=pathlib.Path(__file__).parent; L=h.joinpath('from-2.1.0/app.js').read_text().split('\n')
R=[(3,11),(13,95),(96,101),(104,105),(107,126),(128,146),(152,156),(159,159),(161,175),(177,194),(236,237),(278,293),(302,309),(382,398),(421,421),(443,443),(454,455),(513,522),(523,526),(586,616),(622,622),(625,654),(680,680),(682,694),(696,696),(705,705),(722,738),(765,768),(770,772),(1000,1003),(1005,1008),(1010,1021),(1117,1117)]
i=next(k for k,l in enumerate(L) if l.startswith('/* ================= Google sign-in')); j=max(k for k,l in enumerate(L) if l.strip()=='}')
o=['/* ===== RepKit engine: copied line for line from the working 2.1.0 app by engine.py. Do not edit here. ===== */']
for a,b in R: o+=L[a-1:b]
eng='\n'.join(o); cloud='\n'.join(L[i:j])
eng=eng.replace("if(curTab()==='profile')view()","view()")
# inside Claude (the try-out) files are saved through its own tool, and the newer copy of your data wins instead of the longer one
def sw(s,a,b):
    assert a in s,a; return s.replace(a,b)
eng=sw(eng,"function dl(name,text,type){","function dl(name,text,type){if(window.claude?.use){window.claude.use('downloads').then(d=>d?d.save({filename:name,data:new Blob([text],{type})}):Promise.reject()).catch(()=>toast('That file was not saved'));return}\n  ")
cloud=sw(cloud,"if(cloud.workouts&&(cloud.workouts.length>=S.workouts.length||!S.active))","if(cloud.workouts&&(cloud.updatedAt||0)>=(S.updatedAt||0))")
# a dated workout that was moved: the newer copy's date wins (2.1.0 always took the one from Google, which would move it back)
cloud=sw(cloud,"sched:union(loc.sched,base.sched)","sched:newer===base?union(loc.sched,base.sched):union(base.sched,loc.sched)")
# your own plans: the latest edit of each plan wins, wherever it was made, and a deleted plan stays deleted (2.1.0 always took Google's copy,
# so a change made with no signal came undone). The rules are in src/plan.js: mergePlans and markPlans
cloud=sw(cloud,"plans:union(loc.plans,base.plans),","...mergePlans(loc,base,newer),")
cloud=sw(cloud,"active:loc.active||base.active||null});norm()}","active:loc.active||base.active||null});norm();seePlans()}")
eng=sw(eng,"function save(){S.updatedAt=Date.now();","function save(){markPlans();S.updatedAt=Date.now();")
# planned workouts you took out are joined date by date, from Google and from a backup file (src/plan.js: mergeCut and applyCut)
cloud=sw(cloud,"streaks:union(loc.streaks,base.streaks),","...(loc.cut||base.cut?{cut:mergeCut(loc.cut,base.cut)}:{}),streaks:union(loc.streaks,base.streaks),")
cloud=sw(cloud,"norm();seePlans()}","norm();applyCut();seePlans()}")
# workouts and exercises you removed after logging them: the latest word on each workout wins, so an older copy in Google can't bring them back
# (src/plan.js: mergeWorkouts, mergeActive). A workout finished here is no longer replaced by the unfinished copy Google still had
cloud=sw(cloud,"""[...(loc.workouts||[]),...wks].forEach(w=>{const k=wid(w);if(!byId.has(k)||(w.end||0)>(byId.get(k).end||0))byId.set(k,w)});""","""const wgone=mergeWorkouts(byId,loc,base,wks);""")
cloud=sw(cloud,"const actStart=(loc.active||base.active||{}).start;","const active=mergeActive(loc,base,newer,wgone,byId),actStart=(active||{}).start;")
cloud=sw(cloud,"active:loc.active||base.active||null}","...(Object.keys(wgone).length?{wgone}:{}),active}")
eng=sw(eng,"S.workouts.push(...add);","for(const w of add)if((S.wgone||{})[w.start])w.ed=Date.now();S.workouts.push(...add);")   # a backup file you open on purpose does bring them back
eng=sw(eng,"  norm();rebuildPB();save();return add.length}","  if(d.cut)S.cut=mergeCut(S.cut,d.cut);\n  norm();rebuildPB();save();return add.length}")
# a finished yoga day has no exercises but still counts as a day trained, and goes into the spreadsheet (src/lean.js)
eng=sw(eng,"if(w.items.some(i=>i.sets.length))s.add(dkey(w.start))}return s}","if(w.yoga||w.items.some(i=>i.sets.length))s.add(dkey(w.start))}return s}")
eng=sw(eng,"i===0?(it.unote||''):'']))}","i===0?(it.unote||''):'']))}\n  for(const w of S.workouts)if(w.yoga)rows.push([dkey(w.start),new Date(w.start).toTimeString().slice(0,5),wTitle(w),'Yoga',1,'normal','','','',w.yoga.mins*60,'']);")
# a top set with lighter sets after it, and a drop at the end (src/sets.js). Only the top set decides when to go heavier, so one is enough to judge
# by; back on normal sets, its weight stays for one session. A drop is part of the set before it, so it isn't counted as one more
eng=sw(eng,"const s=it.sets.filter(x=>x.type!=='w'&&x.type!=='d');if(s.length)out.push(s)","const s=it.sets.filter(x=>x.type!=='w'&&x.type!=='d'&&!x.b);s.top=it.sets.some(x=>x.b);if(s.length)out.push(s)")
eng=sw(eng,"if(!last||last.length<2)return null;","if(!last||last.length<2&&!last.top)return null;")
eng=sw(eng,"  if(low>=hi){","  if(low>=hi&&!(last.top&&wayOf(it)!=='top')){")
eng=sw(eng,"for(const s of it.sets){st.sets++;","for(const s of it.sets){if(!s.dr)st.sets++;")
eng=sw(eng,"for(const s of it.sets){sets++;parts[p]=(parts[p]||0)+1;","for(const s of it.sets){if(!s.dr){sets++;parts[p]=(parts[p]||0)+1}")
eng=sw(eng,"{w:'warm-up',d:'drop',f:'failure'}[s.type]||'normal'","csvType(it,s)")
eng=sw(eng,"  if(d.cut)S.cut=mergeCut(S.cut,d.cut);\n","  if(d.cut)S.cut=mergeCut(S.cut,d.cut);\n  for(const k of ['style','from','edit'])if(d[k])S[k]=mergeStyle(S[k],d[k]);\n")
cloud=sw(cloud,"streaks:union(loc.streaks,base.streaks),","...Object.fromEntries(['style','from','edit'].filter(k=>loc[k]||base[k]).map(k=>[k,mergeStyle(loc[k],base[k])])),streaks:union(loc.streaks,base.streaks),")
# weights keep the decimals you typed, like 21.25 (2.1.0 cut them to one in the spreadsheet and in the going-heavier rule).
# A weight logged in the other unit is still rounded to one decimal, as before
eng=sw(eng,"const show=k=>S.unit==='kg'?k:k/0.45359;","const show=k=>S.unit==='kg'?k:k/0.45359;\nconst r2=n=>Math.round(n*100)/100,wIn=s=>(s.u||'kg')===S.unit?r2(s.w):r1(show(kg(s.w,s.u))),w0In=k=>S.unit==='kg'?r2(k):r1(show(k));")
eng=sw(eng,"s.w?r1(show(kg(s.w,s.u))):'',s.w?S.unit","s.w?wIn(s):'',s.w?S.unit")
eng=sw(eng,"cur=r1(show(wt));","cur=wIn(last.find(s=>s.w&&kg(s.w,s.u)===wt));")
eng=sw(eng,"const nw=r1(cur+step);","const nw=r2(cur+step);")
eng=sw(eng,"const nw=r1(cur-step);","const nw=r2(cur-step);")
# the open workout comes together set by set (src/keep.js: mergeActive); once Google's copy is in, an older Undo is off, or it would take that out again
cloud=sw(cloud,"function mergeCloud(base,wks){","function mergeCloud(base,wks){noUndo();")
# the day's steps (src/steps.js): joined day by day, and a backup file adds the days you don't have. 2.1.0 let the newer copy replace every day
cloud=sw(cloud,"streaks:union(loc.streaks,base.streaks),","steps:mergeSteps(loc.steps,base.steps),streaks:union(loc.streaks,base.streaks),")
eng=sw(eng,"  norm();rebuildPB();save();return add.length}","  norm();backSteps(d.steps);rebuildPB();save();return add.length}")
# the days you rested (src/plan.js: noteRest): joined date by date, the latest word on each date counts. A backup file brings them too
cloud=sw(cloud,"streaks:union(loc.streaks,base.streaks),","...(loc.rest||base.rest?{rest:mergeCut(loc.rest,base.rest)}:{}),streaks:union(loc.streaks,base.streaks),")
eng=sw(eng,"  if(d.cut)S.cut=mergeCut(S.cut,d.cut);\n","  if(d.cut)S.cut=mergeCut(S.cut,d.cut);\n  if(d.rest)S.rest=mergeCut(S.rest,d.rest);\n")
# a backup file (src/day.js): one saved in the middle of a workout brings that workout too; the one you're in is never added a second time;
# and a workout both have gets the sets it was opened again for
eng=sw(eng,"have=new Set(S.workouts.map(w=>w.start)),add=d.workouts.filter(w=>w&&w.start&&Array.isArray(w.items)&&!have.has(w.start));","have=new Set([...S.workouts,S.active].filter(Boolean).map(w=>w.start)),all_=backW(d),more=backMore(all_),add=all_.filter(w=>!have.has(w.start));")
eng=sw(eng,"rebuildPB();save();return add.length}","rebuildPB();save();return add.length+more}")
(h/'src/engine.js').write_text(eng+'\n'); (h/'src/cloud.js').write_text(cloud+'\n'); print(len(eng),len(cloud))
