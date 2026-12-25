"""Extra instruments for films 12 to 16. All calculated, no samples."""
from syn import *
from scipy.signal import lfilter
def ks(m,d,bright=.5,damp=.996,tone=9000,pos=.18):  # plucked string (Karplus-Strong), exact pitch by resampling
    f=hz(m);N=max(8,int(SR/f-.5));f0=SR/(N+.5);n=int(d*SR*f/f0)+4;x=np.zeros(n);e=noise((N+2)/SR)[:N];e=filt(np.concatenate([e]*3),min(tone,20000))[N:2*N];e=e-np.roll(e,int(N*pos))*.8;x[:N]=e
    a=np.zeros(N+2);a[0]=1;a[N]=-damp*(1-bright*.5);a[N+1]=-damp*bright*.5;y=lfilter([1],a,x);L=int(d*SR);y=np.interp(np.arange(L)*f/f0,np.arange(n),y);return y/(np.abs(y).max()+1e-9)*env(L,.0005,min(.05,d*.3))
def bow(m,d,a=.03,r=.06,vib=1,c=4200,m0=None,det=(-13,-6,0,7,12)):  # string section with vibrato, m0 = slide from
    t=T(d);p=np.full(len(t),float(m));
    if m0 is not None: p=m+(m0-m)*np.exp(-t/.035)
    p=p+vib*.16*np.sin(2*np.pi*5.6*t+1)*np.clip((t-.10)/.25,0,1);x=np.zeros(len(t))
    for k in det: ph=(np.cumsum(hz(p+k/100+.02*np.sin(2*np.pi*(4.7+k*.05)*t+k)))/SR+rng.random())%1;x+=2*ph-1
    x=filt(x,c)+(.5*filt(x,[1800,min(3600,c)],'band') if c>2200 else 0);return x/len(det)*1.3*env(len(t),a,r)
def low(m,d,a=.012): return bow(m,d,a,.05,.4,1500)+.5*bow(m-12,d,a,.05,.2,900)
def horn(m,d,a=.03): t=T(d);f=hz(m);w=1+.004*np.sin(2*np.pi*5*t);x=sum(np.sin(2*np.pi*f*h*t*1.0+.1*h)*g*np.minimum(1,t/(a*(1+h*.35))) for h,g in((1,1),(2,.75),(3,.55),(4,.35),(5,.22),(6,.13),(7,.08)));return sat(x*.45,1.4)*env(len(t),a,.06)
def trump(m,d,a=.012): t=T(d);f=hz(m)*(1+.003*np.sin(2*np.pi*5.5*t)*np.clip(t*3-.4,0,1));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(ph*h)*g*np.minimum(1,t/(a*(1+h*.25))) for h,g in((1,.7),(2,.9),(3,1),(4,.8),(5,.6),(6,.45),(7,.3),(8,.2),(9,.13)));return sat(x*.32,1.5)*env(len(t),a,.04)
def timp(m,d=1.6): t=T(d);f=hz(m);x=sum(a*np.sin(2*np.pi*f*h*t+2*np.exp(-t/.02))*np.exp(-t*q) for h,a,q in((1,1,2.6),(1.5,.55,3.6),(1.99,.35,5),(2.44,.2,7)))+.5*filt(noise(d),[200,2500],'band')*np.exp(-t/.012);return sat(x,1.5)*env(len(t),.001,.05)
def piano(m,d,v=.7):
    t=T(d);f=hz(m);x=0
    for h in range(1,11):
        fh=f*h*np.sqrt(1+.0004*h*h*(f/260))
        if fh>15000: break
        x=x+sum(np.sin(2*np.pi*fh*(1+q)*t+h) for q in(-.0004,.0005))*(v**(h*.55))/h**.75*np.exp(-t*(.7+.32*h+f/900))
    return (x*.5+.25*filt(noise(d),[300,2800],'band')*np.exp(-t/.006))*env(len(t),.0015,min(.12,d*.3))
