/* The rock between the conductor and the reservoir, one frame to a casing string, stacked so each runs into the next. */
const DEEP=C=>C.hole==='#05060f'?['#2b1d3b','#372549','#1b1230','#4a3260','#130d24']:['#5c3b34','#714a3b','#452b2b','#8b5d47','#2f1f22'];
/* a bed following a sloping line: tilt in units across the frame */
function bed(P,y,amp,seed,tilt=0,len=460){return band(P,y,amp,seed,len).map(([x,v])=>[x,v+(x/P.w-.5)*tilt])}
/* fine laminae inside a clip */
function laminae(P,y0,y1,n,c,seed,tilt=0,a=.5){const r=rng(seed);for(let i=0;i<n;i++){const y=lerp(y0,y1,(i+r()*.8)/n),x=r()*P.w,L=P.w*(.15+r()*.5),k=tilt/P.w,q=new Path2D(),t=1.2+r()*3;q.moveTo(x-L/2,y-L/2*k);q.quadraticCurveTo(x,y-t,x+L/2,y+L/2*k);q.quadraticCurveTo(x,y+t,x-L/2,y-L/2*k);P.fill(q,hex(c,a*(.5+r()*.5)))}}

/* 130 to 700 m: groundwater. Blue sand bodies between sealing clays */
ART['s3-water']={sizes:LU,q:.72,paint(P,C,{w,h,port}){const W=C.wet,S=C.shale,s=C.soil;P.fill(rect(0,0,w,h),S[0]);
  const Y=port?[.07,.17,.26,.72,.8,.93]:[.08,.2,.3,.7,.79,.93];
  laminae(P,0,h*Y[0]+30,12,S[2],3,0,.8);
  const lay=(y,c,seed,amp=16)=>{const b=bed(P,h*y,amp,seed),p=under(P,b);P.fill(p,c);return [p,b]};
  let [a,ab]=lay(Y[0],W[1],101);P.shade(a,W[0],{l:[0,h*Y[0],0,h*Y[1]]},[[0,1],[1,.1]]);
  const r=rng(9);for(let i=0;i<(port?120:210);i++){const y=lerp(h*Y[0]+20,h*Y[1]+4,r()**.8),q=4+r()**2*15;stone(P,r()*w,y,q*1.3,q*.85,i+900,[W[2],W[0],s[2]][r()*3|0],W[1],C.paper,.1)}
  let [b]=lay(Y[1],s[3],102,20);P.shade(b,s[4],{l:[0,h*Y[1],0,h*Y[2]]},[[0,.2],[1,.9]]);laminae(P,h*Y[1]+14,h*Y[2],10,s[4],8,0,.6);
  /* the main aquifer: a deep calm body of water-filled sand; the words sit here */
  const [m,mb]=lay(Y[2],W[2],103,22);P.shade(m,W[0],{l:[0,h*Y[2],0,h*Y[3]]},[[0,.9],[.25,.12],[.7,.15],[1,1]]);P.line(poly(mb,false),C.blue,3);
  P.clip(m,()=>{for(let i=1;i<9;i++){const y=lerp(h*Y[2],h*Y[3],i/9),g=P.g;g.setLineDash([w*(.05+i%3*.06),w*.07,w*.015,w*.09]);P.line(poly(bed(P,y,12,120+i),false),hex(W[1],.6),2.2);g.setLineDash([])}});
  /* a second, coarser body, then the seal */
  const [d]=lay(Y[3],W[1],104,18);P.shade(d,W[0],{l:[0,h*Y[3],0,h*Y[4]]},[[0,.1],[1,.8]]);for(let i=0;i<(port?90:170);i++){const y=lerp(h*Y[3]+22,h*Y[4],r()),q=5+r()**2*19;stone(P,r()*w,y,q*1.3,q*.85,i+1300,[W[2],W[0],s[2],s[0]][r()*4|0],W[1],C.paper,.1)}
  const [e]=lay(Y[4],s[4],105,20);P.shade(e,S[0],{l:[0,h*Y[4],0,h*Y[5]]},[[0,.1],[1,1]]);laminae(P,h*Y[4]+12,h*Y[5],12,S[0],15,0,.7);
  const [z]=lay(Y[5],S[0],106,14);laminae(P,h*Y[5]+10,h,8,S[2],19,0,.8);
}};
/* 700 to 1900 m: weak shale, tilted and squeezed */
ART['s4-shale']={sizes:LU,q:.7,paint(P,C,{w,h,port}){const S=C.shale,D=DEEP(C),s=C.soil,T=port?110:210;P.fill(rect(0,0,w,h),S[0]);laminae(P,0,h*.1,12,S[2],4,0,.8);
  const L=[[.1,S[3],14],[.15,S[1],22],[.215,s[4],10],[.245,S[0],26],[.68,S[1],16],[.725,s[4],12],[.76,S[0],22],[.82,S[3],12],[.86,D[2],18],[.93,D[0],14]];
  L.forEach(([y,c,a],i)=>{const t=T*(i>7?(9.6-i)/2.6:1)*(i<1?.6:1),b=bed(P,h*y,a,200+i,t),p=under(P,b),n=(L[i+1]||[1.05])[0];P.fill(p,c);if(i<9)P.shade(p,S[2],{l:[0,h*y,0,h*n]},[[0,0],[1,c===S[0]?.55:.75]]);
    P.clip(p,()=>laminae(P,h*y-T*.3,h*n+T*.4,Math.max(5,(n-y)*46|0),c===S[2]?S[1]:mix(c,S[2],.6),230+i,t,.75));P.line(poly(b,false),hex(S[2],.9),2.6)});
  /* small faults: the beds step */
  for(const x of port?[.86]:[.2,.9]){const q=poly([[w*x,h*.08],[w*x+36,h*.55],[w*x+20,h*.9]],false);P.line(q,hex(S[2],.9),3.2)}
}};
/* 1900 to 3030 m: hard, warm, dark rock */
ART['s5-deep']={sizes:LU,q:.7,paint(P,C,{w,h,port}){const D=DEEP(C),S=C.shale;P.fill(rect(0,0,w,h),D[0]);
  const L=[[0,D[0],8],[.09,D[1],20],[.17,D[3],14],[.2,D[2],22],[.66,D[1],18],[.74,D[3],12],[.775,D[0],20],[.87,S[1],16],[.93,S[0],10]];
  L.forEach(([y,c,a],i)=>{const b=bed(P,h*y-(i?0:30),a,300+i,i<4?30:-24),p=under(P,b),n=(L[i+1]||[1.05])[0];P.fill(p,c);P.shade(p,D[4],{l:[0,h*y,0,h*n]},[[0,0],[1,i>6?.35:.7]]);
    P.clip(p,()=>{laminae(P,h*y,h*n+20,Math.max(4,(n-y)*34|0),mix(c,D[4],.55),330+i,0,.7);if(c===D[1]||c===D[3]){const r=rng(400+i);let x=-r()*100;while(x<w){x+=110+r()*300;P.line(poly([[x,h*y-20],[x+(r()-.5)*30,h*n+30]],false),hex(D[4],.55),2.2)}}});
    if(i)P.line(poly(b,false),hex(D[4],.85),2.6)});
  P.shade(rect(0,h*.9,w,h*.1),S[2],{l:[0,h*.9,0,h]},[[0,0],[1,.9]]);
}};
/* ledges close to the lens */
ART['s4-near']={sizes:LU,q:.72,paint(P,C,{w,h,port}){const S=C.shale;const led=(pts,sd)=>{const p=poly(pts);P.fill(p,S[2]);P.dry(p,S[1],{n:40,ang:.12,len:260,th:5,a:.8,seed:sd})};
  if(port){led([[1090,h*.02],[960,h*.045],[930,h*.08],[1090,h*.13]],5);led([[-10,h*.9],[70,h*.91],[110,h*.945],[-10,h*.98]],6)}
  else{led([[-10,h*.02],[210,h*.06],[250,h*.12],[90,h*.16],[-10,h*.19]],5);led([[1930,h*.72],[1800,h*.75],[1770,h*.82],[1840,h*.9],[1930,h*.92]],6)}}};
