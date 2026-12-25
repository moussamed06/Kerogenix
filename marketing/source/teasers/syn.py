"""Small synthesiser for the four teasers. Every sound is calculated here: no samples, nothing to license."""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000
rng=np.random.default_rng(3)
hz=lambda m:440*2**((m-69)/12)
T=lambda s:np.arange(int(s*SR))/SR
def filt(x,f,k='low',o=2):
    f=np.clip(np.array(f)/(SR/2),1e-4,.98); return sosfilt(butter(o,f,k,output='sos'),x)
def sweep(x,f0,f1,k='low',n=48,q=1.0):
    # time-varying filter by cross-faded blocks
    L=len(x);h=L//n+1;out=np.zeros(L+2*h);w=np.hanning(2*h)
    for i in range(n+1):
        a=(i-1)*h;s=x[max(0,a-2000):max(0,min(L,a+2*h))]
        if len(s)<8: continue
        y=filt(s,f0*(f1/f0)**(np.clip(i/n,0,1)**q),k,2);st=max(0,a);y=y[st-max(0,a-2000):];ww=w[st-a:st-a+len(y)];out[st:st+len(y)]+=y*ww
    return out[:L]
def env(n,a=.002,r=.01):
    e=np.ones(n);i=min(n,max(1,int(a*SR)));j=min(n,max(1,int(r*SR)));e[:i]=np.linspace(0,1,i);e[-j:]*=np.linspace(1,0,j);return e
