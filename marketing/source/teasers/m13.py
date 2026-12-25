from orch import *
# AN ORIGINAL TARAB PIECE, 112 bpm, maqam Rast on C (its E and B sit a quarter-tone low), rhythm maqsum. Takht: oud, qanun, violins, nay, riq, darbuka. An accordion joins in Paris.
M=Mix(112,44,3);p=M.put;q=M.b;R=np.random.default_rng(13);E_=63.5;B_=70.5
oud=lambda m,d:filt(ks(m,d,.55,.9965,3800,.22),[70,4200],'band')+.35*ks(m+.06,d,.6,.996,3000,.3)
qan=lambda m,d:ks(m,d,.25,.9975,12000,.12)+.6*ks(m+.05,d,.25,.9975,12000,.14)+.5*ks(m-.05,d,.25,.9975,12000,.1)
A=[(0,.5,67),(.5,.25,69),(.75,.25,67),(1,.5,65),(1.5,.5,E_),(2,.25,65),(2.25,.25,67),(2.5,.5,65),(3,1,E_),(4,.5,62),(4.5,.5,E_),(5,.25,65),(5.25,.25,E_),(5.5,.5,62),(6,1.6,60)]
A2=[(0,.75,72),(.75,.25,B_),(1,.5,69),(1.5,.5,67),(2,.25,69),(2.25,.25,B_),(2.5,.25,72),(2.75,.25,69),(3,1,67),(4,.5,65),(4.5,.25,67),(4.75,.25,69),(5,.5,67),(5.5,.25,65),(5.75,.25,E_),(6,.5,62),(6.5,1.2,60)]
def strings(ph,b,g=1,lim=99):
    m0=None
    for o,d,m in ph:
        if o>=lim: break
        d=min(d,lim-o)
        for k,G in((0,.26),(12,.20),(-12,.12)): p(bow(m+k,d*q*1.02,.025,.05,1.5,5200,None if m0 is None else m0+k),b+o,G*g,pan=.3 if k else -.25,send=.5)
        m0=m
def pluck(ph,b,f=oud,g=.5,o=0,trem=False,pan=0,lim=99):
    for t,d,m in ph:
        if t>=lim: break
        if trem and d>=.5:
            for k in range(int(d*8)): p(f(m+o,.22),b+t+k/8,g*(.55+.45*(k==0)),pan=pan,send=.4)
        else: p(f(m+o,max(.5,d*q*1.8)),b+t,g,pan=pan,send=.4)
def acc(ph,b,g=1,lim=99):
    for o,d,m in ph:
        if o>=lim: break
        m=round(m-.01);p(accord(m+12,min(d,lim-o)*q*.98),b+o,.34*g,pan=.15,send=.35);p(accord(m,min(d,lim-o)*q*.98),b+o,.2*g,pan=.15,send=.35)
def maqsum(b,g=1,n=4,fill=False):
    for o,k in((0,'D'),(.5,'T'),(1.5,'T'),(2,'D'),(3,'T')):
        if o<n: p(dum() if k=='D' else tek(),b+o,(1.0 if k=='D' else .75)*g,pan=-.1,send=.15)
    for o,v in((.75,.3),(1.0,.25),(1.25,.3),(2.5,.35),(2.75,.3),(3.5,.4),(3.75,.35)):
        if o<n: p(tek(.6),b+o,v*g,pan=.15,send=.15)
    for e in range(int(n*4)): p(riq(.09),b+e/4,(.30 if e%4==2 else .15)*g,pan=.4)
    if fill:
        for e in range(8): p(tek(),b+3+e/8,.35+.05*e)
def bass(b,ns,g=.45):
    for o,m in ns: p(slap(m,.5),b+o,g*.6,send=.05);p(b808(m,.42,1.6),b+o,g*.7)
