"""مكساج: صوت المتكلم + ريح وحفيف وقصم مولّدة من منحنى الحركة (wind.json). بلا موسيقى."""
import numpy as np, soundfile as sf, json, subprocess, os
from scipy.signal import butter, sosfilt, sosfiltfilt
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sr=48000
v,_=sf.read(P+'/audio/voice_clean.wav'); n=len(v); t=np.arange(n)/sr
J=json.load(open(P+'/film/src/wind.json')); K=np.array(J['keys']); R=np.random.default_rng(5)
cr,tip,imp=J['crack'],J['tip'],J['impact']
sm=lambda x:(lambda p:p**3*(p*(p*6-15)+10))(np.clip(x,0,1))
w=np.zeros(n); i=np.clip(np.searchsorted(K[:,0],t),1,len(K)-1)
w=K[i-1,1]+(K[i,1]-K[i-1,1])*sm((t-K[i-1,0])/(K[i,0]-K[i-1,0])); A=np.abs(w)
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x)
lp=lambda x,f:sosfiltfilt(butter(2,f,fs=sr,output='sos'),x)
def nz(): return R.standard_normal(n)
def unit(x): return x/np.sqrt(np.mean(x**2))
slow=lambda f:1+.35*np.clip(unit(lp(nz(),f)),-2,2)
g=np.clip(A,0,2)
def wind():
    lo=unit(bp(nz(),90,320)); mid=unit(bp(nz(),300,900)); hi=unit(bp(nz(),900,2600)); wh=unit(bp(nz(),610,690,3))
    return (lo*g**.9*.020+mid*g**1.5*.016+hi*g**2.2*.0055+wh*np.clip(g-.8,0,2)**1.5*.010)*slow(.9)*1.8
WL,WR=wind(),wind(); pan=np.clip(lp(w,2),-1,1)*.3
dB=np.abs(np.gradient(lp(w,3),1/sr)); rust=np.clip(.35*g+.35*dB,0,1.6)
rs=bp(nz(),2600,7500)*np.clip(unit(lp(np.abs(bp(nz(),2,9,1)),20)),0,3); rs=unit(rs)*rust*.012
L=WL*(1-pan)+rs; Rr=WR*(1+pan)+rs*.9
def add(sig,at,p=0,gain=1):
    global L,Rr
    a=int(at*sr); s=sig[:n-a]*gain; L[a:a+len(s)]+=s*(1-p); Rr[a:a+len(s)]+=s*(1+p)
def snap(f,d,seed):
    q=np.random.default_rng(seed); m=int(d*sr); x=q.standard_normal(m); tt=np.arange(m)/sr
    return (sosfilt(butter(2,[f*.6,min(f*2.4,16000)],'band',fs=sr,output='sos'),x)*np.exp(-tt/(d*.16))+.5*np.sin(2*np.pi*f*.35*tt)*np.exp(-tt/(d*.1)))
add(snap(1500,.5,1),cr,0,.42); add(snap(420,.6,2),cr+.01,0,.38)
for k,(o,f,gn) in enumerate([(.07,2300,.18),(.13,1700,.14),(.24,2600,.09),(.55,900,.07),(.8,1300,.09),(1.02,1100,.11),(1.2,1900,.13),(1.38,800,.17),(1.55,2100,.1),(1.8,1400,.08)]): add(snap(f,.25,10+k),cr+o,(-1)**k*.2,gn)
m=int(1.6*sr); tt=np.arange(m)/sr # أنين الخشب
cre=np.sin(2*np.pi*np.cumsum(95+35*np.sin(tt*3)+14*np.sign(np.sin(tt*60)))/sr); cre=bp(np.tanh(cre*3)*(np.sin(tt*2*np.pi*23)>.2),200,1400)
add(cre*np.sin(np.pi*tt/1.6),cr+.45,0,.05)
m=int((imp-tip)*sr); u=np.arange(m)/m; add(bp(R.standard_normal(m),250,2200)*u**3.2*.16,tip,.15) # هويّ
m=int(3.4*sr); tt=np.arange(m)/sr
add(np.sin(2*np.pi*(46*tt+22*(1-np.exp(-tt*14))/14*2))*np.exp(-tt*3.4)*np.clip(tt*300,0,1),imp,0,.55)
add(sosfilt(butter(2,420,fs=sr,output='sos'),R.standard_normal(m))*np.exp(-tt*4.5),imp,0,.5)
add(bp(R.standard_normal(m),900,5200)*(np.exp(-tt*2.6)*.10+np.exp(-tt*1.1)*.022),imp,0,1)
# خفض تحت الكلام
env=lp(np.abs(v),4); duck=1-.38*np.clip(env/.05,0,1)
fade=np.clip(t/.5,0,1)*np.clip((t[-1]-t)/1.2,0,1)
fx=np.stack([L,Rr],1)*(duck*fade)[:,None]; sf.write(P+'/audio/fx.wav',fx,sr)
out=v[:,None]*.95+fx; sf.write('/tmp/_m.wav',out,sr)
subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_m.wav','-af','loudnorm=I=-14.5:TP=-1.2:LRA=11,aresample=48000','-c:a','pcm_s16le',P+'/film/public/mix.wav'],check=True)
rms=lambda x,a,b:20*np.log10(np.sqrt(np.mean(x[int(a*sr):int(b*sr)]**2))+1e-9)
for nme,a,b in [('hook',1,3.4),('breeze',11,17),('storm',36,37.5),('hush',45.9,47),('crack',47.45,47.7),('impact',50.95,51.4)]: print(nme,'voice %.1f fx %.1f'%(rms(v,a,b),rms(fx[:,0],a,b)))