sat=lambda x,g:np.tanh(x*g)/np.tanh(g)
noise=lambda s:rng.standard_normal(int(s*SR))
class Mix:
    def __init__(s,bpm,beats,tail=1.2): s.b=60/bpm;s.n=int((beats*s.b+tail)*SR);s.d=np.zeros((s.n,2));s.w=np.zeros((s.n,2));s.k=np.zeros((s.n,2));s.duck=np.ones(s.n)
    def put(s,x,beat,g=1,pan=0,send=0,bus='d'):
        i=int(round(beat*s.b*SR));
        if i<0: x=x[-i:];i=0
        x=x[:max(0,s.n-i)]
        if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.414
        getattr(s,bus)[i:i+len(x)]+=x*g
        if send: s.w[i:i+len(x)]+=x*g*send
    def side(s,beat,depth=.85,rel=.22):
        i=int(beat*s.b*SR);n=int(rel*2.2*SR);t=np.arange(n)/SR;e=1-depth*np.exp(-(t/rel)**2*2.2);e=e[:max(0,s.n-i)];s.duck[i:i+len(e)]=np.minimum(s.duck[i:i+len(e)],e)
    def out(s,path,rev=1.6,rg=.3,drive=1.3,cut=None,end=None):
        t=T(rev);ir=np.stack([noise(rev),noise(rev)],1)*np.exp(-t*6.9/rev)[:,None];ir=np.stack([filt(ir[:,c],[220,7500],'band') for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
        wet=np.stack([fftconvolve(s.w[:,c],ir[:,c])[:s.n] for c in(0,1)],1)
        m=(s.d+wet*rg)*s.duck[:,None]+s.k
        for a,b in cut or []: # true silence
            i,j=int(a*s.b*SR),int(b*s.b*SR);e=np.ones(s.n);e[i:j]=0;k=int(.004*SR);e=np.convolve(e,np.ones(k)/k,'same');m*=e[:,None]
        m=np.stack([filt(m[:,c],28,'high') for c in(0,1)],1);m/=np.percentile(np.abs(m),99.7)+1e-9;m=np.tanh(m*drive)/np.tanh(drive)*.92
        if end: k=int(end*SR);m[-k:]*=np.linspace(1,0,k)[:,None]**1.5
        import scipy.io.wavfile as w;w.write(path+'.raw.wav',SR,(np.clip(m,-1,1)*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',path+'.raw.wav','-af','loudnorm=I=-12:TP=-1.2:LRA=9,alimiter=limit=0.86:level=0','-ar','48000',path],check=True)
def kick(f=48,p=230,d=.32,g=2.2,c=.5):
    t=T(d*1.5);x=np.sin(2*np.pi*(f*t+(p-f)*.028*(1-np.exp(-t/.028))))*np.exp(-t/(d*.42));x+=c*filt(noise(d*1.5),[1800,9000],'band')*np.exp(-t/.004);return sat(x,g)*env(len(t),.0005,.02)
def b808(m,d,g=3,sl=0,det=0):
    t=T(d);f=hz(m)*2**(sl/12*np.clip(t/d,0,1)**2);ph=2*np.pi*np.cumsum(f)/SR;x=np.sin(ph+3*np.exp(-t/.012))+.15*np.sin(2*ph);return sat(x*np.exp(-t/(d*.9)),g)*env(len(t),.002,.03)
def snare(d=.2,tone=190,b=1):
    t=T(d);return sat((np.sin(2*np.pi*tone*t+4*np.exp(-t/.01))*np.exp(-t/.05)+filt(noise(d),[900,11000],'band')*np.exp(-t/(d*.35))*1.1*b),1.8)*env(len(t),.0005,.01)
def clap(d=.28):
    t=T(d);e=sum(np.where(t>=o,np.exp(-np.maximum(t-o,0)/.009),0) for o in(0,.011,.023))+np.where(t>=.03,np.exp(-np.maximum(t-.03,0)/.07),0);return filt(noise(d),[800,7500],'band')*e*env(len(t),.0005,.01)
def hat(d=.05,o=0):
    t=T(d);x=sum(np.sign(np.sin(2*np.pi*f*t)) for f in(3170,4230,5410,6870,8130))*.12+noise(d)*.5;return filt(x,7500,'high')*np.exp(-t/(d*.35))*env(len(t),.0005,.004)
def cowbell(m,d=.22,g=1.6):
    t=T(d);f=hz(m);x=np.sign(np.sin(2*np.pi*f*t))+.75*np.sign(np.sin(2*np.pi*f*1.504*t));x=filt(x,[f*.8,min(f*6,9000)],'band');return sat(x*(np.exp(-t/.03)*.8+np.exp(-t/(d*.45))),g)*env(len(t),.001,.01)
def saw(m,d,det=(0,),cut=None,a=.004,r=.03,dec=None):
    t=T(d);x=np.zeros_like(t)
    for c in det: ph=(hz(m+c/100)*t+rng.random())%1;x+=2*ph-1
    x/=len(det)**.6
    if cut: x=sweep(x,*cut)
    if dec: x*=np.exp(-t/dec)
    return x*env(len(t),a,r)
def reese(m,d,cut=(300,1400),g=2): return sat(saw(m,d,(-14,-5,6,15),cut),g)
def riser(d,f0=200,f1=9000): 
    t=T(d);return sweep(noise(d),f0,f1,'low',60)*(t/d)**2*env(len(t),.01,.005)
def rev(m0,m1,d,g=3): # an engine climbing through its range
    t=T(d);u=t/d;f=hz(m0+(m1-m0)*u**1.6);ph=np.cumsum(f)/SR;x=sum(((ph*h+.13*h)%1*2-1)/h for h in(1,1.5,2,3));x*=1+.35*np.sin(2*np.pi*np.cumsum(f/4)/SR);return sat(filt(x,3800),g)*(.25+.75*u)*env(len(t),.02,.004)
def passby(d,m=62):  # doppler fly-past
    t=T(d);v=(t-d*.5)/d*14;dop=1/(1+.16*v/np.sqrt(1+v*v));f=hz(m)*dop;ph=np.cumsum(f)/SR;x=sum((ph*h%1*2-1)/h for h in(1,1.5,2,3,4));x=sat(filt(x,4200),2.5)+.5*filt(noise(d),[500,5000],'band');a=1/(1+v*v*.7);p=np.tanh(v*.6);return np.stack([x*a*np.sqrt((1-p)/2),x*a*np.sqrt((1+p)/2)],1)*env(len(t),.02,.02)[:,None]*1.3
def boom(d=2.2,f=38,g=2): 
    t=T(d);return sat((np.sin(2*np.pi*(f*t+60*.07*(1-np.exp(-t/.07))))*np.exp(-t/(d*.3))+.5*filt(noise(d),900)*np.exp(-t/.12)),g)*env(len(t),.001,.1)
def whoosh(d=.35): 
    t=T(d);x=sweep(noise(d),500,6500,'low',24)*np.sin(np.pi*t/d)**2.2;p=t/d;return np.stack([x*(1-p),x*p],1)*1.6
def beep(f=1200,d=.09): t=T(d);return np.sin(2*np.pi*f*t)*env(len(t),.003,.01)
def crackle(d): 
    x=filt(noise(d),[500,2600],'band')*.35;x*=.6+.4*(filt(noise(d),12)*40>0);return x*env(len(x),.01,.02)
def bell(m,d=1.6,b=1): t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*q) for h,a,q in((1,1,2.2),(2.01,.5,4),(3.98,.3*b,7),(6.8,.16*b,12)))*env(len(t),.001,.05)
