from syn import *
# INDUSTRIAL TECHNO, 150 bpm, C minor. A heart, one drop, then the machine.
M=Mix(150,44,1.4);p=M.put
def drip(f=900,d=.22): t=T(d);g=f*(1+1.6*(t/d)**2.2);return np.sin(2*np.pi*np.cumsum(g)/SR)*np.exp(-t/.05)*env(len(t),.002,.02)
def metal(d=.5,b=310): t=T(d);return sat(sum(np.sin(2*np.pi*b*h*t+2*np.sin(2*np.pi*b*1.41*h*t)*np.exp(-t/.05))*np.exp(-t*(6+h*2.5))/h**.4 for h in(1,1.47,2.09,2.56,3.42)),1.6)*env(len(t),.0008,.03)*.5
def acid(m,d,fc,a=0,q=7): # resonant filtered saw
    t=T(d);x=saw(m,d,(0,),None,.002,.012);from scipy.signal import iirpeak,lfilter
    y=sweep(x,fc*(2.4 if a else 1.5),fc*.55,'low',10,.5);b,c=iirpeak(min(fc*1.3,9000)/(SR/2),q);return sat(y+lfilter(b,c,x)*(2.2 if a else 1.4),3.2)*env(len(t),.002,.01)
for i in range(8): p(boom(.5,46,1.4),i,.85-.02*i);p(boom(.4,40,1.2),i+.3,.5)
for m,g in((36,.5),(43,.28),(51,.14),(55,.12)): p(saw(m,7.7*M.b,(-9,0,8),(130,700),1.0,.02),0,g*.35,send=.7)
for o,f in((1.5,700),(3.5,820),(5.02,640),(6.5,900)): p(drip(f),o,.4,pan=.3*np.sin(o*9),send=1.0)
p(filt(noise(7.5*M.b),[300,1200],'band')*np.linspace(0,1,int(7.5*M.b*SR))**2*.25,0,.4,send=.3)
t=T(3.6*M.b);p(np.sin(2*np.pi*np.cumsum(60*2**(3*(t/t[-1])**2))/SR)*np.linspace(0,1,len(t))**2*env(len(t),.02,.003),4,.35,send=.4)
p(drip(1500,.35),7.62,.9,send=1.2)
p(boom(3,34,3),8,1.25,send=.5);p(filt(noise(2.4),3000,'high')*np.exp(-T(2.4)/.5),8,.5,send=.4)
seq=[36,36,48,36,39,36,51,48,36,46,36,48,43,36,39,34]
for b in range(8,36):
    if 34<=b: break
    p(kick(47,250,.3,4.5,.9),b,1.1,bus='k');M.side(b,.85,.12)
    p(sat(filt(boom(.3,47,5),[60,420],'band'),3),b+.02,.3,send=.55) # rumble tail
    p(hat(.13),b+.5,.5,send=.05)
    for k in(.25,.75): p(hat(.03),b+k,.25,pan=.4*(1 if k<.5 else -1))
    if b%2: p(clap(),b,.75,send=.4)
    lift=(b-8)/26
    for k in range(4):
        i=((b-8)*4+k)%16
        if i in(0,4) and b<14: continue
        p(acid(seq[i]+(0 if ((b-8)//8)%2==0 else (3 if i>7 else 0)),.24*M.b*(1.0 if i%3 else 1.4),500+3600*lift**1.4+500*np.sin(b*.9+k),i%3==0),b+k/4,.42,pan=.12*(-1)**k,send=.08)
for b in(10,11.5,14,16.75,18,20,21.5,22.75,24,26,27.5,28,29.5): p(metal(.5,[310,420,250][int(b*4)%3]),b,.5,pan=.5*np.sin(b*7),send=.45)
for b in range(14,24,2): p(whoosh(.32),b-.3,.8)
STAB=[(60,63,67,72),(58,62,65,70),(56,60,63,68),(55,58,62,67)]
for j,b in enumerate(np.arange(14,34,2)):
    for o in(0,.75,1.5): 
        for m in STAB[int(j)%4]: p(saw(m,.3,(-8,0,9),(5200,700),.002,.03,.18),b+o,.13,pan=.3*(1 if o==.75 else -1),send=.5)
for i in range(6): p(drip(600+140*i),24+i,.6,pan=.6*(-1)**i,send=.6)
for i in range(16): p(snare(.09,200+8*i),30+i/4,.45+.03*i);p(metal(.12,300+40*i),30+i/4,.25,pan=.5*(-1)**i)
p(riser(4*M.b,300,13000),30,.7)
p(boom(3.4,33,2.8),34,1.2,send=.7);p(filt(noise(3),2600,'high')*np.exp(-T(3)/.6),34,.4,send=.5)
for m,g in((36,1),(48,.6),(55,.5),(63,.45),(67,.4),(74,.3)): p(saw(m,9*M.b,(-8,0,9),(3400,260),.03,1.4),34,.17*g,send=.7)
p(drip(1400,.35),36.9,.7,send=1.3)
for i,m in enumerate((72,79,75,84)): p(bell(m,2,.4),37.5+i,.32,pan=.4*(-1)**i,send=.9)
for b in(36,37,38,39,40,41): p(boom(.5,46,1.4),b,.6);p(boom(.4,40,1.2),b+.3,.35)
M.out('m4.wav',2.6,.38,1.7,cut=[(7.72,8)],end=1.6)
