from orch import *
# NEON: dark synth, 140 bpm, F minor. Rain, a slow brass-like synth, then the street at speed.
M=Mix(140,52,2.4);p=M.put;q=M.b;R=np.random.default_rng(15)
def rainfall(d): x=filt(noise(d),[900,7500],'band')*.16;n=int(d*260);y=np.zeros(len(x));
rf=np.stack([filt(noise(52*q),[1100,8000],'band')*(.8+.2*np.sin(T(52*q)*.7+k)) for k in(0,1)],1);p(rf*np.interp(np.arange(len(rf)),[0,SR*.2,16*q*SR,16.2*q*SR,44*q*SR,len(rf)],[0,1,1,.25,.5,1])[:,None],0,.045)
for i in range(120): b=R.uniform(0,16);p(np.sin(2*np.pi*np.cumsum(R.uniform(1200,3600)*(1+T(.03)*9))/SR)*np.exp(-T(.03)/.006),b,.05,pan=R.uniform(-.9,.9),send=.5)
CH=[(41,(65,68,72,75)),(37,(65,68,73,77)),(44,(63,68,72,75)),(39,(63,67,70,77))]
for i in range(4):
    b=i*4;d=(4 if i<3 else 3.5)*q
    for m in CH[i][1]: p(cs80(m-12,d*1.05,.5 if i==0 else .2,260,2600),b,.12,send=.8);p(cs80(m,d*1.05,.4,300,3200),b,.06,send=.8)
    p(sat(saw(CH[i][0]-12,d,(-9,9),(180,700)),2),b,.30);p(b808(CH[i][0]-12,min(2.4,d),1.5),b,.5)
for o,d,m in((1,.75,72),(1.75,.25,75),(2,1.6,77),(5,.75,77),(5.75,.25,80),(6,1.6,79),(9,.75,75),(9.75,.25,72),(10,1.7,70)): p(cs80(m,d*q,.03,900,4200),o,.24,pan=.1,send=1.0)
for b in(0,2,4,6,8): p(boom(2.2,34,2),b,.75 if b%4==0 else .45,send=.5)
for e in range(32): p(filt(noise(.03),5000,'high')*np.exp(-T(.03)/.008),4+e/4,.10+.05*(e%4==2),pan=.4*(-1)**e)
for i in range(58):  # the counter
    b=8+3.4*(1-(1-i/57)**.25)*1.0;p(beep(900+18*i,.02),b,.12,pan=.3*(-1)**i,send=.2)
for b in(12,13,14,14.5): p(thud(.4),b,1.1,send=.3);p(sat(reese(29,.5*q,(300,1800),3),2),b,.5);p(clap(),b,.4,send=.3)
p(riser(3.5*q,150,10000),12,.8);p(rev(41,65,3.4*q,3)*.8,12,.12)
RT=[29,29,25,32,27,29,25,27];ARP=[0,12,7,12,3,12,7,15]
def drop(b,n,r,k,dbl=False):
    for i in range(n):
        p(kick(47,240,.26,3.6),b+i,1.15,bus='k');M.side(b+i,.8,.16)
        if i%2: p(snare(.2,185,1.2),b+i,.8,bus='k',send=.15);p(clap(),b+i,.5,send=.2)
        if dbl: p(kick(47,240,.16,3.6),b+i+.5,.75,bus='k');M.side(b+i+.5,.6,.1)
        p(hat(.14),b+i+.5,.34,pan=.2)
        for e in range(4): p(hat(.025),b+i+e/4,.18,pan=.35*(-1)**e)
    for o,d,w in((.25,.22,900),(.5,.45,2600),(1.25,.22,1100),(1.5,.45,3000)) if n>=2 else ((.25,.7,2200),):
        x=reese(r,d*q*1.0,(240,w),3.2);x=sat(x*(1+.6*np.sign(np.sin(2*np.pi*(18 if w>2000 else 9)*T(len(x)/SR)[:len(x)]))),2);p(x,b+o,.5);p(b808(r,d*q,2),b+o,.42)
    for e in range(n*4): p(filt(sq(r+36+ARP[(e+k*3)%8],.11,.3),4200),b+e/4,.17,pan=.55*np.sin(e*1.3+k),send=.4)
for k in range(8):
    b=16+2*k;drop(b,2,RT[k],k);p(whoosh(.25),b-.3,.55);p(crash(1.2),b,.10 if k%4 else .2,send=.3)
    for m in CH[(k//2)%4][1]: p(saw(m,1.9*q,(-12,-5,6,11),(1200,4200),.02,.1),b,.075,send=.5)
    if k%2: 
        for o,d,m in((0,.5,77),(.5,.25,75),(.75,.25,72),(1,.75,75)): p(cs80(m+(0 if k<4 else 3),d*q,.01,1200,5200),b+o,.22,send=.7)
for i in range(58): p(beep(1500+(i%5)*160,.012),16+i/4,.10,pan=.6*(-1)**i)
# the four questions
for i in range(4):
    b=32+i
    p(thud(.5),b,1.0,send=.4);p(b808(29 if i<2 else 25,.9*q,2),b,.6)
    for m in CH[1 if i>1 else 0][1]: p(cs80(m-12,1.1*q,.02,600,3200),b,.13,send=.8)
    p(bell(84+i*3,1,.4),b,.2,send=.8)
p(riser(3.9*q,200,11000),32,.9)
for e in range(16): p(snare(.08,190+8*e),34+e/8,.12+.04*e)
for k in range(4):
    b=36+2*k;drop(b,2,[29,25,32,27][k],k,True);p(crash(1.2),b,.18,send=.3)
    for m in CH[k][1]: p(saw(m,1.9*q,(-14,-6,7,13),(1800,6000),.01,.08),b,.10,send=.5);p(saw(m+12,1.9*q,(-9,8),(1800,6000),.01,.08),b,.05,send=.5)
    for o,d,m in((0,.5,80),(.5,.5,77),(1,.5,75),(1.5,.5,72+5*(k==3))): p(cs80(m,d*q,.01,1600,6500),b+o,.25,send=.6)
for m in(29,41,53,56,60,65,68,72): p(cs80(m,7.4*q,.02,3200,500),44,.12,send=.8)
p(boom(3,33,3),44,1.4,send=.5);p(crash(2.4),44,.25,send=.5);p(thud(.5),46,.8,send=.3)
for o,d,m in((45,.75,72),(45.75,.25,75),(46,1.6,77),(48,.75,75),(48.75,.25,72),(49,2.6,65)): p(cs80(m,d*q,.03,900,3600),o,.2,send=1)
M.out('m15.wav',2.6,.34,1.7,cut=[(15.5,16)],end=1.8)
