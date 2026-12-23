/* Headers of the specialty pages. Same sky and ground as heads.js; each keeps the content of the page's old line drawing.
   Label positions live in landing-source/heads.py, in the same units. */
const HBOX={d:[1920,1360],p:[1080,1850]},HS={2048:2048,2880:2880,p:1200};
const between2=(a,b)=>poly([...a,...b.slice().reverse()]);
/* a line across the page from a height function */
const across=(P,f,x0=-20,x1=P.w+20,st=10)=>{const o=[];for(let x=x0;x<x1;x+=st)o.push([x,f(x)]);o.push([x1,f(x1)]);return o};
/* streaks that follow two bounding lines */
function streaks(P,a,b,n,c,al,seed,wd=2.4){const q=rng(seed);P.clip(between2(a,b),()=>{for(let i=0;i<n;i++){const t=(i+q()*.8)/n,i0=q()*a.length|0,L=8+q()*34|0,o=[];for(let j=i0;j<Math.min(a.length,i0+L);j++)o.push([a[j][0],lerp(a[j][1],b[j][1],t)]);if(o.length>2)P.line(poly(o,false),hex(c,al*(.4+q()*.6)),1+q()*wd)}})}
/* stacked beds: [[height function, ink, darker ink, streak count, streak ink]...] */
function beds(P,L,seed=70){L.forEach(([f,c,d,n,k],i)=>{const a=across(P,f),nx=L[i+1],b=nx?across(P,nx[0]):a.map(([x])=>[x,P.h+20]),y0=Math.min(...a.map(q=>q[1])),y1=Math.max(...b.map(q=>q[1])),p=between2(a,b);
  P.fill(p,c);P.shade(p,d,{l:[0,y0,0,y1]},[[0,.05],[1,.8]],{bb:[0,y0-4,P.w,y1-y0+8]});if(n)streaks(P,a,b,n,k||d,.6,seed+i);if(i)P.line(poly(a,false),hex(k||d,.8),1.8)})}
function gravel(P,C,g,k,r){const so=C.soil;for(let i=0;i<(P.w<1200?150:260);i++)stone(P,r()*P.w,g+8+r()*26*k,(2+r()**2*9)*k,(1.6+r()**2*6)*k,i+60,[so[3],so[1],so[5]][r()*3|0],so[4],C.paper,.1)}
const groundLine=(P,C,g,night)=>P.line(poly(across(P,x=>g+wave(31)(x/70)*5),false),hex(C.glow,night?.5:.9),2.5);
const roll=(y,a,len,seed)=>{const n=wave(seed);return x=>y+n(x/len+3)*a};
/* a pipe along a path: dark edge, body, lit side */
const pipe=(P,pts,hw,C,{body,edge,lit}={})=>{const p=poly(pts,false);P.line(p,edge||C.iron,hw*2,'butt');P.line(p,body||C.steelD,hw*2-3,'butt');if(lit!==0)P.line(poly(pts.map(([x,y])=>[x-hw*.4,y-hw*.4]),false),hex(C.steelL,lit||.4),Math.max(1.4,hw*.22),'butt')};
/* valves on a wellhead */
function tree(P,C,x,g,k){const f=(a,b,w,h,c=C.rig)=>P.fill(rect(x+a*k,g+b*k,w*k,h*k),c);f(-16,-16,32,18);f(-22,-22,44,7);f(-9,-96,18,78);for(const y of [-40,-62,-84])f(-17,y,34,9);f(-46,-66,92,10);for(const s of [-1,1]){f(s*46-5,-73,10,24);P.line(disc(x+s*32*k,g-61*k,9*k),C.rig,4*k)}f(-13,-106,26,10);P.line(disc(x,g-116*k,11*k),C.rig,4*k);f(-4,-90,3,60,hex(C.rim,.6))}
/* pumping unit seen from the side; the horse head hangs over the well at x */
function pumpjack(P,C,x,g,k,s=1){const X=a=>x+s*a*k,Y=b=>g-b*k,q=(a,c=C.rig)=>P.fill(poly(a.map(([u,v])=>[X(u),Y(v)])),c),l=(a,w,c=C.rig)=>P.line(poly(a.map(([u,v])=>[X(u),Y(v)]),false),c,w*k);
  q([[60,0],[360,0],[360,12],[60,12]]);l([[110,12],[150,158]],8);l([[196,12],[156,158]],8);l([[122,60],[184,60]],4);l([[136,108],[170,108]],4);
  q([[18,186],[300,150],[300,170],[18,212]]);q([[-4,150],[16,142],[30,184],[28,226],[10,222],[-2,190]]);P.fill(disc(X(153),Y(172),11*k),C.rig);
  l([[2,150],[0,20]],3);l([[290,158],[270,58]],6);P.fill(disc(X(262),Y(58),16*k),C.rig);q([[232,34],[262,48],[250,86],[214,70]]);q([[300,12],[352,12],[352,62],[300,62]]);l([[262,58],[326,40]],3);
  l([[24,207],[296,168]],2,hex(C.rim,.7));l([[113,16],[150,152]],1.6,hex(C.rim,.6))}
/* a seismic source truck */
function vibro(P,C,x,g,k){const q=(a,c=C.rig)=>P.fill(poly(a.map(([u,v])=>[x+u*k,g-v*k])),c),l=(a,w,c=C.rig)=>P.line(poly(a.map(([u,v])=>[x+u*k,g-v*k]),false),c,w*k);
  q([[0,24],[250,24],[250,36],[0,36]]);q([[4,36],[56,36],[56,92],[22,92],[4,62]]);q([[14,62],[26,84],[42,84],[42,62]],C.glow);q([[66,36],[108,36],[108,78],[66,78]]);q([[176,36],[246,36],[246,84],[176,84]]);
  l([[128,112],[128,8]],5);l([[158,112],[158,8]],5);q([[120,106],[166,106],[166,116],[120,116]]);q([[108,0],[178,0],[178,9],[108,9]]);q([[134,9],[152,9],[152,64],[134,64]]);
  for(const u of [32,204,238]){P.fill(disc(x+u*k,g-19*k,19*k),C.rig);P.fill(disc(x+u*k,g-19*k,8*k),C.steel)}l([[178,82],[244,82]],2,hex(C.rim,.7))}

