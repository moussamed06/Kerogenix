from syn import *
# PSYTRANCE, 145 bpm, F-sharp phrygian. Underwater, then the bassline rolls until the rock is cooked.
M=Mix(145,44,1.6);p=M.put;S=30
def acid(m,d,fc,q=8):
    from scipy.signal import iirpeak,lfilter
    x=saw(m,d,(0,),None,.002,.01);y=sweep(x,fc*1.8,fc*.5,'low',10,.5);b,c=iirpeak(min(fc*1.3,9500)/(SR/2),q);return sat(y+lfilter(b,c,x)*1.8,3)*env(len(y),.002,.01)
def bub(f,d=.12): t=T(d);return np.sin(2*np.pi*np.cumsum(f*(1+1.8*(t/d)**2))/SR)*np.exp(-t/.05)*env(len(t),.002,.02)
R=np.random.default_rng(8)
for i in range(4): p(kick(46,260,.34,4),i,1.1);p(boom(1,37,2),i,.7,send=.3);[p(saw(m,.5,(-9,0,9),(3500,400),.002,.05,.25),i,.2,send=.8) for m in[(42,54,61),(43,55,62),(42,54,57),(43,55,58)][i]]
for i in range(16): p(hat(.03),i/4,.2,pan=.4*(-1)**i)
t=T(3.5*M.b);p(filt(noise(3.5*M.b),[200,900],'band')*np.linspace(.2,1,len(t)),4,.4,send=.5)
for i in range(40): x=4+3.5*(i/40)**.55;p(bub(300+1400*R.random()),x,.3,pan=R.uniform(-.8,.8),send=.7)
for i in range(4,7): p(boom(.6,40,2),i,.9);p(acid(S+24,.2,900+700*(i-4)),i+.5,.3,send=.5)
p(riser(3.5*M.b,200,12000),4,.7)
p(boom(3,31,3),8,1.2,send=.4)
scale=[0,1,4,5,7,8,10,12,13,16]
for b in range(8,34):
    if b>=33.5: break
    M.side(b,.8,.1);low=16<=b<22
    if not low or b%2==0: p(kick(46,280,.24,5,.9),b,1.15,bus='k')
    for k in(1,2,3): # the rolling bass: three sixteenths after each kick
        p(sat(saw(S+(0 if b<22 or (b//4)%2 else 1)+(12 if k==3 and b%4==3 else 0),.21*M.b,(0,),(1500 if not low else 500,160),.002,.01),2.4),b+k/4,.62)
    p(hat(.09),b+.5,.45);[p(hat(.025),b+k/4,.17,pan=.4*(-1)**k) for k in range(4)]
    if b%2: p(clap(),b,.55,send=.3)
    if b<16:
        for k in range(4): m=S+36+scale[(b*3+k*2)%9];p(acid(m,.2*M.b,1800+900*np.sin(b+k),9),b+k/4,.22,pan=.5*np.sin(b*4+k),send=.4)
        p(whoosh(.2),b-.12,.5);p(bell(S+48+scale[b%8],1.0,.4),b+.5,.18,pan=.4*(-1)**b,send=.8)
    elif low:
        for _ in range(3): p(bub(200+900*R.random(),.2),b+R.random(),.35,pan=R.uniform(-.8,.8),send=.9)
    elif b<30:
        u=(b-22)/8
        for k in range(4): m=S+24+scale[(k*3+b)%7]+12*(b>=26);p(acid(m,.22*M.b,600+5200*u**1.3,10),b+k/4,.32,pan=.35*np.sin(b*3+k),send=.25)
for j,b in enumerate((16,18,20)): p(boom(1.6,36-j*3,2.4),b,1,send=.6);[p(saw(m-j*2,1.9*M.b,(-10,0,10),(1400,300),.05,.2),b,.14,send=.8) for m in(42,54,61,66)]
p(riser(4*M.b,150,14000),26,.55)
for i in range(16): p(snare(.08,190+10*i),28+i/8,.25+.03*i)
SQ=[66,67,70,73,72,78,79]
for i,m in enumerate(SQ): [p(saw(m+o,.35,(-9,0,9),(8000,900),.002,.03,.2),30+i/2,.2,send=.5) for o in(-12,0,7)];p(boom(.5,37,2.5),30+i/2,.7);p(whoosh(.18),30+i/2-.1,.5)
p(boom(3,30,3),34,1.3,send=.6)
for m,g in((30,.9),(42,.8),(54,.5),(61,.5),(66,.45),(70,.4),(73,.35)): p(saw(m,9.6*M.b,(-9,0,9),(3600,260),.02,1.6),34,.16*g,send=.8)
p(boom(1.6,34,3),35.4,1,send=.4);p(bell(78,2.4,.5),35.4,.5,send=.9)
for b in range(36,42):
    p(kick(46,260,.24,4),b,.9,bus='k');M.side(b,.6,.1);[p(sat(saw(S,.21*M.b,(0,),(900,160),.002,.01),2.2),b+k/4,.4) for k in(1,2,3)];p(hat(.08),b+.5,.3)
for i,m in enumerate((78,82,85,90,85,82)): p(bell(m,1.8,.4),36+i,.24,pan=.4*(-1)**i,send=.9)
M.out('m6.wav',2.4,.36,1.6,cut=[(7.5,8)],end=1.6)
