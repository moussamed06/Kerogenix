/* The rig, drawn in proportion: 31 units to a metre. Mast above the drill floor, substructure and site below it, and the
   floor itself in plan, so the camera can tip from the side view to straight down. */
const seg=(P,a,c,w,cap='butt')=>P.line(poly(a,false),c,w,cap);
ART['rig-mast']={sizes:{1:1300},box:[900,1560],q:.86,paint(P,C,{night}){
  const cx=450,by=1560,ty=128,hb=196,ht=40,X=(y,k=1)=>lerp(ht,hb,(y-ty)/(by-ty))*k;
  const lv=[by];for(let y=by,s=212;y-s>ty+30;s*=.915){y-=s;lv.push(y)}lv.push(ty);
  /* far face, lighter */
  const face=(k,c,wl,wg,wd,dx)=>{for(const s of [-1,1])seg(P,[[cx+dx+s*X(by,k),by],[cx+dx+s*X(ty,k),ty]],c,wl);
    for(let i=0;i<lv.length-1;i++){const a=lv[i],b=lv[i+1],A=X(a,k),B=X(b,k),m=(a+b)/2,M=X(m,k);
      seg(P,[[cx+dx-B,b],[cx+dx+B,b]],c,wg);
      if(i===0){seg(P,[[cx+dx-A,a],[cx+dx-B*.02,b]],c,wd*1.3);seg(P,[[cx+dx+A,a],[cx+dx+B*.02,b]],c,wd*1.3)} /* V-door kept open at the floor */
      else{seg(P,[[cx+dx-A,a],[cx+dx+B,b]],c,wd);seg(P,[[cx+dx+A,a],[cx+dx-B,b]],c,wd);seg(P,[[cx+dx-M,m],[cx+dx+M,m]],c,wd*.55)}}};
  face(.8,C.rigB,8,4.5,3,10);
  /* racked stands of drill pipe, leaning on the monkeyboard */
  const mb=lv[4]+20;for(let i=0;i<11;i++)seg(P,[[cx-150+i*9.5,by],[cx-112+i*6.6,mb-46]],i%3?C.rig:C.rigB,4.4);
  /* fast line, drilling lines, crown, travelling block, top drive, pipe */
  for(let i=0;i<8;i++)seg(P,[[cx-21+i*6,ty+4],[cx-15+i*4.3,610]],C.rig,1.7);
  seg(P,[[cx+30,ty+4],[cx+112,by-60]],C.rig,1.8);seg(P,[[cx-30,ty+4],[cx-128,by]],C.rig,1.4);
  P.fill(poly([[cx-24,604],[cx+24,604],[cx+30,640],[cx+24,706],[cx-24,706],[cx-30,640]]),C.rig);for(const y of [634,664])P.line(disc(cx,y,9),hex(C.rim,.55),1.6);
  P.fill(rect(cx-9,704,18,26),C.rig);P.line(disc(cx,744,15),C.rig,9);
  P.fill(rect(cx-27,764,54,96),C.rig);P.fill(rect(cx-36,782,72,40),C.rig);P.fill(rect(cx-20,772,8,80),hex(C.rim,.6));P.fill(poly([[cx-16,860],[cx+16,860],[cx+8,896],[cx-8,896]]),C.rig);
  seg(P,[[cx,890],[cx,by]],C.rig,10);seg(P,[[cx-3,896],[cx-3,by]],hex(C.rim,.5),1.8);for(const y of [1012,1290])P.fill(rect(cx-8,y,16,34),C.rig);
  { const p=new Path2D();p.moveTo(cx+28,784);p.bezierCurveTo(cx+110,820,cx+86,1040,cx+X(1120)-8,1010);P.line(p,C.rig,5) } /* rotary hose to the standpipe */
  seg(P,[[cx+X(1010)-12,1010],[cx+X(by)-14,by]],C.rig,5);
  face(1,C.rig,15,8,5,0);
  /* sunlit edge on the legs */
  for(const s of [-1,1])seg(P,[[cx+s*(X(by)-6),by],[cx+s*(X(ty)-5),ty]],hex(C.rim,.75),2);
  /* monkeyboard and its rail */
  P.fill(rect(cx-150,mb,196,9),C.rig);for(let i=0;i<8;i++)P.fill(rect(cx-150+i*14,mb-34,2.6,36),C.rig);P.fill(rect(cx-150,mb-36,104,3.4),C.rig);
  P.fill(poly([[cx-150,mb+9],[cx-X(mb)-4,mb+9],[cx-X(mb+56)-4,mb+56]]),C.rig);
  person(P,cx-92,mb,.92,C.rig);
  /* crown: water table, sheaves, rail, light */
  P.fill(rect(cx-66,ty-10,132,17),C.rig);for(let i=0;i<9;i++)P.fill(rect(cx-64+i*15.6,ty-44,2.6,36),C.rig);P.fill(rect(cx-64,ty-46,128,3.4),C.rig);
  for(const d of [-17,0,17]){P.fill(disc(cx+d,ty-20,15),C.rig);P.line(disc(cx+d,ty-20,8),hex(C.rim,.55),1.6)}
  P.fill(poly([[cx-44,ty-44],[cx-38,ty-44],[cx-2,ty-104],[cx-7,ty-106]]),C.rig);P.fill(poly([[cx+44,ty-44],[cx+38,ty-44],[cx+2,ty-104],[cx+7,ty-106]]),C.rig);P.fill(rect(cx-12,ty-108,24,8),C.rig);P.fill(rect(cx-1.6,ty-128,3.2,24),C.rig);
  if(night){P.fill(disc(cx,ty-128+8,5),C.paper);for(const y of lv.slice(2,-1))for(const s of [-1,1]){P.fill(disc(cx+s*X(y),y,5.5),C.paper);P.shade(disc(cx+s*X(y),y,34),C.paper,{r:[cx+s*X(y),y,5,34]},[[0,.55],[1,0]],{bb:[cx+s*X(y)-36,y-36,72,72]})}}
  /* doghouse and drawworks house on the floor */
  P.fill(poly([[62,1392],[214,1380],[214,by],[70,by],[70,1396]]),C.rig);P.fill(rect(88,1420,46,38),night?C.paper:C.rim);P.fill(rect(109,1420,4,38),C.rig);P.fill(rect(150,1424,40,by-1424),C.rigB);P.fill(rect(158,1434,24,30),night?C.paper:C.rim);
  P.fill(poly([[668,1452],[838,1462],[838,1470],[828,1470],[828,by],[676,by],[676,1462]]),C.rig);for(let i=0;i<5;i++)P.fill(rect(692+i*26,1484,16,4),C.rigB),P.fill(rect(692+i*26,1494,16,4),C.rigB);
  for(let x=222;x<676;x+=32)if(x<cx-70||x>cx+64)P.fill(rect(x,by-36,3,36),C.rig);P.fill(rect(214,by-37,166,3.4),C.rig);P.fill(rect(516,by-37,160,3.4),C.rig);
  person(P,cx-44,by,1,C.rig);person(P,cx+52,by,.98,C.rig,1);
}};
function person(P,x,y,k,c,arm=0){const g=P.g;g.save();g.translate(x,y);g.scale(k,k);P.fill(poly([[-8,0],[-3,0],[0,-24],[3,0],[8,0],[7,-28],[-7,-28]]),c);P.fill(poly([[-9,-26],[9,-26],[10,-46],[5,-49],[-5,-49],[-10,-46]]),c);P.fill(disc(0,-53,5),c);P.fill(poly([[-8,-54],[8,-54],[6,-59],[-5,-60]]),c);
  P.line(poly(arm?[[-8,-44],[-22,-36],[-34,-40]]:[[8,-44],[22,-38],[32,-44]],false),c,4);g.restore()}