/* Geoscience: a seismic section cut by a fault, tied to the logs of well A-1 */
ART['geoscience']={dir:'heads',sizes:HS,boxes:HBOX,q:.7,paint(P,C,{w,h,port,night}){const g=port?420:520,r=rng(23),so=C.soil,D=DEEP(C),O=C.oil,u=port?1.25:1;
  headSky(P,C,{w,h,g,port,night,r,sx:port?300:965});
  const G=port?{f0:430,f1:560,arch:270,aw:330,wx:640,H:[230,430,700,900]}:{f0:760,f1:880,arch:420,aw:520,wx:1230,H:[150,300,470,610]};
  const fx=y=>lerp(G.f0,G.f1,(y-g)/(h-g)),L=x=>-(port?70:80)*Math.exp(-(((x-G.arch)/G.aw)**2)),R=x=>(port?70:62)+(x-G.f1)*(port?.13:.1),n=wave(9);
  const side=[poly([[-20,g-10],...across({w:0},y=>0,0,1).map(()=>[fx(g),g-10]).slice(0,1),[fx(h),h+10],[-20,h+10]]),poly([[fx(g),g-10],[w+20,g-10],[w+20,h+10],[fx(h),h+10]])];
  const H=G.H,cols=[[so[2],so[0]],[so[0],so[1]],[so[5],so[3]],[D[3],D[1]],[D[1],D[0]]];
  side.forEach((clip,s)=>P.clip(clip,()=>{const at=y=>x=>g+y+(y>0?(s?R(x):L(x))*Math.min(1,y/H[1])+n(x/160+y)*4:0),Y=[0,...H];
    beds(P,Y.map((y,i)=>[at(y),...cols[i],0]),80);
    /* reflections: many thin dark and light beds, stronger near each horizon */
    const q=rng(31+s);for(let y=H[0]*.45;y<h-g-20;y+=port?17:13){const near=Math.min(...H.map(k=>Math.abs(k-y))),a=near<26?.75:.28+q()*.3,f=at(y),e=wave(200+(y|0));
      const top=[],bot=[];for(let x=-20;x<=w+20;x+=12){const t=(near<26?5.5:2.2+q()*.4)*u*(.55+.45*Math.abs(e(x/90)+.4));top.push([x,f(x)-t]);bot.push([x,f(x)+t])}
      P.fill(between2(top,bot),hex((y/13|0)%2?C.shale[2]:C.paper,(y/13|0)%2?a:a*.55))}
    if(s){/* oil held against the fault */const a=across(P,at(H[2])),b=across(P,at(H[3])),res=between2(a,b),ow=g+H[2]+R(G.wx)+(H[3]-H[2])*.82,o=new Path2D();o.rect(0,0,w,ow);
      P.fill(res,C.sand[0]);streaks(P,a,b,26,C.sand[3],.7,91);P.clip(res,()=>{P.clip(o,()=>{P.fill(res,O[2]);P.shade(res,O[3],{l:[0,ow-120,0,ow]},[[0,0],[1,.8]],{bb:[0,g,w,ow-g]});for(let i=0;i<900;i++)P.fill(disc(r()*w,g+H[2]+r()*(ow-g-H[2]),(1.5+r()*2.4)*u),hex(r()<.55?O[0]:O[3],.35+r()*.4))});const wt=new Path2D();wt.rect(0,ow,w,h);P.clip(wt,()=>{P.fill(res,hex(C.wet[0],.75));for(let i=0;i<700;i++)P.fill(disc(r()*w,ow+r()*260,(1.4+r()*2)*u),hex(C.paper,.4))})});P.line(poly(a,false),C.shale[2],4*u);P.line(poly(b,false),C.shale[2],3*u)}
  }));
  P.line(poly([[fx(g),g],[fx(h),h]],false),C.paper,9*u,'butt');P.line(poly([[fx(g),g],[fx(h),h]],false),C.shale[2],5*u,'butt');
  gravel(P,C,g,port?1.3:1,r);groundLine(P,C,g,night);
  /* listening: geophones on a cable and rings going down from the truck */
  const tx=port?90:330,tk=port?.62:.62;for(let i=1;i<6;i++){const a=new Path2D();a.arc(tx+143*tk,g,(port?34:40)*i,.35,2.79);P.line(a,hex(C.paper,.75-i*.1),3)}
  P.line(poly([[tx+260*tk,g-3],[port?1040:1840,g-3]],false),C.rig,2);for(let x=tx+300*tk;x<(port?1040:1840);x+=port?48:52){P.fill(poly([[x-6,g-12],[x+6,g-12],[x+2,g+8],[x-2,g+8]]),C.rig)}
  vibro(P,C,tx,g,tk);
  /* the well and its logs on two strips of paper */
  const wx=G.wx,td=h-(port?230:130);pipe(P,[[wx,g-4],[wx,td]],5*u,C);tree(P,C,wx,g,port?.62:.6);
  const y0=g+(port?110:60),y1=td,W=port?120:150,gap=port?24:34,rt=g+H[2]+R(wx),rb=g+H[3]+R(wx),q=rng(12);
  [wx+gap+(port?10:26),wx+gap*2+(port?10:26)+W].forEach((x,j)=>{const B=rect(x,y0,W,y1-y0);P.fill(rect(x+5,y0+6,W,y1-y0),hex(C.dk,.35));P.fill(B,C.paper);P.fill(rect(x,rt,W,Math.min(y1,rb)-rt),mix(C.paper,O[1],.45));
    for(let i=1;i<5;i++)P.line(poly([[x+W*i/5,y0],[x+W*i/5,y1]],false),hex('#111111',.13),1);for(let y=y0+40;y<y1;y+=40)P.line(poly([[x,y],[x+W,y]],false),hex('#111111',.13),1);
    const o=[];for(let y=y0+6;y<y1-4;y+=port?9:7){const s=y>rt&&y<rb,v=j?(s?.78+q()*.12:.2+q()*.13):(s?.2+q()*.12:.58+q()*.3);o.push([x+W*v,y])}P.line(poly(curve(o,4),false),j?C.blue:'#111111',3*u);
    });
  const X1=wx+gap*2+(port?10:26)+2*W;[...H].forEach(y=>{const v=g+y+R(wx);if(v<y1&&v>y0)for(let x=wx+8;x<X1;x+=16)P.line(poly([[x,v],[x+8,v]],false),hex(C.blue,.85),2)});
}};