/* an ammonite */
ART['fossil']={sizes:{1:620},box:[300,300],q:.82,paint(P,C){const c=150,s=C.soil,turns=3.1,pt=(t,k)=>{const a=t*6.2832,r=7*Math.exp(t*.92)*k;return [c-8+Math.cos(a)*r,c+4+Math.sin(a)*r]};
  const o=[],n=[];for(let i=0;i<=220;i++){const t=i/220*turns;o.push(pt(t,1));n.push(pt(t,.44))}
  const sh=poly([...o,...n.slice().reverse()]);P.fill(sh,s[2]);P.fill(disc(c-8,c+4,9),s[2]);P.shade(sh,s[3],{l:[60,50,250,260]},[[0,0],[.5,.25],[1,1]]);P.shade(sh,C.paper,{l:[40,40,150,150]},[[0,.9],[1,0]]);
  for(let i=6;i<turns*26;i++){const t=i/26,a=pt(t,.97),b=pt(t+.035,.72),d=pt(t+.012,.47);P.line(poly(curve([a,b,d],6),false),hex(s[4],.85),1+t*.95)}
  P.line(poly(n,false),s[4],2.6);P.line(poly(o,false),s[4],2.6)}};
/* gamma ray and resistivity, drawn as the bit passes */
ART['log']={sizes:{1:640},box:[300,1080],q:.86,paint(P,C){const n=d=>Math.sin(d/37)*.5+Math.sin(d/11+1.3)*.3+Math.sin(d/5.3+.4)*.2,A=[],B=[];
  for(let y=0;y<=1080;y+=3){const d=1900+y*1.02,sand=y>795&&y<850||y>95&&y<215;A.push([18+((sand?38:86)+n(d)*(sand?9:22))/150*120,y]);B.push([170+(sand?.62:.3)*112+n(d*1.31+40)*20,y])}
  for(const x of [10,150,290])P.line(poly([[x,0],[x,1080]],false),hex(C.sun,.45),1.4);
  P.line(poly(A,false),C.sun,3.4);P.line(poly(B,false),C.wet[2],3.4)}};
/* deeper strings, each at its own drawing scale (units to an inch) */
ART['cas20']={sizes:{1:760},box:[420,1600],q:.78,paint(P,C){string(P,C,{cx:210,hole:364,od:280,wall:14,shoe:1540,seed:14})}};
ART['cas13']={sizes:{1:720},box:[370,1700],q:.78,paint(P,C){string(P,C,{cx:185,hole:315,od:241,wall:13,shoe:1640,seed:24})}};
ART['cas9']={sizes:{1:700},box:[350,2000],q:.76,paint(P,C){string(P,C,{cx:175,hole:294,od:231,wall:14,shoe:1940,seed:34})}};
