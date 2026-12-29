"""تنقية صوت التلاوة بلا أي قص أو تغيير سرعة/نغمة. usage: voice.py in.wav(48k mono) out.wav"""
import sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
i,o=sys.argv[1:3]; t=o+'.t.wav'
F="highpass=f=85,afftdn=nr=10:nf=-68:tn=1,equalizer=f=280:t=q:w=1.0:g=-2,equalizer=f=3000:t=q:w=0.9:g=3.5,highshelf=f=6500:g=3.5,volume=19dB,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=2.2:attack=15:release=220:makeup=2.5dB"
subprocess.run(['ffmpeg','-v','error','-y','-i',i,'-af',F,'-ar','48000','-c:a','pcm_f32le',t],check=True)
x,sr=sf.read(t); n=len(x)
# تخفيف (مو حذف) الأنفاس بين الآيات
G=[(2.33,2.96),(5.76,6.42),(8.57,9.13),(11.31,11.92),(14.62,15.32),(18.83,19.52)]
g=np.ones(n)
for a,b in G: g[int((a+.10)*sr):int((b-.10)*sr)]=.28
k=np.hanning(int(.12*sr)); g=np.convolve(np.pad(g,len(k),mode='edge'),k/k.sum(),'same')[len(k):-len(k)]
g[int(23.0*sr):]*=np.linspace(1,0,n-int(23.0*sr))**1.5
x=x*g
# صدى مسجد خفيف
r=np.random.default_rng(3); m=int(1.9*sr); e=np.arange(m)/sr
def ir(): 
    h=r.standard_normal(m)*10**(-3*e/1.7); h[:int(.028*sr)]=0
    h=sosfilt(butter(2,[220,4200],'band',fs=sr,output='sos'),h); return h/np.sqrt((h**2).sum())
pad=np.r_[x,np.zeros(int(2.2*sr))]
y=np.stack([pad+.115*fftconvolve(pad,ir())[:len(pad)] for _ in 'lr'],1)
sf.write(t,y,sr,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-af','alimiter=limit=0.75:attack=4:release=80:level=0','-ar','48000','-c:a','pcm_s16le',o],check=True)
subprocess.run(['rm',t])