/* Reservoir: the rock as the simulator sees it, cell by cell, with water pushing oil to the producer */
ART['reservoir']={dir:'heads',sizes:HS,boxes:HBOX,q:.72,paint(P,C,{w,h,port,night}){const g=port?420:520,r=rng(29),so=C.soil,D=DEEP(C),O=C.oil,W=C.wet,SH=C.shale;
  headSky(P,C,{w,h,g,port,night,r,sx:port?540:1130});
  const T=port?500:250,B=port?1130:660,xf=port?470:760,th=port?46:44,bow=x=>-(port?60:60)*Math.exp(-(((x-w*.62)/(w*.36))**2))+(x<xf?th:0),smooth=x=>-(port?60:60)*Math.exp(-(((x-w*.62)/(w*.36))**2));
  beds(P,[[x=>g,so[2],so[0],0],[roll(g+40,5,90,41),so[1],so[3],40,so[4]],[x=>g+T*.42+smooth(x)*.4,so[0],so[1],50,so[3]],[x=>g+T*.68+smooth(x)*.8,SH[1],SH[2],90,SH[2]],[x=>g+B+smooth(x)+20,D[3],D[1],60,D[1]],[x=>g+B+(h-g-B)*.55+smooth(x)*.5,D[1],D[4],60,D[2]]],110);
  gravel(P,C,g,port?1.3:1,r);groundLine(P,C,g,night);
  /* cells */
  const nx=port?10:20,ny=port?9:7,cw=(w+40)/nx,rowH=(B-T)/ny,q=rng(5),fx=y=>xf-26+(y-(g+T-90))/(B-T+180)*52;
  for(const s of [0,1]){const f=x=>s?smooth(x):smooth(x)+th;P.clip(poly(s?[[fx(0),0],[w+20,0],[w+20,h],[fx(h),h]]:[[-20,0],[fx(0),0],[fx(h),h],[-20,h]]),()=>{P.fill(between2(across(P,x=>g+T+f(x)-6),across(P,x=>g+B+f(x)+6)),SH[2]);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=-20+i*cw,b=a+cw,m=(a+b)/2,front=(port?.5:.47)*w+(j/ny-.35)*(port?230:330)+Math.sin(j*1.7)*36,v=(m-front)/(port?120:150),y0=g+T+j*rowH+2.5,y1=y0+rowH-5,p=poly([[a+2.5,y0+f(a)],[b-2.5,y0+f(b)],[b-2.5,y1+f(b)],[a+2.5,y1+f(a)]]);
      const c=v>1?mix(O[2],O[1],q()*.55):v>0?mix(O[3],O[2],v*.8):v>-1?mix(W[1],O[4],(1+v)*.55):mix(W[0],W[2],q());P.fill(p,mix(c,q()<.5?SH[2]:C.paper,q()*.12));P.shade(p,v>0?O[3]:W[1],{l:[a,y0,b,y1+20]},[[0,0],[1,.55]],{bb:[a,y0+f(m)-24,cw,rowH+48]})}})}
  P.line(poly([[xf-26,g+T-90],[xf+26,g+B+90]],false),C.paper,9,'butt');P.line(poly([[xf-26,g+T-90],[xf+26,g+B+90]],false),SH[2],5,'butt');
  /* two wells */
  const xi=port?190:330,xp=port?850:1480,hw=port?10:9;for(const [x,o] of [[xi,0],[xp,1]]){pipe(P,[[x,g-4],[x,g+B*.93]],hw+4,C,{body:C.cementD,edge:C.cement,lit:0});pipe(P,[[x,g-4],[x,g+B*.95]],hw,C);P.line(poly([[x,g],[x,g+B*.94]],false),o?O[1]:C.film,hw*.8,'butt');
    for(let y=g+T+60;y<g+B*.92;y+=34)for(const e of [-1,1])P.fill(poly([[x+e*hw,y-5],[x+e*(hw+26),y],[x+e*hw,y+5]]),o?O[4]:C.paper)}
  tree(P,C,xi,g,port?.95:1);pumpjack(P,C,xp,g,port?.62:.95,port?-1:1);
}};

/* Drilling: a directional well, three casings, and a target far to the side */
ART['drilling']={dir:'heads',sizes:HS,boxes:HBOX,q:.72,paint(P,C,{w,h,port,night}){const g=port?420:520,k=port?.468:.27,r=rng(37),so=C.soil,D=DEEP(C),O=C.oil,SH=C.shale,cx=port?800:1290,Y=m=>g+m*k;
  headSky(P,C,{w,h,g,port,night,r,sx:port?250:cx+250});
  const tl=(m,a,s,f=1)=>{const n=wave(s);return x=>Y(m)+n(x/420+2)*a+(x-w/2)*.035*f};
  beds(P,[[x=>g,so[2],so[0],0],[tl(110,5,51,0),so[1],so[3],30,so[4]],[tl(430,14,52),so[0],so[1],40,so[3]],[tl(820,16,53),C.wet[0],C.wet[1],30,C.wet[1]],[tl(1010,18,54),so[5],so[3],50,so[4]],[tl(1420,18,55),SH[1],SH[2],90,SH[2]],[tl(1900,20,56),D[3],D[1],60,D[1]],[tl(2330,18,57),D[1],D[0],50,D[2]],[tl(2680,16,58),D[3],D[0],50,D[2]],[tl(3080,10,59),D[2],D[4],20,D[4]]],120);
  gravel(P,C,g,port?1.3:1,r);groundLine(P,C,g,night);
  /* the target: an oil-filled lens */
  const tx=port?235:560,ty=Y(2880),L=port?190:330,lens=blobLens(tx-(port?20:40),ty,L,port?66:44);P.fill(lens,O[2]);const lb=[tx-L-60,ty-90,2*L+120,180];P.shade(lens,O[1],{l:[0,ty-50,0,ty]},[[0,.9],[1,0]],{bb:lb});P.shade(lens,O[3],{l:[0,ty,0,ty+50]},[[0,0],[1,.9]],{bb:lb});P.clip(lens,()=>{for(let i=0;i<700;i++)P.fill(disc(tx-L-40+r()*2*(L+40),ty-80+r()*160,1.6+r()*2.6),hex(r()<.55?O[0]:O[3],.35+r()*.4))});P.line(lens,hex(SH[2],.9),3);
  /* the path: vertical, build, tangent */
  const kop=Y(1650),e=[port?640:1130,Y(2210)],path=[[cx,g-4],[cx,kop]];for(let i=1;i<=30;i++){const t=i/30,c1=[cx,kop+(e[1]-kop)*.72],s=[(e[0]-tx),(e[1]-ty)],c2=[e[0]+s[0]*.22,e[1]+s[1]*.22],m=1-t;path.push([0,1].map(j=>m**3*path[1][j]+3*m*m*t*c1[j]+3*m*t*t*c2[j]+t**3*e[j]))}path.push([tx,ty]);
  const z=port?1.25:1;P.line(poly(path,false),C.dk,17*z,'butt');P.line(poly(path,false),C.steelL,8*z,'butt');P.line(poly(path,false),C.iron,2.5*z,'butt');
  const cas=(m,hw)=>{const b=Y(m);P.fill(rect(cx-hw-5,g-4,2*hw+10,b-g+4),C.cement);P.fill(rect(cx-hw,g-4,2*hw,b-g+4),C.steelD);P.fill(rect(cx-hw+4,g-4,2*hw-8,b-g+4),C.cementD);for(const s of [-1,1])P.fill(poly([[cx+s*(hw-4),b-16*z],[cx+s*(hw+9),b],[cx+s*(hw-4),b]]),C.iron)};
  cas(170,34*z);cas(900,25*z);cas(1500,16*z);P.fill(rect(cx-9*z,g-4,18*z,Y(1500)-g+4),C.hole);P.line(poly([[cx,g],[cx,Y(1520)]],false),C.steelL,7*z,'butt');P.line(poly([[cx,g],[cx,Y(1520)]],false),C.iron,2.2*z,'butt');
  P.line(disc(cx,kop,15*z),C.paper,4);
  P.fill(disc(tx,ty,9*z),C.paper);P.line(disc(tx,ty,22*z),C.paper,4*z);P.line(disc(tx,ty,37*z),hex(C.paper,.85),3*z);
  headRig(P,C,cx,g,port?.2:.215,night);
}};
const blobLens=(x,y,a,b)=>{const p=new Path2D();p.moveTo(x-a,y+4);p.bezierCurveTo(x-a*.6,y-b*1.3,x+a*.5,y-b*1.5,x+a,y-2);p.bezierCurveTo(x+a*.5,y+b*1.2,x-a*.5,y+b*1.3,x-a,y+4);p.closePath();return p};