def voice(m,d,a=.06,fm=((700,1.2),(1150,.8),(2700,.35))): x=saw(m,d,(-14,-6,5,13),None,a,.1);t=T(d);return sum(filt(x,[f*.84,f*1.18],'band')*g for f,g in fm)*1.2*env(len(t),a,.1)
def nay(m,d,m0=None,a=.05): t=T(d);p=np.full(len(t),float(m));p=p+((m0-m)*np.exp(-t/.05) if m0 is not None else -.4*np.exp(-t/.05))+.22*np.sin(2*np.pi*5.2*t)*np.clip((t-.15)/.3,0,1);f=hz(p);ph=2*np.pi*np.cumsum(f)/SR;return (np.sin(ph)+.28*np.sin(2*ph+.4)+.12*np.sin(3*ph)+.35*filt(noise(d),[hz(m)*.9,min(9000,hz(m)*4)],'band')*(.5+.5*np.exp(-t/.05)))*env(len(t),a,.08)*.7
def accord(m,d,a=.02): x=sum(filt(np.sign(np.sin(2*np.pi*hz(m+k/100)*T(d)+k))*.5+saw(m+k/100,d),[250,5200],'band') for k in(-13,0,12));return x*.3*(1+.08*np.sin(2*np.pi*6*T(d)))*env(int(d*SR),a,.04)
def dum(): t=T(.45);return sat(np.sin(2*np.pi*(92*t+3.2*(1-np.exp(-t/.02))))*np.exp(-t/.13)+.4*filt(noise(.45),[150,1200],'band')*np.exp(-t/.012),1.6)*env(len(t),.001,.03)
def tek(g=1): t=T(.14);return (filt(noise(.14),[1700,9000],'band')*np.exp(-t/.014)*1.3+np.sin(2*np.pi*520*t)*np.exp(-t/.02)*.5)*g*env(len(t),.0005,.01)
def riq(d=.12): t=T(d);return (filt(noise(d),[6200,14000],'band')*np.exp(-t/.035)+sum(np.sin(2*np.pi*f*t) for f in(6630,7910,9340))*.12*np.exp(-t/.05))*env(len(t),.001,.02)
def snapf(): t=T(.22);return (filt(noise(.22),[1300,3600],'band')*np.exp(-t/.007)*2.2+np.sin(2*np.pi*1750*t)*np.exp(-t/.011)*.9+filt(noise(.22),[2500,8000],'band')*np.exp(-t/.03)*.35)*env(len(t),.0003,.02)
def sq(m,d,w=.25): t=T(d);return np.where((hz(m)*t)%1<w,1.,-1.)*.5*env(len(t),.001,.006)
def twang(m,d,g=3): x=ks(m,d,.45,.998,7000,.08);t=T(d);x=x*(1+.35*np.sin(2*np.pi*6.5*t));return sat(filt(x,[90,5200],'band'),g)*env(len(t),.001,.05)
def ride(d=.5): t=T(d);return (filt(noise(d),[5200,13000],'band')*np.exp(-t/.10)*.5+sum(np.sin(2*np.pi*f*t) for f in(3120,4470,5890))*.14*np.exp(-t/.14))*env(len(t),.001,.05)
def crash(d=2.2): t=T(d);return filt(noise(d),[2600,15000],'band')*np.exp(-t/.55)*env(len(t),.001,.2)+filt(noise(d),[900,4000],'band')*np.exp(-t/.18)*.6
def slap(m,d): x=ks(m,d,.35,.9985,5000,.1);t=T(d);return sat(x*np.exp(-t/.35)+.5*np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.3),2.4)*env(len(t),.001,.03)
def marim(m,d=.5): t=T(d);f=hz(m);return (np.sin(2*np.pi*f*t)*np.exp(-t/.14)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.03)+.1*np.sin(2*np.pi*f*9.2*t)*np.exp(-t/.01))*env(len(t),.001,.03)
def pizz(m,d=.35): x=ks(m,d,.7,.985,4200,.25);return x*np.exp(-T(d)/.13)
def cs80(m,d,a=.25,c0=300,c1=3600): x=sum(sat(sweep(saw(m,d,(-7,8)),c0,c1,'low',32,.6),1.2) for _ in(0,));return x*env(len(x),a,.5)*(1+.05*np.sin(2*np.pi*5*T(d))[:len(x)])
def thud(d=.4): t=T(d);return sat(np.sin(2*np.pi*(62*t+4*(1-np.exp(-t/.018))))*np.exp(-t/.09)+filt(noise(d),[300,3500],'band')*np.exp(-t/.014)*.9,2.6)*env(len(t),.0005,.03)
def page(d=.4): t=T(d);x=sweep(noise(d),1500,7000,'low',30);return (x-filt(x,900))*np.sin(np.pi*np.clip(t/d,0,1)**.7)**2*(.7+.3*np.sign(np.sin(2*np.pi*37*t+3*np.sin(50*t))))
