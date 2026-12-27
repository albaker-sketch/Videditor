"""صوت نظيف: DeepFilterNet ثم صمت نقي بين الجمل (بلا أنفاس) + توقيت الكلمات. usage: voice.py <au_dir> <project>"""
import numpy as np, soundfile as sf, json, sys, subprocess
A,P=sys.argv[1:3]
x,sr=sf.read(A+'/out/a.wav'); seg=json.load(open(A+'/seg.json'))
gaps=[.5,1.0,2.0,.45,.5,1.5,.9,1.1,2.2,.55,2.2,.8,2.0,.23,.8,3.0,.9]
txt=["نَبْتَةٌ تَميلُ مَعَ كُلِّ ريح","وشَجَرَةٌ لا تَنْحَني أَبَدًا","أَيُّهُما يَبْقى؟","عَنْ أَبي هُرَيْرَةَ رَضِيَ اللهُ عَنْهُ","عَنِ النَّبِيِّ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ","أَنَّهُ قالَ","مَثَلُ المُؤْمِنِ كَمَثَلِ خامَةِ الزَّرْعِ","يَفيءُ وَرَقُهُ مِنْ حَيْثُ أَتَتْها الرِّيحُ تُكَفِّئُها","فَإِذا سَكَنَتِ اعْتَدَلَتْ","وَكَذلِكَ المُؤْمِنُ","يُكَفَّأُ بِالبَلاءِ","وَمَثَلُ الكافِرِ كَمَثَلِ الأَرْزَةِ","صَمَّاءَ مُعْتَدِلَةً","حَتَّى","يَقْصِمَها اللهُ","إِذا شاءَ","قَدْ يَميلُ المُؤْمِنُ","لكِنَّهُ يَعْتَدِلُ"]
W=[w for s in json.load(open(A+'/w.json'))['segments'] for w in s['words']]
assert len(W)==sum(len(t.split()) for t in txt),(len(W),sum(len(t.split()) for t in txt))
rms=[np.sqrt(np.mean(x[int(a*sr):int(b*sr)]**2)) for a,b in seg]; ref=np.median(rms)
t=.8; pos=[]
for i,(a,b) in enumerate(seg): pos.append(t); t+=b-a+(gaps[i] if i<len(gaps) else 0)
total=t+6.2
y=np.zeros(int(total*sr)); lines=[]; k=0
for i,(a,b) in enumerate(seg):
    pre=.05; post=min(.16,(gaps[i] if i<len(gaps) else 1)*.45)
    c=x[int((a-pre)*sr):int((b+post)*sr)].copy()
    f=int(.04*sr); g=int(post*.9*sr); c[:f]*=np.linspace(0,1,f)**2; c[-g:]*=np.linspace(1,0,g)**2
    c*=(ref/rms[i])**.6
    s=int((pos[i]-pre)*sr); y[s:s+len(c)]+=c
    ws=[]; toks=txt[i].split()
    for j,w in enumerate(toks):
        s0=a if j==0 else min(max(W[k]['start'],a),b-.1); ws.append([w,s0]); k+=1
    ws=[{'w':w,'s':round(pos[i]+s0-a,3)} for w,s0 in ws]
    lines.append({'s':round(pos[i],3),'e':round(pos[i]+b-a,3),'words':ws})
sf.write(A+'/edit.wav',y,sr)
F="highpass=f=75,equalizer=f=240:t=q:w=1.1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=2,deesser=i=0.25,acompressor=threshold=-22dB:ratio=2.6:attack=10:release=140:makeup=3,alimiter=limit=0.8"
subprocess.run(['ffmpeg','-v','error','-y','-i',A+'/edit.wav','-af',F,'-ar','48000','-c:a','pcm_s16le',P+'/audio/voice_clean.wav'],check=True)
json.dump({'duration':round(total,3),'lines':lines},open(P+'/film/src/timing.json','w'),ensure_ascii=False,indent=1)
for l in lines: print(l['s'],l['e'],' '.join(f"{w['w']}@{w['s']}" for w in l['words']))
print(total)