/* Completions: down, round the bend and along the reservoir, with three isolated stages */
ART['completions']={dir:'heads',sizes:HS,boxes:HBOX,q:.72,paint(P,C,{w,h,port,night}){const g=port?420:520,r=rng(43),so=C.soil,D=DEEP(C),O=C.oil,SH=C.shale;
  headSky(P,C,{w,h,g,port,night,r,sx:port?300:1130});
  const hy=g+(port?1010:560),cx=port?850:1500,toe=port?70:170,R=port?230:220,q=v=>g+(hy-g)*v,rl=(y,a,s)=>roll(y,a,400,s);
  beds(P,[[x=>g,so[2],so[0],0],[rl(g+40,5,61),so[1],so[3],40,so[4]],[rl(q(.24),16,62),so[0],so[1],50,so[3]],[rl(q(.43),16,63),so[5],so[3],50,so[4]],[rl(q(.6),14,64),D[3],D[1],50,D[1]],[rl(hy-(port?210:140),10,65),SH[1],SH[2],port?120:130,SH[2]],[rl(hy+(port?200:135),10,66),D[1],D[0],40,D[2]],[rl(hy+(h-hy)*.75,12,67),D[2],D[4],20,D[4]]],130);
  gravel(P,C,g,port?1.3:1,r);groundLine(P,C,g,night);
  const pts=[[cx,g-6],[cx,hy-R]];for(let i=1;i<=24;i++){const a=i/24*Math.PI/2;pts.push([cx-R+Math.cos(a)*R,hy-R+Math.sin(a)*R])}pts.push([toe,hy]);
  /* fractures: orange wings that thin out into the rock */
  const st=port?[545,350,155]:[1080,740,400],z=port?1:1.1,wing=(x,s,len,seed)=>{const f=rng(seed),grow=(x,y,a,l,wd,d)=>{const ex=x+Math.sin(a)*l,ey=y+s*Math.cos(a)*l,o=curve([[x,y],[lerp(x,ex,.5)+(f()-.5)*l*.2,lerp(y,ey,.5)],[ex,ey]],8);o.forEach((p,i)=>{if(i){const t=i/o.length;P.line(poly([o[i-1],p],false),O[d>1?1:2],Math.max(1,wd*(1-t*.6)))}});if(d<3)for(const e of [-1,1])if(f()>.12)grow(ex,ey,a+e*(.25+f()*.35),l*(.55+f()*.25),wd*.45,d+1)};grow(x,hy+s*20,(f()-.5)*.2,len,11*z,0)};
  st.forEach((x,i)=>{for(const s of [-1,1])for(const [d,l] of port?[[-34,62],[0,84],[34,62]]:[[-54,42],[0,58],[54,42]])wing(x+d,s,l,i*20+d+s*7+300)});
  const H=port?34:30;P.line(poly(pts,false),C.cement,2*H+12,'butt');P.line(poly(pts,false),C.steelD,2*H,'butt');P.line(poly(pts,false),C.cementD,2*H-7,'butt');P.line(poly(pts,false),C.hole,2*H-10,'butt');
  P.fill(rect(toe-8,hy-H-6,12,2*H+12),C.cement);
  st.forEach(x=>{for(const d of port?[-34,0,34]:[-54,0,54])for(const s of [-1,1])P.fill(poly([[x+d-6,hy+s*(H-10)],[x+d+6,hy+s*(H-10)],[x+d+2,hy+s*(H+16)],[x+d-2,hy+s*(H+16)]]),O[1])});
  /* oil inside, flowing to the tubing */
  const t0=port?660:1290;P.clip(rect(toe+4,hy-H+6,t0-toe,2*H-12),()=>{P.fill(rect(toe,hy-H,t0-toe+20,2*H),O[3]);for(let i=0;i<110;i++){const x=toe+r()*(t0-toe),y=hy-H+8+r()*(2*H-16);P.line(poly([[x,y],[x+20+r()*60,y]],false),hex(O[r()*3|0],.8),1.5+r()*3)}});
  for(let i=0;i<2;i++){const x=(st[i]+st[i+1])/2;P.fill(rect(x-11,hy-H+3,22,2*H-6),C.iron);for(const d of [-6,0,6])P.fill(rect(x+d-1.5,hy-H+3,3,2*H-6),C.steel)}
  /* tubing and packer */
  const tb=pts.filter(p=>p[1]<hy-1).concat([[cx-R,hy],[t0,hy]]);P.line(poly(tb,false),C.steelL,28,'butt');P.line(poly(tb,false),C.steel,23,'butt');P.line(poly(tb,false),O[2],13,'butt');P.line(poly(tb.map(([x,y])=>[x-3,y-3]),false),O[0],2.5,'butt');
  const py=q(port?.5:.4);for(const s of [-1,1]){P.fill(rect(cx+(s<0?-H+4:14),py-26,H-18,52),C.iron);for(let i=0;i<4;i++)P.fill(rect(cx+(s<0?-H+4:14),py-20+i*12,H-18,4),C.steelL)}
  tree(P,C,cx,g,port?1.25:1.5);
}};

