# Builds the GitHub Pages version of RepKit into ./site
import shutil,os,json
from PIL import Image,ImageDraw
src=open('index.html').read()
head='''<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#2f5bff">
<link rel="apple-touch-icon" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="description" content="RepKit: voice-guided workout tracker with plans, personal bests and streaks.">
<script src="firebase-config.js?v=1.1.0"></script>
'''
site=src.replace('<title>RepKit</title>','<title>RepKit</title>\n'+head,1)
os.makedirs('site',exist_ok=True)
open('site/index.html','w').write(site)
for d in ['img','voice']:
    if os.path.exists('site/'+d):shutil.rmtree('site/'+d)
    shutil.copytree(d,'site/'+d)
if not os.path.exists('site/firebase-config.js'):
    open('site/firebase-config.js','w').write('''// RepKit: Firebase settings for Google sign-in and cloud storage.
// Paste the values from Firebase console > Project settings > Your apps > Web app.
// These values are not secret: access to data is protected by firestore.rules.
// Leave apiKey empty to run RepKit without sign-in (data stays on the device).
window.REPKIT_FIREBASE = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};
''')
json.dump({"name":"RepKit","short_name":"RepKit","start_url":"./","display":"standalone","background_color":"#ffffff","theme_color":"#2f5bff",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]},open('site/manifest.json','w'),indent=1)
for n in (192,512):
    im=Image.new('RGB',(n,n),'#2f5bff');d=ImageDraw.Draw(im);u=n/28
    def R(x,y,w,h,c):d.rounded_rectangle([x*u+n*.1,y*u+n*.1,(x+w)*u+n*.1,(y+h)*u+n*.1],radius=1.5*u,fill=c)
    s=.8
    for (x,y,w,h) in [(1,9,5,10),(22,9,5,10),(6,6,4,16),(18,6,4,16),(10,12.5,8,3)]:
        d.rounded_rectangle([n*.1+x*u*s,n*.1+y*u*s+n*.08,n*.1+(x+w)*u*s,n*.1+(y+h)*u*s+n*.08],radius=1.2*u*s,fill='#ffffff')
    im.save(f'site/icon-{n}.png')
open('site/.nojekyll','w').write('')
print('site built',sum(len(f) for _,_,f in os.walk('site')),'files')
