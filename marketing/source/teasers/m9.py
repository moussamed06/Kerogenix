from syn import *
# KOTO AND BRASS, 150 bpm half-time, D in-sen. A plucked silk string, great doors, choir, heavy drums.
M=Mix(150,44,1.6);p=M.put;R=np.random.default_rng(9)
def koto(m,d=1.2,bend=0):
    N=int(d*SR);P=max(8,int(round(SR/hz(m))));x=filt(R.uniform(-1,1,P*3),5200)[P:2*P];y=np.zeros(N);y[:min(P,N)]=x[:N]
    for i in range(P,N,P): e=min(P,N-i);q=y[i-P:i];z=(.52*q+.48*np.roll(q,1))*.994;y[i:i+e]=z[:e]
    y=y/(abs(y).max()+1e-9);t=T(d)[:N];
    if bend: k=np.arange(N)+bend*SR*.0012*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*3);y=np.interp(k,np.arange(N),y)
    return sat(y,1.5)*env(N,.0008,.08)
def choir(m,d,a=.25): 
    x=saw(m,d,(-11,-4,5,12),None,a,.3);return (filt(x,[500,900],'band')*1.4+filt(x,[1000,1400],'band')+filt(x,[2500,3200],'band')*.5)*env(len(x),a,.3)
def braam(m,d): x=saw(m,d,(-14,-6,0,7,13),None,.01,.25)+saw(m-12,d,(-5,5),None,.01,.25);y=sweep(x,2600,240,'low',24,.7);return sat(y,3.4)*env(len(y),.008,.3)
def creak(d): t=T(d);f=70+30*np.sin(t*9)+90*t/d;ph=np.cumsum(f)/SR;return filt((ph%1<.08)*1.0,[300,2400],'band')*env(len(t),.05,.1)
def snip(): t=T(.09);return filt(noise(.09),[3000,9000],'band')*(np.exp(-t/.006)+.8*np.exp(-abs(t-.045)/.005))
Ins=[62,63,67,69,72,74,75,79,81,84]
for i,(b,m) in enumerate([(0,74),(.75,75),(1,74),(1.5,69),(2,67),(2.5,69),(2.75,72),(3,74),(3.5,63)]): p(koto(m,1.6,1),b,.5,send=.6,pan=.25*(-1)**i)
for b in range(4): p(boom(1.1,37,2.4),b,.9,send=.4);p(choir([50,51,50,55][b],1.1*M.b),b,.25,send=.7)
for i in range(11): b=4+3.5*i/11;p(whoosh(.16),b,.45,pan=.6*(-1)**i);p(koto(Ins[i%10],.5),b+.16,.35,pan=.4*(-1)**i,send=.3)
for b in(4,5,6,7): p(kick(42,200,.5,4),b,1);p(metal_:=sat(sum(np.sin(2*np.pi*f*T(1.0))*np.exp(-T(1.0)*k) for f,k in((92,4),(217,5),(411,8),(873,11))),2),b,.35,send=.5)
p(riser(3.5*M.b,140,8000),4,.45)
p(braam(38,3.6*M.b),8,.75,send=.4);p(boom(2.6,32,3),8,1.3,send=.3)
for k in range(6): b=8+k;p(creak(.8*M.b),b+.05,.35,send=.4,pan=.4*(-1)**k);p(whoosh(.35),b+.15,.7);p(kick(44,240,.36,5),b,1.1,bus='k');p(snare(.28,170),b+.5,.6 if k%2 else .3,bus='k',send=.3);p(choir(62+[0,1,5,7,10,12][k],.9*M.b,.03),b,.3,send=.6)
PR=[38,38,39,38,43,38,39,34]
for b in range(14,37):
    k=b-14;M.side(b,.65,.16)
    if k%2==0: p(kick(44,260,.36,5),b,1.15,bus='k');p(b808(PR[(k//2)%8]-0,1.6*M.b,3),b,.55)
    else: p(snare(.32,168,1.2),b,1,bus='k',send=.35);p(clap(),b,.5,send=.3)
    if k%4==2: p(kick(44,260,.3,4),b+.75,.8,bus='k')
    n=[4,4,6,8][k%4]
    for q in range(n): p(hat(.025),b+q/n,.22,pan=.35*(-1)**q)
    # koto runs on top
    for j,o in enumerate((0,.25,.5,.75) if k%2==0 else (0,.333,.667)): p(koto(Ins[(k*3+j*2)%10]+(12 if k%8>5 else 0),.6),b+o,.42,pan=.35*(-1)**j,send=.3)
for b,m in((14,38),(16,39),(18,43),(28,38),(29.5,34)): p(braam(m,1.7*M.b),b,.6,send=.4);p(boom(1.5,34,3),b,.9,send=.3);[p(choir(m+q,1.8*M.b,.05),b,.24,send=.7) for q in(24,31,36,37)]
for k in range(4): b=20+2*k;p(whoosh(.3),b+.25,.9);p(snip(),b+.62,1.0,send=.3);p(snip(),b+.75,1.2,send=.4);p(boom(1.2,33,3),b+.75,1.1,send=.3);[p(koto(m,1.4,1),b+.75,.3,send=.7) for m in(62,69,74,79)]
for i,b in enumerate([32,33,34,34.5,35,35.5,36,36.25,36.5,36.75]): p(whoosh(.2)[::-1],b,.7);p(koto(Ins[i],.9),b+.1,.6,send=.4);p(snare(.1,190+20*i),b+.1,.5)
p(braam(43,1*M.b),37,.8);p(boom(1.2,34,3),37,1,send=.4);p(riser(1*M.b,400,12000),37,.5)
p(boom(3,30,3),38,1.3,send=.5);p(braam(38,5.6*M.b),38,.5,send=.6)
for q in(50,57,62,63,69): p(choir(q,5.6*M.b,.1),38,.2,send=.8)
for i in range(18): p(whoosh(.07),38.05+i*.16,.22,pan=.5*(-1)**i)
for i,(b,m) in enumerate([(39,74),(39.5,75),(40,81),(40.75,79),(41,75),(41.5,74),(42.25,69),(43,74)]): p(koto(m,2,1),b,.5,send=.7,pan=.2*(-1)**i)
M.out('m9.wav',2.4,.36,1.6,cut=[(7.5,8)],end=1.6)
