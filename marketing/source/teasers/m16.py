from orch import *
# SNAP: one four-beat tune, 128 bpm, D minor, played by a different band after every snap of the fingers.
M=Mix(128,40,2.4);p=M.put;q=M.b;R=np.random.default_rng(16)
RIFF=[(0,.5,50),(.5,.25,62),(.75,.5,60),(1.25,.25,62),(1.5,.5,57),(2,.25,53),(2.25,.25,55),(2.5,.5,56),(3,.25,57),(3.25,.25,60),(3.5,.5,62)]
SN=[4,8,11,14,17,20,24,31]
for b in SN: p(snapf(),b-.06,1.6,send=.5);p(thud(.4),b,.9);p(crash(1.2),b,.12,send=.3)
def run(b0,b1,f,g=1,o=0,**k):
    b=np.floor(b0/4)*4
    while b<b1:
        for t,d,m in RIFF:
            if b0<=b+t<b1: p(f(m+o,d*q),b+t,g,**k)
        b+=4
def drums(b0,b1,style):
    b=b0
    while b<b1:
        i=int(round((b-b0)*4))%16
        if style=='funk':
            if i in(0,6,8,10): p(kick(50,220,.2,3),b,.95,bus='k')
            if i in(4,12): p(snare(.18,200),b,.85,bus='k',send=.12)
            if i in(7,9,15): p(snare(.06,220),b,.2)
            p(hat(.03 if i%4!=2 else .09),b,.28 if i%2==0 else .16,pan=.25)
        if style=='hop':
            if i in(0,5,10): p(kick(46,190,.3,3),b,1.0,bus='k')
            if i in(4,12): p(snare(.24,175,1.2),b,.95,bus='k',send=.1);p(clap(),b,.4)
            if i%2==0: p(hat(.04),b,.3,pan=.2)
        if style=='chip':
            if i%4==0: p(sq(36,.05,.5)*np.exp(-T(.05)/.02),b,.6)
            if i%8==4: p(noise(.07)*np.exp(-T(.07)/.02),b,.3)
            if i%2==1: p(noise(.015),b,.12)
        if style=='four':
            if i%4==0: p(kick(48,240,.24,3.4),b,1.1,bus='k');M.side(b,.5,.12)
            if i%8==4: p(snare(.2,190,1.2),b,.9,bus='k',send=.15);p(clap(),b,.45,send=.2)
            if i%4==2: p(hat(.12),b,.35)
            p(hat(.025),b,.18,pan=.3*(-1)**i)
        b+=.25
# the exam hall, at night
for b in np.arange(0,1.6,.5): p(filt(thud(.2),1500),b,.6,send=.8)
for i in range(6): p(filt(noise(.03),[2500,5000],'band')*np.exp(-T(.03)/.004),i*.5,.25,send=.7)
for m in(38,41,45): p(low(m,3.6*q,.6),0,.16,send=.6)
p(slap(38,.8),0,.7);p(slap(41,.5),1,.5);p(slap(44,.7),1.5,.7)
for i in range(11): p(marim(50+i,.3),1.5+i*.09,.35,send=.5);p(page(.15),1.5+i*.09,.4,pan=R.uniform(-.7,.7))
p(riser(1.4*q,300,9000),1.6,.5);p(thud(.3),3.0,.5);p(bow(74,.8*q,.3,.02,0,6000),3,.10,send=.8)
# 1 flat colour: funk brass
drums(4,8,'funk');run(4,8,lambda m,d:slap(m-12,max(.12,d)),.8);run(4,8,lambda m,d:trump(m+12,d*.8),.22,0,send=.25,pan=.2);run(4,8,lambda m,d:horn(m,d*.8),.2,0,send=.25,pan=-.2)
for b in(4.75,5.75,6.75,7.5):
    for m in(65,69,72,76): p(trump(m,.12),b,.16,send=.3)
