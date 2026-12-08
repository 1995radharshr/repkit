# Builds a voice sprite with Kokoro (more natural than Piper). Same output format as gen.py.
import sys,json,os,subprocess,wave,time,numpy as np
from kokoro_onnx import Kokoro
from phrases import P
name,voice,speed=sys.argv[1],sys.argv[2],float(sys.argv[3])
only=sys.argv[4].split(',') if len(sys.argv)>4 else None
k=Kokoro('/tmp/kokoro/kokoro-v1.0.onnx','/tmp/kokoro/voices-v1.0.bin')
sr=24000;gap=np.zeros(int(sr*0.25),dtype=np.float32);parts=[];idx={};pos=0;t0=time.time()
def trim(a,th=0.012):
    nz=np.where(np.abs(a)>th)[0]
    if not len(nz):return a
    s=max(0,nz[0]-int(sr*.02));e=min(len(a),nz[-1]+int(sr*.07));return a[s:e]
items=[(x,P[x]) for x in only] if only else list(P.items())
for i,(key,t) in enumerate(items):
    a,_=k.create(t,voice=voice,speed=speed,lang='en-us');a=trim(a.astype(np.float32))
    idx[key]=[round(pos/sr,3),round(len(a)/sr,3)];parts+=[a,gap];pos+=len(a)+len(gap)
    if i%100==0:print(i,round(time.time()-t0),'s',flush=True)
pcm=np.concatenate(parts);pcm=pcm/max(1e-6,np.abs(pcm).max())*0.9
os.makedirs('out',exist_ok=True)
with wave.open(f'out/{name}.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((pcm*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'out/{name}.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=3dB,alimiter=limit=0.95','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k',f'out/{name}.mp3'],check=True)
json.dump({'sr':sr,'clips':idx},open(f'out/{name}.json','w'))
print(name,len(idx),round(pos/sr,1),'s',os.path.getsize(f'out/{name}.mp3')//1024,'KB',round(time.time()-t0),'s')
