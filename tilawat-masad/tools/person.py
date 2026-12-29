"""قناع كل فريم من الأقنعة المفتاحية (كل 4) بتتبع الحركة، ثم تنظيف لون الغرفة. usage: person.py <work> <out> [from to]"""
import sys,os,glob,cv2,numpy as np
from multiprocessing import Pool
W,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True); cv2.setNumThreads(1)
Y0,Y1=290,850
src=sorted(glob.glob(W+'/src/*.png')); keys=sorted(int(os.path.basename(f)[:-4]) for f in glob.glob(W+'/key/*.png'))
def im(i): return cv2.imread(src[i])
def mat(k): return cv2.resize(cv2.imread(f'{W}/key/{k:04d}.png',-1),(720,720),interpolation=cv2.INTER_AREA).astype(np.float32)/65535
gx,gy=np.meshgrid(np.arange(720,dtype=np.float32),np.arange(720,dtype=np.float32))
def warp(i,k):
    if i==k: return mat(k)
    g=lambda j:cv2.cvtColor(im(j)[250:970],cv2.COLOR_BGR2GRAY)
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); f=d.calc(g(i),g(k),None); f=cv2.GaussianBlur(f,(0,0),3)
    return cv2.remap(mat(k),gx+f[...,0],gy+f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def one(i):
    o=f'{O}/{i:04d}.webp'
    if os.path.exists(o): return
    a=max(k for k in keys if k<=i); b=min(k for k in keys if k>=i)
    m=warp(i,a) if a==b else ((b-i)*warp(i,a)+(i-a)*warp(i,b))/(b-a)
    I=im(i)[250:970].astype(np.float32)/255
    m=np.clip((m-.04)/.92,0,1); m3=m[...,None]
    w=(1-m)**2*(m<.35)+1e-5; B=cv2.GaussianBlur(I*w[...,None],(0,0),9)/cv2.GaussianBlur(w,(0,0),9)[...,None]
    F=np.clip((I-(1-m3)*B)/np.maximum(m3,.12),0,1)
    # داخل الحافة: خذ لون الشخص نفسه من الجوّا
    s=(m>.97).astype(np.float32)+1e-5; C=cv2.GaussianBlur(I*s[...,None],(0,0),4)/cv2.GaussianBlur(s,(0,0),4)[...,None]
    t=np.clip((1-m3)*1.3,0,1); F=np.minimum(F*(1-t)+C*t,np.maximum(C*1.15,F*(1-t)))
    m=np.clip((m-.10)/.86,0,1)
    F=F[Y0-250:Y1-250]; m=m[Y0-250:Y1-250]; S=(1080,(Y1-Y0)*3//2)
    F=cv2.resize(F,S,interpolation=cv2.INTER_LANCZOS4); m=cv2.resize(m,S,interpolation=cv2.INTER_CUBIC)
    F=np.clip(F+.35*(F-cv2.GaussianBlur(F,(0,0),1.6)),0,1); m=np.clip(m,0,1)
    F[m<=0]=0
    cv2.imwrite(o,(np.dstack([F,m])*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93])
if __name__=='__main__':
    r=[int(v) for v in sys.argv[3:5]] or [0,len(src)-1]
    L=[i for i in range(r[0],r[1]+1) if any(k>=i for k in keys)]
    with Pool(int(os.environ.get('J','4'))) as p: p.map(one,L,chunksize=4)
    print(len(L),'frames')