/* Production: the same oil brought up three ways: by its own pressure, by a rod pump, by an electric pump */
ART['production']={dir:'heads',sizes:HS,boxes:HBOX,q:.72,paint(P,C,{w,h,port,night}){const g=port?420:520,r=rng(53),so=C.soil,D=DEEP(C),O=C.oil,SH=C.shale;
  headSky(P,C,{w,h,g,port,night,r,sx:port?860:1690});
  const rt=h-(port?330:235),rb=h-(port?90:60),X=port?[190,540,890]:[430,1010,1560];
  beds(P,[[x=>g,so[2],so[0],0],[roll(g+40,5,90,71),so[1],so[3],40,so[4]],[roll(lerp(g,rt,.2),14,400,72),so[0],so[1],50,so[3]],[roll(lerp(g,rt,.42),16,400,73),so[5],so[3],50,so[4]],[roll(lerp(g,rt,.63),14,400,74),D[3],D[1],50,D[1]],[roll(rt-(port?130:85),10,400,75),SH[1],SH[2],90,SH[2]],[x=>rt,O[2],O[3],0],[x=>rb,D[1],D[4],30,D[2]]],140);
  /* the reservoir: sand grains with oil between them */
  P.clip(rect(0,rt,w,rb-rt),()=>{const s=port?25:21;for(let y=rt-6,j=0;y<rb+s;y+=s*.86,j++)for(let x=-s+(j%2)*s/2;x<w+s;x+=s)stone(P,x+(r()-.5)*5,y+(r()-.5)*5,s*(.4+r()*.09),s*(.36+r()*.09),j*400+(x|0)+2000,[C.sand[0],C.sand[1],so[0]][r()*3|0],C.sand[3],C.paper,.14)});P.line(poly([[0,rt],[w,rt]],false),SH[2],5);P.line(poly([[0,rb],[w,rb]],false),SH[2],4);
  gravel(P,C,g,port?1.3:1,r);groundLine(P,C,g,night);
  const H=port?56:50,t=port?23:20,bot=rb-26,flow=(x,a,b,n)=>P.clip(rect(x-t+5,a,2*t-10,b-a),()=>{P.fill(rect(x-t,a,2*t,b-a),O[2]);for(let i=0;i<n;i++){const y=a+r()*(b-a),u=x-t+7+r()*(2*t-14);P.line(poly([[u,y],[u,y-14-r()*46]],false),hex(O[r()<.6?0:3],.7),1.5+r()*2.2)}for(let i=0;i<n/3;i++)P.fill(disc(x-t+8+r()*(2*t-16),a+r()*(b-a)*.6,2+r()*3),hex(C.paper,.75))});
  X.forEach((x,i)=>{P.fill(rect(x-H-9,g-4,2*H+18,bot-g+4),C.cement);P.fill(rect(x-H,g-4,2*H,bot-g+4),C.steelD);P.fill(rect(x-H+5,g-4,2*H-10,bot-g-1),C.hole);
    /* liquid standing in the casing: high where pressure is good, low where it is spent */
    const lv=i?lerp(g,rt,i==1?.62:.5):g;P.fill(rect(x-H+5,lv,2*H-10,bot-lv-5),O[4]);P.shade(rect(x-H+5,lv,2*H-10,bot-lv-5),O[3],{l:[0,lv,0,bot]},[[0,0],[1,.9]],{bb:[x-H,lv,2*H,bot-lv]});if(i)P.line(poly([[x-H+6,lv],[x+H-6,lv]],false),O[1],4);
    for(let y=rt+28;y<bot-20;y+=26)for(const e of [-1,1]){P.fill(poly([[x+e*(H-6),y-6],[x+e*(H+30),y],[x+e*(H-6),y+6]]),O[2])}
    const te=i==0?rt-36:i==1?rt-60:rt-150;P.fill(rect(x-t,g-4,2*t,te-g+4),C.steelL);P.fill(rect(x-t+3,g-4,2*t-6,te-g+4),C.iron);flow(x,g-4,te,130);
    if(i==0)for(const e of [-1,1]){const y=rt-120;P.fill(rect(x+(e<0?-H+5:t),y,H-5-t,40),C.iron);for(let k=0;k<3;k++)P.fill(rect(x+(e<0?-H+5:t),y+6+k*12,H-5-t,4),C.steelL)}
    if(i==1){P.line(poly([[x,g-10],[x,te-70]],false),C.iron,8,'butt');P.line(poly([[x,g-10],[x,te-70]],false),C.steelL,3.4,'butt');for(let y=g+90;y<te-120;y+=120)P.fill(rect(x-6,y,12,22),C.steelL);
      P.fill(rect(x-t-5,te-110,2*t+10,130),C.steel);P.fill(rect(x-t+4,te-104,2*t-8,112),O[2]);P.fill(rect(x-t+4,te-78,2*t-8,34),C.iron);P.fill(disc(x,te-52,6),C.steelL);P.fill(rect(x-t+4,te+2,2*t-8,9),C.iron);P.fill(disc(x,te-5,8),C.steelL)}
    if(i==2){const y=te,k=port?1.12:1,W=t+8;P.line(poly([[x+t+7,g],[x+t+7,y+30]],false),C.blue,6,'butt');P.line(poly([[x+t+5.5,g],[x+t+5.5,y+30]],false),hex(C.paper,.5),1.4,'butt');
      P.fill(rect(x-W,y-6,2*W,88*k),C.steel);for(let j=0;j<6;j++){P.fill(poly([[x-W+5,y+4+j*13*k],[x,y+10+j*13*k],[x+W-5,y+4+j*13*k],[x+W-5,y+9+j*13*k],[x,y+15+j*13*k],[x-W+5,y+9+j*13*k]]),C.iron)}
      P.fill(rect(x-W+3,y+82*k,2*W-6,34*k),C.iron);for(let j=0;j<5;j++)P.fill(rect(x-W+8+j*(2*W-20)/4,y+87*k,4,24*k),O[2]);P.fill(rect(x-W,y+116*k,2*W,84*k),C.steelD);P.fill(rect(x-W+6,y+122*k,7,72*k),C.steelL);P.fill(poly([[x-W,y+200*k],[x+W,y+200*k],[x+W-12,y+212*k],[x-W+12,y+212*k]]),C.iron)}
  });
  tree(P,C,X[0],g,port?1.05:1.15);pumpjack(P,C,X[1],g,port?.66:.95);tree(P,C,X[2],g,port?.8:.85);
  /* the electric pump's box, with its cable */
  const bx=X[2]+(port?62:120),bk=port?.8:1;P.fill(rect(bx,g-92*bk,84*bk,86*bk),C.rig);P.fill(rect(bx-5,g-98*bk,94*bk,8),C.rig);P.fill(rect(bx+10,g-78*bk,64*bk,24*bk),hex(C.blue,.9));P.line(poly(curve([[X[2]+t+7,g-6],[X[2]+(bx-X[2])*.6,g-20],[bx+6,g-14]],8),false),C.blue,5);
}};

