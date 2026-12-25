from orch import *
# BEETHOVEN, played by calculation: Symphony no. 5 (opening), Sonata "Moonlight" (first movement), Symphony no. 9 (Ode to Joy). All long in the public domain. 108 half-notes a minute.
M=Mix(108,42,3);p=M.put;q=M.b;R=np.random.default_rng(12)
def tutti(ms,b,d,g=1):  # unison in octaves, as Beethoven scored it
    for m in ms: p(bow(m,d*q,.012,.05,.6,5200),b,.30*g,pan=-.35,send=.5);p(bow(m+12,d*q,.012,.05,.7,6500),b,.20*g,pan=.3,send=.5);p(low(m-12,d*q),b,.34*g,send=.35);p(horn(m,d*q,.015),b,.13*g,send=.5)
for b0,(n,h),st in((0,(67,63),(.25,.5,.75,1)),(0,(65,62),(3,3.25,3.5,3.75))):
    for s in st[:3]: tutti((n,),s,.17,1.05);p(thud(.25),s,.35)
    d=1.75; tutti((h,),st[3],d,1.25);p(timp(36 if h==63 else 38,1.4),st[3],.5,send=.4);p(boom(1.8,36,2),st[3],.7,send=.3);p(crash(1.6),st[3],.10,send=.4)
# Moonlight, moved to C minor
MO=[((67,72,75),36),((67,72,75),34),((68,72,75),32),((68,73,77),29),((67,71,77),31),((67,72,75),31),((67,72,74),31),((65,71,74),31)]
for i,(c,bs) in enumerate(MO):
    b=5.5+i
    for k in range(3): p(piano(c[k]-(0),1.5,.62),b+k/3,.34+.05*(k==2),pan=.15*(k-1),send=.6)
    p(piano(bs+12,2.6,.6),b,.42,pan=-.3,send=.5);p(piano(bs,2.6,.55),b,.34,pan=-.3,send=.5)
    if i>=2: p(bow(c[2]-12,q*1.05,.2,.2,.5,1800),b,.06+.01*i,send=.8);p(bow(bs+12,q*1.05,.2,.2,.3,900),b,.07+.01*i,send=.6)
for b,m in((9.5,79),(10.25,79),(10.5,79),(11.5,79),(12.25,79),(12.5,80)): p(piano(m,1.6,.75),b,.34,pan=.2,send=.8)
p(riser(2*q,200,7000),11.5,.35)
# the Allegro: the four notes handed from section to section
A=13.5
def motif(b,ns,h,d,g=1,pan=0,o=0):
    for i,n in enumerate(ns): p(bow(n+o,.16*q,.006,.03,.2,5600),b+.25+.25*i,.36*g,pan=pan,send=.35);p(bow(n+o+12,.16*q,.006,.03,.2,6500),b+.25+.25*i,.14*g,pan=pan,send=.35)
    p(bow(h+o,d*q,.010,.05,.7,5200),b+1,.36*g,pan=pan,send=.45);p(bow(h+o+12,d*q,.01,.05,.7,6500),b+1,.13*g,pan=pan,send=.45)
motif(A,(67,)*3,63,3,.9,-.4);motif(A+1,(68,)*3,67,2,.9,.3);motif(A+2,(75,)*3,72,1.4,1,-.2)
motif(A+3,(67,)*3,62,3,.95,-.4);motif(A+4,(68,)*3,67,2,.95,.3);motif(A+5,(77,)*3,74,1.4,1.05,-.2)
motif(A+6,(79,79,77),75,.9,1.05,.1);motif(A+7,(79,79,77),75,.9,1.1,-.1);motif(A+8,(79,79,77),75,.9,1.15,.1)
for i,(ch,bs) in enumerate(((None,48),(None,48),(None,48),((60,63,67),48),(None,43),(None,43),((62,65,71),43),((60,63,67),48),((62,65,71),43),((60,63,67),48),((60,65,68),41),((60,66,69),42))):
    b=A+i
    if ch:
        for m in ch: p(horn(m,.9*q,.02),b,.13,send=.5);p(bow(m,.9*q,.02,.06,.4,3600),b,.10,send=.4)
    for e in range(4): p(low(bs,.2*q),b+e*.25,.20 if i<6 else .27,send=.2)
    p(timp(36 if bs in(48,41,42) else 31,.7),b,.34 if i>2 else .2,send=.3)
    if i>5: p(kick(48,200,.2,3),b,.55,bus='k');p(snare(.12,200),b+.5,.20)
