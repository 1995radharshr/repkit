# Every line the RepKit coach can say. key -> text. Used to record audio and as the fallback text.
W=['zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty','Twenty-one','Twenty-two','Twenty-three','Twenty-four','Twenty-five','Twenty-six','Twenty-seven','Twenty-eight','Twenty-nine','Thirty']
P={}
for n in range(1,31):
    P[f'n{n}']=W[n]+'.'
    P[f'n{n}_two']=f'{W[n]}. Two more.'
    P[f'n{n}_last']=f'{W[n]}. Last one, make it count!'
    P[f'n{n}_half']=f'{W[n]}. Halfway there.'
    P[f'left{n}']=f'{W[n]} to go.'
    P[f'done{n}']=f"That's {W[n].lower()}. Great set!"
for n in range(1,21):
    P[f'doneeach{n}']=f"That's {W[n].lower()} each side. Great work!"
for s in range(10,130,10):
    words={10:'Ten',20:'Twenty',30:'Thirty',40:'Forty',50:'Fifty',60:'One minute',70:'Seventy',80:'Eighty',90:'Ninety',100:'One hundred',110:'One hundred ten',120:'Two minutes'}[s]
    P[f'sec{s}']=words+('.' if 'minute' in words else ' seconds.')
import json,os
_D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'data.json')))
CUES=sorted({p[0] for ph in _D['pat'].values() for p in ph})
STRONG={'Drive up','Press','Push','Press up','Pull','Row','Stand tall','Extend','Push back','Rise','Raise','Shrug','Curl','Crunch','Push down','Hug in','Step up','Kick back','Push out','Toes up','Pull back','Press out','Twist'}
for c in CUES:
    P['cue_'+c.lower().replace(' ','_')]=c+('!' if c in STRONG else '.')
for c,(l,r) in _D['alt'].items():
    k=c.lower().replace(' ','_');P[f'alt_{k}_l']=l;P[f'alt_{k}_r']=r
P.update({
 'ready':'Get ready.','go':"Let's go!",'tap':'Tap the ring for each rep.',
 'switch':'Switch sides.','other':'Other side. Here we go.',
 'brace':'Brace. And hold.','holdtime':'Time! Great hold.','keep':'Keep going if you can.','holdswitch':'Time. Switch sides.','otherhold':'Other side. Brace, and hold.',
 'halfhold':'Halfway. Stay tight.','tenleft':'Ten seconds left. Stay with it.',
 'rest1':'Good set. Rest up.','rest2':'Nice work. Take your rest.','rest3':'Shake it out. Breathe.',
 'rest10':'Ten seconds. Get set.','restover':"Rest's over. Next set.",'alldone':'All sets done. Great work!',
 'g_slow':'Slow and controlled.','g_smooth':'Nice and smooth.','g_tight':'Stay tight.','g_got':"You've got this.",'g_strong':'Strong finish.','g_breathe':'Breathe.','g_control':'Control it.',
 'paused':'Paused.','test':"Voice guide is on. Let's get to work.",
 'pb':'New personal best!','pb2':"That's a new record. Well done!",'nextex':'Nice. On to the next exercise.','wdone':'Workout complete. Great session!'
})
TIPS={e['id']:e['tips'] for e in _D['ex']}
for k,(a,b) in TIPS.items():
    P[f'tip_{k}_0']=a; P[f'tip_{k}_1']=b
P.update({'e_two':'Two more.','e_last':'Last one. Make it count!','e_half':'Halfway there.','e_three':'Three more. Stay strong.'})

import sys as _s;_s.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from warm import phrases as _wp
P.update(_wp())

P.update({'fail1':"That's where the growth is.",'fail2':"Empty tank. That's how it's done.",'fail3':'Every rep past easy is a rep that counts.','fail4':'You just found your limit. Next time, it moves.','fail5':'That set built you. Own it.','fail6':'Max effort. Respect.',
 'exdone1':'Exercise done. Nice work.','exdone2':"That one's in the books.",'exdone3':'Done. On to the next.'})
