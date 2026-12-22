"""The landing page's music, written and synthesised here: no samples, no licence to clear.
Twenty-four bars in D at 92 beats a minute: vibraphone tune, plucked guitar, upright bass, brushes, a soft pad.
Every note's tail wraps round to the start, so the loop has no seam. The file carries one second of
the loop's end before it and one second of its start after it, so the page can loop clear of encoder padding.
Run: python3 landing-source/music.py   (needs numpy and ffmpeg; writes assets/audio/journey.mp3)"""
import numpy as np, subprocess, pathlib
SR=44100; BEAT=60/92; BARS=24; N=round(BARS*4*BEAT*SR); PAD=SR
rng=np.random.default_rng(7)
hz=lambda m:440*2**((m-69)/12)
dry=np.zeros((N,2)); wet=np.zeros((N,2))
def put(sig,beat,gain,pan=0,send=.3):
    i=(int(beat*BEAT*SR)+np.arange(len(sig)))%N
    st=np.stack([sig*np.cos((pan+1)*np.pi/4),sig*np.sin((pan+1)*np.pi/4)],1)*gain
    np.add.at(dry,i,st); np.add.at(wet,i,st*send)
T=lambda s:np.arange(int(s*SR))/SR
def fade(x,a=.004,r=.05):
    n,m=int(a*SR),int(r*SR); x[:n]*=np.linspace(0,1,n); x[-m:]*=np.linspace(1,0,m); return x
def vibe(m,dur,vel=1):
    f=hz(m); t=T(dur*BEAT+1.8); d=1.5*(74/m)**1.5
    x=np.sin(2*np.pi*f*t)*np.exp(-t/d)+.22*vel*np.sin(2*np.pi*4*f*t)*np.exp(-t/.22)+.05*vel*np.sin(2*np.pi*10.1*f*t)*np.exp(-t/.04)
    x*=1+.16*np.sin(2*np.pi*4.6*t)
    k=t>dur*BEAT; x[k]*=np.exp(-(t[k]-dur*BEAT)/.35)
    return fade(x,.002)*vel
def guitar(m,vel=1):
    f=hz(m); t=T(1.9); x=np.zeros_like(t)
    for h in range(1,13):
        if h*f<7000: x+=np.sin(np.pi*h*.21)/h**1.15*np.sin(2*np.pi*h*f*np.sqrt(1+5e-5*h*h)*t+rng.uniform(0,6))*np.exp(-t*(1.6+.75*h))
    return fade(x,.003,.2)*vel
def bass(m,dur):
    f=hz(m); t=T(dur*BEAT+.25)
    x=sum(a*np.sin(2*np.pi*h*f*t)*np.exp(-t*r) for h,a,r in((1,1,1.5),(2,.5,2.6),(3,.22,4.5),(4,.1,7)))
    k=t>dur*BEAT; x[k]*=np.exp(-(t[k]-dur*BEAT)/.06)
    return fade(x,.006)
def pad(m,dur):
    f=hz(m); t=T(dur*BEAT+1.2); x=np.zeros_like(t)
    for c in(-5,0,6):
        g=f*2**(c/1200)
        for h in range(1,6): x+=np.sin(2*np.pi*h*g*t+rng.uniform(0,6))/h**2.1
    return fade(x,.7,1.2)
def brush(sec,lo,hi,a=.004):
    n=int(sec*SR); s=np.fft.rfft(rng.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR)
    s*=np.exp(-(lo/np.maximum(q,1))**4-(q/hi)**4); x=np.fft.irfft(s,n); x/=np.abs(x).max()
    t=np.arange(n)/SR; return fade(x*np.minimum(1,t/a)*np.exp(-t/(sec/4)),.001,.01)
def kick():
    t=T(.3); return fade(np.sin(2*np.pi*(48*t+3.2*(1-np.exp(-t/.03))))*np.exp(-t/.09),.002)
sw=lambda b:int(b)+(.62 if b%1 else 0)          # a light swing on the off-beats
C={'D':(38,[54,57,61,64]),'Bm':(35,[54,57,62,61]),'G':(43,[54,59,62,66]),'As':(33,[55,57,62,64]),'F#m':(42,[52,57,61,64]),
   'Em':(40,[55,59,62,66]),'A':(33,[55,59,61,66]),'Gm':(43,[55,58,62,64])}