for i,m in enumerate((75,74,72,75,74,72,79,77,75,74,72,71)): p(bow(m,.2*q,.006,.03,.2,6000),A+9.25+i*.25,.34,send=.4);p(bow(m+12,.2*q,.006,.03,.2,6000),A+9.25+i*.25,.15,send=.4);p(trump(m,.18*q),A+9.25+i*.25,.10,send=.4)
for m in(43,55,59,62,67,71,74,79): p(bow(m,.85*q,.01,.1,.7,5600),A+12,.16,send=.5);p(horn(m,.85*q,.012),A+12,.10,send=.5)
for e in range(8): p(timp(31,.5),A+12+e/16*1.0,.16+.03*e,send=.3)
p(crash(1.5),A+12,.16,send=.4);p(riser(1*q,400,9000),25,.5)
# Ode to Joy in C major, everyone at once
O=26;H=.5;MEL=[64,64,65,67, 67,65,64,62, 60,60,62,64, 64,None,62,62, 60,60,62,64, 62,None,60,60]
DU={12:1.5,14:.5,20:1.5,22:.5};b=O;pos=[]
SEQ=[(64,1),(64,1),(65,1),(67,1),(67,1),(65,1),(64,1),(62,1),(60,1),(60,1),(62,1),(64,1),(64,1.5),(62,.5),(62,2),(60,1),(60,1),(62,1),(64,1),(62,1.5),(60,.5),(60,2)]
for m,d in SEQ:
    D=d*H*q*.96
    for o,g in((0,.20),(12,.26),(24,.09)): p(bow(m+o,D,.01,.05,.6,6500),b,g,pan=.25*(-1)**(o//12),send=.45)
    p(trump(m+12,D),b,.15,pan=.2,send=.45);p(horn(m,D),b,.13,pan=-.2,send=.45);p(voice(m,D,.03),b,.22,send=.7);p(voice(m+12,D,.03,((650,1),(1080,.8),(2900,.5))),b,.16,send=.7);b+=d*H
CH=[(48,(60,64,67)),(43,(59,62,67)),(48,(60,64,67)),(43,(59,62,65)),(45,(57,60,64)),(43,(59,62,65))]
for i,(bs,c) in enumerate(CH):
    b=O+i*2
    for m in c: p(voice(m,2*q*.98,.05),b,.10,send=.7);p(horn(m,2*q*.98),b,.05,send=.5)
    for e in range(8): p(low(bs+(12 if e%2 else 0),.22*q),b+e*.25,.26,send=.2);p(bow(c[e%3]+12+12*(e%4==3),.2*q,.006,.03,.2,6000),b+e*.25,.10,pan=.4*(-1)**e,send=.35)
    for e in(0,1): p(timp(36 if i%2==0 else 31,.9),b+e,.45,send=.3);p(kick(48,210,.25,3),b+e,.75,bus='k');p(snare(.16,200),b+e+.5,.34,send=.2)
    if i%2==0: p(crash(1.8),b,.17,send=.4)
for e in range(8): p(snare(.09,210),37+e/8,.2+.04*e)
for b,d,g in((38,.4,1),(38.5,.4,1),(39,.4,1.05),(39.75,2.6,1.2)):
    for m in(36,43,48,55,60,64,67,72,76,84): p(bow(m,d*q,.008,.12 if d<1 else 1.0,.6,5600),b,.13*g,send=.5)
    for m in(60,64,67,72): p(trump(m,d*q),b,.09*g,send=.5);p(voice(m,d*q,.02),b,.10*g,send=.7)
    p(timp(36,1.6),b,.6,send=.4);p(boom(1.6,36,2),b,.6*g);p(crash(1.6),b,.13*g,send=.4)
M.out('m12.wav',2.4,.34,1.45,cut=[(25.86,26)],end=2.0)
