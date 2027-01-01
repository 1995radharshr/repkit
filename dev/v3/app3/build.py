# Builds the RepKit app into web/ (exactly what would go live). Usage: python3 build.py [version]
#  1. engine.py     logic copied from the working app       2. pictures.py  equipment pictures (run by hand when they change)
#  3. this file     one index.html from src/, plus film, photos, voice, icons and the offline helper
import json,pathlib,re,shutil,subprocess,sys,hashlib
h=pathlib.Path(__file__).parent; src=h/'src'; web=h/'web'; web.mkdir(exist_ok=True); T=h.parent/'three-pages'; ON=h.parent/'onboarding'; F=h.parent/'explainer-film'
REPO=h.parents[2] if (h.parents[2]/'firestore.rules').exists() else pathlib.Path('/home/claude/1995radharshr/repkit')   # the repository: this folder is dev/v3/app3 in it
VER=sys.argv[1] if len(sys.argv)>1 else '3.14.0'
subprocess.run([sys.executable,str(h/'engine.py')],check=True)
R=lambda p:pathlib.Path(p).read_text()
mock=R(T/'index.src.html')
# the onboarding's own styles only apply inside #ob, so the two sheets can't disturb each other
def scope(css,pre):
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S); out=[];i=0
    while i<len(css):
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip(); d=1;k=j+1
        while d: d+={'{':1,'}':-1}.get(css[k],0); k+=1
        body=css[j+1:k-1]
        if head.startswith('@media') or head.startswith('@supports'): out.append(f'{head}{{{scope(body,pre)}}}')
        elif head.startswith('@') : out.append(f'{head}{{{body}}}')
        else:
            o=[]
            for s in head.split(','):
                s=s.strip()
                if s==':root': o.append(':root')
                elif s=='.app': o.append(pre)
                elif s.startswith('.app::before') or s.startswith('.scrolled'): o.append(pre+s.replace('.app','') if s.startswith('.app') else pre+s)
                else: o.append(f'{pre} {s}')
            out.append(f'{",".join(o)}{{{body}}}')
        i=k
    return '\n'.join(out)
onb=R(ON/'onboarding.css'); onb=onb.replace('@keyframes in{','@keyframes obin{').replace('animation:in ','animation:obin ')
style=R(T/'style.css')+'\n'+scope(onb,'#ob')+'\n'+R(src/'app.css')
# films: every finished folder in explainer-film/films
films=[]
# a film goes out as two files: film.json (words, views) and pack.bin (its stills). Packs are kept in packs/ and made again only when a still is newer
import base64
from concurrent.futures import ThreadPoolExecutor
out=web/'film'; out.mkdir(exist_ok=True); PK=h/'packs'; PK.mkdir(exist_ok=True)
for f in('film.js','film.css'): shutil.copy(F/'web'/f,out/f)
LIVE=REPO/'film'   # in the repository the stills aren't kept apart: they come out of the finished film/<id>/pack.bin
def unpack(i,p):
    a,_,b=(LIVE/i/'pack.bin').read_bytes().partition(b'\n'); p.write_text(json.dumps({x:base64.b64encode(b[k:k+n]).decode() for x,(k,n) in json.loads(a).items()}))
NEXT=h.parent/'explainers/next'   # finished films wait here; films/<id>/film.json holds the final words, the stills can stay where they were made
LOW=json.loads((F/'low.json').read_text()) if (F/'low.json').exists() else {}
def film(d):
    src=d if (d/'000.webp').exists() else NEXT/d.name
    try: j=json.loads((d/'film.json').read_text())
    except Exception: return print('film skipped, no description yet:',d.name)
    nb=max([b[2]+1 for p in j['pages'] for b in p.get('bad',[])] or [0]); need=j['n']+nb*j.get('each',25); names=[f'{i:03d}' for i in range(need)]+['hi']; p=PK/f'{d.name}.json'
    if not p.exists() and not (src/'000.webp').exists() and (LIVE/d.name/'pack.bin').exists(): unpack(d.name,p)
    if not p.exists() or p.stat().st_mtime<max([(src/f'{x}.webp').stat().st_mtime for x in('000',names[-2],'hi') if (src/f'{x}.webp').exists()] or [0]):
        have={x.stem for x in src.glob('*.webp')}; miss=[x for x in names if x not in have]
        if miss: return print('film skipped, still being made:',d.name,len(miss),'missing')
        p.write_text(json.dumps({x:base64.b64encode((src/f'{x}.webp').read_bytes()).decode() for x in names}))
    o=out/d.name
    if o.is_dir() and (o/'000.webp').exists(): shutil.rmtree(o)
    o.mkdir(exist_ok=True)
    if LOW.get(d.name): j['low']=LOW[d.name]   # mistakes that happen at the start of the pull, from tools/low_mistakes.py
    w=json.dumps(j,ensure_ascii=False); f=o/'film.json'
    if not f.exists() or f.read_text()!=w: f.write_text(w)
    b=o/'pack.bin'; (o/'pack.json').unlink(missing_ok=True)
    if not b.exists() or b.stat().st_mtime<p.stat().st_mtime:   # one line saying where each picture starts, then the pictures: a quarter smaller than text
        at={};k=0;parts=[]
        for x,v in json.loads(p.read_text()).items(): v=base64.b64decode(v); at[x]=[k,len(v)]; k+=len(v); parts.append(v)
        b.write_bytes(json.dumps(at,separators=(',',':')).encode()+b'\n'+b''.join(parts))
    return d.name