for b in(4.1,5,6.12,7.1,7.3): p(thud(.35),b,.9);p(whoosh(.18),b-.2,.6)
# 2 blueprint: glass and ticks, slowed down
run(8,11,lambda m,d:bell(m+24,.8,.12),.4,0,send=.8)
for e in range(12): p(filt(noise(.02),6000,'high'),8+e/4,.18,pan=.5*(-1)**e)
for m in(50,57,62,65): p(cs80(m,2.9*q,.2,500,1800),8,.10,send=.9)
p(b808(26,1.3,1.5),8,.6);p(b808(29,1,1.5),9.5,.5);p(passby(1.2,50),8,.3,send=.4)
# 3 pixels
drums(11,14,'chip');run(11,14,lambda m,d:sq(m+12,d*.9,.25),.42);run(11,14,lambda m,d:sq(m+19,d*.9,.12),.18,pan=.4);run(11,14,lambda m,d:sq(m-12,d*.9,.5),.34)
for i in range(9): p(np.repeat(noise(.08)[::12],12)[:int(.08*SR)]*np.exp(-T(.08)/.025),11+i*.25,.5)
for i,m in enumerate((74,77,81,86,89,93)): p(sq(m,.07,.5),13+i*.125,.3)
# 4 spray paint: boom bap and a scratch
drums(14,17,'hop');run(14,17,lambda m,d:sat(accord(m,d*.9),2),.42,0,send=.2);run(14,17,lambda m,d:b808(m-12,max(.15,d),2.4),.7)
for b in(14.5,14.75,15.75,16.5,16.75): t=T(.14);p(sweep(noise(.14),600,5200,'low')*np.sin(np.pi*t/.14)*np.sign(np.sin(2*np.pi*np.cumsum(180+900*np.abs(np.sin(2*np.pi*7*t)))/SR)),b,.6,pan=.3)
for b in(14,15.5): p(sweep(noise(.35),4500,9000,'high' if 0 else 'low')*env(int(.35*SR),.05,.1),b,.3,pan=-.4)
# 5 chalk: strings and piano
run(17,20,lambda m,d:piano(m+12,d*1.4,.75),.6,0,send=.35);run(17,20,lambda m,d:piano(m-12,d*1.4,.7),.5,0,send=.3)
for e in range(24): p(bow(74+(e%2)*3-(e//8)*2,.11,.004,.02,0,6500),17+e/8,.20,pan=.4*(-1)**e,send=.4)
for b,m in((17,38),(18,41),(18.7,37),(19.5,33)): p(low(m,.6*q),b,.4,send=.3);p(timp(m,.8),b,.5,send=.3)
for e in range(24): p(filt(noise(.03),[2500,7000],'band')*np.exp(-T(.03)/.01),17+e/8+R.random()*.05,.14)
# 6 folded paper: plucks and mallets
run(20,24,lambda m,d:pizz(m+12,.35),.7,0,send=.35,pan=-.2);run(20,24,lambda m,d:marim(m+24,.5),.5,0,send=.4,pan=.25);run(20,24,lambda m,d:pizz(m-12,.4),.7)
for b in np.arange(20,24,1): p(filt(thud(.2),2500),b,.7);p(page(.12),b+.5,.6)
for i in range(5): p(page(.22),20+i*.16,.6,pan=-.6+.3*i)
p(thud(.4),22.2,1);p(riser(2*q,300,10000),22,.6)
# 7 every world at once, one per beat
drums(24,30,'four');run(24,30,lambda m,d:b808(m-24,max(.15,d),2.4),.75);run(24,30,lambda m,d:reese(m-12,d,(400,2600),2.6),.34)
SEG=[24,25,26,27,28,28.5,29,29.25,29.5,29.75,30];VO=[lambda m,d:trump(m+12,d*.9)*.6,lambda m,d:bell(m+24,.6,.2)*.8,lambda m,d:sat(accord(m+12,d),2)*.8,lambda m,d:bow(m+12,d,.01,.03,.4,6000),lambda m,d:sq(m+12,d,.25),lambda m,d:piano(m+12,d*1.3,.8),lambda m,d:trump(m+12,d*.9)*.6,lambda m,d:marim(m+24,.4),lambda m,d:saw(m+12,d,(-9,0,9),(3000,5000))*.7,lambda m,d:sat(noise(d)*env(int(d*SR),.001,.02),1)*.3+sq(m+12,d,.5)*.6]
for i in range(10):
    run(SEG[i],SEG[i+1],VO[i],.62,0,send=.3)
    p(snapf(),SEG[i],.9,send=.3);p(crash(.9),SEG[i],.14,send=.2);p(whoosh(.14),SEG[i]-.15,.5)
    for m in(62,65,69): p(trump(m,.12),SEG[i],.13,send=.3)
for e in range(16): p(snare(.07,190+9*e),29+e/16,.15+.03*e)
# silence, and one last snap
for m,g in((62,.5),): p(bell(98,.9,.1),30,.10,send=1)
# back in the hall: brushes, a warm piano
for m in(50,53,57,60,64): p(piano(m,3,.45),31,.4,send=.6)
p(slap(38,1.2),31,.7);p(slap(45,.6),32,.5);p(slap(43,.6),32.5,.5);p(slap(37,.6),33,.6)
for m in(49,55,58,64): p(piano(m,1,.45),32.75,.3,send=.5)
for e in range(5): p(ride(.4),31+e*.5+(.17 if e%2 else 0),.35,pan=.3);p(filt(noise(.18),[2500,8000],'band')*np.sin(np.pi*T(.18)/.18),31.5+e*.5,.10)
for i in range(20): p(page(.14),31+R.random()*2,.14,pan=R.uniform(-.8,.8),send=.3)
# the logo in four worlds, then the chord
for i,b in enumerate((33.5,34,34.5,35,35.5)):
    p(snapf(),b,1.0,send=.4);p(thud(.35),b,1);r=(50,53,55,56,57)[i]
    for m in(r,r+7,r+12,r+15): p([trump,lambda m,d:bell(m+12,.5,.2),lambda m,d:accord(m,d),lambda m,d:piano(m,d,.8),trump][i](m,.24 if i<4 else .5),b,.3 if i in(1,3) else .17,send=.3)
    p(slap(r-12,.3),b,.7)
drums(36,38,'funk');run(36,38,lambda m,d:slap(m-12,max(.12,d)),.8);run(36,38,lambda m,d:trump(m+12,d*.8),.2,0,send=.25)
for m in(38,50,57,62,65,69,74): p(trump(m,1.4,.01) if m>49 else horn(m,1.4),38,.17,send=.4);p(piano(m,2,.6),38,.2,send=.4)
p(boom(1.6,37,2.4),38,1,send=.3);p(crash(2),38,.25,send=.4);p(snapf(),39.25,1.5,send=.6)
M.out('m16.wav',1.5,.26,1.6,cut=[(3.9,3.925),(30.98,31)],end=1.7)
