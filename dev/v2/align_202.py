# RepKit 2.0.2 alignment pass: small text edits to the built app.js and src.html.
# Runs after edit_app5.py and src5.py (see build_v2.py).
def rep(path,old,new):
    s=open(path).read();assert s.count(old)==1,(path,old);open(path,'w').write(s.replace(old,new))
# Let the page use the full phone screen so the notch and home bar spacing (safe areas) work
# when RepKit is added to the home screen. Without this the top bar can sit under the clock.
rep('src.html','<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">')
# Set options sheet: shorter notes so each line fits a small phone, and no "PB" wording.
rep('src.html','Change numbers <span class="mute">puts this set back to edit</span>','Change numbers <span class="mute">edit this set</span>')
rep('src.html','Warm-up <span class="mute">not counted for PBs</span>','Warm-up <span class="mute">not counted as a best</span>')
rep('app.js',"[t.pbs.length+'','new PBs']","[t.pbs.length+'','new bests']")
# After a set is logged the rest bar slides up; scroll a little so the next set's row stays above it.
rep('app.js',"  selBar();if(keep)window.scrollTo(0,y)}",
    "  selBar();if(keep)window.scrollTo(0,y);keepCurVisible()}\n"
    "function keepCurVisible(){if(!document.body.classList.contains('resting'))return;const r=document.querySelector('.xt-r.cur'),b=document.getElementById('rest');if(!r||!b)return;\n"
    "  const gap=r.getBoundingClientRect().bottom-b.getBoundingClientRect().top+12;if(gap>0)window.scrollBy(0,gap)}")
rep('app.js',"$('#rest').classList.add('on');clearInterval(R.t);","$('#rest').classList.add('on');requestAnimationFrame(keepCurVisible);clearInterval(R.t);")
# Sound effects setting said "PBs"; RepKit never uses that label
rep('app.js','completed exercises, PBs, failure sets','completed exercises, personal bests, failure sets')
print('align_202 done')
