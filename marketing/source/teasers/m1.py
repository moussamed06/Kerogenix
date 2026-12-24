from syn import *
# PHONK, 160 bpm, F minor. Radio, five lights, silence, drop.
M=Mix(160,48,1.0);p=M.put
p(beep(1450,.08),.2,.35);p(crackle(1.55*M.b),.35,.5,send=.2);p(beep(980,.06),1.85,.35)
# chatter: a formant murmur behind the caption, no words
t=T(1.4*M.b);sy=np.interp(t,np.linspace(0,1.4*M.b,12),[0,1,.3,1,.2,.9,0,1,.5,1,.3,0]);v=((112*t+3*np.sin(9*t))%1*2-1)*sy;p(sat(filt(v,[600,1300],'band')+.8*filt(v,[1900,2600],'band'),4)*.5,.4,.5)
p(boom(1.6),2,.8,send=.4);p(whoosh(.4),1.75,.8)
for h in range(6): p(saw(41,2*M.b,(-9,0,8),(180,520),.3,.3),2+h*2,.16*(1+h*.12),send=.4)
for i in range(4,9): p(boom(.5,55,3),i,.75);p(beep(880 if i<8 else 1760,.12),i,.3,send=.3);p(whoosh(.22),i-.4,.5)
p(rev(29,58,5*M.b),4,.34,send=.15)
p(rev(45,69,2.45*M.b,4),9,.5,send=.1);p(riser(2.5*M.b),9,.35)
for i in(9,9.42,10.25,10.67,): p(kick(46,120,.22,1.5,.05),i,.9)
bass=[29,29,None,29,32,None,27,29]
R=[53,53,56,53,60,58,56,51]; R2=[53,60,58,56,53,56,51,48]
for bar in range(8):
    s=12+bar*4
    if bar>=7: break
    calm=26<=s-12<30
    for k in(0,.75,1.5,2.5,3.25): 
        if s+k<42: p(kick(47,260,.26,3,.6),s+k,1.05,bus='k');M.side(s+k,.8,.13)
    for k in(1,3): p(clap(),s+k,.95,send=.35);p(snare(.18,210),s+k,.5)
    for i in range(16): p(hat(.035 if i%4!=2 else .14),s+i/4,.32 if i%2 else .2,pan=.4*(-1)**i)
    if bar%2: 
        for i in range(6): p(hat(.03),s+3.5+i/12,.3+i*.05)
    for i,m in enumerate(bass):
        if m: p(b808(m+(0 if bar%4<2 else (3 if bar%4==2 else -2)),.5*M.b*(1.7 if i in(1,4) else 1),4,sl=-5 if i==7 else 0),s+i*.5,.85)
    for i,m in enumerate(R if bar%2==0 else R2):
        p(cowbell(m+12+(0 if bar%4<2 else (3 if bar%4==2 else -2)),.24),s+i*.5,.55,pan=.25*(-1)**i,send=.3)
        if bar>=2: p(cowbell(m+24,.12),s+i*.5+.25,.17,pan=-.5*(-1)**i,send=.5)
for i in(12,20,30,38): p(boom(2),i,.9,send=.4);p(filt(noise(1.6),4000,'high')*np.exp(-T(1.6)/.4),i,.4,send=.3)
for i in range(20,30,2): p(passby(1.3*M.b,58+i%5),i-.15,.55);p(boom(.4,60,3),i+1,.6)
for i in range(8): p(sat(saw(53+[0,3,7,12,0,3,7,15][i],.45*M.b,(-10,0,11),(5000,900)),3),34+i/2,.4,send=.3)
p(riser(4*M.b),34,.4);p(rev(41,65,3.9*M.b,4),34,.28)
for i,m in enumerate((53,56,60,63)): p(saw(m,3.4*M.b,(-9,0,9),(2600,500),.02,.5),38,.13,pan=(-.6,.5,-.3,.6)[i],send=.6)
p(boom(3,36,2.5),42,1.1,send=.5);p(passby(1.4,64),41.3,.7)
for i,m in enumerate((65,68,72,77,)): p(cowbell(m+12,.5),42+i*.5,.5,send=.6)
for m in(41,53,60,65,68): p(saw(m,5*M.b,(-8,0,8),(3200,260),.01,1),42,.13,send=.5)
p(cowbell(89,.6),44,.45,send=.8);p(kick(44,200,.4,3),44,.9)
M.out('m1.wav',1.7,.32,1.7,cut=[(11.5,12)],end=1.2)
