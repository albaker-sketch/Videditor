"""مزج: ريح خفيفة وصوت باب بالمدخل فقط، ولا شي فوق التلاوة. usage: mix.py voice.wav out.wav"""
import sys,numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
v,sr=sf.read(sys.argv[1]); T0=5.6; END=T0+23.7; N=int((END+6.4)*sr); t=np.arange(N)/sr; r=np.random.default_rng(5)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x,axis=0)
S=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
mix=np.zeros((N,2)); s=int(T0*sr); mix[s:s+len(v)]+=v[:N-s]*1.30
wind=np.stack([bp(r.standard_normal(N),120,700) for _ in 'lr'],1)*(.55+.45*np.sin(t*.9)*np.sin(t*.37+1))[:,None]
env=S(0,.8,t)*(1-S(T0-1.3,T0-.05,t))+.8*S(END-.2,END+1.6,t)*(1-S(END+4.9,END+6.3,t))
mix+=wind*env[:,None]*.05
# باب خشب ثقيل: دقة المزلاج، ثم زحف منخفض
d=np.zeros(N); a=int(3.3*sr); m=int(.5*sr); e=np.arange(m)/sr
d[a:a+m]+=.30*np.sin(2*np.pi*(62*e+18*(1-np.exp(-e*22))/22))*np.exp(-e*11)+.05*bp(r.standard_normal(m),300,1600)*np.exp(-e*60)
g=np.clip(np.interp(t,[3.4,3.9,4.6,5.35],[0,1,.7,0]),0,1); d+=.10*bp(r.standard_normal(N),45,190)*g*(.7+.3*np.sin(2*np.pi*7.3*t))
h=r.standard_normal(int(1.4*sr))*10**(-3*np.arange(int(1.4*sr))/sr/1.3); h=bp(h,80,2500); h/=np.sqrt((h**2).sum())
d=d+.35*fftconvolve(d,h)[:N]; mix+=d[:,None]*(1-S(T0-.35,T0-.02,t))[:,None]
sf.write(sys.argv[2]+'.t.wav',mix,sr,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[2]+'.t.wav','-af','alimiter=limit=0.8:attack=4:release=80:level=0','-ar','48000','-c:a','pcm_s16le',sys.argv[2]],check=True); subprocess.run(['rm',sys.argv[2]+'.t.wav'])