/* Midstream: wellstream in, gas to the pipeline, oil to the column. Everything stands on the ground, pipes run below */
ART['midstream']={dir:'heads',sizes:HS,boxes:{d:[1920,1360],p:[1080,1500]},q:.74,paint(P,C,{w,h,port,night}){const g=port?1070:1010,r=rng(61),so=C.soil,D=DEEP(C),O=C.oil,W=C.wet,SH=C.shale,z=port?.86:1;
  headSky(P,C,{w,h,g,port,night,r,sx:port?300:1090});
  beds(P,[[x=>g,so[2],so[0],0],[roll(g+44,5,90,81),so[1],so[3],40,so[4]],[roll(g+(h-g)*.42,12,400,82),so[5],so[3],40,so[4]],[roll(g+(h-g)*.76,12,400,83),D[3],D[1],40,D[1]]],150);gravel(P,C,g,1,r);groundLine(P,C,g,night);
  const K=C.rig,box=(x,y,ww,hh,c=K)=>P.fill(rect(x,y,ww,hh),c),col=(pts,c,hw)=>{const p=poly(pts,false);P.line(p,C.iron,hw*2+5,'butt');P.line(p,c,hw*2-2,'butt');P.line(poly(pts.map(([x,y])=>[x-hw*.35,y-hw*.35]),false),hex(C.paper,.45),2.2,'butt')},cap=(x,y,a,b)=>{const R=b/2,p=new Path2D();p.roundRect(x,y,a,b,R);return p};
  const gas=night?'#c9cdf2':'#f3ead6',sx=port?70:190,sw=port?390:470,sh=port?150:180,sy=g-(port?250:270),cx=port?540:850,tx=port?830:1390,tw=port?96:130,ty=port?330:210;
  /* pipes first, vessels on top */
  col([[-20,sy+sh*.5],[sx+20,sy+sh*.5]],O[4],15*z);
  col([[sx+sw*.72,sy+10],[sx+sw*.72,sy-64],[cx+20,sy-64],[cx+20,g-150*z]],gas,12*z);
  const py=g+(port?170:150);col([[cx+150*z,g-120*z],[cx+230*z,g-120*z],[cx+230*z,py],[w+30,py]],gas,port?17:22);
  const fy=ty+(g-ty)*.84,fx=tx-(port?46:70);col([[sx+sw*.8,sy+sh-8],[sx+sw*.8,g-34],[fx,g-34],[fx,fy],[tx+10,fy]],O[2],12*z);
  col([[sx+sw*.3,sy+sh-8],[sx+sw*.3,g+74],[-20,g+74]],W[0],11*z);
  /* separator, cut open */
  for(const x of [sx+60,sx+sw-96]){P.fill(poly([[x,sy+sh-14],[x+36,sy+sh-14],[x+46,g],[x-10,g]]),K)}
  const V=cap(sx,sy,sw,sh);P.fill(V,gas);P.clip(V,()=>{const ol=sy+sh*.46,wl=sy+sh*.74,weir=sx+sw*.66;P.fill(rect(sx,ol,sw*.66,sh),O[2]);P.fill(rect(weir,sy+sh*.58,sw,sh),O[2]);P.shade(rect(sx,ol,sw,wl-ol),O[1],{l:[0,ol,0,wl]},[[0,.8],[1,0]],{bb:[sx,ol,sw*.66,wl-ol]});P.fill(rect(sx,wl,sw*.66,sh),W[0]);P.shade(rect(sx,wl,sw*.66,sh),W[1],{l:[0,wl,0,sy+sh]},[[0,0],[1,.9]],{bb:[sx,wl,sw*.66,sh]});P.fill(rect(weir-5,sy+sh*.455,10,sh),C.iron);
    for(let i=0;i<46;i++)P.fill(disc(sx+30+r()*sw*.56,ol+8+r()*(wl-ol)*1.5,1.6+r()*3.4),hex(r()<.5?W[2]:O[0],.8));for(let i=0;i<22;i++)P.fill(disc(sx+40+r()*sw*.4,ol-6-r()*44,1.5+r()*2.4),hex(O[2],.75));P.fill(rect(sx+34,sy+sh*.2,9,sh*.5),C.iron)});P.line(V,C.iron,11);P.line(cap(sx+6,sy+6,sw-12,sh-12),hex(C.paper,.35),2);
  /* compressor: driver, coupling, casing with its ribs */
  const c0=cx-70*z,cy=g-120*z;box(c0-10*z,g-34*z,330*z,34*z);P.fill(cap(c0+170*z,cy-46*z,128*z,96*z),K);for(let i=0;i<7;i++)box(c0+186*z+i*15*z,cy-46*z,4*z,96*z,hex(C.rim,.55));box(c0+138*z,cy-9*z,36*z,18*z);
  P.fill(disc(cx+30*z,cy,66*z),K);P.fill(disc(cx+30*z,cy,50*z),C.steel);for(let i=0;i<12;i++){const a=i/12*6.283;P.fill(poly([[Math.cos(a)*14,Math.sin(a)*14],[Math.cos(a+.28)*46,Math.sin(a+.28)*46],[Math.cos(a+.5)*46,Math.sin(a+.5)*46]].map(([u,v])=>[cx+30*z+u*z,cy+v*z])),C.iron)}P.fill(disc(cx+30*z,cy,14*z),C.steelL);
  box(c0+20*z,g-60*z,26*z,40*z);box(c0+140*z,g-76*z,22*z,60*z);box(c0+250*z,g-76*z,22*z,60*z);
  /* distillation column: hot and heavy at the foot, light at the top */
  const T=cap(tx,ty,tw,g-ty-14),th=g-ty;const F=['#ffd9a8','#ffb873',O[1],O[2],O[3],O[4]];P.fill(T,F[0]);P.clip(T,()=>{F.forEach((c,i)=>P.fill(rect(tx,ty+th*i/6,tw,th/6+2),c));for(let i=1;i<14;i++){const y=ty+th*i/14;P.fill(rect(tx+(i%2?0:tw*.2),y,tw*.8,5),C.iron);for(let k=0;k<7;k++)P.fill(disc(tx+14+r()*(tw-28),y+10+r()*th/18,1.6+r()*2.4),hex(C.paper,.7))}});P.line(T,C.iron,11);
  P.fill(poly([[tx+4,g-60],[tx+tw-4,g-60],[tx+tw+16,g],[tx-16,g]]),K);for(const y of [.25,.5,.75]){box(tx-24,ty+th*y,tw+48,6);for(let i=0;i<7;i++)box(tx-24+i*(tw+44)/6,ty+th*y-22,3,22);box(tx-24,ty+th*y-24,tw+48,3)}for(let y=ty+60;y<g-60;y+=16)box(tx-21,y,14,2.5);P.line(poly([[tx-22,ty+50],[tx-22,g-20]],false),K,3);P.line(poly([[tx-7,ty+50],[tx-7,g-20]],false),K,3);
  /* three products to three tanks */
  const tk=port?[]:[[1590,120,F[1],.14],[1700,96,O[2],.42],[1810,86,O[4],.7]];
  if(port)[[.14,F[1]],[.45,O[2]],[.76,O[4]]].forEach(([y,c])=>col([[tx+tw-4,ty+th*y],[w+30,ty+th*y]],c,9));
  else tk.forEach(([x,ww,c,y],i)=>{const hh=[190,160,130][i];col([[tx+tw-4,ty+th*y],[x+44,ty+th*y],[x+44,g-hh]],c,9)});
  if(!port)tk.forEach(([x,ww,c],i)=>{const hh=[190,160,130][i];box(x,g-hh,94,hh,C.steel);P.fill(rect(x+7,g-hh*.72,80,hh*.72-6),c);P.line(rect(x,g-hh,94,hh),C.iron,7);P.fill(poly([[x-4,g-hh],[x+47,g-hh-20],[x+98,g-hh]]),K)});
  /* arrows in the buried line */
  for(let x=cx+320*z;x<w-20;x+=port?100:150)P.fill(poly([[x,py-8],[x+22,py],[x,py+8]]),C.iron);
}};

