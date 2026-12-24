from syn import *
# INDUSTRIAL HALF-TIME BASS MUSIC, 140 bpm, F minor. The drums are steel, glass and concrete.
M=Mix(140,40,1.4);p=M.put;R=np.random.default_rng(5)
def metal(d=.5,b=310): t=T(d);return sat(sum(np.sin(2*np.pi*b*h*t+2*np.sin(2*np.pi*b*1.41*h*t)*np.exp(-t/.05))*np.exp(-t*(6+h*2.5))/h**.4 for h in(1,1.47,2.09,2.56,3.42)),1.6)*env(len(t),.0008,.03)*.5
def glass(d=1.2,n=60): # a burst, then many falling pieces
    N=int(d*SR);y=np.zeros(N);x=filt(noise(d),4200,'high')*np.exp(-T(d)/.05);y+=x[:N]*.9
    for i in range(n):
        q=.02+R.random()**1.8*(d-.15);l=.05+R.random()*.1;t=T(l);f=2300+R.random()*7000;g=(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.53*t))*np.exp(-t/(.012+.03*R.random()));k=int(q*SR);e=min(N,k+len(g));y[k:e]+=g[:e-k]*(.12+.2*R.random())
    return y
def growl(m,d,r,v=0): # bass that talks: two moving formants
    t=T(d);x=saw(m,d,(-13,0,11),None,.003,.02)+.5*np.sign(np.sin(2*np.pi*hz(m)*t));l=.5-.5*np.cos(2*np.pi*r*t+v)
    a=filt(x,[250,700],'band');b=filt(x,[900,1700],'band');c=filt(x,[2400,4200],'band');return sat((a*(1-l)*1.6+b*l*1.9+c*l**3*1.3),4.2)*env(len(t),.003,.02)
for i in range(4): p(kick(44,260,.4,5),i,1.2);p(metal(.7,[210,260,210,330][i]),i,.6,send=.5);p(boom(.8,41,2.4),i,.7);p(snare(.22,150),i+.5,.35,send=.2)
for i in range(4,7): p(beep(880,.12),i,.4,send=.3);p(boom(.5,40,2),i,.8);p(hat(.03),i+.5,.3)
p(beep(1760,.3),7,.45,send=.4)
p(riser(3.5*M.b,160,9000),4,.6);t=T(3.5*M.b);p(sat(np.sin(2*np.pi*np.cumsum(50*2**(3.2*(t/t[-1])**1.6))/SR),3)*np.linspace(0,1,len(t))**2,4,.3,send=.2)
p(glass(3,190),8,1.2,send=.8);p(boom(3,31,3.2),8,1.4,send=.4);p(metal(1.6,140),8,.8,send=.8)
for i in(9,10,11): p(boom(.7,38,2),i,.7);p(metal(.4,520),i,.2,send=.8,pan=.5*(-1)**i)
for m,g in((29,.6),(41,.4),(44,.3),(48,.3)): p(saw(m,3.8*M.b,(-10,0,9),(300,2600),.4,.05),8,g*.35,send=.5)
rt=[29,29,32,27,29,36,32,27,29,29,32,27,29,36,39,41]
for b in range(12,32):
    k=b-12;M.side(b,.7,.16)
    if k%2==0: p(kick(44,270,.36,5),b,1.2,bus='k')
    else: p(snare(.3,165,1.2),b,1.0,bus='k',send=.35);p(metal(.3,390),b,.3,send=.3);p(clap(),b,.5,send=.3)
    if k%4==2: p(kick(44,270,.3,4),b+.75,.8,bus='k')
    m=rt[k%16];p(b808(m,.95*M.b,3),b,.5)
    if b<28:
        pat=[(0,.45,3),(.5,.22,8),(.75,.22,12)] if k%4<2 else [(0,.3,6),(.333,.3,6),(.667,.3,6)]
        for o,d,r in pat: p(growl(m+12,d*M.b/.5*.5+.02,r/(M.b*2),k),b+o,.6,pan=.1*(-1)**k,send=.08)
    for q in range(4): p(hat(.025),b+q/4,.22+.12*(q==2),pan=.3*(-1)**q)
    if b<20: p(glass(1.0,55),b+.42,.75,pan=.35*(-1)**k,send=.35);p(metal(.35,[330,250,410,290][k%4]),b+.42,.55,send=.3);p(whoosh(.25),b+.02,.6)
for i in range(56): # ticks: tests passing, faster and faster
    x=20+7*(i/56)**.6;p(beep(900+18*i,.03),x,.2+.003*i,pan=.6*np.sin(i))
for m in(65,68,72,77): p(saw(m,.9,(-8,0,8),(7000,500),.002,.1,.3),27,.2,send=.7)
p(boom(2,34,3),27,1,send=.4)
g=glass(3.1*M.b,150)[::-1];p(g,28,1.0,send=.4);p(whoosh(.5),30.6,.9)
p(metal(1.2,196),31.1,.8,send=.9);p(kick(44,300,.4,5),31.1,1)
p(boom(3.4,29,3),32,1.3,send=.5);p(glass(1.4,60),32,.45,send=.6)
for m,g in((41,.9),(53,.6),(60,.5),(65,.45),(68,.4),(72,.3)): p(saw(m,7.6*M.b,(-9,0,9),(4200,300),.01,1.2),32,.17*g,send=.6)
for b in range(32,39):
    p(kick(44,250,.3,4),b,.9 if b%2==0 else 0);p(snare(.25,165),b,.7 if b%2 else 0,send=.3)
    for q in range(4): p(hat(.025),b+q/4,.16,pan=.3*(-1)**q)
for i,m in enumerate((77,80,84,89)): p(bell(m,1.6,.6),33+i,.22,send=.7)
M.out('m5.wav',1.8,.3,1.7,cut=[(7.5,8)],end=1.2)
