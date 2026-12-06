import numpy as np, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=19.0; N=int(SR*DUR); t=np.arange(N)/SR
rng=np.random.default_rng(3)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def tt(d): return np.arange(int(SR*d))/SR
def mtof(m): return 440*2**((m-69)/12)
class Bus:
    def __init__(s): s.L=np.zeros(N); s.R=np.zeros(N)
    def add(s,sig,t0,g=1,pan=0):
        i=int(round(t0*SR)); n=min(len(sig),N-i)
        if n<=0 or i<0: return
        s.L[i:i+n]+=sig[:n]*g*np.sqrt(.5*(1-pan)); s.R[i:i+n]+=sig[:n]*g*np.sqrt(.5*(1+pan))
def reverb(L,R,dec=1.8,mix=.25,tone=5000):
    n=int(SR*dec*1.2); e=np.exp(-np.arange(n)/SR*(6.9/dec))
    irL=lp(rng.standard_normal(n),tone)*e; irR=lp(rng.standard_normal(n),tone)*e
    irL/=np.sqrt(np.sum(irL**2)); irR/=np.sqrt(np.sum(irR**2))
    return L+mix*fftconvolve(L,irL)[:N], R+mix*fftconvolve(R,irR)[:N]
BEAT=.5
# chords: Am, F, C, G  (2s each) ... repeating
prog=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]]
roots=[45,41,48,43]
def chord_at(x): return int(x//2)%4
# ---------- PAD
pad=Bus()
for c in range(10):
    s0=c*2.0
    if s0>=14.5: break
    e0=min(s0+2.0,14.5); d=e0-s0+.6; tc=tt(d)
    env=np.minimum(1,tc/.35)*np.minimum(1,np.maximum(0,(d-tc)/.6))
    for k,m in enumerate(prog[chord_at(s0)]):
        f=mtof(m)
        for det,pan in ((-0.09,-.6),(0.09,.6)):
            ph=rng.uniform(0,1); w=2*((f*(1+det/100)*tc+ph)%1)-1
            pad.add(lp(w,1400)*env*.05,s0,1,pan)
# end pad A minor add9 with long tail
tc=tt(4.6); env=np.minimum(1,tc/.08)*np.exp(-tc*.45)
for m,pan in ((45,0),(57,-.4),(64,.4),(67,-.3),(71,.3),(72,0)):
    f=mtof(m); w=sum(np.sin(2*np.pi*f*h*tc)/h for h in (1,2,3))
    pad.add(w*env*.13,14.5,1,pan)
# ---------- PLUCK ARP (Karplus-ish via decaying filtered saw)
arp=Bus()
def pluck(f,d=.35,b=3500):
    tc=tt(d); w=2*((f*tc)%1)-1; w=lp(w,b)*np.exp(-tc*9); return w
pattern=[0,2,1,3,2,1,3,2]
for k in range(int(2/0.125),int(14.5/0.125)):
    x=k*.125; ch=prog[chord_at(x)]; notes=ch+[ch[1]+12]
    m=notes[pattern[k%8]]+12; g=.16 if x<6 else .2
    if x<5.5 and x>=2: g=.08+.1*(x-2)/3.5
    arp.add(pluck(mtof(m),.3,2500+1500*(k%2)),x,g,(-.35 if k%2 else .35))
# end bell motif
for i,m in enumerate([76,79,81,84,83,81]):
    tc=tt(1.4); f=mtof(m); w=(np.sin(2*np.pi*f*tc)+.3*np.sin(2*np.pi*f*2.01*tc))*np.exp(-tc*3.2)
    arp.add(w,15.0+i*.25,.22,(-.3 if i%2 else .3))
# ---------- BASS
bass=Bus()
for k in range(int(2/0.25),int(14.5/0.25)):
    x=k*.25; r=roots[chord_at(x)]
    tc=tt(.24); f=mtof(r+(12 if k%2 else 0))
    w=np.sin(2*np.pi*f*tc)+.25*lp(2*((f*tc)%1)-1,500)
    env=np.minimum(1,tc/.005)*np.exp(-tc*7)
    bass.add(w*env,x,.22 if x>=6 else .14)
# ---------- DRUMS
dr=Bus()
def kick():
    tc=tt(.4); f=48+120*np.exp(-tc*35); w=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tc*8)
    return w+ .15*lp(rng.standard_normal(len(tc)),5000)*np.exp(-tc*300)
def clap():
    tc=tt(.3); n=bp(rng.standard_normal(len(tc)),1100,4500); env=np.exp(-tc*18)
    for dd in (0,.01,.02): env=env+.5*np.exp(-np.maximum(0,tc-dd)*80)*(tc>=dd)
    return n*env*.35
def hat(o=False):
    tc=tt(.18 if o else .04); return bp(rng.standard_normal(len(tc)),8000,14000)*np.exp(-tc*(18 if o else 110))*.5
kicks=[b*BEAT for b in range(4,29)]
for k in kicks: dr.add(kick(),k,.85)
for b in range(13,29,2): dr.add(clap(),b*BEAT,.55)
for k in range(int(2/0.125),int(14.5/0.125)):
    x=k*.125; o=(k%4==2)
    g=(.22 if o else .1)*(0.5+.5*min(1,(x-2)/2))
    dr.add(hat(o),x,g,.25 if k%2 else -.25)
