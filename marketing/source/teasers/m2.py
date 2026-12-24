from syn import *
# JUNGLE / BREAKCORE, 174 bpm, E minor. Chopped breaks, reese, dial-up and key clicks.
M=Mix(174,52,1.0);p=M.put
def key(): return filt(noise(.03),[1500,7000],'band')*np.exp(-T(.03)/.005)*2.4
for i in range(26): p(key(),.5+i/13/M.b*1*M.b*1.0 if False else .5+i/13,.45,pan=rng.uniform(-.4,.4),send=.1)
p(filt(noise(4*M.b),120)*1.4,0,.12)
for i in(0,1,2,3): p(boom(.5,42,1.5),i,.45)
def chip(m,d=.09): t=T(d);return np.sign(np.sin(2*np.pi*hz(m)*t)+.35)*np.exp(-t/(d*.6))*env(len(t),.001,.006)*.5
arp=[64,67,71,76,79,76,71,67]
def brk(s,pat,g=1,rate=1):
    for i,c in enumerate(pat):
        b=s+i*.25
        if c=='k': p(kick(52,210,.2,2.6,.7),b,1.0*g,bus='k');M.side(b,.6,.09)
        if c=='s': p(snare(.19,215),b,1.0*g,send=.12);p(clap(.14),b,.35*g)
        if c=='g': p(snare(.08,240,.8),b,.38*g,pan=.2)
        if c=='r': [p(snare(.06,215+j*25),b+j/16,.5*g) for j in range(4)]
        p(hat(.03 if i%4 else .1),b,.26*g,pan=.35*(-1)**i)
A='k.k.s..gkgk.s..g';Bk='k..ks.g.gkk.s.rr';C='kgk.s..k..kgs.sr'
for i in range(4): p(boom(.5,50,3),4+i,.8);p(chip(52+[0,3,7,10][i],.3),4+i,.7,send=.4);p(sat(reese(28+[0,3,-2,1][i],.8*M.b,(3500,400)),3),4+i,.5)
for i in range(8): p(snare(.12,210+i*12),8+i/2,.7+.03*i);p(kick(50,190,.14),8+i/2,.7);p(sat(reese(28+i,.4*M.b,(4000,900)),3),8+i/2,.45);p(chip(64+i,.12),8+i/2,.5,send=.4)
for i in range(28): p(snare(.05,200+i*9),12+i/8,.25+.02*i);p(chip(arp[i%8]+12*(i//16),.06),12+i/8,.4,pan=.5*(-1)**i,send=.2)
p(riser(3.5*M.b,300,11000),12,.6);p(rev(40,76,3.5*M.b,3),12,.25)
p(key(),15.72,1.2);p(key(),15.78,.9)
prog=[28,28,31,26]
for bar in range(7):
    s=16+bar*4
    if bar==6: pat='k.k.s.k.k.k.ssrr'
    else: pat=[A,Bk,A,C][bar%4]
    brk(s,pat);r0=prog[bar%4]
    for b,d,o in((0,1.4,0),(1.5,.45,12),(2,.9,0),(3,.4,3),(3.5,.45,-2)): 
        cut=[(400,3200),(2600,300),(300,1800),(3000,3000),(800,4200)][int(b)%5];p(sat(reese(r0+o,d*M.b,cut),2.8),s+b,.62);p(b808(r0+(12 if r0<28 else 0),d*M.b,2),s+b,.5)
    for i in range(16):
        if (i*5+bar)%3!=1: p(chip(arp[(i*3+bar)%8]+12*(i%5==4)+{0:0,1:0,2:3,3:-2}[bar%4],.07),s+i/4,.30,pan=.6*np.sin(i),send=.35)
    if bar%2==0: p(boom(1.8,40),s,.8,send=.4);p(filt(noise(1.2),4500,'high')*np.exp(-T(1.2)/.3),s,.4)
    p(whoosh(.25),s+3.7,.5)
for i in range(16): # one stab a cut
    p(sat(saw(52+[0,3,7,10][i%4],.18,(-12,0,12),(7000,1200)),3),32+i/2,.35,send=.25)
for m in(52,59,64,67,71): p(saw(m,3.6*M.b,(-10,0,10),(600,7000),.05,.1),40,.1,send=.6)
p(boom(2.6,38,2.5),44,1.1,send=.5);p(filt(noise(2),3500,'high')*np.exp(-T(2)/.5),44,.45,send=.4)
for i,m in enumerate((76,79,83,88,91,88)): p(chip(m,.5),44+i*.5,.45,pan=.4*(-1)**i,send=.8)
for m in(40,52,59,64,66,71): p(saw(m,4.5*M.b,(-8,0,8),(5000,250),.01,1.2),44,.13,send=.5)
for i in range(18): p(key(),46+i/22*M.b/M.b*1/ .92*.34*3,.3,pan=.2)
p(key(),49.6,.9);p(chip(88,.7),50,.35,send=.9)
M.out('m2.wav',1.3,.28,1.8,cut=[(15.5,15.7),(15.85,16)],end=1.2)