ART['rig-base']={sizes:{1:2600},box:[2300,430],q:.86,paint(P,C,{night}){
  const cx=1150,gy=372;
  /* shadow pooled on the sand */
  const sp=new Path2D();sp.ellipse(cx,gy+14,1090,34,0,0,7);P.shade(sp,C.rig,{l:[0,gy-10,0,gy+48]},[[0,.75],[1,.2]]);
  /* substructure */
  const box=(k,c,w,dx)=>{for(const x of [-262,-96,96,262])P.fill(rect(cx+dx+x*k-w,20,w*2,gy-20),c);for(const s of [-1,1]){seg(P,[[cx+dx+s*262*k,gy-8],[cx+dx+s*96*k,40]],c,w*.8);seg(P,[[cx+dx+s*96*k,gy-8],[cx+dx+s*262*k,40]],c,w*.8)}};
  box(.86,C.rigB,6,8);
  /* wellhead and blowout preventer stack under the rotary: annular on top, then pipe, blind and shear rams */
  const f=(y,w,h,c=C.rig)=>P.fill(rect(cx-w,y,w*2,h),c);f(28,13,44);f(70,32,8);
  {const p=new Path2D();p.moveTo(cx-30,78);p.bezierCurveTo(cx-54,88,cx-54,126,cx-34,136);p.lineTo(cx+34,136);p.bezierCurveTo(cx+54,126,cx+54,88,cx+30,78);P.fill(p,C.rig)}
  f(136,40,8);for(const y of [150,196,242]){f(y,27,38);f(y+7,66,24);f(y+11,76,16);f(y+38,38,8);P.fill(rect(cx-62,y+13,124,3),hex(C.rim,.5))}
  f(288,22,34);f(300,58,12);P.fill(disc(cx-64,306,10),C.rig);P.fill(disc(cx+64,306,10),C.rig);f(322,40,10);f(332,28,gy-332);
  box(1,C.rig,8,0);
  /* floor beam */
  P.fill(rect(cx-300,0,600,26),C.rig);P.fill(rect(cx-300,3,600,3),C.rim);P.fill(rect(cx-300,18,600,2.4),C.rigB);
  /* stairs left, ramp and catwalk right */
  P.fill(poly([[cx-300,12],[cx-300,30],[cx-560,gy],[cx-588,gy]]),C.rig);for(let i=0;i<9;i++){const t=(i+.5)/9,x=lerp(cx-300,cx-574,t),y=lerp(12,gy,t);P.fill(rect(x-2,y-34,3,36),C.rig)}seg(P,[[cx-300,-24],[cx-574,gy-36]],C.rig,3.4);
  P.fill(poly([[cx+296,8],[cx+296,34],[cx+560,250],[cx+580,238]]),C.rig);P.fill(rect(cx+552,232,470,18),C.rig);P.fill(rect(cx+552,234,470,2.6),C.rim);
  for(const x of [570,700,830,960,1004])P.fill(rect(cx+x,246,9,gy-246),C.rig);
  seg(P,[[cx+330,46],[cx+566,236]],C.steelL,7); /* a joint of pipe coming up the ramp */
  /* pipe racks: ends of the casing to run, biggest at the bottom */
  const rk=(x,y,n,r)=>{for(let j=0;j<3;j++)for(let i=0;i<n-j;i++){const X=x+i*r*2.1+j*r*1.05,Y=y-r-j*r*1.82;P.fill(disc(X,Y,r),C.rig);P.fill(disc(X,Y,r*.62),C.rigB);P.fill(disc(X-r*.1,Y+r*.1,r*.5),C.rig)}};rk(cx+650,gy,7,21);
  for(let i=0;i<9;i++)P.fill(rect(cx+590,216-i*0,360,0),C.rig);for(let i=0;i<4;i++)P.fill(rect(cx+600,222-i*8,330,6),i%2?C.rigB:C.rig);
  /* mud system: suction tank, shaker, degasser, walkway */
  const tk=(x,w,y)=>{P.fill(rect(x,y,w,gy-y-6),C.rig);for(let i=14;i<w-8;i+=22)P.fill(rect(x+i,y+14,4,gy-y-34),C.rigB);P.fill(rect(x,y+3,w,2.6),hex(C.rim,.8));for(let i=0;i<=w;i+=w/6)P.fill(rect(x+i-1.4,y-34,3,34),C.rig);P.fill(rect(x,y-36,w,3.4),C.rig);P.fill(rect(x,y-20,w,2.2),C.rig)};
  tk(96,230,268);tk(338,210,268);P.fill(poly([[356,268],[372,206],[452,198],[470,268]]),C.rig);P.fill(rect(380,214,64,5),C.rim);P.fill(rect(498,150,30,118),C.rig);P.fill(disc(513,150,15),C.rig);seg(P,[[513,140],[513,112],[600,112],[600,170],[cx-60,170]],C.rig,7);
  P.fill(rect(120,222,44,46),C.rig);P.fill(poly([[126,222],[158,222],[150,204],[134,204]]),C.rig);
  /* silos and a pickup */
  for(const x of [18,58]){P.fill(rect(x,190,32,120),C.rig);P.fill(poly([[x,310],[x+32,310],[x+20,340],[x+12,340]]),C.rig);P.fill(disc(x+16,192,16),C.rig);for(const d of [2,28])P.fill(rect(x+d-1,320,3,gy-320),C.rig);P.fill(rect(x+5,196,3,106),hex(C.rim,.6))}
  {const x=2060,y=gy;P.fill(poly([[x,y-14],[x,y-40],[x+60,y-42],[x+74,y-68],[x+116,y-68],[x+130,y-42],[x+160,y-36],[x+162,y-14]]),C.rig);P.fill(poly([[x+82,y-62],[x+112,y-62],[x+122,y-44],[x+74,y-44]]),night?C.steel:C.rim);P.fill(rect(x+96,y-62,3.4,20),C.rig);for(const d of [30,130]){P.fill(disc(x+d,y-10,14),C.rig);P.fill(disc(x+d,y-10,6),C.rigB)}}
  person(P,1990,gy,1,C.rig,1);person(P,cx-430,gy,1,C.rig);
  if(night)for(const [x,y] of [[cx-280,40],[cx+280,40],[340,232],[cx+1000,214],[110,236]]){P.fill(disc(x,y,5),C.paper);P.shade(disc(x,y,70),C.paper,{r:[x,y,5,70]},[[0,.6],[1,0]],{bb:[x-72,Math.max(0,y-72),144,144]})}
}};
/* drill floor in plan: 640 x 560 units */
ART['deck']={sizes:{1:1900},box:[640,560],q:.6,paint(P,C,{w,h,night}){
  const cx=320,cy=280,all=rect(0,0,w,h);P.fill(all,C.deck[0]);
  const cols=[0,92,206,434,548,640],rows=[0,96,166,394,464,560],r=rng(5);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x=cols[i],y=rows[j],W=cols[i+1]-x,H=rows[j+1]-y,q=rect(x+1.2,y+1.2,W-2.4,H-2.4);P.fill(q,C.deck[(i*2+j*3+(r()*2|0))%2]);P.shade(q,C.deck[2],{l:[x,y,x+W,y+H]},[[0,0],[1,.7]],{bb:[x,y,W,H]});
    P.clip(q,g=>{g.strokeStyle=hex(C.deck[2],.55);g.lineWidth=1.3;for(let a=x+6;a<x+W;a+=9)for(let b=y+6;b<y+H;b+=9){const k=((a+b)/9|0)%2?1:-1;g.beginPath();g.moveTo(a-2.4,b-2.4*k);g.lineTo(a+2.4,b+2.4*k);g.stroke()}});
    for(const a of [x+7,x+W-7])for(const b of [y+7,y+H-7])P.fill(disc(a,b,1.7),C.dk)}
  P.shade(all,C.dk,{r:[cx,cy,170,430]},[[0,0],[1,.75]]);
  /* derrick feet */
  for(const [x,y] of [[124,84],[516,84],[124,476],[516,476]]){P.fill(rect(x-22,y-22,44,44),C.dk);P.fill(rect(x-17,y-17,34,34),C.rigB);P.fill(rect(x-13,y-2.5,26,5),C.dk);P.fill(rect(x-2.5,y-13,5,26),C.dk)}
  /* drawworks at the back: drum wrapped with drill line, brake bands */
  P.fill(rect(214,6,212,74),C.dk);P.fill(rect(238,16,164,46),C.steelD);for(let x=242;x<400;x+=5)P.fill(rect(x,18,2.6,42),C.steel);for(const x of [222,404]){P.fill(rect(x,10,16,58),C.rigB);P.fill(rect(x+3,10,3,58),C.steel)}
  /* racked stands, box ends up */
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){const x=52+i*11.5,y=232+j*24;P.fill(disc(x+1.4,y+1.8,4.8),C.dk);P.fill(disc(x,y,4.8),C.steel);P.fill(disc(x,y,2.4),C.dk)}
  /* driller's console, mousehole and rathole */
  P.fill(rect(530,206,76,96),C.dk);P.fill(rect(536,212,64,84),C.rigB);for(const [x,y,q] of [[552,230,9],[580,230,9],[566,258,12]]){P.fill(disc(x,y,q),C.paper);P.line(poly([[x,y],[x+q*.6,y-q*.5]],false),C.dk,1.4)}
  for(const [x,y,q] of [[430,424,12],[228,430,13]]){P.fill(disc(x,y,q+4),C.steelD);P.fill(disc(x,y,q),C.hole)}
}};
/* rotary table in plan; the opening is real transparency. Box 400, opening radius 74 */
ART['table']={sizes:{1:1800},box:[400,400],q:.7,paint(P,C,{night}){
  const c=200,ring=(a,b)=>{const p=new Path2D();p.arc(c,c,b,0,2*Math.PI);p.arc(c,c,a,0,2*Math.PI,true);return p},H=74;
  P.fill(ring(H,196),C.dk);P.fill(ring(H,190),C.steelD);P.shade(ring(150,190),C.iron,{l:[60,60,340,340]},[[0,0],[1,.95]]);P.shade(ring(150,190),C.steel,{l:[70,70,230,230]},[[0,.8],[1,0]]);
  for(let i=0;i<24;i++){const a=i/24*6.2832,x=c+Math.cos(a)*172,y=c+Math.sin(a)*172;P.fill(disc(x+1,y+1.4,6),C.iron);P.fill(disc(x,y,5.4),C.steel);P.fill(disc(x-1,y-1,2.6),C.steelL)}
  P.fill(ring(H,152),C.iron);P.fill(ring(H,147),C.steel);P.shade(ring(H,147),C.steelD,{l:[90,90,320,320]},[[0,0],[.45,.25],[1,1]]);P.shade(ring(H,147),C.steelL,{l:[90,80,200,220]},[[0,.9],[1,0]]);
  /* turned rings and tread */
  for(const r of [141,134,127])P.line(disc(c,c,r),hex(C.iron,.45),1.2);
  for(let i=0;i<72;i++){const a=i/72*6.2832,q=[[118,-.012],[126,-.012],[126,.012],[118,.012]].map(([r,d])=>[c+Math.cos(a+d)*r,c+Math.sin(a+d)*r]);P.fill(poly(q),hex(C.iron,.4))}
  /* master bushing: split in two, four drive-pin holes, square recess corners */
  P.fill(ring(H,112),C.iron);P.fill(ring(H,109),C.steelD);P.shade(ring(H,109),C.steel,{l:[110,110,260,270]},[[0,1],[1,0]]);
  for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,x=c+Math.cos(a)*98,y=c+Math.sin(a)*98;P.fill(disc(x,y,8.6),C.iron);P.fill(disc(x+1,y+1,6.4),C.hole)}
  P.fill(rect(c-2,c-111,4,111-H),C.iron);P.fill(rect(c-2,c+H,4,111-H),C.iron);
  /* bevel down into the hole */
  P.fill(ring(H,88),C.iron);P.shade(ring(H,88),C.steelL,{l:[250,260,140,130]},[[0,.9],[.5,.1],[1,0]]);P.fill(ring(H,77),C.hole);
}};
/* looking down the conductor: wall rings closing toward an opening of radius 92 in a 500 box */
ART['bore']={sizes:{1:1800},box:[500,500],q:.8,paint(P,C,{night}){
  const c=250,ring=(a,b)=>{const p=new Path2D();p.arc(c,c,b,0,2*Math.PI);p.arc(c,c,a,0,2*Math.PI,true);return p};const R=[248,218,190,166,145,127,112,100,92];
  for(let i=0;i<8;i++){const a=R[i+1],b=R[i],t=i/7,base=mix(C.steelD,C.hole,1-(.25+t*.75));P.fill(ring(R[8],b),base);P.shade(ring(a,b),C.steel,{l:[c-b,c-b,c+b*.3,c+b*.3]},[[0,.4+t*.55],[1,0]]);P.shade(ring(a,b),C.hole,{r:[c,c,a,b]},[[0,0],[1,.7]]);
    P.line(disc(c,c,a+1),hex(C.hole,.9),2.4-t);P.line(disc(c,c,a-.5),hex(C.steelL,.2+t*.35),1.2);
    for(let k=0;k<14;k++){const an=k/14*6.283+i*.22,q=[[a,-.006],[b,-.005],[b,.005],[a,.006]].map(([r,d])=>[c+Math.cos(an+d)*r,c+Math.sin(an+d)*r]);if(i%2)P.fill(poly(q),hex(C.hole,.35))}}
}};
