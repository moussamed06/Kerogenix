/* The rig as a real solid thing: a small model in rig units (31 to a metre), drawn in true perspective on two canvases,
   one under the painted drill floor and one over it. draw() is a pure function of the camera, so it plays backwards.
   x to the right, y up from the drill floor, z toward the first camera. */
(function(){
'use strict';
var INK={day:{rig:[25,21,23],rigB:[116,90,84],rim:'#f3d9b4',win:'#f3d9b4',steel:'#b9b2a8',top:[104,82,76],side:[52,42,42],pad:['#c99b74','#b98863','#93694f'],line:'rgba(120,82,62,.42)',shade:'#8a6351'},
 night:{rig:[4,5,12],rigB:[40,46,94],rim:'#a9b0dc',win:'#f2eee4',steel:'#8f96b8',top:[44,50,98],side:[17,20,46],pad:['#454d85','#39406f','#262c57'],line:'rgba(22,26,62,.5)',shade:'#1f244c'}};
var i,j,t,x,r,yy,G=-372,B=[],F=[],SH=[],RIP=[],lerp=function(a,b,t){return a+(b-a)*t};
/* parts: bars and plates; o.r a lit edge, o.c a fixed colour, o.p marks the drill string */
var bar=function(L,a,b,w,o){L.push({a:a,b:b,w:w,o:o||{}})},plate=function(L,pts,o){L.push({p:pts,o:o||{}})},lamp=function(L,p,r){L.push({l:p,r:r,o:{}})};
var block=function(L,x0,x1,y0,y1,z0,z1,o){o=o||{};var v=function(a,b,c,d,n,k){plate(L,[a,b,c,d],{n:n,k:k,rim:o.rim&&k==='top'})};
 v([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],'top');v([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],'front');
 v([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],'side');v([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0],'side')};
/* mast: four legs, girts and cross braces on every side; the front is open at the floor, as a V-door is */
var TOP=1432,hw=function(y){return lerp(245,40,y/TOP)},LV=[0];
for(var y=0,s=212;y+s<TOP-30;s*=.915){y+=s;LV.push(y)}LV.push(TOP);
var face=function(f,front){var n=LV.length-1;for(var i=0;i<n;i++){var a=LV[i],b=LV[i+1],A=hw(a),C=hw(b),m=(a+b)/2,M=hw(m),P=function(u,h,y){return f(u*h,h,y)};
  if(front&&i<4){if(i===3){bar(F,P(-1,C,b),P(1,C,b),10);bar(F,P(-1,A,a),P(-.45,C,b),6);bar(F,P(1,A,a),P(.45,C,b),6)}continue}
  bar(F,P(-1,C,b),P(1,C,b),8);bar(F,P(-1,A,a),P(1,C,b),5);bar(F,P(1,A,a),P(-1,C,b),5);if(i<7)bar(F,P(-1,M,m),P(1,M,m),3)}};
face(function(u,h,y){return [u,y,-h]});face(function(u,h,y){return [-h,y,u]});face(function(u,h,y){return [h,y,u]});face(function(u,h,y){return [u,y,h]},true);
[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(q){for(var i=0;i<LV.length-1;i++){var a=LV[i],b=LV[i+1];bar(F,[q[0]*hw(a),a,q[1]*hw(a)],[q[0]*hw(b),b,q[1]*hw(b)],15,{r:1});if(i>0&&i<LV.length-2)lamp(F,[q[0]*hw(b),b,q[1]*hw(b)],q[1]>0?36:22)}});
/* stands of pipe racked on the floor, leaning on the monkeyboard */
for(var j=0;j<3;j++)for(i=0;i<6;i++)bar(F,[-335+i*14.4,0,-60+j*48],[-118+i*7,872,-26+j*22],4.6,{r:i%3===0});
block(F,-165,60,862,872,-96,96);for(i=0;i<8;i++)bar(F,[-165+i*15,872,96],[-165+i*15,908,96],2.6);bar(F,[-165,908,96],[-55,908,96],3.4);bar(F,[-165,908,-96],[-165,908,96],3.4);
/* crown, drilling line, travelling block, top drive, and the string below it */
block(F,-68,68,TOP-6,TOP+12,-60,60,{rim:1});for(i=0;i<9;i++)[-60,60].forEach(function(z){bar(F,[-66+i*16.5,TOP+12,z],[-66+i*16.5,TOP+46,z],2.6)});[-60,60].forEach(function(z){bar(F,[-66,TOP+47,z],[66,TOP+47,z],3.4)});
[-17,0,17].forEach(function(x){bar(F,[x-13,TOP+26,0],[x+13,TOP+26,0],30)});bar(F,[-44,TOP+46,0],[0,TOP+108,0],6);bar(F,[44,TOP+46,0],[0,TOP+108,0],6);bar(F,[-12,TOP+108,0],[12,TOP+108,0],8);bar(F,[0,TOP+108,0],[0,TOP+130,0],3.4);lamp(F,[0,TOP+126,0],30);
for(i=0;i<8;i++)bar(F,[-21+i*6,TOP,i%2?8:-8],[-15+i*4.3,956,0],1.8);bar(F,[30,TOP,-20],[130,60,-250],2);
block(F,-28,28,856,956,-15,15);bar(F,[0,856,0],[0,800,0],14);block(F,-32,32,704,796,-26,26);bar(F,[0,704,0],[0,664,0],20);
bar(F,[0,0,0],[0,690,0],11,{r:1,s:1});bar(F,[0,236,0],[0,270,0],17,{s:1});bar(F,[0,514,0],[0,548,0],17,{s:1});
[[30,780],[92,690],[104,600],[86,540],[126,560]].reduce(function(a,b){bar(F,[a[0],a[1],-14],[b[0],b[1],-14],5);return b});bar(F,[126,560,-60],[228,0,-190],5);
/* on the floor: doghouse and drawworks house, rails round the edge */
block(F,-392,-262,0,166,-338,-196,{rim:1});plate(F,[[-376,96,-195],[-332,96,-195],[-332,134,-195],[-376,134,-195]],{n:[0,0,1],k:'win'});plate(F,[[-316,0,-195],[-278,0,-195],[-278,134,-195],[-316,134,-195]],{n:[0,0,1],k:'side'});plate(F,[[-308,86,-194],[-286,86,-194],[-286,122,-194],[-308,122,-194]],{n:[0,0,1],k:'win'});
block(F,262,392,0,96,-338,-150,{rim:1});for(i=0;i<4;i++)plate(F,[[276+i*28,54,-149],[294+i*28,54,-149],[294+i*28,70,-149],[276+i*28,70,-149]],{n:[0,0,1],k:'side'});
var rail=function(a,b,n){for(var i=0;i<=n;i++){var x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n);bar(F,[x,0,z],[x,38,z],3)}[38,20].forEach(function(h){bar(F,[a[0],h,a[1]],[b[0],h,b[1]],h>30?3.6:2)})};
rail([-396,346],[-96,346],8);rail([96,346],[396,346],8);rail([-396,-186],[-396,130],7);rail([-396,230],[-396,346],3);rail([396,-140],[396,346],10);rail([-250,-346],[250,-346],10);

/* under the floor: girders, columns, bracing, and the wellhead with its preventers */
plate(B,[[-400,-32,350],[400,-32,350],[400,0,350],[-400,0,350]],{n:[0,0,1],k:'front',rim:1});plate(B,[[-400,-32,-350],[-400,-32,350],[-400,0,350],[-400,0,-350]],{n:[-1,0,0],k:'side'});plate(B,[[400,-32,-350],[400,-32,350],[400,0,350],[400,0,-350]],{n:[1,0,0],k:'side'});
[-300,0,300].forEach(function(z){[-352,-120,120,352].forEach(function(x){if(z||Math.abs(x)>200)bar(B,[x,G,z],[x,-20,z],15,{r:z>0})});if(z)[-1,1].forEach(function(q){bar(B,[q*352,G+8,z],[q*120,-40,z],7);bar(B,[q*120,G+8,z],[q*352,-40,z],7)})});
[-352,352].forEach(function(x){[-300,0].forEach(function(z){bar(B,[x,G+8,z],[x,-40,z+300],6);bar(B,[x,-40,z],[x,G+8,z+300],6)});bar(B,[x,G+10,-300],[x,G+10,300],9)});
[[28,72,26],[70,78,64],[78,136,92],[136,144,80],[150,188,54],[157,181,132],[161,177,152],[188,192,76],[196,234,54],[203,227,132],[207,223,152],[234,238,76],[242,280,54],[249,273,132],[253,269,152],[280,284,76],[288,322,44],[300,312,120],[322,332,80],[332,372,56]].forEach(function(q){bar(B,[0,-q[1],0],[0,-q[0],0],q[2],{r:q[2]>120})});
bar(B,[-60,-170,0],[-550,-170,0],7);bar(B,[-550,-170,0],[-550,-112,0],7);bar(B,[-550,-112,0],[-637,-112,0],7);
/* stairs, pipe ramp and catwalk */
[150,206].forEach(function(z){bar(B,[-400,-14,z],[-572,G,z],11);bar(B,[-400,28,z],[-572,G+40,z],3.4);for(var i=0;i<8;i++){var t=(i+.5)/8;bar(B,[lerp(-400,-572,t),lerp(-14,G,t),z],[lerp(-400,-572,t),lerp(28,G+40,t),z],2.8)}});for(i=0;i<13;i++){var t=(i+.5)/13;bar(B,[lerp(-400,-572,t),lerp(-14,G,t),150],[lerp(-400,-572,t),lerp(-14,G,t),206],6)}
plate(B,[[400,-10,-44],[400,-10,44],[580,-240,44],[580,-240,-44]],{k:'top'});[-44,44].forEach(function(z){bar(B,[400,-16,z],[580,-246,z],16)});bar(B,[424,-20,0],[590,-226,0],7,{c:'steel'});
block(B,560,1030,-254,-236,-52,52,{rim:1});[580,730,880,1016].forEach(function(x){[-44,44].forEach(function(z){bar(B,[x,G,z],[x,-250,z],9)})});
/* casing on the racks, laid front to back */
for(j=0;j<3;j++)for(i=0;i<7-j;i++){var x=660+i*44+j*22,yy=G+21+j*38;bar(B,[x,yy,110],[x,yy,470],41,{r:1,e:1})}
/* mud tanks, shaker, degasser, silos, a pickup */
[[-1054,-824],[-812,-602]].forEach(function(q){block(B,q[0],q[1],G,-268,-110,110,{rim:1});for(var i=1;i<9;i++){var x=lerp(q[0],q[1],i/9);bar(B,[x,G+14,111],[x,-286,111],4,{c:'far'})}[-110,110].forEach(function(z){for(var i=0;i<=6;i++){var x=lerp(q[0],q[1],i/6);bar(B,[x,-268,z],[x,-232,z],3)}bar(B,[q[0],-232,z],[q[1],-232,z],3.4)})});
block(B,-790,-690,-268,-202,-60,60,{rim:1});bar(B,[-637,-268,0],[-637,-140,0],32,{r:1});block(B,-1030,-986,-268,-216,-40,40);
[-1132,-1090].forEach(function(x){bar(B,[x,-312,0],[x,-180,0],34,{r:1});bar(B,[x,-336,0],[x,-312,0],16);[-14,14].forEach(function(d){bar(B,[x+d,G,0],[x+d,-312,0],3)})});
block(B,1130,1290,G+14,G+42,250,322,{rim:1});block(B,1192,1246,G+42,G+70,254,318,{rim:1});plate(B,[[1198,G+45,319],[1240,G+45,319],[1236,G+66,319],[1202,G+66,319]],{n:[0,0,1],k:'win'});[1162,1260].forEach(function(x){bar(B,[x-12,G+12,322],[x+12,G+12,322],24)});
[[-280,-40,330],[280,-40,330],[-810,-226,110],[1000,-214,52],[-1040,-226,110]].forEach(function(p){lamp(B,p,70)});
/* the low sun lays the mast's shadow on the sand, toward the first camera */
var sh=function(p){return [p[0],G,p[2]+(p[1]-G)*.95]};F.forEach(function(q){if(q.a&&q.w>=5&&!q.o.s)SH.push({a:sh(q.a),b:sh(q.b),w:q.w*1.15})});
/* wind ripples on the pad */
var sd=11,rnd=function(){sd=(sd*16807)%2147483647;return sd/2147483647};
for(i=0;i<90;i++){var x0=-1900+rnd()*3500,z0=-1700+rnd()*3300,L=120+rnd()*420,r=[];for(j=0;j<=6;j++)r.push([x0+L*j/6,G,z0+Math.sin(j*1.1+i)*14+j*6]);RIP.push(r)}
[-60,70].forEach(function(d){r=[];for(j=0;j<=14;j++){var u=j/14;r.push([1040+d-u*u*900,G,330+u*1500+d*.3])}RIP.push(r)});
var PAD=[];for(i=0;i<48;i++){var a=i/48*6.2832;PAD.push([Math.cos(a)*(2500+Math.sin(a*3+1)*170),G,Math.sin(a)*(2300+Math.cos(a*4)*120)-200])}

/* ---------- drawing ---------- */
var glow=null,grain=null,sprite=function(){
 var n=function(w,f){var c=document.createElement('canvas');c.width=c.height=w;f(c.getContext('2d'),w);return c};
 glow=n(160,function(g){g.fillStyle='#f2eee4';for(var i=0;i<5200;i++){var a=rnd()*6.2832,r=Math.pow(rnd(),1.25)*78;g.globalAlpha=.62*(1-r/80);g.fillRect(80+Math.cos(a)*r,80+Math.sin(a)*r,1.5,1.5)}g.globalAlpha=1;g.beginPath();g.arc(80,80,11,0,7);g.fill()});
 grain=n(256,function(g){for(var i=0;i<9000;i++){g.fillStyle=rnd()<.5?'rgba(255,240,220,.16)':'rgba(20,10,20,.17)';g.fillRect(rnd()*256,rnd()*256,1.4,1.4)}})};
var NEAR=26;
/* a tapered bar, always wound the same way so that bars crossing in one path never cut holes in each other */
var quad=function(g,x0,y0,x1,y1,wa,wb){var dx=x1-x0,dy=y1-y0,D=Math.hypot(dx,dy)||1,nx=-dy/D,ny=dx/D;g.moveTo(x0+nx*wa,y0+ny*wa);g.lineTo(x1+nx*wb,y1+ny*wb);g.lineTo(x1-nx*wb,y1-ny*wb);g.lineTo(x0-nx*wa,y0-ny*wa)};
/* c: {R, th, f, x, y}: distance to the middle of the floor, tilt, focal length, where that point lands on screen */
function pass(g,L,c,I,night,drop){
 var co=Math.cos(c.th),si=Math.sin(c.th),R=c.R,f=c.f,W=g.canvas._w,H=g.canvas._h,out=[],i,q;
 var cam=function(p){return [p[0],p[1]*co-p[2]*si,R-p[1]*si-p[2]*co]};
 var mix=function(a,b,t){return 'rgb('+(a[0]+(b[0]-a[0])*t|0)+','+(a[1]+(b[1]-a[1])*t|0)+','+(a[2]+(b[2]-a[2])*t|0)+')'};
 var far=function(d){return Math.round(Math.max(0,Math.min(1,(d-R+60)/520))*10)/10*.85};
 for(i=0;i<L.length;i++){q=L[i];
  if(q.l){if(night){var l=cam(q.l);if(l[2]>NEAR*3)out.push([l[2]-110,q,l])}continue}
  if(q.p){if(q.o.n){var n=q.o.n,p0=q.p[0];if(n[0]*(0-p0[0])+n[1]*(R*si-p0[1])+n[2]*(R*co-p0[2])<=0)continue}
   var P=q.p.map(cam),C=[],z=0;for(var k=0;k<P.length;k++){var a=P[k],b=P[(k+1)%P.length];if(a[2]>NEAR)C.push(a);if((a[2]>NEAR)!==(b[2]>NEAR)){var t=(NEAR-a[2])/(b[2]-a[2]);C.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}z+=a[2]/P.length}
   if(C.length>2)out.push([z-(q.o.k==='win'?6:0),q,C]);continue}
  var A=q.a,E=q.b;if(q.o.s){A=[A[0],A[1]-drop,A[2]];E=[E[0],E[1]-drop,E[2]];if(E[1]<=0)continue;if(A[1]<0)A=[A[0],0,A[2]]}
  a=cam(A);b=cam(E);if(a[2]<NEAR&&b[2]<NEAR)continue;
  if(a[2]<NEAR||b[2]<NEAR){t=(NEAR-a[2])/(b[2]-a[2]);var m=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR];if(a[2]<NEAR)a=m;else b=m}
  out.push([(a[2]+b[2])/2,q,a,b])}
 out.sort(function(a,b){return b[0]-a[0]});
 /* shade follows depth, so neighbours in the sorted list share an ink and go down in one stroke, lit edges after them */
 var ink='',rims=[],open=false,flush=function(){if(open){g.fillStyle=ink;g.fill();open=false}if(rims.length){g.fillStyle=I.rim;g.globalAlpha=.55;g.beginPath();for(var n=0;n<rims.length;n+=8){g.moveTo(rims[n],rims[n+1]);g.lineTo(rims[n+2],rims[n+3]);g.lineTo(rims[n+4],rims[n+5]);g.lineTo(rims[n+6],rims[n+7])}g.fill();g.globalAlpha=1;rims=[]}};
 for(i=0;i<out.length;i++){var o=out[i],d=o[0];q=o[1];
  if(q.l){var s=q.r*f/o[2][2]*2.05,x=c.x+o[2][0]*f/o[2][2],y=c.y-o[2][1]*f/o[2][2];if(x>-s&&x<W+s&&y>-s&&y<H+s){flush();g.drawImage(glow,x-s/2,y-s/2,s,s)}continue}
  if(q.p){var xs=o[2].map(function(p){return c.x+p[0]*f/p[2]}),ys=o[2].map(function(p){return c.y-p[1]*f/p[2]});if(Math.max.apply(0,xs)<0||Math.min.apply(0,xs)>W||Math.max.apply(0,ys)<0||Math.min.apply(0,ys)>H)continue;
   flush();g.beginPath();for(k=0;k<xs.length;k++)k?g.lineTo(xs[k],ys[k]):g.moveTo(xs[k],ys[k]);var K=q.o.k,T=far(d);g.fillStyle=K==='win'?I.win:K==='top'?mix(I.top,I.rigB,T*.5):K==='side'?mix(I.side,I.rigB,T*.6):mix(I.rig,I.rigB,T*.7);g.fill();
   if(q.o.rim&&xs.length===4){var e=K==='top'?[0,1]:[3,2];g.strokeStyle=I.rim;g.lineWidth=Math.max(.6,2.8*f/d);g.beginPath();g.moveTo(xs[e[0]],ys[e[0]]);g.lineTo(xs[e[1]],ys[e[1]]);g.stroke()}continue}
  a=o[2];b=o[3];var ka=f/a[2],kb=f/b[2],x0=c.x+a[0]*ka,y0=c.y-a[1]*ka,x1=c.x+b[0]*kb,y1=c.y-b[1]*kb,wa=Math.max(.45,q.w*ka/2),wb=Math.max(.45,q.w*kb/2),wm=Math.max(wa,wb);
  if(Math.max(x0,x1)<-wm||Math.min(x0,x1)>W+wm||Math.max(y0,y1)<-wm||Math.min(y0,y1)>H+wm)continue;
  var lv=far(d),col=q.o.c==='steel'?I.steel:mix(I.rig,I.rigB,q.o.c==='far'?.8:lv);if(col!==ink||!open){flush();ink=col;g.beginPath();open=true}
  quad(g,x0,y0,x1,y1,wa,wb);
  if(q.o.r&&wm>1.1&&lv<.5){var dx=x1-x0,dy=y1-y0,D=Math.hypot(dx,dy)||1,nx=-dy/D,ny=dx/D;if(nx>0){nx=-nx;ny=-ny}rims.push(x0+nx*wa*.72,y0+ny*wa*.72,x1+nx*wb*.72,y1+ny*wb*.72,x1+nx*wb*.46,y1+ny*wb*.46,x0+nx*wa*.46,y0+ny*wa*.46)}
  if(q.o.e){flush();var bx=a[2]<b[2],ex=bx?x0:x1,ey=bx?y0:y1,er=bx?wa:wb;g.fillStyle=mix(I.rig,I.rigB,0);g.beginPath();g.arc(ex,ey,er,0,7);g.fill();g.fillStyle=mix(I.rig,I.rigB,.8);g.beginPath();g.arc(ex,ey,er*.62,0,7);g.fill();g.fillStyle=mix(I.rig,I.rigB,0);g.beginPath();g.arc(ex-er*.1,ey+er*.1,er*.5,0,7);g.fill()}}
 flush();
}
function ground(g,c,I,night){
 var co=Math.cos(c.th),si=Math.sin(c.th),R=c.R,f=c.f,W=g.canvas._w,H=g.canvas._h;
 var cam=function(p){return [p[0],p[1]*co-p[2]*si,R-p[1]*si-p[2]*co]},X=function(p){return c.x+p[0]*f/p[2]},Y=function(p){return c.y-p[1]*f/p[2]};
 var clip=function(P){var C=[];for(var k=0;k<P.length;k++){var a=P[k],b=P[(k+1)%P.length];if(a[2]>NEAR)C.push(a);if((a[2]>NEAR)!==(b[2]>NEAR)){var t=(NEAR-a[2])/(b[2]-a[2]);C.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}return C};
 var path=function(P){g.beginPath();clip(P.map(cam)).forEach(function(p,n){n?g.lineTo(X(p),Y(p)):g.moveTo(X(p),Y(p))})};
 var e=cam([0,G,-2300]),top=e[2]>0?Y(e):0,gr=g.createLinearGradient(0,Math.max(-H,top),0,Math.max(H,top+H));gr.addColorStop(0,I.pad[0]);gr.addColorStop(.45,I.pad[1]);gr.addColorStop(1,I.pad[2]);
 path(PAD);g.fillStyle=gr;g.fill();
 g.fillStyle=I.line;g.beginPath();RIP.forEach(function(r,n){var P=r.map(cam),w=(n>89?9:4)*f/P[3][2]/2;if(w<.17||P.some(function(p){return p[2]<NEAR*4}))return;for(var k=0;k<P.length-1;k++)quad(g,X(P[k]),Y(P[k]),X(P[k+1]),Y(P[k+1]),w,w)});g.fill();
 g.fillStyle=I.shade;path([[-420,G,-360],[420,G,-360],[430,G,760],[-430,G,760]]);g.fill();
 g.beginPath();SH.forEach(function(q){var a=cam(q.a),b=cam(q.b);if(a[2]<NEAR*2||b[2]<NEAR*2)return;var y0=Y(a),y1=Y(b);if(Math.min(y0,y1)>H)return;quad(g,X(a),y0,X(b),y1,Math.max(.2,q.w*f/a[2]/2),Math.max(.2,q.w*f/b[2]/2))});g.fill();
 [[-1070,-590,-110,210],[560,1030,-52,170],[640,970,110,560],[1126,1296,250,370],[-1152,-1070,-20,190]].forEach(function(q){path([[q[0],G,q[2]],[q[1],G,q[2]],[q[1]+8,G,q[3]],[q[0]-8,G,q[3]]]);g.fill()});
 path(PAD);g.globalAlpha=night?.4:.9;g.fillStyle=g.createPattern(grain,'repeat');g.fill();g.globalAlpha=1;
}
window.RIG3D=function(under,over){
 var A=under.getContext('2d'),O=over.getContext('2d');if(!glow)sprite();
 var fine=2,slow=0;
 return {size:function(w,h){var k=Math.min(window.devicePixelRatio||1,fine,2600/w);[under,over].forEach(function(c){c.width=Math.round(w*k);c.height=Math.round(h*k);c.style.width=w+'px';c.style.height=h+'px';c._w=w;c._h=h;c._k=k})},
  /* on a device that cannot keep up, draw with fewer pixels rather than fewer frames */
  pace:function(ms){slow=ms>26?slow+1:Math.max(0,slow-1);if(slow>7&&fine>1){fine=fine>1.4?1.4:1;slow=0;return true}},
  draw:function(c,night,drop,un,ov){var I=INK[night?'night':'day'];[[A,un],[O,ov]].forEach(function(q){if(!q[1])return;var g=q[0],k=g.canvas._k;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,g.canvas._w,g.canvas._h)});
   if(un){ground(A,c,I,night);pass(A,B,c,I,night,0)}if(ov)pass(O,F,c,I,night,drop)}}};
})();