with ThreadPoolExecutor(24) as ex: films=[x for x in ex.map(film,sorted((F/'films').iterdir())) if x]
for d in out.iterdir():
    if d.is_dir() and d.name not in films: shutil.rmtree(d)
# the library's figures: one still from each film at the end of the strong part, cut to the figure, on the tile's own grey.
# film.json can name another still with "still": 20. Made once and kept in figures/ until the film's still changes
import io
from PIL import Image,ImageOps
import numpy as np
FIG=h/'figures'; FIG.mkdir(exist_ok=True); shutil.rmtree(web/'figures',ignore_errors=True); (web/'figures').mkdir()
for i in films:
    j=json.loads((F/'films'/i/'film.json').read_text()); raw=base64.b64decode(json.loads((PK/f'{i}.json').read_text())[f"{j.get('still',j['n']-1):03d}"]); key=hashlib.md5(raw).hexdigest()[:8]; o=FIG/f'{i}-{key}.webp'
    if not o.exists():
        [x.unlink() for x in FIG.glob(f'{i}-*.webp') if x.name.rsplit('-',1)[0]==i]
        im=Image.open(io.BytesIO(raw)).convert('RGB'); a=np.asarray(im).astype(float); H,W=a.shape[:2]; dark=(a.min(2)<214); ys=np.where(dark.sum(1)>2)[0]; xs=np.where(dark.sum(0)>2)[0]; m=int(W*.045)
        x0,x1,y0,y1=max(0,xs[0]-m),min(W,xs[-1]+m),max(0,ys[0]-m),min(H,ys[-1]+m); a=a[y0:y1,x0:x1]; hh,ww=a.shape[:2]; f=int(W*.05); r=lambda n:np.clip(np.minimum(np.arange(n)+.5,n-np.arange(n)-.5)/f,0,1)
        k=(r(hh)[:,None]*r(ww)[None])[...,None]; dk=np.clip((225-a.min(2,keepdims=True))/60,0,1); k=np.maximum(k,dk*np.clip(k*6,0,1)); a=255-(255-a)*k; a*=np.array([245,245,247])/255
        q=Image.fromarray(a.round().astype('uint8')); s=min(1,560/max(q.size)); q=q.resize((round(q.width*s),round(q.height*s)),Image.LANCZOS); q.save(o,quality=84,method=6)
    shutil.copy(o,web/'figures'/f'{i}.webp')
sizes=json.dumps(json.loads(R(h.parent/'renders/meta.json'))['sizes'])
js='\n'.join(R(src/f) for f in('engine.js','lean.js','gear.js','sets.js','done.js','today.js','keep.js','look.js','day.js','steps.js','count.js','plan.js','swap.js','edit.js','progress.js','me.js','sheet.js','onboard.js','main.js','cloud.js')).replace('/*SIZES*/{}',sizes).replace('/*FILMS*/[]',json.dumps(films)).replace('/*VERSION*/',VER)
nav=mock[mock.index('<nav '):mock.index('</nav>')+6]; dia=mock[mock.index('<dialog'):mock.index('</dialog>')+9].replace('id="bk"','id="bk" data-do="back"').replace('id="cl"','id="cl" data-do="close"')
s=R(src/'shell.html').replace('/*VERSION*/',VER)
for a,b in(('/*STYLE*/',style),('/*NAV*/',nav),('/*DIALOG*/',dia),('/*CONFIG*/','<script src="firebase-config.js"></script>'),('/*DATA*/',R(h/'from-2.1.0/data.json').replace('<','\\u003c')),('/*IMGS*/','{}'),('/*JS*/',js)):
    assert a in s,a; s=s.replace(a,b,1)
(web/'index.html').write_text(s)
for d in('voice',):
    if not (web/d).exists(): shutil.copytree(REPO/d,web/d)
shutil.copytree(h/'icons',web/'icons',dirs_exist_ok=True)
shutil.copy(REPO/'firebase-config.js',web/'firebase-config.js')
gear=sorted(p.name for p in (web/'gear').iterdir())
sw=R(src/'sw.js').replace('/*VERSION*/',VER).replace('/*GEAR*/[]',json.dumps(gear)); (web/'sw.js').write_text(sw)
m=json.loads(R(REPO/'manifest.webmanifest')); m['background_color']=m['theme_color']='#f3f3f5'; m['icons'][2]['src']='icons/icon-maskable.png'; m['description']='Your plan, one exercise at a time, one tap per set.'; (web/'manifest.webmanifest').write_text(json.dumps(m,indent=1))
print('index.html',len(s)//1024,'KB, films:',films)
