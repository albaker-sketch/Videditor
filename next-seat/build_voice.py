"""صوت ElevenLabs + وقفات داخل الصمت الحقيقي → vo/vo_full.wav و timeline.json (توقيت الكلمات من ElevenLabs نفسه)"""
import json, subprocess, wave, numpy as np
SR = 48000; START = 1.3; TAIL = 6.2
x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/elevenlabs_mazen.mp3','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout, np.int16).astype(np.float32)
# الجملة الأولى بصيغة المذكر: نفس طول القديمة، فالتوقيت بعدها ما يتغير
m = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','assets/l1_m.mp3','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout, np.int16).astype(np.float32)
x = x.copy(); q = int(2.73*SR); x[:q] = m[:q]*1.2
CUTS = [(2.73,.5),(6.83,1.3),(10.25,.35),(11.47,2.3),(12.87,2.6),(14.82,2.2),(17.36,.7)]
END6 = 20.13                                   # نهاية «مقعدك» (صمت حقيقي) — بعدها الجملة الجديدة من ملف ثاني
L7 = json.load(open('assets/l7.json', encoding='utf-8'))   # {file, from, to, words:[[كلمة, بداية, نهاية]]}
GAP7 = .75
sil = [(1.11,1.47),(2.53,2.94),(6.68,6.99),(10.12,10.39),(11.37,11.57),(12.78,12.97),(14.69,14.96),(17.18,17.54),(19.99,20.28)]
for c,_ in CUTS: assert any(a < c < b for a,b in sil), c
W = {'l1':[('قبل',.08,.32),('الورشة…',.4,1.06),('كان',1.48,1.68),('متخوّفًا',1.76,2.52)],
 'l2':[('وفي',2.96,3.2),('ختامها…',3.32,4.0),('خرج',4.16,4.48),('كل',4.56,4.8),('مشارك',5.0,5.36),('بفيديو',5.44,5.84),('من',5.92,6.0),('تصميمه',6.24,6.76)],
 'l3':[('لا',7.04,7.2),('برامج',7.4,7.6),('معقّدة…',7.68,8.36),('فقط',8.56,8.8),('فكرة',8.88,9.36),('وClaude',9.52,10.24)],
 'l4':[('شرح',10.48,10.72),('واضح…',10.88,11.44),('وتطبيق',11.6,12.16),('عملي…',12.24,12.86),('ومهارات',13.0,13.76),('تبقى',13.84,14.16),('معك',14.24,14.8)],
 'l5':[('والآن…',15.0,15.64),('ماذا',15.84,16.08),('عن',16.16,16.24),('فكرتك',16.32,16.8),('أنت؟',16.88,17.32)],
 'l6':[('المقعد',17.6,18.0),('القادم…',18.08,18.85),('قد',18.86,18.96),('يكون',19.04,19.36),('مقعدك',19.48,20.08)]}
def f(t): return round(START + t + sum(p for c,p in CUTS if t > c), 3)
out=[np.zeros(int(START*SR))]; prev=0; n=int(.005*SR)
for c,p in CUTS:
    i=int(c*SR); s=x[prev:i].copy(); s[:n]*=np.linspace(0,1,n); s[-n:]*=np.linspace(1,0,n); out+=[s,np.zeros(int(p*SR))]; prev=i
out+=[x[prev:int(END6*SR)],np.zeros(int(GAP7*SR))]; T7=sum(map(len,out))/SR
if L7['file']:
    z=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',L7['file'],'-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout,np.int16).astype(np.float32)[int(L7['from']*SR):int(L7['to']*SR)].copy()
    z*=L7.get('gain',1); z[:n]*=np.linspace(0,1,n); z[-n:]*=np.linspace(1,0,n)
else: z=np.zeros(int((L7['to']-L7['from'])*SR))
out+=[z,np.zeros(int(TAIL*SR))]; y=np.concatenate(out)
w=wave.open('vo/vo_full.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.astype(np.int16).tobytes()); w.close()
vo=[{'id':k,'text':' '.join(a for a,_,_ in v),'start':f(v[0][1]),'end':f(v[-1][2]),'words':[{'w':a,'s':f(s),'e':f(e)} for a,s,e in v]} for k,v in W.items()]
g=lambda t: round(T7+t-L7['from'],3)
vo.append({'id':'l7','text':' '.join(q[0] for q in L7['words']),'start':g(L7['words'][0][1]),'end':g(L7['words'][-1][2]),'words':[{'w':q[0],'s':g(q[1]),'e':g(q[2])} for q in L7['words']]})
V={v['id']:v for v in vo}; ids=['hook','wall','formula','quotes','idea','seat','cta','end']; ln=['l1','l2','l3','l4','l5','l6','l7',None]
st=[0]+[round(V[l]['start']-.15,3) for l in ln[1:7]]; st.append(round(V['l7']['end']+1.15,3)); D=round(len(y)/SR,3)
sc=[{'id':a,'file':f'scenes/{a}.js','start':st[i],'end':st[i+1] if i<7 else D,'lines':[ln[i]] if ln[i] else []} for i,a in enumerate(ids)]
P=json.load(open('project.json')) ; tr={s['id']:s.get('transition') for s in P['scenes']}
for s in sc:
    if tr.get(s['id']): s['transition']=tr[s['id']]
bpm=P['bpm']; beats=[round(i*60/bpm,4) for i in range(int(D*bpm/60)+1)]
json.dump({'duration':D,'bpm':bpm,'beatsPerBar':4,'beatOffset':0,'beats':beats,'bars':beats[::4],'sections':[{'name':'intro','start':0,'end':D}],'scenes':sc,'vo':vo},open('timeline.json','w'),ensure_ascii=False,indent=1)
for s in sc: print(f"{s['id']:8s}{s['start']:6.2f} → {s['end']:6.2f}")
print([ (w['w'],w['s']) for w in V['l4']['words']])
