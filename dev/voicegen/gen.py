import sys,wave,json,os,subprocess,numpy as np
from piper import PiperVoice
from piper.config import SynthesisConfig
from phrases import P
name,model,ls=sys.argv[1],sys.argv[2],float(sys.argv[3])
v=PiperVoice.load(model+'.onnx',config_path=model+'.onnx.json')
cfg=SynthesisConfig(length_scale=ls,noise_scale=0.667,noise_w_scale=0.8)
sr=v.config.sample_rate;gap=np.zeros(int(sr*0.25),dtype=np.int16);parts=[];idx={};pos=0
def trim(a,th=300):
    nz=np.where(np.abs(a)>th)[0]
    if not len(nz):return a
    s=max(0,nz[0]-int(sr*.02));e=min(len(a),nz[-1]+int(sr*.06));return a[s:e]
for k,t in P.items():
    chunks=[c.audio_int16_array for c in v.synthesize(t,syn_config=cfg)]
    sil=np.zeros(int(sr*0.16),dtype=np.int16)
    j=[]
    for c in chunks: j+=[trim(c),sil]
    a=np.concatenate(j[:-1])
    idx[k]=[round(pos/sr,3),round(len(a)/sr,3)]
    parts+= [a,gap];pos+=len(a)+len(gap)
pcm=np.concatenate(parts)
os.makedirs('out',exist_ok=True)
with wave.open(f'out/{name}.wav','wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'out/{name}.wav','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=4dB,alimiter=limit=0.95','-ar','22050','-ac','1','-c:a','libmp3lame','-b:a','40k',f'out/{name}.mp3'],check=True)
json.dump({'sr':sr,'clips':idx},open(f'out/{name}.json','w'))
print(name,len(idx),round(pos/sr,1),'s',os.path.getsize(f'out/{name}.mp3')//1024,'KB')
