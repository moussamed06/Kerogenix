from syn import *
# BAILE FUNK, 130 bpm, D minor. A departures hall: chimes, and the flaps of the board are the shaker.
M=Mix(130,40,1.4);p=M.put;R=np.random.default_rng(3)
def flap(): d=.018+.01*R.random();return filt(noise(d),[900+R.random()*900,5200],'band')*np.exp(-T(d)/.004)*1.6
def rattle(at,n,sp,g=.5):
    for i in range(n): p(flap(),at+sp*(i/n)**1.35/M.b,g*(.5+.5*R.random())*(1-.4*i/n),pan=R.uniform(-.7,.7),send=.12)
def tom(f,d=.22): t=T(d);return sat(np.sin(2*np.pi*np.cumsum(f*(1+1.1*np.exp(-t/.025)))/SR)*np.exp(-t/.09),2)*env(len(t),.001,.02)
def brass(m,d,c=3200): return sat(saw(m,d,(-9,0,8),(c,500),.008,.03),1.8)
def ding(b,ms,g=.35): 
    for i,m in enumerate(ms): p(bell(m,2.2,.25),b+i*.36,g,send=1.0)
ding(0,(74,69,78),.4)
for b in(0,1.5,2.5): p(boom(.9,37,2.4),b,1,send=.2);rattle(b,70,.55,.8)
for o in(0,.75,1.5,2,2.5,3,3.25,3.5,3.75): p(tom(150 if o<2 else 190),o,.5,send=.15);p(clap(),o,.25)
p(rev(38,74,3.5*M.b,2.4),4,.5,send=.2);p(riser(3.5*M.b,200,9000),4,.6)
for i in range(4,8): p(kick(47,240,.3,4),i,1) if i<7.5 else 0;rattle(i,26,.3,.4)
for i in range(14): p(tom(120+12*i),4+3.5*i/14,.3+.03*i)
p(boom(2.4,34,3),8,1.3,send=.3)
rt=[38,38,41,36,38,43,41,36,38,38]
for n in range(10):
    b=8+2*n;big=n>=7
    for o in(0,.75,1.5): p(kick(47,250,.28,4.5),b+o,1.1 if o==0 else .85,bus='k');M.side(b+o,.6,.12)
    for o in(.5,1.0,1.25,1.75): p(clap() if o in(.5,1.25) else snare(.14,230),b+o,.6,send=.2)
    for i,o in enumerate((0,.25,.75,1,1.5,1.75)): p(tom([146,196,146,220,174,196][i]*(1 if n%2 else 1.06)),b+o,.42,pan=.4*(-1)**i,send=.1)
    for o,d in((0,.6),(.75,.6),(1.5,.45)): p(b808(rt[n],d*M.b,3.2),b+o,.62)
    for k in range(8): p(hat(.03),b+k/4,.2,pan=.35*(-1)**k)
    rattle(b+.82,60,.3,.75);p(whoosh(.3),b-.28,.8)
    ch=rt[n]+24
    for o in((0,.375,.75) if n%2==0 else (0,.25,.5,.875)): [p(brass(ch+q,.2*M.b*2,3000+300*n),b+o,.13+.004*n,pan=.2,send=.3) for q in(0,7,12,15)]
    if big: p(boom(1.4,33,3),b,.8,send=.3);[p(brass(ch+q+12,.9*M.b,5000),b+1,.09,send=.5) for q in(0,3,7)]
    p(bell(74+[0,3,5,7,10,12,15,17,19,24][n],1.2,.3),b+1,.28,send=.6)
p(boom(2.6,34,3),28,1.2,send=.5)
for m,g in((50,.6),(57,.5),(62,.5),(65,.45),(69,.4),(76,.3)): p(saw(m,3.8*M.b,(-9,0,9),(900,5200),.05,.2),28,.18*g,send=.7)
for i in range(28,32): p(kick(47,240,.28,4),i,.9);p(tom(196),i+.5,.35);p(clap(),i+.75,.3,send=.2)
rattle(30,200,1.3,.9);rattle(32,70,.5,.8);p(boom(1,37,2.4),32,1,send=.3);ding(32.5,(69,74),.3)
p(boom(3.2,31,3),34,1.3,send=.5);rattle(34,170,1.0,.8)
for m,g in((38,.9),(50,.6),(57,.5),(62,.45),(65,.45),(72,.3)): p(saw(m,5.7*M.b,(-9,0,9),(4200,300),.01,1.1),34,.17*g,send=.6)
for b in(34,36,38):
    for o in(0,.75,1.5): p(kick(47,240,.26,4),b+o,.75)
    for o in(.5,1.25): p(clap(),b+o,.4,send=.2)
    for i,o in enumerate((0,.25,.75,1,1.5,1.75)): p(tom([146,196,146,220,174,196][i]),b+o,.25,pan=.4*(-1)**i)
ding(36,(74,69,78),.34)
M.out('m7.wav',2.0,.32,1.6,cut=[(7.5,8)],end=1.3)
