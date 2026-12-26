# Home screen icon from the same 3D plates: two black, one red, on soft white. Usage: python3 icons.py
import pathlib
from PIL import Image
import numpy as np
h=pathlib.Path(__file__).parent; n=h.parent/'renders/png/app3'; sc=9
I={k:Image.open(n/f'Iw-{k}.png').convert('RGBA') for k in('iron','red','start','seg','end','shadow')}
def soft(i):
    a=np.asarray(i).astype(float); H,W=a.shape[:2]; s=lambda d,z:np.clip(d/z,0,1)**2*(3-2*np.clip(d/z,0,1)); x=np.arange(W)[None]; y=np.arange(H)[:,None]; a[...,3]*=s(x,120)*s(W-1-x,190)*s(y,90)*s(H-1-y,120); return Image.fromarray(a.round().astype('uint8'),'RGBA')
I['shadow']=soft(I['shadow'])
def make(size,zoom=1.0):
    N=2048; g=np.linspace(0,1,N)[:,None,None]; bg=(np.array([238,238,241])*(1-g)+np.array([255,255,255])*g); bg=np.repeat(bg,N,1).astype('uint8'); S=Image.fromarray(bg,'RGB').convert('RGBA')
    k=zoom*N/1500; step=(44.363*sc*k,6.0046*sc*k); cx,cy=N*.5-step[0]*1.02,N*.5-step[1]
    P=[(cx+j*step[0],cy+j*step[1]) for j in range(3)]
    def put(im,x,y): im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS); S.alpha_composite(im,(0,0)) if False else S.paste(im,(round(x-im.width/2),round(y-im.height/2)),im)
    for p in P: put(I['shadow'],*p)
    put(I['start'],P[0][0]-36.4*sc*k,P[0][1]-4.93*sc*k)
    for j,p in enumerate(P): put(I['red' if j==2 else 'iron'],*p); put(I['end' if j==2 else 'seg'],*p)
    return S.convert('RGB').resize((size,size),Image.LANCZOS)
o=h/'icons'; o.mkdir(exist_ok=True); big=make(1024,.8); big.resize((512,512),Image.LANCZOS).save(o/'icon-512.png'); big.resize((192,192),Image.LANCZOS).save(o/'icon-192.png'); big.resize((180,180),Image.LANCZOS).save(o/'apple-touch-icon.png'); make(512,.66).save(o/'icon-maskable.png')
