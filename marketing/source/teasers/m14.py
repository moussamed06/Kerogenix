from orch import *
# COMIC BOOK: a spy-surf big band, 150 bpm, E minor. Twang guitar, fat brass, walking bass, bongos. Original riff.
M=Mix(150,56,2.4);p=M.put;q=M.b;R=np.random.default_rng(14)
RF=[(0,.5,52),(.5,.5,55),(1,.5,58),(1.5,.5,59),(2.5,.5,62),(3,.5,59),(3.5,.5,58)];RF2=[(0,.5,52),(.5,.5,55),(1,.5,58),(1.5,1,59),(2.75,.25,64),(3,.5,63),(3.5,.5,59)]
def stab(ms,b,d=.3,g=1,fall=0):
    for i,m in enumerate(ms): p(trump(m,d,.008),b,.17*g,pan=.35*(-1)**i,send=.3);p(horn(m-12,d,.01),b,.12*g,send=.25)
    p(saw(ms[0]-12,d,(-6,6),(2600,900)),b,.14*g)
def riff(b,ph,g=1,o=0):
    for t,d,m in ph: p(twang(m+o,d*q*1.5),b+t,.42*g,pan=-.2,send=.35)
def walk(b,ns,g=1):
    for i,m in enumerate(ns): p(slap(m,q*.95),b+i,.55*g);p(b808(m,q*.6,1.5),b+i,.32*g)
def kit(b,n=4,g=1):
    for i in range(n):
        p(kick(50,200,.2,2.6),b+i,.8*g,bus='k') if i%2==0 else p(snare(.17,195),b+i,.75*g,bus='k',send=.12)
        p(ride(),b+i,.35*g,pan=.3);p(ride(.3),b+i+.66,.22*g,pan=.3)
        for e,v in((0,.2),(.5,.35),(.75,.3)): p(tek(),b+i+e,v*g*.6,pan=-.45)
        if i==1: p(kick(50,200,.18,2.6),b+i+.5,.55*g,bus='k')
WB=[[28,31,34,35],[28,35,34,31],[33,36,39,40],[35,34,33,31]]
E9=(64,67,71,74,78)
# cover
for i,b in enumerate((0,.5,1.5)): stab(E9,b,.22 if i<2 else .5,1.3);p(thud(),b,.9)
p(crash(1.6),0,.2,send=.3);riff(0,[(2,.5,52),(2.5,.5,55),(3,.5,58),(3.5,.5,59)],1);p(timp(40,1),1.5,.7,send=.3)
# panels, one bar each
kit(4,3);walk(4,WB[0]);riff(4,RF,1)
for b in(4,5,6): p(thud(),b,.8);p(whoosh(.2),b-.3,.6)
for k in range(2):  # the alarm bell
    for e in range(9): p(bell(91+k*4,.10,1.4),6.6+k*.6+e/20/q*1.0,.35,send=.3)
p(snare(.1,220),7,.3)
for e in range(8): p(snare(.08,200+10*e),7+e/8,.2+.06*e)
p(page(.42),7.35,1.1,send=.2)
# seven introductions, two beats each, a new colour every time
TR=[0,0,5,5,7,3,0];LD=['twang','vib','twang','brass','organ','clank','all']
for i in range(7):
    b=8+2*i;t=TR[i];p(thud(),b,1.0);p(whoosh(.18),b-.25,.6);kit(b,2);walk(b,[28+t,31+t] if i%2==0 else [35+t-12,34+t-12]);stab([m+t-(12 if t>4 else 0) for m in E9],b,.18,1.15);stab([m+t-(12 if t>4 else 0) for m in E9],b+1.5,.14,.8)
    ph=[(.5,.25,52),(.75,.25,55),(1,.25,58),(1.25,.25,59)]
    for o,d,m in ph:
        m+=t
        if LD[i] in('twang','all'): p(twang(m,d*q*1.6),b+o,.42,send=.3)
        if LD[i]=='vib': p(bell(m+24,.9,.15),b+o,.34,send=.5)
        if LD[i] in('brass','all'): p(trump(m+12,d*q),b+o,.26,send=.3)
        if LD[i]=='organ': p(accord(m+12,d*q),b+o,.4,send=.3)
        if LD[i]=='clank': p(marim(m+24,.5),b+o,.45,send=.3);p(beep(2900,.05),b+o,.18)
    # the sound of each word
    s=[lambda:page(.3),lambda:sweep(noise(.4),300,3000,'band' if 0 else 'low')*np.sin(np.pi*T(.4)/.4),lambda:sat(saw(33,.35,(0,9)),3)*env(int(.35*SR),.01,.1),lambda:boom(.8,50,3),lambda:sat(np.sin(2*np.pi*np.cumsum(120+260*T(.3))/SR),2)*env(int(.3*SR),.01,.05),lambda:bell(75,.5,1.6),None][i]
    if i<6: p(s(),b+.25,.5 if i!=3 else .8,send=.2)
    else: p(thud(.5),b+.25,1)
p(page(.42),21.35,1.1,send=.2)
for i in range(7): p(whoosh(.16),22+i*.22-.1,.5);p(marim(64+[0,3,6,7,10,12,15][i],.5),22+i*.22,.5,send=.3);p(tek(),22+i*.22,.6)
p(timp(40,1.2),24,1,send=.4);stab(E9,24,.6,1.4);p(crash(1.6),24,.18,send=.3)
for e in range(12): p(snare(.08,190),24.5+e/8,.15+.045*e)
for i in range(8): b=26+i*.25;p(thud(.25),b,.9);stab([m+(i%4) for m in E9],b,.10,.9);p(twang(52+i,.2),b,.4)
p(page(.42),27.4,1.1,send=.2)
# the splash page: full band
for k in range(2):
    b=28+4*k;kit(b,4,1.05);walk(b,WB[k*2]);riff(b,RF if k==0 else RF2,1,0);p(crash(1.6),b,.18,send=.3)
    for o,d,m in(RF if k==0 else RF2): p(trump(m+12,d*q*.9),b+o,.20,pan=.2,send=.35);p(trump(m+24,d*q*.9),b+o,.09,send=.35)
    stab(E9,b+2,.14,.9);stab(E9,b+3.75,.12,.8)
kit(36,2);walk(36,[35,34]);riff(36,[(0,.5,59),(.5,.5,58),(1,.5,55),(1.5,.5,54)],1);p(page(.42),37.4,1.1,send=.2)
for e in range(8): p(snare(.08,190),37+e/8,.2+.05*e)
for i in range(10): p(marim(76+(i%3)*3,.4),28+i,.3,send=.3);p(thud(.2),28+i,.4)
# last page
stab(E9,38,.4,1.4);p(thud(),38,1);p(crash(2),38,.2,send=.3);p(timp(40,1.2),38,.9,send=.4);p(thud(),39,1);stab(E9,39,.2,1.2)
for k in range(2): b=40+4*k;kit(b,4,.75);walk(b,WB[k*2+(1 if k else 0)] if k==0 else WB[3]);riff(b,RF if k==0 else RF2,.9)
kit(48,2,.7);walk(48,[28,31]);riff(48,RF[:4],.9)
for i,b in enumerate((50,50.5,51.5)): stab([m+[0,2,0][i] for m in E9],b,.16 if i<2 else 1.4,1.3);p(thud(),b,.9)
p(twang(40,2.6),51.5,.8,send=.6);p(crash(2),51.5,.2,send=.4);p(boom(1.5,41,2),51.5,.8);p(bell(88,1.6,.2),52.5,.25,send=.7)
M.out('m14.wav',1.3,.24,1.6,end=1.6)
