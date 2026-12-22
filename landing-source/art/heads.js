/* Page headers. One painted section each, sky above and rock below, with real text laid over by landing-source/heads.py.
   what-is: the petroleum system. Depths follow the page: seal 529 m at the crest, reservoir 929 to 1,243 m,
   oil-water contact 1,370 m, source rock 2,500 to 2,800 m. Keep GEO in step with heads.py. */
window.GEO={d:{w:1920,h:1360,g:520,k:.27,x:1290,s:480},p:{w:1080,h:1850,g:420,k:.468,x:600,s:330}};
/* sky, far mesas and two rows of dunes. sx: where the sun stands */
function headSky(P,C,{w,h,g,port,night,r,sx,sea}){const S=C.sky,all=rect(0,0,w,h);
  /* sky: one flat ink at the top so the page can carry it upwards (no stars where the words go), rings of light round a low sun */
  const flat=night?S[1]:S[3],hy=g-(port?46:58);P.fill(all,flat);
  (port?[330,235,150]:[430,310,200]).forEach((R,i)=>{const c=night?S[2+i]:[S[4],mix(S[4],S[5],.55),S[5]][i],d=disc(sx,hy,R);P.fill(d,c);P.shade(d,i?(night?S[1+i]:[S[4],mix(S[4],S[5],.55)][i-1]):flat,{r:[sx,hy,R*.7,R]},[[0,0],[1,.6]],{bb:[sx-R,hy-R,2*R,2*R]})});
  if(night)for(let i=0;i<70;i++)P.fill(disc((port?r():.56+r()*.44)*w,30+r()*(hy-60),.7+r()**6*2.8),hex(C.paper,.35+r()*.55));
  const R=port?74:92;P.fill(disc(sx,hy-6,R),night?C.sun:'#fffdf7');P.shade(disc(sx,hy-6,R),night?C.sunSh:S[5],{l:[0,hy-R*.2,0,hy+R*.6]},[[0,0],[1,.8]]);
  const cloud=(x,y,l,t)=>{const p=new Path2D();p.moveTo(x-l/2,y);p.quadraticCurveTo(x-l*.2,y-t,x+l*.1,y-t*.7);p.quadraticCurveTo(x+l*.4,y-t*.6,x+l/2,y);p.quadraticCurveTo(x,y+t*.5,x-l/2,y);P.fill(p,hex(night?S[3]:S[2],.6))};
  if(port){cloud(210,hy-150,360,8);cloud(900,hy-110,300,7)}else{cloud(1690,hy-190,420,9);cloud(1500,hy-120,300,6);cloud(1010,hy-62,360,6)}
  if(sea)return;
  const mesa=(x,ww,hh)=>{const p=poly([[x,g],[x+ww*.1,hy-hh*.3],[x+ww*.17,hy-hh],[x+ww*.68,hy-hh*.97],[x+ww*.75,hy-hh*.4],[x+ww,g]]);P.fill(p,C.mesa);P.shade(p,C.mesaSh,{l:[x,0,x+ww,0]},[[0,0],[.6,.2],[1,1]],{bb:[x,hy-hh-2,ww,hh+80]})};
  if(port){mesa(800,330,38)}else{mesa(-60,300,34);mesa(820,250,36);mesa(1640,330,50)}
  const o={bottom:g+60,glow:C.glow};
  if(port){
    dune(P,{...o,l:[[-60,g-60],[60,g-78],[150,g-96]],r:[[150,g-96],[330,g-50],[640,g-26],[1200,g-18]],ridge:[[150,g-96],[180,g-60],[140,g-30],[230,g+20]],c:C.d1,sh:C.d2[1],seed:3,ripples:5});
    dune(P,{...o,l:[[-60,g-10],[500,g-22],[840,g-46],[980,g-82]],r:[[980,g-82],[1050,g-60],[1160,g-40]],ridge:[[980,g-82],[950,g-50],[990,g-24],[930,g+20]],c:C.d2,sh:C.d3[1],seed:5,ripples:8});
  }else{
    dune(P,{...o,l:[[-100,g-60],[120,g-74],[330,g-112]],r:[[330,g-112],[520,g-66],[840,g-36],[2100,g-24]],ridge:[[330,g-112],[380,g-74],[320,g-44],[450,g+20]],c:C.d1,sh:C.d2[1],seed:3,ripples:8});
    dune(P,{...o,l:[[-100,g-16],[700,g-20],[1400,g-26],[1640,g-60],[1790,g-104]],r:[[1790,g-104],[1880,g-76],[2060,g-50]],ridge:[[1790,g-104],[1740,g-64],[1800,g-34],[1700,g+20]],c:C.d2,sh:C.d3[1],seed:6,ripples:16});
  }
}
/* a layer from the landing page, scaled down */
const headSub=(P,C,n,x,y,K,night)=>{const [bw,bh]=ART[n].box,Q=new Painter(bw,bh,Math.round(bw*K*P.s*2));ART[n].paint(Q,C,{w:bw,h:bh,night});P.g.imageSmoothingQuality='high';P.g.drawImage(Q.c,x,y,bw*K,bh*K)};
const headRig=(P,C,cx,g,K,night)=>{headSub(P,C,'rig-mast',cx-450*K,g-(1560+430)*K+30*K,K,night);headSub(P,C,'rig-base',cx-1150*K,g-430*K+6,K,night)};
ART['what-is']={dir:'heads',sizes:{2048:2048,2880:2880,p:1200},boxes:{d:[1920,1360],p:[1080,1850]},q:.72,paint(P,C,{w,h,port,night}){
  const G=GEO[port?'p':'d'],{g,k,x:cx,s}=G,D=DEEP(C),r=rng(17);
  const Y=m=>g+m*k,fold=x=>1-Math.exp(-(((x-cx)/s)**2)),n1=wave(5);
  /* a bed whose crest is at m metres, bent by a share f of the 785 m fold */
  const top=(m,f=1,a=0,seed=1)=>{const n=wave(seed),o=[];for(let x=-20;x<=w+20;x+=10)o.push([x,Y(m+785*f*fold(x)+n1(x/300)*26*f)+n(x/70)*a]);return o};
  const between=(a,b)=>poly([...a,...b.slice().reverse()]);

  headSky(P,C,{w,h,g,port,night,r,sx:port?250:cx+250});

  /* rock, from the surface down; every bed is painted over the one above it */
  const gr=top(0,0,5,31),bed=(b,c,dark,to,al=.8)=>{const p=under(P,b),y0=Math.min(...b.map(q=>q[1]));P.fill(p,c);P.shade(p,dark,{l:[0,y0,0,to]},[[0,.05],[1,al]],{bb:[0,y0-4,w,h-y0+4]});return p};
  const so=C.soil,b1=top(70,.12,4,32),b2=top(185,.35,3,33),b3=top(345,.68,3,34),st=top(529,1,0),rt=top(929,1,0),rb=top(1243,1,0),c1=top(1560,.72,3,35),c2=top(1960,.4,3,36),so1=top(2500,0,3,37),so2=top(2800,0,3,38);
  bed(gr,so[2],so[0],Y(130));
  for(let i=0;i<(port?150:260);i++)stone(P,r()*w,Y(30+r()*70),(2+r()**2*9)*(port?1.3:1),(1.6+r()**2*6)*(port?1.3:1),i+60,[so[3],so[1],so[5]][r()*3|0],so[4],C.paper,.1);
  P.line(poly(gr,false),hex(C.glow,night?.5:.9),2.5);
  const lam=(a,b,n,c,al,seed)=>{const q=rng(seed);P.clip(between(a,b),()=>{for(let i=0;i<n;i++){const t=(i+q()*.8)/n,i0=q()*a.length|0,L=8+q()*34|0,pts=[];for(let j=i0;j<Math.min(a.length,i0+L);j++)pts.push([a[j][0],lerp(a[j][1],b[j][1],t)]);if(pts.length>2)P.line(poly(pts,false),hex(c,al*(.4+q()*.6)),1+q()*2.4)}})};
  bed(b1,so[1],so[3],Y(600));lam(b1,b2,60,so[4],.5,41);
  bed(b2,so[0],so[1],Y(900));lam(b2,b3,90,so[3],.55,42);
  bed(b3,so[5],so[3],Y(1200));lam(b3,st,110,so[4],.6,43);
  for(const b of [b1,b2,b3])P.line(poly(b,false),hex(so[4],.7),1.6);

  /* carrier beds and basement first, then the source rock, then the folded pair on top of them */
  bed(rb,D[3],D[1],Y(2500));lam(rb,c1,60,D[1],.5,44);
  bed(c1,D[1],D[0],Y(2600));lam(c1,c2,90,D[2],.55,45);
  bed(c2,D[3],D[0],Y(2700));lam(c2,so1,110,D[2],.6,46);
  for(const b of [c1,c2])P.line(poly(b,false),hex(D[2],.75),1.8);
  const src=between(so1,so2);P.fill(src,night?'#07081a':'#1d1517');lam(so1,so2,170,D[1],.75,47);
  /* kerogen turning to oil: the first small drops */
  P.clip(src,()=>{for(let i=0;i<(port?70:130);i++){const x=r()*w,y=Y(2530+r()*240),l=4+r()*13;P.line(poly([[x-l,y],[x+l,y+(r()-.5)*2]],false),hex(C.oil[1+(r()*2|0)],.45+r()*.5),1.2+r()*1.8)}});
  bed(so2,D[2],D[4],h);P.clip(under(P,so2),()=>{for(let i=0;i<60;i++){const x=r()*w,y=Y(2800)+r()*(h-Y(2800)),q=16+r()*44,a=r()*6;P.fill(poly([0,1,2,3].map(j=>[x+Math.cos(a+j*1.57)*q,y+Math.sin(a+j*1.57)*q*.5])),hex(D[i%2],.35))}});
  P.line(poly(so2,false),hex(D[4],.9),2.2);P.line(poly(so1,false),hex(D[4],.9),2.2);

  /* seal */
  const seal=between(st,rt),SH=C.shale;P.fill(seal,SH[1]);lam(st,rt,190,SH[2],.8,48);lam(st,rt,60,SH[3],.7,49);
  P.line(poly(st,false),hex(SH[2],.95),3);
  /* reservoir: sand grains, water below the contact, oil above it */
  const res=between(rt,rb),W=C.wet,O=C.oil,oy=Y(1370);P.fill(res,W[2]);P.shade(res,W[1],{l:[0,oy,0,Y(2030)]},[[0,.1],[1,.95]],{bb:[0,Y(900),w,Y(2100)-Y(900)]});
  const oil=new Path2D();oil.rect(0,0,w,oy);
  P.clip(res,()=>{P.clip(oil,()=>{P.fill(res,O[2]);P.shade(res,O[1],{l:[0,Y(929),0,oy]},[[0,.95],[1,0]],{bb:[0,Y(900),w,oy-Y(900)]});P.shade(res,O[3],{l:[0,Y(1180),0,oy]},[[0,0],[1,.85]],{bb:[0,Y(900),w,oy-Y(900)]})});
    const N=port?2300:3400;for(let i=0;i<N;i++){const x=r()*w,t=r(),yt=Y(929+785*fold(x)+n1(x/300)*26),y=lerp(yt,yt+314*k,t),q=(1.5+r()*2.4)*(port?1.25:1),wet=y>oy;P.fill(disc(x,y,q),wet?hex(r()<.6?C.paper:W[0],.3+r()*.35):hex(r()<.55?O[0]:O[3],.3+r()*.4))}
    P.line(poly([[0,oy],[w,oy]],false),C.blue,3)});
  P.line(poly(rt,false),hex(SH[2],.95),3);P.line(poly(rb,false),hex(D[2],.9),2.4);

  /* the well: cement, casing, perforations in the oil */
  const z=port?1.35:1,a0=Y(0)-4,wb=(m0,m1,hw,c)=>P.fill(rect(cx-hw*z,m0,2*hw*z,m1-m0),c);
  wb(a0,Y(300),15,C.cement);wb(a0,Y(1228),10.5,C.cementD);wb(a0,Y(300),11.5,C.steelD);wb(a0,Y(300),9,C.cementD);wb(a0,Y(1222),7.5,C.steelD);wb(a0,Y(1222),5,C.steel);wb(a0,Y(1216),3.4,C.hole);
  for(let m=1010;m<=1190;m+=30)for(const e of [-1,1]){const y=Y(m),x0=cx+e*5*z,x1=cx+e*24*z;P.fill(poly([[x0,y-2.6*z],[x1,y],[x0,y+2.6*z]]),C.hole);P.fill(poly([[x0,y-1.2*z],[x1-e*6*z,y],[x0,y+1.2*z]]),O[0])}
  wb(Y(1000),Y(1216),2.6,O[1]);

  /* the rig from the landing page, small */
  headRig(P,C,cx,g,port?.2:.215,night);
}};
