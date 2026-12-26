# Makes web/gear/*.webp: every equipment picture as its own small file. The approved ones come from ../renders/assets.json,
# the ones added for real exercises from ../renders/png/app3 (renders/parts3.py). Usage: python3 pictures.py
import json,base64,pathlib,io
from PIL import Image
import numpy as np
h=pathlib.Path(__file__).parent; o=h/'web/gear'; o.mkdir(parents=True,exist_ok=True); n=h.parent/'renders/png/app3'
A=json.loads((h.parent/'renders/assets.json').read_text())
for k,v in A.items():
    if k in('week4','week5','g15kg','g20kg'): continue
    (o/f'{k}.webp').write_bytes(base64.b64decode(v.split(',')[1]))
def add(name,f,q=86,feather=(0,0,0,0),cutoff=0,light=1,scale=1):
    a=np.asarray(Image.open(n/f).convert('RGBA')).astype(float); H,W=a.shape[:2]; lum=a[...,:3].max(2); al=a[...,3]; sh=(lum<30)&(al<150)
    if cutoff: al=np.where(sh,np.clip(al-cutoff,0,255),al)
    if light!=1: a[...,:3]=np.where(sh[...,None],a[...,:3],255-(255-a[...,:3])*light)
    m=np.ones((H,W)); s=lambda d,z:(lambda t:t*t*(3-2*t))(np.clip(d/z,0,1)); l,t,r,b=[v*3 for v in feather]; x=np.arange(W)[None]; y=np.arange(H)[:,None]
    if l:m*=s(x,l)
    if r:m*=s(W-1-x,r)
    if t:m*=s(y,t)
    if b:m*=s(H-1-y,b)
    a[...,3]=al*m; i=Image.fromarray(a.round().astype('uint8'),'RGBA')
    if scale!=1:i=i.resize((round(W*scale),round(H*scale)),Image.LANCZOS)
    i.save(o/f'{name}.webp','WEBP',quality=q,method=6,alpha_quality=90)
add('wiron','w-iron.png');add('wred','w-red.png');add('wglass','w-glass.png',light=.5);add('wshadow','w-shadow.png',80,(14,10,22,14),4);add('wstart','w-start.png');add('wseg','w-seg.png');add('wend','w-end.png')
for a,b in(('sa1','s-a1'),('sa','s-a'),('sg','s-g'),('sh','s-h')): add(a,b+'.png',84)
for k in('mat','bench','dip','kb'): add(k,k+'.png',86,(16,14,24,30),16)
for a,b in(('imat','t-mat'),('idip','t-dip'),('iflat','t-flat'),('ikb','t-kb')): add(a,b+'.png',88,(5,0,5,3),5)
for k in('1.25','2.5','5','10'): add('p'+k.replace('.','_'),f'g{k}.png',88,(26,16,26,14),3)
for k in(15,20): (o/f'p{k}.webp').write_bytes(base64.b64decode(A[f'g{k}kg'].split(',')[1]))
print(len(list(o.iterdir())),sum(f.stat().st_size for f in o.iterdir())//1024,'KB')