# steps on every beat, walking all the way
for b in range(0,40): p(filt(thud(.12),[120,1800],'band'),b,.35 if b<2 or 28<=b<30 else .13,pan=.12*(-1)**b)
pluck([(0,.5,48),(.5,.25,55),(.75,.25,60),(1,.25,62),(1.25,.25,E_),(1.5,.25,65),(1.75,.25,66)],0,oud,.75)
strings(A,2,1);pluck(A,2,oud,.42);pluck([(6.5,.25,67),(6.75,.25,69),(7,.25,B_),(7.25,.25,72),(7.5,.5,74)],2,qan,.3,0,False,.4)
strings(A2,10-1+0,.0) if False else None
pluck(A2,10,qan,.36,0,True,.35,lim=4);strings(A2,10,.9)
for b in(2,6,10,14): maqsum(b,1,4 if b<14 else 2,b==10);bass(b,((0,36),(1.5,43),(2,48),(3,43)) if b<14 else ((0,36),(1,43)))
p(crash(1.4),2,.08,send=.5);p(crash(1.4),10,.06,send=.5)
# the bridge: the drums step back, the nay sings in Hijaz, the qanun ripples
for k,(o,d,m) in enumerate(((0,1.5,67),(1.5,.5,68),(2,.75,71),(2.75,.25,68),(3,1.1,67),(4.25,.5,65),(4.75,.25,64),(5,.5,65),(5.5,.25,64),(5.75,.25,61),(6,1.9,60))): p(nay(m+12,d*q*1.02,m+12-1.2 if k%3==0 else None),16+o,.46,send=.9,pan=-.1)
for b,ms in((16,(48,55,60,64)),(18,(48,56,61,65)),(20,(46,53,58,61)),(22,(48,55,60,64))):
    for m in ms: p(bow(m,2.05*q,.25,.3,.6,1900),b,.10,send=.8)
    for e in range(8): p(qan(ms[e%4]+12+(12 if e%8>5 else 0),.5),b+e/4,.15,pan=.5*np.sin(e),send=.6)
    p(dum(),b,.6,send=.3);p(tek(),b+1.5,.35,send=.3);p(b808(ms[0]-12,.8,1.4),b,.35)
for e in range(16): p(riq(.09),16+e/2,.16,pan=.4)
for e in range(12): p(tek(),23+e/12,.2+.05*e)
p(riser(2*q,300,8000),22,.25)
# Paris: the same tune, now with an accordion on top of the takht
acc(A,24);strings(A,24,.55);pluck(A,24,oud,.3);acc(A2,32,1,4);strings(A2,32,.8,4);pluck(A2,32,qan,.3,0,True,.4,lim=4)
for b in(24,28,32): maqsum(b,1.05,4,b==32);bass(b,((0,36),(1.5,43),(2,48),(3,43)));p(crash(1.3),b,.06,send=.5)
for b in range(24,36):
    for m in(60,63 if b%4 in(2,3) else 64,67): p(accord(m,.14*q),b+.5,.10,pan=-.3,send=.3)
# back and forth, faster and faster
SW=[(36,1,0),(37,1,1),(38,.5,0),(38.5,.5,1)]+[(39+.25*i,.25,i%2) for i in range(4)];N=[72,74,67,69,65,67,69,B_]
for i,(b,d,k) in enumerate(SW):
    if k==0:
        for o in(0,12): p(bow(N[i]+o,d*q,.01,.03,1.5,5600),b,.32,send=.4)
        p(qan(N[i]+12,.5),b,.35,send=.4);p(dum(),b,1,send=.2)
    else: p(accord(round(N[i])+12,d*q*.95),b,.5,send=.4);p(accord(round(N[i])+7,d*q*.95),b,.3,send=.4);p(tek(),b,1,send=.2);p(dum(),b,.6)
    p(b808(36 if k==0 else 43,d*q*.9,1.6),b,.4)
for e in range(16): p(riq(.08),36+e/4,.25,pan=.4)
# the closing cadence
for o,m in((0,72),(.25,B_),(.5,69),(.75,67),(1,65),(1.25,E_),(1.5,62),(1.75,59)):
    for k,G in((0,.26),(12,.22)): p(bow(m+k,.27*q,.01,.03,.5,5600),40+o,G,send=.4)
    p(qan(m+12,.4),40+o,.3,send=.4);p(oud(m,.5),40+o,.4,send=.3);p(accord(round(m)+12,.22*q),40+o,.2)
for o in(0,1,2): p(dum(),40+o,1.1,send=.3);p(tek(),40+o+.5,.7) if o<2 else None
for m,g in((36,.3),(48,.3),(60,.26),(67,.2),(72,.24)): p(bow(m,2.2*q,.01,.9,1.2,4600),42,g,send=.6)
p(oud(36+12,2.5),42,.6,send=.5);p(oud(60,2.5),42.03,.5,send=.5);p(qan(72,2.5),42.06,.4,send=.6);p(crash(1.8),42,.12,send=.5);p(boom(1.6,34,1.6),42,.6)
M.out('m13.wav',2.2,.36,1.25,end=2.0)
