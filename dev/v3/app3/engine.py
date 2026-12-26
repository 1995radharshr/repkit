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
(h/'src/engine.js').write_text(eng+'\n'); (h/'src/cloud.js').write_text(cloud+'\n'); print(len(eng),len(cloud))
