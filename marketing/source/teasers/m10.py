from syn import *
# REQUIEM INTO DRUM AND BASS, 172 bpm, C minor. An organ and a bell over still water, then the breaks.
M=Mix(172,52,2);p=M.put;R=np.random.default_rng(10)
def organ(m,d,a=.08): t=T(d);return sum(g*np.sin(2*np.pi*hz(m)*h*t+.3*np.sin(2*np.pi*5.2*t)*.2) for h,g in((.5,.5),(1,1),(2,.7),(3,.35),(4,.4),(6,.16),(8,.2)))*env(len(t),a,.35)*.4
def choir(m,d,a=.4): x=saw(m,d,(-11,-4,5,12),None,a,.4);return (filt(x,[450,850],'band')*1.4+filt(x,[950,1350],'band')+filt(x,[2400,3100],'band')*.4)*env(len(x),a,.4)
def strs(m,d,c=4200): return saw(m,d,(-12,-5,0,6,11),(c,1400),.004,.05)
def blade(d=.7): t=T(d);return (sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in((2310,5),(3470,7),(5210,9),(7130,12)))*.35+filt(noise(d),6000,'high')*np.exp(-t/.05))*env(len(t),.001,.05)
def drip(f=900,d=.25): t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+1.6*(t/d)**2.2))/SR)*np.exp(-t/.05)
def toll(m,d=4): t=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*h*t)*np.exp(-t*q) for h,a,q in((.5,.6,.5),(1,1,.8),(1.19,.6,1.2),(1.5,.4,1.6),(2,.6,2),(2.74,.3,3)))
CH=[(48,55,63,67),(44,56,60,63),(41,53,60,68),(43,55,59,65)]
for j,b in enumerate((0,4,8,10)):
    d=(4 if j<2 else 2)*M.b
    for m in CH[j]: p(organ(m,d*1.05,.2),b,.17,send=.7);p(choir(m+12,d*1.05),b,.09,send=.9)
    p(toll(60,3.4),b,.35,send=.8)
p(drip(),4,1.0,send=1.2);p(boom(2,34,1.6),4,.6,send=.5)
for b in(1.5,2.5,6,7): p(drip(700+80*b,.2),b,.2,send=1.2,pan=.4)
p(blade(1.6),8,.35,send=.9);p(riser(4*M.b,120,9000),8,.5)
p(blade(1),12,1.0,send=.7);p(boom(2.4,31,3),12,1.4,send=.5);p(whoosh(.3),11.7,1)
p(toll(48,2.4),13.5,.3,send=1)
def brk(b,g=1):
    for o,k in((0,'k'),(.5,'h'),(1,'s'),(1.25,'g'),(1.75,'g'),(2.5,'k'),(3,'s'),(3.5,'g'),(3.75,'h')):
        if k=='k': p(kick(48,240,.22,4),b+o,1.05*g,bus='k')
        elif k=='s': p(snare(.2,205,1.1),b+o,.95*g,bus='k',send=.2);p(clap(),b+o,.3*g)
        elif k=='g': p(snare(.09,230),b+o,.32*g)
    for q in range(8): p(hat(.03 if q%2 else .055),b+q/2,.3*g,pan=.2*(-1)**q)
    for q in range(16): p(hat(.018),b+q/4,.12*g,pan=.4*(-1)**q)
RT=[36,32,29,31]
for b in range(16,38,4):
    n=min(4,38-b)
    if n<4: 
        for q in range(8): p(snare(.09,190+18*q),b+q/4,.4+.05*q);p(kick(48,240,.15,4),b+q/4,.5)
    else: brk(b)
    r=RT[((b-16)//4)%4]
    for o in(0,.75,1.5,2.5,3.25): 
        if b+o<38: p(reese(r,.7*M.b,(260,1500 if o in(.75,2.5) else 700),2.4),b+o,.42);p(b808(r,.6*M.b,2),b+o,.35)
    for m in CH[((b-16)//4)%4]:
        p(organ(m+12,n*M.b*1.0,.02),b,.08,send=.5);p(choir(m+12,n*M.b,.05),b,.10,send=.7)
    # sixteenth strings
    for q in range(n*4): c=CH[((b-16)//4)%4];p(strs(c[(q*3)%4]+24+(12 if q%8==7 else 0),.2*M.b),b+q/4,.11,pan=.4*np.sin(q),send=.35)
for b in range(16,38): M.side(b,.45,.1)
SEG=[24,26,28,30,31,32,33,34,34.5,35,35.5]+[36+.25*i for i in range(8)]
for i,b in enumerate(SEG): p(blade(.5),b,.55 if b<34 else .38,send=.4,pan=.4*(-1)**i);p(whoosh(.18),b-.12,.5)
p(blade(1.4),38,.9,send=.8);p(boom(2.4,30,3),38,1.4,send=.5)
for i in range(24): p(bell(84+int(R.integers(0,16)),.5,1),38.05+R.random()*1.4,.14,pan=R.uniform(-.8,.8),send=.7)
for m in(48,55,60,63,67,72): p(choir(m+12,2*M.b,.02),38,.14,send=.8);p(organ(m,2*M.b,.02),38,.12,send=.5)
for j,(b,d) in enumerate(((40,4),(44,8))):
    for m in((44,56,60,63) if j==0 else (48,55,60,64,67)): p(organ(m,d*M.b*1.02,.15),b,.2,send=.7);p(choir(m+12,d*M.b*1.02),b,.13,send=.9)
    p(toll(60 if j else 56,4),b,.45,send=.8);p(boom(2.4,33,2.2),b,1 if j else .6,send=.5)
for b in(41,42.5,45,46.5,48,49.5): p(drip(640+60*(b%4),.25),b,.3,send=1.2,pan=.3)
M.out('m10.wav',3.2,.42,1.6,cut=[(15.5,16)],end=1.9)
