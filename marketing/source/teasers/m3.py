from syn import *
# JERSEY CLUB / GAME SHOW, 140 bpm, G. Five-kick pattern, slap bass, brass, buzzer, bell.
M=Mix(140,48,1.0);p=M.put
def slap(m,d=.22,g=1): x=saw(m,d,(0,),(5200*g,260),.001,.02,.16);t=T(d);return sat(x+.7*np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.14)+filt(noise(d),[2000,6000],'band')*np.exp(-t/.004)*.5,2.2)
def brass(ms,d=.3,g=1): return sum(sat(saw(m,d,(-7,0,8),(900,4600) if d>.35 else (4600,1400),.012,.05),1.8) for m in ms)/len(ms)*1.5*g
def hey(m=62,d=.2,v=0): # a sung "ey", formants only
    t=T(d);x=((hz(m)*2**(-.12*t/d)*t)%1*2-1);F=[(560,.9),(1900,.7),(2600,.4)] if v==0 else [(760,1),(1180,.7),(2500,.3)];return sat(sum(a*filt(x,[f*.88,f*1.13],'band') for f,a in F)*6,1.5)*np.exp(-t/(d*.6))*env(len(t),.006,.03)
def squeak(u=1,d=.09): t=T(d);f=np.linspace(900,1500,len(t)) if u else np.linspace(1500,950,len(t));return np.sin(2*np.pi*np.cumsum(f)/SR+2*np.sin(2*np.pi*70*t))*env(len(t),.01,.02)*.6
def buzz(d=.6): t=T(d);return sat(sum(np.sign(np.sin(2*np.pi*f*t)) for f in(116,117.5,233,174)),2)*env(len(t),.002,.03)
def tick(f=2600): t=T(.03);return np.sin(2*np.pi*f*t)*np.exp(-t/.006)
def slip(d=.14): t=T(d);return filt(noise(d),[1500,8000],'band')*np.sin(np.pi*t/d)**2
for i in range(6): 
    p(kick(50,180,.25,2,.6),i,1.0);p(brass([55+[0,0,3,0,5,7][i],62+[0,0,3,0,5,7][i],67+[0,0,3,0,5,7][i]],.22),i,.5,send=.2);p(clap(),i+.5,.35+.07*i,send=.2)
    for j in range(4): p(hat(.03),i+j/4,.2,pan=.3)
    if i>1: p(hey(62,.13),i+.75,.4)
for i in range(3): p(bell(84,.4,2),6+i/2,.6,send=.2);p(kick(55,200,.18),6+i/2,.8);p(tick(),6.25+i/2,.7)
p(riser(1.5*M.b),6,.5)
rt=[43,43,46,48];LK=[(0,0),(.75,12),(1.25,0),(1.5,10),(2,0),(2.75,12),(3.25,7),(3.5,10)]
CH=[(59,62,65,67),(59,62,65,67),(58,62,65,70),(60,64,67,70)]
for bar in range(8):
    s=8+bar*4;r0=rt[bar%4]
    pat=[0,1,2,2.75,3.5] if bar%4!=3 else [0,1,2,2.75,3.25,3.5,3.75]
    for k in pat: p(kick(48,230,.24,3,.6),s+k,1.05,bus='k');M.side(s+k,.7,.11)
    for k in(1,3): p(clap(),s+k,.8,send=.25)
    if bar%2: p(snare(.1,230),s+3.75,.5)
    for i in range(16): p(hat(.1 if i%4==2 else .025),s+i/4,.28 if i%4==2 else .16,pan=.4*(-1)**i)
    for o,n in LK: p(slap(r0+n,.2),s+o,.62)
    for o in(.5,1.75,2.5): p(brass(CH[bar%4],.16),s+o,.42,pan=.15,send=.25)
    p(brass([n+12 for n in CH[bar%4]],.42),s+3,.34,send=.35)
    for i,o in enumerate((.5,1.5,2.5,3.5)): p(squeak(i%2),s+o,.22,pan=.5*(-1)**i)
    for o in(.25,2.25,2.5): p(hey(67 if o!=2.5 else 70,.12,bar%2),s+o,.38,pan=-.2,send=.15)
for i in range(6): p(slip(),7.9+i,.8,pan=.6*(-1)**i);p(filt(noise(.05),[600,3000],'band')*np.exp(-T(.05)/.01)*2,8.25+i,.6)
for i in range(24): p(tick(1900+i*40),16+i*2.4/24,.4)
p(bell(91,.8,2),18.4,.5,send=.3);p(boom(1.2,55),20,.8)
for i in range(6): p(tick(1200),22+i/3,.5)
p(buzz(),24,.75,send=.15);p(boom(1.5,45,3),24,1)
for i in range(8): p(bell(79+[0,2,4,5,7,9,11,12][i],.3,2),26+i/4,.4,pan=.6*(-1)**i,send=.2)
for i,g in enumerate((0,0,1,0)): p(buzz(.16) if not g else bell(88,.6,2),30.5+i,.45)
p(riser(2*M.b),38,.45)
for i in range(8): p(hey(62+[0,3,5,7,5,7,10,12][i],.2,i%2),36+i/2,.55,send=.3)
p(kick(45,240,.4,3),40,1.1);p(boom(1.8,42),40,.8,send=.3);p(filt(noise(1.6),4000,'high')*np.exp(-T(1.6)/.4),40,.4)
for i,(o,ms) in enumerate([(40,(55,62,67,71)),(41,(58,65,70,74)),(42,(60,67,72,76)),(43,(62,69,74,78)),(43.5,(62,69,74,78)),(44,(67,71,74,79))]): p(brass(ms,.3 if o<44 else 1.3),o,.75,send=.4);p(kick(48,220,.25),o,.9);p(clap(),o,.5,send=.3);p(slap(43+[0,3,5,7,7,0][i],.3),o,.7)
p(bell(91,1.6,2),44,.5,send=.6);p(hey(67,.3),44.75,.5,send=.5);p(tick(),45.5,.4)
M.out('m3.wav',1.1,.24,1.6,cut=[(7.5,8)],end=1.0)
