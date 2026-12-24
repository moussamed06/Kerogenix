from syn import *
# TAIKO AND TRAP METAL, 155 bpm, E phrygian. War drums, a plucked string, a fuzz bass, and one long silence.
M=Mix(155,46,1.8);p=M.put;R=np.random.default_rng(4)
def taiko(f=62,d=.9,g=2.4): t=T(d);b=np.sin(2*np.pi*np.cumsum(f*(1+.9*np.exp(-t/.03)))/SR)*np.exp(-t/.26);s=filt(noise(d),[180,1400],'band')*np.exp(-t/.03);return sat(b+s*.8,g)*env(len(t),.001,.05)
def rim(d=.07): t=T(d);return (np.sin(2*np.pi*840*t)+np.sin(2*np.pi*1730*t)*.6+filt(noise(d),2500,'high')*.5)*np.exp(-t/.012)
def pluck(m,d=.9,b=0): # a string: Karplus-Strong with a buzz
    N=int(d*SR);P=int(SR/hz(m));x=R.uniform(-1,1,P);y=np.zeros(N);y[:P]=x
    for i in range(P,N,P):
        e=min(P,N-i);q=y[i-P:i];z=.5*(q+np.roll(q,1))*.988;y[i:i+e]=z[:e]
    return sat(filt(y,180,'high'),2.6)*env(N,.001,.05)
def fuzz(m,d): return sat(filt(saw(m,d,(-12,0,12),None,.003,.02)+saw(m+7,d,(-6,6),None,.003,.02)*.6,[70,3600],'band'),7)*.55
def heart(b,g=1): p(boom(.4,48,1.6),b,g);p(boom(.35,42,1.4),b+.3,.6*g)
p(filt(noise(8*M.b),[300,2600],'band')*.12,0,.5,send=.3) # rain
for b in(0,2,4): p(taiko(54,1.2,3),b,1.2,send=.4);p(whoosh(.3),b-.2,.7)
for b,m in((.5,64),(1.25,65),(2.5,71),(3.0,72),(3.25,71),(3.5,69),(3.75,65)): p(pluck(m,.8),b,.45,send=.5,pan=.2)
for i in range(7): p(bell(88-i,.12,.1),3+i*.09,.12,pan=.5*(-1)**i,send=.6)
for b in range(4,8): p(taiko(62),b,1,send=.3);p(taiko(80,.5),b+.5,.6);p(rim(),b+.75,.5);p(beep(1050,.1),b,.22+.06*(b-4));p(beep(1050,.1),b+.5,.12+.08*(b-4))
for i in range(12): p(taiko(70+3*i,.3),7+i/12,.4+.04*i,pan=.4*(-1)**i)
p(taiko(48,1.6,3),8,1.3,send=.6);p(pluck(52,2.2),8,.6,send=.6);p(riser(1.5*M.b,400,9000),8,.6)
p(taiko(44,2,4),9.5,1.5,send=.7);p(boom(1.8,33,3),9.5,1.2);p(fuzz(28,1.7*M.b),9.5,.9);p(filt(noise(1.4),2500,'high')*np.exp(-T(1.4)/.35),9.5,.6,send=.4)
rt=[28,28,28,29,28,28,31,29,28,28,33,34]
for b in range(12,24):
    k=b-12;M.side(b,.6,.14);p(kick(45,270,.3,5),b,1.1,bus='k')
    for o in((0,.5,.75) if k%2==0 else (0,.25,.75)): p(fuzz(rt[k],.22*M.b*(1.4 if o else 1.8)),b+o,.5)
    if k%2: p(snare(.24,180,1.1),b,.9,bus='k',send=.3);p(clap(),b,.45,send=.3)
    for i,o in enumerate((0,.375,.75)): p(taiko([60,74,88][i],.5),b+o,.55,pan=.45*(-1)**i,send=.2)
    n=8 if k%4==3 else 4
    for q in range(n): p(hat(.022),b+q/n,.24,pan=.35*(-1)**q)
    if k%2==0: p(rim(),b+.5,.45,pan=-.5,send=.3)
    for o,m in(((0,76),(.5,77),(.75,76)) if k%4<2 else ((0,71),(.25,72),(.75,69))): p(pluck(m+(12 if k>7 else 0),.5),b+o,.3,pan=.25,send=.4)
    p(cowbell(64+(k%3),.15),b+.5,.16)
t=T(12*M.b);p(sat(np.sin(2*np.pi*np.cumsum(70*2**(3*(t/t[-1])))/SR),2)*np.linspace(0,1,len(t))**2,12,.16,send=.3)
for j,b in enumerate((24,26,28)):
    p(taiko(46,1.6,4),b,1.4,send=.5);p(boom(1.2,35,3),b,.8);p(fuzz(28+[0,1,3][j],.9*M.b),b,.8)
    if j<2:
        for o in(.75,1,1.5,1.75): p(taiko(70+10*j,.4),b+o,.7,send=.2);p(snare(.14,200),b+o,.35)
t=T(1.6*M.b);p(filt(sat(np.sin(2*np.pi*np.cumsum(190*(1-.86*(t/t[-1])))/SR),4),1800),26,.3) # pumps run down
p(whoosh(.3),28,1);x=28.35
p(taiko(40,2,5),x,1.7,send=.9);p(boom(2.2,30,3),x,1.4);p(sum(np.sin(2*np.pi*f*T(2.2))*np.exp(-T(2.2)*q) for f,q in((146,1.6),(397,2.4),(733,4),(1190,6))),x,.4,send=1.1)
heart(30.2,.5);heart(31.4,.4);p(pluck(76,1.8),31,.22,send=1.2)
for b in range(33,38): p(taiko(50,1,3),b,1.1,send=.4);p(taiko(66,.5),b+.5,.6);p(fuzz([28,29,31,33,40][b-33],.8*M.b),b,.55);p(hat(.03),b+.25,.2);p(hat(.03),b+.75,.2);p(kick(45,260,.3,5),b,.9)
t=T(2.4*M.b);p(filt(noise(2.4*M.b),[60,500],'band')*np.sin(np.pi*t/t[-1]),33,1.0)
[p(pluck(m,2),35.5,.35,send=.8) for m in(64,71,76)]
for b,g in((38,1.4),(39,1.6)): p(taiko(44,1.6,4),b,g,send=.6);p(fuzz(28,.9*M.b),b,.8);p(snare(.3,170),b,.6,send=.3)
for i in range(12): p(taiko(64+4*i,.3),39.4+i*.05,.4+.03*i,pan=.4*(-1)**i)
p(taiko(42,2.2,4),40,1.5,send=.8);p(boom(3,28,3),40,1.2,send=.4)
for m,g in((28,1),(40,.8),(47,.5),(52,.5),(56,.4),(59,.35)): p(saw(m,5.6*M.b,(-9,0,9),(2800,240),.02,1.4),40,.16*g,send=.7)
for b,m in((41,64),(41.75,71),(42,76),(43,77),(43.75,76),(44,71),(44.5,64)): p(pluck(m,1.4),b,.42,send=.7,pan=.2*(-1)**int(b))
for b in(41,42,43,44): p(taiko(54,.9),b,.85,send=.3);p(rim(),b+.5,.35,send=.3)
M.out('m8.wav',2.2,.34,1.7,cut=[(11.5,12)],end=1.9)
