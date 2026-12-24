# RepKit 2.1 preview: replaces the 6 Day plan with Batman's 6-day push pull legs (Dec 23).
# Runs after align_202.py (see build_v2.py). Skip it with `python3 build_v2.py --no-ppl` to build 2.0.2 alone.
# Saved data is untouched: the plan keeps its id 'six', so "next day" and schedules carry over,
# and workouts already logged on the old 6 Day plan stay in history under their own names.
import re
def rep(path,old,new):
    s=open(path).read();assert s.count(old)==1,(path,old[:60]);open(path,'w').write(s.replace(old,new))

PLAN=r"""/* ready-made plans: days of [exercise, sets, reps or seconds, options]
   options: rng = rep range shown, note = cue under the name, w = starting weight in kg (used until
   there is history), step = how much heavier "one step up" is on that kit, in kg (default 2.5) */
const PPL_DAYS={
 push:{name:'Push',focus:'Chest, shoulders & triceps',wu:['armcirc','armswing','wallslide','deadhang','bwsquat','hip9090'],cd:['chest','tri','breathe'],items:[
  ['machinepress',3,10,{rng:'8–10',w:17.5,note:'Weight is per side'}],
  ['incdb',3,10,{rng:'10',w:10,note:'Weight is per dumbbell'}],
  ['dbpress',3,12,{rng:'10–12',w:7.5,note:'Seated. Weight is per dumbbell'}],
  ['lat',3,12,{rng:'12',w:7.5}],
  ['pecdeck',3,12,{rng:'10–12',w:35,step:5,note:'Machine fly'}],
  ['pushdown',3,12,{rng:'10–12',w:35,step:5}],
  ['plank',3,30,{rng:'30 s'}]]},
 pull:{name:'Pull',focus:'Back, biceps & grip',wu:['armcirc','armswing','wallslide','deadhang','bwsquat','hip9090'],cd:['lat','child','bicep'],items:[
  ['pullup',3,7,{rng:'7',note:'Aim for 7. Use the assisted machine if needed'}],
  ['latpd',3,12,{rng:'10–12',w:45.5,step:4.5}],
  ['cablerow',3,10,{rng:'10',w:36.1,step:4.5,note:'Wide grip. One step up from 31.6 kg'}],
  ['backext',3,12,{rng:'12'}],
  ['preacher',3,12,{rng:'10–12',w:17.5,note:'EZ bar. One step up from 15 kg'}],
  ['inchammer',3,12,{rng:'12',w:7.5,note:'Seated on an incline bench'}],
  ['wristcurl',2,15,{rng:'15',w:10,note:'10 kg bar'}],
  ['revwrist',2,15,{rng:'15',w:10,note:'10 kg bar'}],
  ['hangknee',3,10,{rng:'10'}]]},
 legs:{name:'Legs',focus:'Quads, hamstrings & calves',wu:['hip9090','bwsquat','legfb','deadhang','armcirc'],cd:['quad','ham','calf'],items:[
  ['legpress',3,12,{rng:'10–12',w:70,step:5}],
  ['dbrdl',3,10,{rng:'10',w:10,note:'Weight is per dumbbell'}],
  ['legcurl',3,12,{rng:'10–12',w:35,step:5}],
  ['stepup',3,10,{rng:'10 per leg',w:10,step:2,note:'Kettlebells. Weight is per hand'}],
  ['legext',3,12,{rng:'12',w:31.8,step:4.5}],
  ['calf',3,15,{rng:'15'}]]}};
const pplDay=k=>JSON.parse(JSON.stringify(PPL_DAYS[k]));
const SIX={id:'six',name:'6 Day PPL',per:'6 days a week · Sunday rest',lvl:2,goal:'Push, pull and legs, each twice a week',
 about:'Monday and Thursday push, Tuesday and Friday pull, Wednesday and Saturday legs, Sunday rest. Stop every set 1–2 reps short of failure. When you reach the top of the rep range on every set, go one step heavier next time. Finish each day with a 10–15 minute incline walk and log it under Cardio.',
 days:[pplDay('push'),pplDay('pull'),pplDay('legs'),pplDay('push'),pplDay('pull'),pplDay('legs')]};
"""
s=open('app.js').read()
a=s.index('/* ready-made plans: days of [exercise, sets, reps or seconds] */\nconst SIX=');b=s.index('const PLANS=[SIX,')
s=s[:a]+PLAN+s[b:];open('app.js','w').write(s)

# carry the starting weight and step from the plan into the workout
rep('app.js',"if(x.rng)it.rng=x.rng;if(x.note)it.note=x.note}A.items.push(it)",
    "if(x.rng)it.rng=x.rng;if(x.note)it.note=x.note;if(x.w!=null)it.w0=x.w;if(x.step)it.step=x.step}A.items.push(it)")
# with no history for an exercise, the weight box starts at the plan's starting weight
rep('app.js',"return {w:base.w?r1(show(kg(base.w,base.u))):'',",
    "return {w:base.w?r1(show(kg(base.w,base.u))):it.w0!=null?r1(show(it.w0)):'',")
# next-weight hint: "one step up" uses the plan's step for that machine (kg only; lb keeps 5)
rep('app.js',"const nw=r1(show(w)+(S.unit==='kg'?2.5:5))",
    "const nw=r1(show(w)+(S.unit==='kg'?(it.step||2.5):5))")

# 2.1 auto progression: swap the old next-weight hint for the progression rules in prog21.js
import re
a=open('app.js').read();i=a.index('function nextHint(it){');j=a.index("Try ${top+1} reps.`}}",i)+len("Try ${top+1} reps.`}}")
a=a[:i]+open('prog21.js').read()+a[j:];open('app.js','w').write(a)
# prefill from last time only when auto progression is off (sug stays as before)
# Today and session lists show the next target in place of last time's numbers
rep('app.js',"${p?` · ${esc(prevTxt(p,ex))}`:''}</span></span>${lv>1?","${(t=>t?` · ${esc(t)}`:p?` · ${esc(prevTxt(p,ex))}`:'')(targetTxt(x))}</span></span>${lv>1?")
# Settings: the on/off switch, saved as cfg.prog (missing = on, so old saved data needs no change)
rep('app.js',"Plans can override this.</span></span></label>",
    "Plans can override this.</span></span></label>\n   <label class=\"tgl\"><input type=\"checkbox\" data-cf=\"prog\" ${S.cfg.prog!==false?'checked':''}><span><b>Auto progression</b><br><span class=\"mute\">Sets your next weight and reps from your last session. You can always type your own numbers.</span></span></label>")
rep('app.js',"S.cfg[f]=f==='smart'||f==='wu'||f==='sfx'?t.checked:+t.value;","S.cfg[f]=f==='smart'||f==='wu'||f==='sfx'||f==='prog'?t.checked:+t.value;")
print('plan_ppl done')
