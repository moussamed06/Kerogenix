/* Underground. Casing is drawn at one scale: 9 units to an inch near surface, 26 at the reservoir. */
const LU={2048:2048,3840:3840,p:1200};
function band(P,y,amp,seed,len=420){const w=wave(seed),o=[];for(let x=-20;x<=P.w+20;x+=12)o.push([x,y+w(x/len)*amp+w(x/(len*.23)+9)*amp*.22]);return o}
const under=(P,top)=>poly([...top,[P.w+20,P.h+10],[-20,P.h+10]]);
/* a stone: an uneven rounded polygon with a lit top and a shaded foot */
function blob(x,y,rx,ry,seed,rough=.12,n=9){const r=rng(seed),ph=r()*6.28,pts=[];for(let i=0;i<n;i++){const a=i/n*6.2832+ph+(r()-.5)*.25,k=1-rough+r()*rough*1.6;pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
  return curve([pts[n-1],...pts,pts[0],pts[1]],9).slice(9,-9)}
function stone(P,x,y,rx,ry,seed,c,cs,cl,rough){const p=poly(blob(x,y,rx,ry,seed,rough));P.fill(p,c);const bb=[x-rx*1.2,y-ry*1.2,rx*2.4,ry*2.4];P.shade(p,cs,{l:[x-rx*.3,y-ry*.4,x+rx*.5,y+ry]},[[0,0],[.45,.3],[1,1]],{bb});P.shade(p,cl,{l:[x-rx*.4,y-ry,x,y]},[[0,.85],[1,0]],{bb});return p}
ART['s2-soil']={sizes:LU,q:.76,paint(P,C,{w,h,port,night}){
  const s=C.soil;P.fill(rect(0,0,w,h),s[0]);
  const Y=port?[0,.15,.27,.8,.92]:[0,.17,.31,.74,.9];
  /* loose dune sand, then gravel, clay, a deep calm bed for the words, weathered limestone */
  P.shade(rect(0,0,w,h*Y[1]+60),s[1],{l:[0,0,0,h*Y[1]+40]},[[0,.1],[1,.8]]);
  const g=band(P,h*Y[1],16,3);const G=under(P,g);P.fill(G,s[3]);P.shade(G,s[4],{l:[0,h*Y[1],0,h*Y[2]]},[[0,.1],[1,.8]]);
  const r=rng(21);for(let i=0;i<(port?150:260);i++){const x=r()*w,y=lerp(h*Y[1]+26,h*Y[2]-4,r()**.7),q=5+r()**2*21;stone(P,x,y,q*1.25,q*.85,i+50,[s[2],s[0],s[5],C.wet[0]][r()*4|0],s[4],C.paper,.1)}
  const c=band(P,h*Y[2],20,8),K=under(P,c);P.fill(K,s[2]);P.shade(K,s[0],{l:[0,h*Y[2],0,h*Y[3]]},[[0,.95],[.3,.12],[.75,.1],[1,.75]]);
  P.line(poly(c,false),hex(s[4],.8),3);
  /* faint bedding in the calm bed */
  P.clip(K,q=>{for(let i=1;i<7;i++){const y=lerp(h*Y[2],h*Y[3],i/7),b=band(P,y,13,30+i);q.setLineDash([w*(.1+i%3*.09),w*.05,w*.02,w*.07]);P.line(poly(b,false),hex(s[1],.55),2.2);q.setLineDash([])}});
  const l=band(P,h*Y[3],22,14),M=under(P,l);P.fill(M,s[5]);P.shade(M,s[3],{l:[0,h*Y[3],0,h]},[[0,.05],[1,.7]]);P.line(poly(l,false),hex(s[4],.8),3);
  /* limestone: massive beds cut by a few joints, each block weathered on one side */
  { let y=h*Y[3]-10,j=0;const end=h*Y[4]+40;P.clip(M,g=>{while(y<end){const H=46+r()*44,lo=band(P,y+H,7,140+j,300);let x=-r()*260;while(x<w+40){const W=420+r()*900,sl=(r()-.5)*60,q=poly([[x,y-12],[x+W,y-12],[x+W+sl,y+H+12],[x,y+H+12]]);P.fill(q,mix(s[5],r()>.5?s[2]:s[3],r()*.2));P.shade(q,s[4],{l:[x+W*.35,y,x+W+10,y+H*.7]},[[0,0],[1,.4]],{bb:[x-30,y-14,W+60,H+30]});P.line(poly([[x+W,y-12],[x+W+sl,y+H+12]],false),hex(s[4],.75),2.4);x+=W}
    P.line(poly(lo,false),hex(s[4],.85),3);y+=H;j++}})}
  const z=band(P,h*Y[4],26,19),Z=under(P,z);P.fill(Z,s[4]);P.shade(Z,C.shale[0],{l:[0,h*Y[4],0,h*.985]},[[0,.1],[1,1]]);
  /* roots of a desert shrub reaching down from the surface */
  const root=(x,y,a,L,t)=>{if(L<16)return;const p=new Path2D(),x2=x+Math.cos(a)*L,y2=y+Math.sin(a)*L,q=(r()-.5)*L*.5;p.moveTo(x,y);p.quadraticCurveTo((x+x2)/2+q,(y+y2)/2,x2,y2);P.line(p,s[4],t);root(x2,y2,a+(r()-.3)*.6,L*.74,t*.7);if(r()>.35)root(x2,y2,a-(r()-.1)*.9,L*.6,t*.55)};
  if(port){root(150,-20,1.45,90,9);root(960,-20,1.7,70,7)}else{root(230,-20,1.45,96,10);root(860,-20,1.6,76,7);root(1790,-20,1.75,90,9)}
}};
ART['s2-near']={sizes:LU,q:.76,paint(P,C,{w,h,port}){const s=C.shale,k=port?.8:1;
  const list=port?[[-60,h*.99,230,150,5],[250,h*1.05,210,130,6],[1130,h*.98,240,190,7],[830,h*1.06,230,120,8],[560,h*1.07,180,110,3]]:[[-30,h*.97,300,190,5],[330,h*1.07,260,150,6],[1950,h*.93,280,260,7],[1620,h*1.07,280,150,8],[1010,h*1.11,460,120,9]];
  for(const [x,y,a,b,q] of list){const p=stone(P,x,y,a,b,q,s[0],s[2],C.soil[4],.1);P.dry(p,C.soil[3],{n:12,x:x-a,y:y-b,w:a*2,h:b,ang:.2,len:a*.7,th:3,a:.22,seed:q})}
}};
const V=(P,x,w,y,h,c)=>P.fill(rect(x,y,w,h),c);
/* a cemented string in section: rock face, cement, steel wall, shoe. o: hole, casing OD (units), wall, shoe depth */
function string(P,C,{cx,hole,od,wall,y0=0,shoe,mud=C.mud,seed=1}){const r=rng(seed),W=wave(seed+3),ed=[];for(let y=y0-10;y<=shoe;y+=10)ed.push([W(y/34)*4+W(y/11)*1.6,y]);
  const L=ed.map(([d,y])=>[cx-hole/2+d,y]),R=ed.map(([d,y])=>[cx+hole/2-d*.9,y]),body=poly([...L,...R.slice().reverse()]),bb=[cx-hole/2-12,y0,hole+24,shoe-y0+20];
  P.fill(poly([...L.map(([x,y])=>[x-4,y]),...R.slice().reverse().map(([x,y])=>[x+4,y])]),C.hole);P.fill(body,C.cement);P.shade(body,C.cementD,{l:[cx-hole/2,0,cx-od/2,0]},[[0,.75],[1,.05]],{bb});P.shade(body,C.cementD,{l:[cx+od/2,0,cx+hole/2,0]},[[0,.05],[1,.9]],{bb});
  P.clip(body,()=>{for(let i=0;i<(shoe-y0)*hole/900;i++){const s=r()>.5?1:-1,x=cx+s*(od/2+r()*(hole-od)/2),y=lerp(y0,shoe,r());P.fill(disc(x,y,.8+r()*2),hex(r()>.4?C.cementD:C.paper,.8))}});
  V(P,cx-od/2,od,y0,shoe-y0,mud);P.shade(rect(cx-od/2,y0,od,shoe-y0),C.hole,{l:[cx-od/2,0,cx+od/2,0]},[[0,1],[.3,.25],[.62,.05],[1,.95]],{bb});
  for(const s of [-1,1]){const x=s<0?cx-od/2:cx+od/2-wall;V(P,x,wall,y0,shoe-y0,C.steel);V(P,x+(s<0?wall*.12:wall*.2),wall*.26,y0,shoe-y0,C.steelL);V(P,x+(s<0?wall*.7:wall*.78),wall*.24,y0,shoe-y0,C.steelD)}
  /* couplings */
  for(let y=y0+260;y<shoe-120;y+=420)for(const s of [-1,1]){const x=s<0?cx-od/2-wall*.45:cx+od/2-wall;V(P,x,wall*1.45,y,wall*3.6,C.steelD);V(P,x+wall*.3,wall*.34,y,wall*3.6,C.steelL);V(P,x,wall*1.45,y+wall*1.7,1.8,C.iron)}
  /* shoe: rounded steel nose, thicker than the wall */
  for(const s of [-1,1]){const p=new Path2D(),x=cx+s*od/2,t=wall*1.7;p.moveTo(x+s*wall*.45,shoe-wall*3.4);p.lineTo(x+s*wall*.45,shoe-wall*.6);p.quadraticCurveTo(x+s*wall*.3,shoe+wall*.7,x-s*t*.45,shoe+wall*.8);p.quadraticCurveTo(x-s*t,shoe+wall*.5,x-s*t,shoe-wall*.8);p.lineTo(x-s*wall,shoe-wall*3.4);p.closePath();P.fill(p,C.iron);P.shade(p,C.steel,{l:[x-wall*2,0,x+wall*2,0]},[[0,.1],[.5,.9],[1,.1]],{bb:[x-wall*3,shoe-wall*4,wall*6,wall*6]})}
}
ART['cas30']={sizes:{1:760},box:[380,1500],q:.8,paint(P,C){string(P,C,{cx:190,hole:324,od:270,wall:13,shoe:1440,seed:4})}};
/* open hole below a shoe, ragged */
ART['hole26']={sizes:{1:560},box:[280,1500],q:.8,paint(P,C){const W=wave(5),L=[],R=[];for(let y=-10;y<=1510;y+=9){L.push([140-117+W(y/30)*7+W(y/9)*2.4,y]);R.push([140+117+W(y/26+40)*7+W(y/8+9)*2.4,y])}
  const p=poly([...L,...R.reverse()]);P.fill(p,C.mud);P.shade(p,C.hole,{l:[20,0,260,0]},[[0,1],[.3,.25],[.62,.05],[1,.95]]);P.line(poly(L,false),C.hole,4);P.line(poly(R,false),C.hole,4)}};
ART['pipe']={sizes:{1:240},box:[120,1500],q:.84,paint(P,C){const c=60;V(P,c-22,44,0,1500,C.steel);P.shade(rect(c-22,0,44,1500),C.iron,{l:[c-22,0,c+22,0]},[[0,.95],[.3,.1],[.55,.2],[1,1]]);V(P,c-9,6,0,1500,C.steelL);
  for(const y of [40,420,800,1180]){const p=poly([[c-22,y-26],[c-31,y],[c-31,y+92],[c-22,y+118],[c+22,y+118],[c+31,y+92],[c+31,y],[c+22,y-26]]);P.fill(p,C.steelD);P.shade(p,C.steel,{l:[c-31,0,c+31,0]},[[0,0],[.35,1],[.7,.1],[1,0]]);V(P,c-13,7,y,92,C.steelL);V(P,c-31,62,y+44,2.6,C.iron)}}};
/* a 26-inch tricone insert bit. Orange, because it is the thing you are driving */
ART['bit26']={sizes:{1:900},box:[270,340],q:.88,paint(P,C){const c=135,O=C.orange,D=C.oil[3],K=C.oil[4],L=C.oil[0],pt=(a)=>a.map(([x,y])=>[c+x,y]);
  /* pin and shank */
  P.fill(rect(c-33,0,66,52),C.steelD);P.shade(rect(c-33,0,66,52),C.steel,{l:[c-33,0,c+33,0]},[[0,0],[.3,1],[.65,.1],[1,0]]);P.fill(rect(c-13,0,7,52),C.steelL);P.fill(rect(c-37,30,74,7),C.iron);
  /* a stud: domed carbide insert */
  const stud=(x,y,r)=>{P.fill(disc(x+r*.18,y+r*.24,r*1.12),K);P.fill(disc(x,y,r),C.steel);P.fill(disc(x-r*.2,y-r*.22,r*.62),C.steelL)};
  /* third cone, behind */
  const back=poly(curve(pt([[-60,196],[-56,262],[-22,300],[22,300],[56,262],[60,196]]),8));for(const x of [-26,0,26])stud(c+x,300-Math.abs(x)*.16,7);P.fill(back,K);
  /* body: shoulders running into two legs */
  const body=poly(curve(pt([[-34,48],[-38,70],[-70,96],[-104,126],[-114,160],[-115,214],[-100,238],[-70,232],[-44,206],[0,196],[44,206],[70,232],[100,238],[115,214],[114,160],[104,126],[70,96],[38,70],[34,48]]),8));
  P.fill(body,O);P.shade(body,D,{l:[c-40,0,c+116,0]},[[0,0],[.45,.2],[1,1]]);P.shade(body,L,{l:[c-116,60,c-30,110]},[[0,.1],[.4,.95],[1,0]]);P.shade(body,K,{l:[0,170,0,240]},[[0,0],[1,.55]]);
  /* junk slots between the legs, nozzle in the middle */
  for(const s of [-1,1]){const j=poly(curve(pt([[s*30,92],[s*42,128],[s*40,176],[s*32,204]]),8),false);P.line(j,K,7);P.line(j,D,2.4)}
  P.fill(poly(pt([[-19,120],[19,120],[15,166],[-15,166]])),K);P.fill(disc(c,142,11),C.steel);P.fill(disc(c,142,7),C.hole);
  for(const s of [-1,1])for(let i=0;i<4;i++)stud(c+s*104,150+i*17,4);
  /* the two front cones: heel row at the wall, nose toward the middle, studs in rows round each */
  for(const s of [-1,1]){const rim=pt([[s*114,214],[s*117,252],[s*98,296],[s*58,322],[s*16,320]]);curve(rim,3).forEach(([x,y],i)=>stud(x+s*(i<7?2.5:0),y+(i>5?3:0),7.4));
    const cone=poly(curve(pt([[s*62,206],[s*106,204],[s*115,236],[s*98,290],[s*58,316],[s*14,316],[s*3,292],[s*20,246],[s*62,206]]),10));
    P.fill(cone,O);P.shade(cone,L,{l:s<0?[c-116,210,c-40,290]:[c+4,250,c+60,300]},[[0,1],[1,0]]);P.shade(cone,D,{l:s<0?[c-70,240,c,320]:[c+40,220,c+118,300]},[[0,0],[1,1]]);
    /* grooves between the rows */
    for(const [a,b,d] of [[[94,206],[88,262],[62,312]],[[66,212],[58,262],[36,314]],[[40,232],[34,272],[18,312]]])P.line(poly(curve(pt([[s*a[0],a[1]],[s*b[0],b[1]],[s*d[0],d[1]]]),8),false),K,3.4);
    for(const [x,y,r] of [[103,222,6.4],[102,246,6.8],[93,270,6.8],[80,292,6.2],[79,222,6.6],[76,246,7],[67,271,7],[52,296,6.4],[53,230,6.4],[48,254,6.8],[40,278,6.6],[28,300,5.6],[24,262,5.4],[19,284,5.2]])stud(c+s*x,y,r)}
}};
/* ---- the reservoir, 3030 to 3290 m down the frame ---- */
window.ZR=d=>(d-3030)/260; /* depth to fraction of frame height, shared with the page */
ART['s7-rock']={sizes:LU,q:.66,paint(P,C,{w,h,port}){const S=C.sand,H=C.shale,y1=ZR(3100)*h,y2=ZR(3260)*h,r=rng(31);
  P.fill(rect(0,0,w,h),S[0]);
  /* pay sand: cross-bedded sets */
  const n=port?6:5;for(let i=0;i<n;i++){const a=band(P,lerp(y1,y2,i/n),i?12:0,60+i,520),p=under(P,a),yb=lerp(y1,y2,(i+1)/n);P.fill(p,S[i%3]);P.shade(p,S[3],{l:[0,lerp(y1,y2,i/n),0,yb]},[[0,0],[1,.8]],{bb:[0,a[0][1]-30,w,yb-a[0][1]+80]});
    P.clip(p,g=>{for(let x=-300;x<w+200;x+=26+r()*16){const q=new Path2D(),T=lerp(y1,y2,i/n)-14,d=i%2?-1:1,k=yb-T+20;q.moveTo(x+(d<0?k*1.5:0),T);q.quadraticCurveTo(x+k*(d<0?.95:.5),T+k*.75,x+(d<0?0:k*1.5),T+k);P.line(q,hex(S[3],.45+r()*.45),1.6+r()*2.4)}});
    if(i)P.line(poly(a,false),hex(S[3],.9),2.4)}
  /* oil in the sand, as a screen of dots that thickens downdip */
  const pay=rect(0,y1,w,y2-y1);P.shade(pay,C.oil[1],{l:[0,y1,0,y2]},[[0,.2],[.5,.3],[1,.42]],{amt:.35,soft:3});
  /* below the contact the same sand holds water */
  const wet=rect(0,y2,w,h-y2);P.fill(wet,C.wet[0]);P.shade(wet,C.wet[1],{l:[0,y2,0,h]},[[0,0],[1,.95]]);P.clip(wet,g=>{for(let x=-200;x<w+100;x+=40+r()*20){const q=new Path2D();q.moveTo(x,y2);q.quadraticCurveTo(x+70,y2+80,x+230,y2+170);P.line(q,hex(C.wet[1],.6),1.6)}});P.fill(rect(0,y2-1.5,w,3),C.blue);
  /* cap shale: thin dark laminae that split and pinch */
  const cap=poly([[-20,-10],[w+20,-10],...band(P,y1,5,77,600).reverse()]);P.fill(cap,H[0]);P.shade(cap,H[2],{l:[0,0,0,y1]},[[0,.9],[1,.1]]);
  P.clip(cap,g=>{for(let i=0;i<(port?30:26);i++){const y=y1*((i+r()*.8)/26),x=r()*w,L=w*(.2+r()*.7),q=new Path2D();q.moveTo(x-L/2,y);q.quadraticCurveTo(x,y-2-r()*4,x+L/2,y);q.quadraticCurveTo(x,y+2+r()*4,x-L/2,y);P.fill(q,hex(i%3?H[1]:H[2],.75))}});P.shade(cap,H[3],{l:[0,y1-26,0,y1+4]},[[0,0],[1,.8]]);
}};
ART['s7-near']={sizes:LU,q:.76,paint(P,C,{w,h,port}){const H=C.shale;
  const ledge=(pts,seed)=>{const p=poly(pts);P.fill(p,H[2]);P.dry(p,H[1],{n:46,ang:.05,len:300,th:5,a:.8,seed});P.dry(p,C.sand[3],{n:8,ang:.05,len:220,th:2.4,a:.35,seed:seed+1})};
  if(port){ledge([[-10,h*.86],[90,h*.875],[130,h*.9],[300,h*.915],[340,h*.94],[620,h*.955],[660,h*.975],[1090,h*.985],[1090,h+10],[-10,h+10]],4)}
  else{ledge([[-10,h*.8],[110,h*.815],[150,h*.85],[330,h*.862],[380,h*.905],[640,h*.918],[700,h*.965],[1180,h*.975],[1220,h+10],[-10,h+10]],4);ledge([[1930,h*.72],[1850,h*.735],[1815,h*.79],[1700,h*.8],[1660,h*.86],[1500,h*.875],[1470,h*.94],[1250,h*.955],[1230,h+10],[1930,h+10]],9)}
}};
ART['cas7']={sizes:{1:620},box:[270,1300],q:.8,paint(P,C){const c=135;string(P,C,{cx:c,hole:221,od:182,wall:15,shoe:1600,seed:9});
  /* perforating gun: charges set in a spiral down the carrier */
  V(P,c-40,80,0,1300,C.steelD);P.shade(rect(c-40,0,80,1300),C.steel,{l:[c-40,0,c+40,0]},[[0,0],[.3,.95],[.6,.15],[1,0]]);V(P,c-22,6,0,1300,C.steelL);
  for(let i=0;i<22;i++){const y=30+i*60,x=c+[-24,0,24,0][i%4];P.fill(disc(x,y,13),C.iron);P.fill(disc(x,y,9.5),C.steel);P.fill(disc(x,y,5),C.hole)}
}};
/* the foot of the liner */
ART['shoe7']={sizes:{1:620},box:[270,420],q:.8,paint(P,C){string(P,C,{cx:135,hole:221,od:182,wall:15,shoe:380,seed:9})}};
/* one perforation: through steel and cement, tapering into the sand, filling with oil */
ART['shot']={sizes:{1:1100},box:[620,150],q:.84,paint(P,C){const y=75,W=wave(12),a=[],b=[];for(let i=0;i<=40;i++){const t=i/40,k=lerp(14,2.2,t**.7)+W(i*.7)*1.7*(1-t);a.push([t*590,y-k]);b.push([t*590,y+k+W(i*.6+50)*1.3])}
  const halo=(k)=>poly([...a.map(([x,Y])=>[x,y-(y-Y)*k-6]),[612,y],...b.slice().reverse().map(([x,Y])=>[x,y+(Y-y)*k+6])]);P.shade(halo(3),C.oil[1],{l:[0,0,620,0]},[[0,.75],[.6,.6],[1,.35]]);P.shade(halo(2),C.oil[2],{l:[0,0,620,0]},[[0,.8],[1,.6]]);P.fill(halo(1.22),C.oil[4]);
  const t=poly([...a,...b.slice().reverse()]);P.fill(t,C.oil[2]);P.shade(t,C.oil[0],{l:[0,y-14,0,y+9]},[[0,.95],[1,0]]);P.shade(t,C.oil[3],{l:[0,y,0,y+15]},[[0,0],[1,1]])}};
/* the jet, a flat star of light at the pipe wall */
ART['jet']={sizes:{1:500},box:[260,200],q:.86,paint(P,C){const r=rng(3),p=[];for(let i=0;i<22;i++){const a=i/22*6.283,k=i%2?.32:.7+r()*.3;p.push([110+Math.cos(a)*k*(Math.cos(a)>0?145:90),100+Math.sin(a)*k*78])}P.fill(poly(p),C.oil[0]);P.fill(poly(p.map(([x,y])=>[110+(x-110)*.62,100+(y-100)*.62])),C.sun)}};