/* Safety: an offshore platform with the barriers that keep oil where it belongs */
ART['hse']={dir:'heads',sizes:HS,boxes:{d:[1920,1360],p:[1080,1700]},q:.74,paint(P,C,{w,h,port,night}){const g=port?860:850,r=rng(67),K=C.rig,W=C.wet,D=DEEP(C),O=C.oil,so=C.soil,X=port?560:1400,z=port?.92:1.12,fl=h-(port?230:150);
  headSky(P,C,{w,h,g,port,night,r,sx:port?250:930,sea:1});
  const u=a=>X+a*z,v=b=>g-b*z,q=(a,c=K)=>P.fill(poly(a.map(([x,y])=>[u(x),v(y)])),c),l=(a,t,c=K)=>P.line(poly(a.map(([x,y])=>[u(x),v(y)]),false),c,t*z,'butt'),R=(x,y,a,b,c=K)=>P.fill(rect(u(x),v(y+b),a*z,b*z),c);
  /* sea, darker with depth */
  const sf=x=>g+wave(5)(x/90)*4,deep=night?mix(W[1],D[4],.6):mix(W[1],C.blue,.12);P.fill(between2(across(P,sf),across(P,x=>h)),W[0]);for(let i=1;i<5;i++){const f=roll(g+(fl-g)*i/5,12,300,90+i),p=between2(across(P,f),across(P,x=>h+10));P.fill(p,mix(W[0],deep,i/4));P.shade(p,mix(W[0],deep,(i-1)/4),{l:[0,g+(fl-g)*i/5-14,0,g+(fl-g)*i/5+70]},[[0,.8],[1,0]],{bb:[0,g+(fl-g)*i/5-20,w,120]})}
  for(let i=0;i<60;i++){const y=g+12+r()**2*110,x=r()*w,L=30+r()*120;P.line(poly([[x,y],[x+L,y]],false),hex(C.paper,.3*(1-(y-g)/140)),1.5+r()*2)}P.line(poly(across(P,sf),false),hex(C.paper,.8),3);
  const bed=roll(fl,9,260,96);P.fill(between2(across(P,bed),across(P,x=>h+10)),so[3]);P.shade(between2(across(P,bed),across(P,x=>h+10)),so[4],{l:[0,fl,0,h]},[[0,0],[1,.9]],{bb:[0,fl-14,w,h-fl+20]});gravel(P,C,fl+4,1,r);
  /* jacket legs with braces */
  const f0=(g-fl)/z;for(const [a,b] of [[-190,-255],[-65,-88],[65,88],[190,255]])l([[a,120],[b,f0]],15);
  const n=port?5:4,lx=(k,s)=>s*lerp(190,255,k),yy=k=>lerp(90,f0,k);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;l([[lx(a,-1),yy(a)],[lx(a,1),yy(a)]],7);l([[lx(a,-1),yy(a)],[lerp(65,88,b)*-1,yy(b)]],5);l([[lerp(65,88,a),yy(a)],[lx(b,1),yy(b)]],5);l([[-lerp(65,88,a),yy(a)],[lerp(65,88,b),yy(b)]],5)}
  /* conductors with oil rising inside, valves on the seabed */
  for(const a of [-26,0,26]){l([[a,130],[a,f0]],11,C.steel);l([[a,130],[a,f0]],5,O[2])}
  /* decks */
  R(-250,118,500,16);R(-235,206,470,12);R(-250,290,500,14);for(let x=-235;x<=235;x+=47)l([[x,130],[x,292]],5);for(let x=-235;x<235;x+=94)l([[x,134],[x+47,206],[x+94,134]],3);
  R(-225,134,120,52,K);R(-90,134,84,60);R(20,134,130,46);R(165,134,60,66);R(-215,218,90,60);R(-108,218,150,46);R(60,218,64,64);R(138,218,88,50);
  for(let i=0;i<6;i++)P.fill(rect(u(-210+i*17),v(172),9*z,14*z),C.glow);for(const x of [-60,80,185])P.fill(disc(u(x),v(246),13*z),hex(C.steel,.8));
  /* living quarters, helideck, derrick */
  R(-240,304,128,118);for(let j=0;j<4;j++)for(let i=0;i<6;i++)P.fill(rect(u(-230+i*19),v(410-j*27),11*z,12*z),r()<.75?C.glow:C.steel);R(-262,430,170,9);l([[-250,430],[-236,418]],4);
  l([[-20,304],[18,560]],6);l([[96,304],[58,560]],6);for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7,L=t=>lerp(-20,18,t),M=t=>lerp(96,58,t),y=t=>lerp(304,560,t);l([[L(a),y(a)],[M(b),y(b)]],2.6);l([[M(a),y(a)],[L(b),y(b)]],2.6);l([[L(b),y(b)],[M(b),y(b)]],2.6)}R(12,560,52,10);R(-34,300,144,16);
  /* crane with a hanging load */
  R(-96,304,26,70);R(-108,374,50,30);
  const bx=port?-292:-300;l([[-84,390],[bx,520]],7);l([[-84,404],[bx,520]],3);l([[-84,390],[-70,440],[bx,520]],2);l([[bx,520],[bx,372]],2.4);R(bx-22,336,44,34);l([[bx-20,370],[bx,390],[bx+20,370]],2);
  /* flare boom, with gas from the relief valve */
  l([[236,300],[338,470]],7);l([[250,290],[344,462]],3);for(let i=1;i<7;i++)l([[lerp(236,338,i/7),lerp(300,470,i/7)],[lerp(250,344,(i+.5)/7),lerp(290,462,(i+.5)/7)]],2.2);
  const fx=u(342),fy=v(474),fm=(s,c)=>{const p=new Path2D();p.moveTo(fx-9*s,fy);p.bezierCurveTo(fx-34*s,fy-40*s,fx+4*s,fy-62*s,fx+18*s,fy-112*s);p.bezierCurveTo(fx+44*s,fy-66*s,fx+36*s,fy-26*s,fx+9*s,fy);p.closePath();P.fill(p,c)};fm(z,night?'#f7c86a':'#f4b34c');fm(z*.55,'#fff3cf');
  if(night)for(const [a,b] of [[-20,304],[96,304],[-4,410],[80,410],[12,512],[64,512],[38,572],[-250,206],[-125,206],[0,206],[125,206],[245,206],[-250,296],[-125,296],[125,296],[245,296],[-250,126],[-125,126],[0,126],[125,126],[245,126],[port?-300:-292,522],[-190,455]]){P.fill(disc(u(a),v(b),9*z),hex(C.glow,.25));P.fill(disc(u(a),v(b),3.2*z),C.glow)}
  /* lifeboat */
  const lb=new Path2D();lb.ellipse(u(268),v(182),34*z,15*z,0,0,6.3);P.fill(lb,C.paper);P.line(lb,K,4);R(262,196,12,8);l([[250,206],[250,196]],3);l([[286,206],[286,196]],3);R(226,206,80,7);
  /* floating boom round a small spill */
  const ox=port?190:660,ow=port?150:250;const sp=new Path2D();sp.ellipse(ox,g+15,ow*.8,11,0,0,6.3);P.fill(sp,O[2]);const s2=new Path2D();s2.ellipse(ox-ow*.2,g+12,ow*.36,4.5,0,0,6.3);P.fill(s2,O[1]);
  for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,x=ox+Math.cos(a)*ow,y=g+15+Math.sin(a)*24;P.fill(disc(x,y,port?8:9.5),C.paper);P.line(disc(x,y,port?8:9.5),C.iron,2.2)}
}};

/* The index page: the path of a barrel, left to right, with one safety fence along all of it.
   Everything left of x 1000 stays below y 380 on the wide picture: the title is up there. */
