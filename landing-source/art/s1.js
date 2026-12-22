/* Scene 1: dunes at sunrise */
const LS={2048:2048,3840:3840,p:1200};
/* one dune: silhouette left of the peak, silhouette right of it, and the ridge that separates sun from shade */
function dune(P,{l,r,ridge,c,sh,bottom,seed=1,glow,ripples=0}){
  const L=curve(l),R=curve(r),K=curve(ridge),top=Math.min(...L.map(p=>p[1]),...R.map(p=>p[1]))-4,bb=[Math.min(L[0][0],0),top,P.w+200,bottom-top+8];
  const all=poly([...L,...R,[R[R.length-1][0],bottom],[L[0][0],bottom]]);
  P.fill(all,c[0]);
  if(glow)P.shade(all,glow,{l:[0,top,0,lerp(top,bottom,.55)]},[[0,.75],[1,0]],{bb});
  P.shade(all,c[1],{l:[0,lerp(top,bottom,.4),0,bottom]},[[0,0],[1,.55]],{bb});
  if(ripples){const g=P.g,w=wave(seed),rr=rng(seed);g.save();g.clip(all);g.lineCap='round';
    for(let i=0;i<ripples;i++){const y=lerp(top+(bottom-top)*.35,bottom,(i+rr()*.6)/ripples),x0=L[0][0]+rr()*P.w*.5,len=P.w*(.08+rr()*.3);g.strokeStyle=hex(c[1],.28+rr()*.25);g.lineWidth=1.1+rr()*2.4;g.beginPath();
      for(let k=0;k<=16;k++){const x=x0+len*k/16,yy=y+w(x/90+i)*7+(x-x0)*.05;k?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke()}g.restore()}
  const S=poly([...K,[R[R.length-1][0],bottom],...R.slice().reverse()]);
  P.clip(all,()=>{P.fill(S,c[1]);P.shade(S,sh,{l:[K[0][0],top,K[0][0]+(bottom-top)*.5,bottom]},[[0,.7],[.5,.25],[1,0]],{bb});
    P.dry(S,c[0],{n:26,x:K[0][0]-60,y:top,w:P.w*.5,h:(bottom-top)*.9,ang:.42,len:190,th:2.2,a:.16,seed})});
  P.line(poly(K,false),hex(c[0],.55),1.6);
}
ART['s1-sky']={sizes:LS,q:.8,paint(P,C,{w,h,port,night}){
  const cx=w*.5,hy=h*(port?.6:.63),R=port?250:225,all=rect(0,0,w,h);
  P.fill(all,C.sky[0]);
  /* flat rings of light around the sun, each edge softened only by the screen */
  const rad=port?[1500,1190,920,680,470]:[1330,1050,800,590,405];
  rad.forEach((r,i)=>{const d=disc(cx,hy,r);P.fill(d,C.sky[i+1]);P.shade(d,C.sky[i],{r:[cx,hy,r*.72,r]},[[0,0],[1,.62]],{amt:.5})});
  P.shade(all,C.sky[0],{l:[0,0,0,h*.3]},[[0,.55],[1,0]],{amt:.5});
  if(night){const r=rng(11);for(let i=0;i<(port?170:230);i++){const x=r()*w,y=r()*hy*.86,s=.7+r()**6*3.6;P.fill(disc(x,y,s),hex(C.paper,.35+r()*.6))}}
  /* long thin cloud bars */
  const cl=(x,y,l,t,c,a)=>{const p=new Path2D();p.moveTo(x-l/2,y);p.quadraticCurveTo(x-l*.2,y-t,x+l*.1,y-t*.7);p.quadraticCurveTo(x+l*.4,y-t*.6,x+l/2,y);p.quadraticCurveTo(x,y+t*.5,x-l/2,y);P.fill(p,hex(c,a))};
  P.fill(disc(cx,hy,R),C.sun);P.shade(disc(cx,hy,R),C.sunSh,{l:[0,hy-R*.2,0,hy+R*.2]},[[0,0],[1,.9]]);
  if(night){const g=P.g;for(const [dx,dy,r] of [[-70,-90,38],[40,-130,24],[90,-60,46],[-20,-40,20],[-120,-30,18]])P.fill(disc(cx+dx,hy+dy,r),hex(C.sunSh,.5))}
  for(const [x,y,l,t,a] of port?[[180,hy-250,620,11,.8],[930,hy-190,560,9,.7],[260,hy-128,480,7,.6]]:[[330,hy-215,760,11,.8],[1560,hy-250,820,12,.75],[1290,hy-112,520,7,.6],[640,hy-92,430,6,.55]])cl(x,y,l,t,C.sky[2],a);
  /* table mountains far off, then the first pale dunes */
  const m=(x,ww,t,hh)=>{const p=poly([[x,hy+30],[x+ww*.1,hy-hh*.45],[x+ww*.15,hy-hh*.5],[x+ww*.19,hy-hh],[x+ww*t,hy-hh*.98],[x+ww*(t+.05),hy-hh*.55],[x+ww*(t+.13),hy-hh*.45],[x+ww,hy+30]]);P.fill(p,C.mesa);P.shade(p,C.mesaSh,{l:[x,0,x+ww,0]},[[0,0],[.6,.15],[1,.95]],{bb:[x,hy-hh-2,ww,hh+34]});P.shade(p,C.sky[4],{l:[0,hy-hh*.5,0,hy+24]},[[0,0],[1,.8]],{bb:[x,hy-hh-2,ww,hh+34]})};
  if(port){m(-120,420,.62,74);m(820,430,.7,58)}else{m(70,430,.66,72);m(420,220,.6,40);m(1420,330,.6,52);m(1610,420,.7,86)}
  const g0=C.glow,b=h;
  if(port){
    dune(P,{l:[[-80,hy+34],[120,hy+16],[300,hy-4]],r:[[300,hy-4],[430,hy+22],[640,hy+30],[1200,hy+40]],ridge:[[300,hy-4],[330,hy+40],[280,hy+90],[380,hy+190]],c:C.d1,sh:C.d2[1],bottom:b,seed:3,glow:g0});
    dune(P,{l:[[-80,hy+70],[300,hy+52],[640,hy+30],[860,hy-14]],r:[[860,hy-14],[960,hy+16],[1080,hy+34],[1200,hy+40]],ridge:[[860,hy-14],[850,hy+50],[910,hy+110],[830,hy+240]],c:C.d1,sh:C.d2[1],bottom:b,seed:4,glow:g0});
  }else{
    dune(P,{l:[[-100,hy+30],[180,hy+22],[430,hy-6]],r:[[430,hy-6],[600,hy+18],[900,hy+30],[2100,hy+44]],ridge:[[430,hy-6],[470,hy+40],[410,hy+84],[560,hy+190]],c:C.d1,sh:C.d2[1],bottom:b,seed:3,glow:g0});
    dune(P,{l:[[-140,hy+74],[400,hy+64],[900,hy+44],[1240,hy+22],[1500,hy-16]],r:[[1500,hy-16],[1640,hy+12],[1800,hy+22],[2100,hy+30]],ridge:[[1500,hy-16],[1480,hy+46],[1560,hy+100],[1440,hy+220]],c:C.d1,sh:C.d2[1],bottom:b,seed:4,glow:g0});
  }
}};
ART['s1-mid']={sizes:LS,q:.8,paint(P,C,{w,h,port}){
  if(port){const y=h*.655;
    dune(P,{l:[[-200,y-20],[-60,y-70],[90,y-112]],r:[[90,y-112],[260,y-44],[520,y+6],[760,y+22],[1300,y+30]],ridge:[[90,y-112],[150,y-30],[70,y+50],[230,y+210],[180,y+420]],c:C.d2,sh:C.d3[1],bottom:h,seed:5,glow:C.d1[0],ripples:14});
    dune(P,{l:[[-200,y+60],[300,y+44],[560,y+30],[800,y-20],[1010,y-84]],r:[[1010,y-84],[1100,y-50],[1300,y-20]],ridge:[[1010,y-84],[960,y+10],[1040,y+90],[900,y+230],[980,y+480]],c:C.d2,sh:C.d3[1],bottom:h,seed:6,glow:C.d1[0],ripples:22});
  }else{const y=h*.72;
    dune(P,{l:[[-200,y+10],[0,y-50],[190,y-104]],r:[[190,y-104],[420,y-46],[700,y-6],[1000,y+8],[2200,y+26]],ridge:[[190,y-104],[270,y-34],[190,y+40],[400,y+160],[330,y+330]],c:C.d2,sh:C.d3[1],bottom:h,seed:5,glow:C.d1[0],ripples:16});
    dune(P,{l:[[-200,y+80],[500,y+44],[960,y+26],[1360,y-14],[1700,y-120]],r:[[1700,y-120],[1830,y-70],[2100,y-30]],ridge:[[1700,y-120],[1630,y-20],[1740,y+60],[1560,y+170],[1660,y+340]],c:C.d2,sh:C.d3[1],bottom:h,seed:6,glow:C.d1[0],ripples:34});
  }}};
ART['s1-near']={sizes:LS,q:.8,paint(P,C,{w,h,port}){
  if(port){const y=h*.785;
    dune(P,{l:[[-300,y+60],[200,y+40],[600,y+4],[900,y-60],[1120,y-128]],r:[[1120,y-128],[1300,y-80]],ridge:[[1120,y-128],[1010,y-20],[1090,y+80],[930,y+200],[1000,y+520]],c:C.d3,sh:C.d4[1],bottom:h,seed:7,glow:C.d2[0],ripples:12});
    dune(P,{l:[[-200,y-60],[-40,y-40]],r:[[-40,y-40],[260,y+66],[620,y+108],[1000,y+92],[1300,y+60]],ridge:[[-40,y-40],[-120,y+60],[-200,y+500]],c:C.d4,sh:C.d4[1],bottom:h,seed:8,glow:C.d3[1]});
  }else{const y=h*.84;
    dune(P,{l:[[300,y+90],[900,y+60],[1300,y+20],[1650,y-70],[1880,y-150]],r:[[1880,y-150],[2100,y-90]],ridge:[[1880,y-150],[1780,y-50],[1870,y+40],[1700,y+200]],c:C.d3,sh:C.d4[1],bottom:h,seed:7,glow:C.d2[0],ripples:14});
    dune(P,{l:[[-300,y-120],[-20,y-128]],r:[[-20,y-128],[260,y-62],[620,y+22],[1040,y+74],[1500,y+86],[2200,y+60]],ridge:[[-20,y-128],[-90,y],[-200,y+400]],c:C.d4,sh:C.d4[1],bottom:h,seed:8,glow:C.d3[1]});
  }}};
