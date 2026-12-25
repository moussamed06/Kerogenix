import sys;from syn import *
# the sound of the scan card: a pop, the squares falling in, and a last chord in the key of the film
KEY={1:36,2:38,3:41,4:36,5:41,6:42,7:38,8:40,9:38,10:36,11:40,12:36,13:36,14:40,15:41,16:38};Q={3,7,10,12,13}
for n in map(int,sys.argv[1:]):
    M=Mix(120,6,.1);p=M.put;k=KEY[n];R=np.random.default_rng(n);iv=(0,12,19,24,28 if n in Q else 27,31)
    p(whoosh(.2),.0,.6);p(boom(2.4,36,2.6),.28,1.1,send=.4);p(kick(46,240,.3,4),.28,.8)
    for i in range(34): p(beep(900+70*i,.018),.62+1.0*(i/34),.14,pan=.6*(-1)**i,send=.2)
    for i in iv: p(saw(k+i,2.5,(-9,0,9),(2600,240),.01,1.2),.28,.09,send=.7)
    for i,m in enumerate((24+iv[4],36,43)): p(bell(k+12+m-12,2,.4),1.7+i*.25,.26,send=.9,pan=.3*(-1)**i)
    M.out(f'q{n}.wav',2.2,.36,1.3,end=1.0)