# ---------- FX / impacts (tonal)
fx=Bus()
def boom(d=1.8,f0=55):
    tc=tt(d); f=f0*(1+.6*np.exp(-tc*10)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tc*2.2)
def stab(ch,d=.5):
    tc=tt(d); w=sum(lp(2*((mtof(m+12)*tc)%1)-1,2600) for m in ch)/len(ch)
    return w*np.exp(-tc*6)
def swell(d=1.0,lo=400,hi=7000):
    tc=tt(d); n=rng.standard_normal(len(tc)); out=np.zeros_like(n); ch=1024
    for i in range(0,len(n),ch):
        p=i/len(n); fc=lo+(hi-lo)*p**2; seg=n[i:i+ch]; out[i:i+len(seg)]=bp(seg,max(100,fc*.6),min(fc*1.4,20000))
    return out*(tc/d)**2*.35
def impact(x,g=1,ch=None):
    dr.add(kick(),x,.9*g); fx.add(boom(),x,.55*g)
    if ch is not None: fx.add(stab(ch),x,.5*g)
    fx.add(lp(rng.standard_normal(int(SR*1.2)),3000)*np.exp(-tt(1.2)*4),x,.12*g)
def tick(m,x,g=.12,pan=0):
    tc=tt(.12); fx.add(np.sin(2*np.pi*mtof(m)*tc)*np.exp(-tc*35),x,g,pan)
# intro: swell + 3 tonal hits
fx.add(swell(.5,300,3000),0.0,.6)
for x,ch in ((.5,prog[0]),(1.0,prog[1]),(1.5,prog[2])): impact(x,.8,ch)
fx.add(swell(.5),1.5,.7)
impact(2.0,.8,prog[0])
# well: depth ticks every 200 m pitched up scale
def eio(p): return 4*p**3 if p<.5 else 1-(-2*p+2)**3/2
us=np.linspace(0,4,4000); ds=3480*np.array([eio(min(1,max(0,(u-.4)/3.05))) for u in us])
scale=[69,72,74,76,79,81,84,86,88,91,93,96,98,100,103,105,108,110]
last=0
for u,d in zip(us,ds):
    if d//200>last: last=int(d//200); tick(scale[min(last,len(scale)-1)],2+u,.07,(-.3 if last%2 else .3))
for d in (30,600,1800,3025):
    u=us[np.argmax(ds>=d)]; fx.add(stab([57,64],.35),2+u,.25)
fx.add(swell(1.6,300,8000),3.9,.7)
impact(5.5,1.1,prog[0]); impact(6.0,.6,None)
for i in range(7): tick([76,79,81,84,86,88,91][i],6.42+i*.21,.13,(-.3 if i%2 else .3))
impact(8.0,.8,prog[0])
for i in range(31): fx.add(bp(rng.standard_normal(300),3000,7000)*np.exp(-tt(300/SR)*300),9.3+i*(.55/31),.12)
for m in (81,88): tick(m,9.98,.12)
fx.add(swell(.5),10.0,.5); impact(10.5,.8,prog[1])
for i in range(4): tick([84,81,79,76][i],11.1+i*.3,.12)
fx.add(swell(.4),12.1,.6); impact(12.5,.8,prog[2])
for x in (13.15,13.65,14.15): fx.add(swell(.22,800,9000),x-.22,.6); fx.add(stab(prog[3],.3),x,.3)
fx.add(swell(.6,300,9000),13.9,.8); impact(14.5,1.2,[57,60,64,71])
for m,x in ((69,15.62),(81,15.9)): tick(m,x,.15)
# ---------- MIX
sc=np.ones(N)
for k in kicks+[14.5]:
    i=int(k*SR); n=min(int(.35*SR),N-i); sc[i:i+n]=np.minimum(sc[i:i+n],1-.55*np.exp(-np.arange(n)/SR*10))
def mixbus(b,g,s=False): return (b.L*(sc if s else 1))*g,(b.R*(sc if s else 1))*g
L=np.zeros(N); R=np.zeros(N)
for b,g,s in ((pad,1,True),(arp,1,True),(bass,1,True),(dr,1,False),(fx,1,False)):
    l,r=mixbus(b,g,s); L+=l; R+=r
# send reverb: pad/arp/fx wetter
wl,wr=reverb(pad.L+arp.L*.8+fx.L*.6+dr.L*.15, pad.R+arp.R*.8+fx.R*.6+dr.R*.15, 2.2, 1.0)
L+=.22*(wl-(pad.L+arp.L*.8+fx.L*.6+dr.L*.15)); R+=.22*(wr-(pad.R+arp.R*.8+fx.R*.6+dr.R*.15))
L=hp(L,30); R=hp(R,30)
m=np.stack([L,R],1)
# gentle peak compression
env=np.maximum.accumulate(np.zeros(1))
pk=np.max(np.abs(m)); m/=pk
fo=np.clip((DUR-t)/1.2,0,1)[:,None]; m*=fo; m*=np.clip(t/0.03,0,1)[:,None]
m=m*0.9
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype(np.int16).tobytes()); w.close(); print('ok')
