# Adds only the phrases missing from an existing Kokoro voice sprite (keeps every existing clip and its position).
import sys,json,os,subprocess,wave,time,numpy as np
from kokoro_onnx import Kokoro
from phrases import P
name,voice,speed=sys.argv[1],sys.argv[2],float(sys.argv[3])
meta=json.load(open(f'out/{name}.json'));sr=meta['sr'];idx=meta['clips']
with wave.open(f'out/{name}.wav') as w: base=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32767
new=[k for k in P if k not in idx];print(name,'adding',len(new),flush=True)
k=Kokoro('/tmp/kokoro/kokoro-v1.0.onnx','/tmp/kokoro/voices-v1.0.bin');gap=np.zeros(int(sr*0.25),dtype=np.float32);parts=[base];pos=len(base);t0=time.time()
def trim(a,th=0.012):
    nz=np.where(np.abs(a)>th)[0]
    if not len(nz):return a
    return a[max(0,nz[0]-int(sr*.02)):min(len(a),nz[-1]+int(sr*.07))]
peak=np.abs(base).max() or 0.9
for i,key in enumerate(new):
    a,_=k.create(P[key],voice=voice,speed=speed,lang='en-us');a=trim(a.astype(np.float32));a=a/max(1e-6,np.abs(a).max())*peak*0.95
    idx[key]=[round(pos/sr,3),round(len(a)/sr,3)];parts+=[a,gap];pos+=len(a)+len(gap)
    if i%40==0:print(i,round(time.time()-t0),'s',flush=True)
pcm=np.clip(np.concatenate(parts),-1,1)
with wave.open(f'out/{name}.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((pcm*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'out/{name}.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=3dB,alimiter=limit=0.95','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k',f'out/{name}.mp3'],check=True)
json.dump({'sr':sr,'clips':idx},open(f'out/{name}.json','w'));print(name,'done',len(idx),'clips',round(time.time()-t0),'s')