ART['specialties']={dir:'heads',sizes:HS,boxes:{d:[1920,1360],p:[1080,1560]},q:.72,paint(P,C,{w,h,port,night}){const g=port?470:680,r=rng(71),D=DEEP(C),O=C.oil,SH=C.shale,so=C.soil;
  const X=port?{truck:26,rig:372,comp:560,prod:700,col:985,toe:250}:{truck:110,rig:620,comp:985,prod:1230,col:1640,toe:560},k=port?.62:1,u=port?1.1:1;
  headSky(P,C,{w,h,g,port,night,r,sx:port?640:1420});
  /* rock, with one sand full of oil in a gentle arch */
  const cx=port?480:930,sp=port?520:900,arch=(y,a)=>x=>y-a*Math.exp(-(((x-cx)/sp)**2)),bd=(f,s)=>{const n=roll(0,port?5:7,190,s);return x=>f(x)+n(x)};
  const y0=port?1140:1060,th=port?190:150,top=bd(arch(y0+110,110),4),bot=bd(arch(y0+110+th*.72,110-th*.28),5);
  beds(P,[[bd(x=>g,1),so[2],so[4],26,so[5]],[bd(arch(g+(y0-g)*.34+30,30),2),so[4],SH[3],26,so[5]],[bd(arch(g+(y0-g)*.66+70,60),3),SH[1],SH[3],30,SH[3]],[top,O[2],O[3],0,SH[3]],[bot,D[0],D[1],26,D[2]],[bd(x=>h-(port?130:70),6),D[1],D[2],14,D[2]]],80);
  const a=across(P,top),b=across(P,bot),res=between2(a,b),oy=y0+(port?172:142);
  P.clip(res,()=>{const wet=rect(0,oy,w,h-oy);P.fill(wet,C.wet[1]);
    for(let i=0;i<(port?1500:2300);i++){const x=r()*w,y=lerp(top(x),bot(x),r());P.fill(disc(x,y,1.4+r()*2.2),y>oy?hex(C.paper,.25+r()*.3):hex(r()<.6?O[0]:O[3],.3+r()*.4))}
    /* the simulation grid on the part being studied */
    const gx=port?[20,235]:[120,520],n=port?4:6;for(let i=0;i<=n;i++){const x=lerp(gx[0],gx[1],i/n);P.line(poly([[x,top(x)],[x+6,bot(x)]],false),hex(C.hole,.85),2.4)}
    for(let j=1;j<4;j++)P.line(poly(across(P,x=>lerp(top(x),bot(x),j/4),gx[0],gx[1]),false),hex(C.hole,.85),2.4)});
  P.line(poly(a,false),hex(SH[3],.9),3);
  gravel(P,C,g,port?.9:1,r);groundLine(P,C,g,night);
  /* 1: sound goes down from the truck and comes back to the geophones */
  const tx=X.truck+143*k;for(let i=1;i<6;i++){const R=(port?34:50)*i,q=new Path2D();q.arc(tx,g+8,R,Math.PI*.2,Math.PI*.8);P.line(q,hex(C.paper,.62-i*.09),3.2-i*.3)}
  vibro(P,C,X.truck,g+4,k);for(let x=X.truck+290*k;x<X.rig-(port?62:110);x+=port?24:36){P.fill(rect(x-4*u,g-9*u,8*u,9*u),C.rig);P.fill(poly([[x-2.5,g],[x+2.5,g],[x,g+13]]),C.rig)}
  /* wells: cement, steel, inside */
  const well=(p,c,z=1)=>{P.line(poly(p,false),C.cement,24*z,'butt');P.line(poly(p,false),C.steelD,16*z,'butt');P.line(poly(p,false),C.hole,11*z,'butt');if(c)P.line(poly(p,false),c,6*z,'butt')};
  /* 3: being drilled, cased part of the way, bit above the sand */
  const bit=top(X.rig)-(port?120:70);P.line(poly([[X.rig,g],[X.rig,bit]],false),C.hole,13,'butt');P.line(poly([[X.rig,g],[X.rig,bit-10]],false),C.steelL,4.5,'butt');well([[X.rig,g],[X.rig,lerp(g,bit,.45)]],C.steelL,.95);
  P.fill(poly([[X.rig-9,bit-16],[X.rig+9,bit-16],[X.rig+11,bit],[X.rig,bit+11],[X.rig-11,bit]]),O[1]);
  /* 4: a lined well turned along the sand and opened to it by fractures */
  const ly=(top(X.toe+100)+bot(X.toe+100))/2-(port?26:16),R=port?150:200,L=[[X.comp,g]];for(let i=0;i<=16;i++){const t=i/16*Math.PI/2;L.push([X.comp-R+R*Math.cos(t),ly-R+R*Math.sin(t)])}L.push([X.toe,ly]);
  const heel=X.comp-R-10;for(let i=0;i<4;i++){const x=lerp(X.toe+22,heel-24,i/3);for(const s of [-1,1])for(const d of [-12,0,12]){const l=(port?56:46)*(d?.7:1),q=[[x+d*.4,ly+s*8],[x+d*.9+(r()-.5)*9,ly+s*(8+l*.5)],[x+d*1.7+(r()-.5)*12,ly+s*(8+l)]];P.line(poly(q,false),C.hole,5);P.line(poly(q,false),O[0],2.6)}}
  well(L,O[1]);tree(P,C,X.comp,g,port?.66:.95);
  /* 5: pumped */
  const pb=(top(X.prod)+bot(X.prod))/2+8;well([[X.prod,g],[X.prod,pb]],O[1]);for(let y=top(X.prod)+22;y<pb-6;y+=18)for(const s of [-1,1])P.line(poly([[X.prod+s*11,y],[X.prod+s*26,y]],false),O[0],4);
  tree(P,C,X.prod,g,port?.24:.32);pumpjack(P,C,X.prod,g,port?.62:.92);
  /* 6: a buried line to the plant: column, tanks */
  const py=g+(port?52:62),cw=port?30:46,ch=port?270:430,Cx=X.col,ex=port?X.prod+30:X.prod+40;pipe(P,[[X.prod+10,g+22],[ex,g+22],[ex,py],[Cx-cw*.2,py],[Cx-cw*.2,g]],port?8:10,C,{body:O[1],lit:.3});
  const col=new Path2D();col.roundRect(Cx-cw,g-ch,2*cw,ch,[cw,cw,0,0]);P.fill(col,C.rig);const ci=new Path2D();ci.roundRect(Cx-cw+5,g-ch+5,2*cw-10,ch-30,[cw-5,cw-5,0,0]);
  P.clip(ci,()=>{[[0,'#ffd9a3'],[.3,'#ffb35c'],[.52,O[1]],[.76,O[2]],[.9,O[3]]].forEach(([t,c],i,A)=>P.fill(rect(Cx-cw,g-ch+ch*t,2*cw,ch),c));for(let y=g-ch+44;y<g-50;y+=port?30:38)P.line(poly((y/ (port?30:38)|0)%2?[[Cx-cw,y],[Cx+cw*.5,y]]:[[Cx-cw*.5,y],[Cx+cw,y]],false),C.rig,3)});
  for(const t of [.33,.68]){const y=g-ch*t;P.fill(rect(Cx-cw-12,y,2*cw+24,6),C.rig);P.fill(rect(Cx-cw-12,y-16,2*cw+24,2.5),C.rig);for(let x=-cw-12;x<=cw+10;x+=14)P.fill(rect(Cx+x,y-16,2.5,18),C.rig)}
  if(!port)for(const [x,H,c,t] of [[1735,.72,'#ffb35c',.62],[1826,.5,O[1],.46]]){const y=g-ch*t;pipe(P,[[Cx+cw,y],[x+36,y],[x+36,g-100]],6,C,{body:c,lit:.3})}
  if(!port)for(const [x,c,f] of [[1735,'#ffb35c',.7],[1826,O[1],.55]]){P.fill(rect(x-3,g-112,78,112),C.rig);P.fill(poly([[x-6,g-112],[x+36,g-130],[x+78,g-112]]),C.rig);P.fill(rect(x+4,g-104,64,98),C.steelD);P.fill(rect(x+4,g-6-98*f,64,98*f),c)}
  /* 3 again: the rig, in front of the plain */
  headRig(P,C,X.rig,g,port?.118:.142,night);
  /* 7: the fence */
  const fc=night?'#7f86ff':C.blue,fh=port?26:32;for(const y of [fh,fh*.55])P.line(poly(across(P,x=>g+9-y),false),fc,port?2.4:3.4);for(let x=6;x<w;x+=port?46:48){P.fill(rect(x-2,g+9-fh-5,port?3.5:5,fh+11),fc)}
}};
