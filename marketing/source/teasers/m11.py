from syn import *
# BIG BEAT, 132 bpm, E minor. A distorted break, an overdriven bass line, digital rain, and one bar where time stops.
M=Mix(132,44,1.6);p=M.put;R=np.random.default_rng(12)
def key(): t=T(.035);return (filt(noise(.035),[1500,6000],'band')*np.exp(-t/.004)+.4*np.sin(2*np.pi*320*t)*np.exp(-t/.007))
def rain(d,n,f0=1200,f1=5200):
    N=int(d*SR);y=np.zeros(N)
    for i in range(n): l=.02+.03*R.random();t=T(l);g=np.sign(np.sin(2*np.pi*R.uniform(f0,f1)*t))*np.exp(-t/.012);k=R.integers(0,max(1,N-len(g)));y[k:k+len(g)]+=g*R.uniform(.1,.5)
    return filt(y,900,'high')
def gtr(m,d): return filt(sat(saw(m,d,(-8,0,9),None,.002,.02)+saw(m+7,d,(-5,6),None,.002,.02)+.6*saw(m+12,d,(0,),None,.002,.02),9),[110,4300],'band')*env(int(d*SR),.002,.02)[:int(d*SR)] if False else sat(filt(saw(m,d,(-8,0,9),None,.002,.02)+saw(m+7,d,(-5,6),None,.002,.02),[90,4300],'band'),8)*.6
def slow(x,k): x=x.mean(1) if x.ndim>1 and x.shape[1]==2 else (x.mean(0) if x.ndim>1 else x);return np.interp(np.arange(0,len(x),k),np.arange(len(x)),x)
t=T(4*M.b);p(np.sin(2*np.pi*55*t)*.3+np.sin(2*np.pi*110.6*t)*.12,0,.4,send=.3)
for a,s,n in((.3,'',16),(2,'',15),(2.9,'',13)):
    for i in range(n): p(key(),a+i/30/M.b,.45+.2*R.random(),send=.12)
for b in(0,1,2,3): p(beep(1100,.05),b,.16,send=.5)
p(rain(3.5*M.b,260)*np.linspace(.2,1,int(3.5*M.b*SR)),4,.8,send=.3);p(riser(3.5*M.b,120,9000),4,.7)
for i in range(4,8):
    if i<7.5: p(kick(46,250,.3,5),i,1);p(boom(.7,40,2),i,.6)
for i in range(14): p(snare(.07,180+14*i),4+3.5*i/14,.2+.035*i)
for b,n in((8,64),(10,71)): p(boom(2.4,34,2.4),b,1.2,send=.4);p(bell(n+12,2.6,.5),b,.5,send=1);[p(saw(m,1.9*M.b,(-9,0,9),(900,260),.03,.2),b,.12,send=.6) for m in(40,52,59,64 if b==8 else 68)]
for b in range(8,12): p(kick(46,250,.3,4),b,.7);p(hat(.03),b+.5,.25);p(rim:=key(),b+.75,.6,send=.4)
p(rain(6*M.b,150),8,.35,send=.5,pan=.2);p(riser(2*M.b,200,12000),12,.9);p(rev(40,76,2*M.b,3),12,.4)
def brk(b,g=1):
    for o in(0,.625,1.5): p(kick(48,250,.26,5),b+o,1.1*g,bus='k')
    for o in(1,): p(snare(.26,190,1.2),b+o,1.0*g,bus='k',send=.25);p(clap(),b+o,.4*g)
    p(snare(.1,220),b+1.75,.45*g)
    for q in range(8): p(sat(hat(.05 if q%2==0 else .025),2),b+q/4,.3*g,pan=.25*(-1)**q)
LN=[(0,40),(.5,40),(.75,43),(1,40),(1.5,45),(1.75,43)]
for b in range(14,24,2):
    brk(b);M.side(b,.5,.14)
    for o,m in LN: p(gtr(m-(0 if b%4==2 else 2),.42*M.b if o in(0,1) else .22*M.b),b+o,.5);p(b808(m-12,.3*M.b,2),b+o,.3)
    for q in range(8): p(acid:=sweep(saw(52+[0,12,3,7,10,12,15,7][q],.2*M.b,(0,),None,.002,.01),1200+400*q,500,'low',8,.4),b+q/4,.16,pan=.5*(-1)**q,send=.3)
p(boom(3,31,3),14,1.3,send=.4);p(rain(8*M.b,200),14,.25,send=.3)
# time stops
p(boom(4,29,3.4),24,1.5,send=.8);x=slow(snare(.3,190,1.2),.18);p(x[:int(3*SR)],24,.7,send=.7)
t=T(5*M.b);p(sum(np.sin(2*np.pi*f*t+1.5*np.sin(2*np.pi*.21*t+f))*a for f,a in((41.2,.6),(82.6,.35),(123.7,.2),(329,.05),(494,.04)))*env(len(t),.05,.1),24,.55,send=.5)
for b in(24.5,25.6,26.7,27.8): p(slow(whoosh(.35),.35),b,.9,send=.7,pan=.6*np.sin(b*4));p(boom(.8,44,1.4),b,.4,send=.6)
for i,m in enumerate((76,83,79,88,86,91)): p(bell(m,2.4,.3),24.4+i*.7,.22,pan=.5*(-1)**i,send=1.1)
p(riser(1*M.b,300,14000),29,.9);p(rev(40,88,1*M.b,3),29,.5)
for b in range(30,36,2):
    brk(b,1.05);M.side(b,.5,.14)
    for o,m in LN: p(gtr(m+[0,3,5][(b-30)//2],.42*M.b if o in(0,1) else .22*M.b),b+o,.52);p(b808(m-12+[0,3,5][(b-30)//2],.3*M.b,2),b+o,.3)
    p(rain(2*M.b,120),b,.45,send=.2);[p(saw(m+[0,3,5][(b-30)//2],.3,(-9,0,9),(6000,700),.002,.05,.2),b+o,.13,send=.6) for o in(0,.75,1.5) for m in(64,71,76)]
p(boom(3.4,29,3),36,1.4,send=.5);p(gtr(28,3*M.b)*np.exp(-T(3*M.b)[:len(gtr(28,3*M.b))]/.8),36,.6,send=.4);p(rain(6*M.b,240)*np.linspace(1,.1,int(6*M.b*SR)),36,.5,send=.4)
for m,g in((40,.8),(52,.6),(59,.5),(64,.45),(67,.4),(71,.35),(78,.25)): p(saw(m,7.6*M.b,(-9,0,9),(3600,260),.02,1.4),36,.17*g,send=.7)
for i in range(16): p(key(),39.2+i/30/M.b*1.4,.45,send=.15)
for b in range(38,43): p(kick(46,250,.26,4),b,.7);p(key(),b+.5,.6,send=.4)
for i,m in enumerate((76,83,88,86,83)): p(bell(m,2,.4),37.3+i*1.1,.24,send=.9,pan=.3*(-1)**i)
M.out('m11.wav',2.2,.34,1.7,cut=[(7.5,8)],end=1.6)