A=['D','Bm','G','As','D','F#m','G','As']; B=['Em','A','F#m','Bm','G','Gm','D','As']
tune={0:[(0,78,1.5),(1.5,76,.5),(2,73,2)],1:[(0,74,1.5),(1.5,73,.5),(2,69,2)],2:[(0,71,1),(1,74,1),(2,78,2)],3:[(0,76,3)],
 4:[(0,78,1.5),(1.5,81,.5),(2,81,2)],5:[(0,76,1.5),(1.5,73,.5),(2,69,2)],6:[(0,71,1),(1,74,1),(2,76,1),(3,78,1)],7:[(0,76,2)],
 # the guitar has the middle eight to itself, the vibraphone only answers
 11:[(1,81,.5),(1.5,78,.5),(2,76,2)],14:[(2,74,1),(3,78,1)],15:[(0,76,1.5),(1.5,74,.5),(2,71,1.5)],
 16:[(0,79,1.5),(1.5,78,.5),(2,74,2)],17:[(0,73,1),(1,76,1),(2,78,2)],18:[(0,81,1.5),(1.5,78,.5),(2,76,2)],19:[(0,73,1),(1,74,1),(2,78,2)],
 20:[(0,83,2),(2,81,1),(3,78,1)],21:[(0,82,1.5),(1.5,79,.5),(2,76,2)],22:[(0,78,3),(3,76,1)],23:[(0,74,2)]}
for bar,name in enumerate(A+A+B):
    b=bar*4; root,ch=C[name]; nxt=C[(A+A+B)[(bar+1)%BARS]][0]
    put(bass(root,1.4),b,.34,0,.05); put(bass(root+7 if root<40 else root-5,1.2),b+2,.26,0,.05)
    if bar%2: put(bass(nxt+(1 if nxt<root else -1),.35),b+sw(3.5),.2,0,.05)
    for i,m in enumerate(ch): put(pad(m,4),b,.021,(-.6,.5,-.3,.6)[i],.5)
    mid=8<=bar<16
    for i,k in enumerate((0,2,1,3,2,1,3,2)):
        if mid or i not in(0,5): put(guitar(ch[k]+(12 if mid and i in(3,6) else 0),rng.uniform(.8,1)),b+sw(i/2),.15 if mid else .085,.38,.35)
    for t,m,d in tune.get(bar,[]): put(vibe(m,d,rng.uniform(.85,1)),b+sw(t),.2,-.25,.45)
    put(kick(),b,.2,0,0); put(kick(),b+sw(2.5),.11,0,0)
    for q in(1,3): put(brush(.26,1500,7000,.012),b+q,.05,.1,.25)
    for i in range(8): put(brush(.07,5000,11000),b+sw(i/2)+rng.uniform(-.008,.008),.014 if i%2 else .022,-.45,.1)
# a small wooden room, folded round the loop
n=int(1.9*SR); t=np.arange(n)/SR; q=np.fft.rfftfreq(N,1/SR); out=dry.copy()
for c in(0,1):
    ir=rng.standard_normal(n)*np.exp(-t/.42)*np.minimum(1,t/.012); ir/=np.sqrt((ir**2).sum())
    out[:,c]+=np.fft.irfft(np.fft.rfft(wet[:,c])*np.fft.rfft(ir,N)*np.exp(-(q/4800)**2)*(1-np.exp(-(q/180)**2)),N)*.8
out-=out.mean(0); out=np.tanh(out/np.abs(out).max()*1.25); out*=.82/np.abs(out).max()
full=np.concatenate([out[-PAD:],out,out[:PAD]])
dst=pathlib.Path(__file__).resolve().parent.parent/'assets/audio/journey.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',str(dst)],input=full.astype('<f4').tobytes(),check=True)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean()))
print(f'loop {N/SR:.4f} s, {dst.stat().st_size//1024} KB, level {rms(out):.1f} dB, by eight bars',[round(rms(p),1) for p in np.array_split(out,3)],'seam step',round(float(np.abs(out[0]-out[-1]).max()),4),'biggest step',round(float(np.abs(np.diff(out,axis=0)).max()),3))
