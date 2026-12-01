import json,shutil,sys
sys.path.insert(0,'voicegen')
from phrases import P
d=json.load(open('voicegen/data.json'))
import warm;d['warm']=warm.data()
h=open('src.html').read().replace('/*DATA*/',json.dumps(d,separators=(',',':')).replace('<','\\u003c')).replace('/*IMGS*/',open('voicegen/imgs.json').read()).replace('/*APP*/',open('app3.js').read())
open('index.html','w').write(h)
for n in ['ryan','lessac']:
    try:
        v=json.load(open(f'voicegen/out/{n}.json'));v['text']=P;json.dump(v,open(f'voice/{n}.json','w'),separators=(',',':'));shutil.copy(f'voicegen/out/{n}.mp3',f'voice/{n}.mp3')
    except Exception as e: print('voice',n,e)
print('built',len(h)//1024,'KB')
