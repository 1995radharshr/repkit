# RepKit 2.0 build: run from dev/v2 with `python3 build_v2.py`.
# 1. start from the 6 Day engine (app.prev.js), 2. splice in the 2.0 screens (edit_app5.py),
# 3. build the page shell with the graphite styles (src5.py), 4. assemble index.html with data and photo map,
# 5. add the GitHub Pages head (Firebase settings, description) and write ../../index.html.
import shutil,subprocess,sys
shutil.copy('app.prev.js','app.js')
subprocess.run([sys.executable,'edit_app5.py'],check=True)
subprocess.run([sys.executable,'src5.py'],check=True)
subprocess.run([sys.executable,'align_202.py'],check=True)  # 2.0.2 alignment pass
PPL='--no-ppl' not in sys.argv  # 2.1 preview: new push pull legs plan (plan_ppl.py + ppl_extra.json)
if PPL:subprocess.run([sys.executable,'plan_ppl.py'],check=True)
import json
data=json.load(open('data.json'))
imgs=json.load(open('imgs.json'))
if PPL:
  data['ex']+=json.load(open('ppl_extra.json'))  # exercises the library was missing
  imgs['hangknee']=['hangknee_0.webp','hangknee_1.webp']  # photos in img/
h=open('src.html').read().replace('/*DATA*/',json.dumps(data,ensure_ascii=False,separators=(',',':'))).replace('/*IMGS*/',json.dumps(imgs,separators=(',',':'))).replace('/*APP*/',open('app.js').read())
head='<meta name="description" content="RepKit: voice-guided workout tracker with plans, personal bests, levels and milestones.">\n<script src="firebase-config.js?v=2.1.0"></script>\n'
h=h.replace('<title>RepKit</title>','<title>RepKit</title>\n'+head,1)
open('../../index.html','w').write(h);print('built index.html',len(h)//1024,'KB')
