#!/usr/bin/env python3
"""بلا موسيقى: صوت مازن + مؤثرات حركة خفيفة → renders/final.mp4 · python3 score.py <motion-dir> [اسم الملف]"""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, sys.argv[1]); import audio as A
P=os.path.dirname(os.path.abspath(__file__)); SR=A.SR; R=f'{P}/renders'; tl=json.load(open(f'{P}/timeline.json')); N=int(tl['duration']*SR)
S={s['id']:s['start'] for s in tl['scenes']}; V={v['id']:v['words'] for v in tl['vo']}; w=lambda l,i:V[l][i]['s']; e=lambda l,i:V[l][i]['e']
vo=A.read_wav(f'{P}/vo/vo_full.wav')[:N]; vo=np.pad(vo,(0,N-len(vo))); ref=A.rms_db(vo[np.abs(vo)>.01]); fx=np.zeros((N+3*SR,2)); G=A.SFX(7)
C=[('pop',.2,.35),('pop',w('l1',0)-.15,.5),('typing',w('l2',5),.22),('scratch',e('l2',7)+.35,.2),('pop',w('l3',0)+.55,.4),('whoosh',w('l3',5)+.3,.4),('pop',w('l3',9),.45),('swoosh-pass',e('l4',4)+.1,.35),('pop',w('l4',6),.55),
('pop',w('l5',0)+.1,.45),('slide',w('l5',2),.35),('pop',w('l5',3)+.2,.5),('pop',w('l5',5)-.05,.4),('whoosh',w('l5',5)+.3,.25),('pop',w('l5',7)-.05,.4),('pop',w('l6',3),.5),('pop',w('l6',6),.5),('slide',w('l7',3),.35),('slide',w('l7',5),.35),('pop',e('l7',7)+.1,.35),
('pop',w('l8',0)+.25,.35),('pop',w('l8',2)-.05,.45),('pop',w('l8',4)+.25,.35),('whoosh',S['reveal']+.5,.45),('slide',w('l9',2)+.2,.3),('pop',w('l9',5),.45),('pop',w('l10',3)+.1,.5),('whoosh',S['end'],.25),('pop',S['end']+1.2,.3)]
for k,t,g in C:
    s,an=G.make(k,**({'dur':1.0} if k=='typing' else {})); i=max(0,int((t-an)*SR)); j=min(len(fx),i+len(s)); fx[i:j]+=s[:j-i]*g*A.db(ref-7)
m=A.st(vo)+fx[:N]; A.write_wav(f'{R}/pre.wav',m/np.max(np.abs(m))*.9); A.loudnorm(f'{R}/pre.wav',f'{R}/mix.wav',I=-14,TP=-1.5)
o=sys.argv[2] if len(sys.argv)>2 else f'{R}/final.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{R}/video.mp4','-i',f'{R}/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',o],check=True); print('OK',A.measure(f'{R}/mix.wav'))
