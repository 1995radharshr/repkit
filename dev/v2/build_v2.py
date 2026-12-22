# RepKit 2.0 build: run from dev/v2 with `python3 build_v2.py`.
# 1. start from the 6 Day engine (app.prev.js), 2. splice in the 2.0 screens (edit_app5.py),
# 3. build the page shell with the graphite styles (src5.py), 4. assemble index.html with data and photo map,
# 5. add the GitHub Pages head (Firebase settings, description) and write ../../index.html.
import shutil,subprocess,sys
shutil.copy('app.prev.js','app.js')
subprocess.run([sys.executable,'edit_app5.py'],check=True)
subprocess.run([sys.executable,'src5.py'],check=True)
h=open('src.html').read().replace('/*DATA*/',open('data.json').read()).replace('/*IMGS*/',open('imgs.json').read()).replace('/*APP*/',open('app.js').read())
head='<meta name="description" content="RepKit: voice-guided workout tracker with plans, personal bests, levels and milestones.">\n<script src="firebase-config.js?v=2.0.1"></script>\n'
h=h.replace('<title>RepKit</title>','<title>RepKit</title>\n'+head,1)
open('../../index.html','w').write(h);print('built index.html',len(h)//1024,'KB')
