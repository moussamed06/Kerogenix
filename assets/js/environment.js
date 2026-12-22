/* CO2 and oil: the three canvas scenes of co2-and-oil.html.
   Each scene runs only while it is on screen and the tab is visible. With prefers-reduced-motion
   (or the pause button) a scene shows one still frame. All words live in the HTML, never only here. */
(function(){
'use strict';
var TAU=Math.PI*2;
function mq(q){return window.matchMedia?window.matchMedia(q):{matches:false}}
var calmQ=mq('(prefers-reduced-motion: reduce)'),calm=calmQ.matches,coarse=mq('(pointer: coarse)').matches,paused=false;
var small=coarse||Math.min(window.innerWidth,window.innerHeight)<600;
function clamp(v,a,b){return v<a?a:v>b?b:v}
function smooth(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
function lerp(a,b,t){return a+(b-a)*t}
function seeded(a){return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function layer(w,h,d){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));var g=c.getContext('2d');g.scale(d,d);return{c:c,g:g}}
/* soft round sprite; core = share of the radius that stays solid */
function sprite(rgb,core,a){var c=layer(64,64,1),q=c.g.createRadialGradient(32,32,0,32,32,32);
 q.addColorStop(0,'rgba('+rgb+','+a+')');q.addColorStop(core,'rgba('+rgb+','+a*.85+')');q.addColorStop(1,'rgba('+rgb+',0)');
 c.g.fillStyle=q;c.g.fillRect(0,0,64,64);return c.c}
var OIL=sprite('24,18,13',.5,.95),CO2=sprite('232,145,76',.05,.55),CORE=sprite('255,214,168',.3,.95),
    BRINE=sprite('196,204,190',.1,.5),SMOKE=sprite('70,66,62',.05,.5),HAZE=sprite('232,218,190',.05,.4),FLAME=sprite('255,196,120',.15,.75);
function dot(g,s,x,y,r){g.drawImage(s,x-r,y-r,r*2,r*2)}

/* ---------- rock painting, shared by scenes 1 and 3 ---------- */
function strata(g,W,H,rows,rnd){
 /* rows: {y:fn(x) top edge, col, kind:'sand'|'shale'|'cap'}; each row is painted down to the bottom, the next covers it */
 var step=8;
 rows.forEach(function(r,k){
  function path(){g.beginPath();g.moveTo(0,H);for(var x=0;x<=W+step;x+=step)g.lineTo(x,r.y(x));g.lineTo(W,H);g.closePath()}
  g.save();path();g.fillStyle=r.col;g.fill();g.clip();
  var nx=rows[k+1],end=function(x){return nx?nx.y(x):H},i,n,x,y,t;
  if(r.kind==='sand'){
   n=W*H/170;
   for(i=0;i<n;i++){x=rnd()*W;t=r.y(x);y=lerp(t,end(x),rnd());g.fillStyle=rnd()<.5?'rgba(255,240,205,.2)':'rgba(50,36,20,.2)';g.fillRect(x,y,1+rnd()*1.4,1+rnd()*.8)}
   g.lineWidth=1;
   for(i=1;i<6;i++){g.strokeStyle='rgba(60,42,22,'+(.05+rnd()*.08)+')';g.beginPath();var f=i/6+(rnd()-.5)*.08,ph=rnd()*9;
    for(x=0;x<=W;x+=step)g.lineTo(x,lerp(r.y(x),end(x),f)+Math.sin(x*.012+ph)*3);g.stroke()}
  }else{
   var gap=r.kind==='cap'?4:7,depth=0;
   for(x=0;x<=W;x+=40)depth=Math.max(depth,end(x)-r.y(x));
   for(var d=gap;d<depth;d+=gap*(.7+rnd()*.6)){
    g.strokeStyle=rnd()<.6?'rgba(12,14,16,'+(.12+rnd()*.2)+')':'rgba(225,215,195,'+(.04+rnd()*.07)+')';g.lineWidth=.6+rnd()*.9;
    x=-rnd()*60;while(x<W){var len=30+rnd()*140;g.beginPath();for(t=x;t<=x+len;t+=step)g.lineTo(t,lerp(r.y(t),end(t),d/depth));g.stroke();x+=len+4+rnd()*26}
   }
  }
  g.restore();
  g.strokeStyle='rgba(20,18,16,.35)';g.lineWidth=1.2;g.beginPath();for(x=0;x<=W;x+=step)g.lineTo(x,r.y(x));g.stroke();
 });
 /* the cut darkens with depth */
 var q=g.createLinearGradient(0,H*.4,0,H);q.addColorStop(0,'rgba(16,18,20,0)');q.addColorStop(1,'rgba(16,18,20,.5)');g.fillStyle=q;g.fillRect(0,H*.4,W,H*.6);
}
function dusk(g,W,hz,sx,rnd){
 var q=g.createLinearGradient(0,0,0,hz),i,x;
 q.addColorStop(0,'#2f3d49');q.addColorStop(.5,'#53626a');q.addColorStop(.82,'#8b8778');q.addColorStop(1,'#b7a07c');
 g.fillStyle=q;g.fillRect(0,0,W,hz+80);
 q=g.createRadialGradient(sx,hz,0,sx,hz,hz*1.1);q.addColorStop(0,'rgba(244,214,164,.6)');q.addColorStop(.4,'rgba(226,186,136,.2)');q.addColorStop(1,'rgba(226,186,136,0)');
 g.fillStyle=q;g.fillRect(0,0,W,hz+40);
 for(i=0;i<16;i++){ /* long low cloud */
  var cx=rnd()*W,cy=hz*(.3+rnd()*.58),rw=W*(.1+rnd()*.26),rh=hz*(.008+rnd()*.022);
  g.save();g.translate(cx,cy);g.scale(rw,rh);q=g.createRadialGradient(0,0,0,0,0,1);var a=.08+rnd()*.14,c=rnd()<.5?'226,204,172':'52,62,70';
  q.addColorStop(0,'rgba('+c+','+a+')');q.addColorStop(1,'rgba('+c+',0)');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();
 }
}
function ridge(g,W,y,h,col,rnd,from){var a=rnd()*9,b=rnd()*9;g.fillStyle=col;g.beginPath();g.moveTo(0,y+90);
 for(var x=0;x<=W+6;x+=6)g.lineTo(x,y-h*(from?smooth(from,from+W*.3,x):1)*(.5+.3*Math.sin(x*.0042+a)+.2*Math.sin(x*.011+b)));g.lineTo(W,y+90);g.fill()}
function label(g,s,x,y,px,align){g.font='500 '+px+'px Inter,system-ui,sans-serif';g.textAlign=align||'left';g.textBaseline='middle';
 g.shadowColor='rgba(14,16,18,.9)';g.shadowBlur=6;g.fillStyle='#f1ede4';g.fillText(s,x,y);g.fillText(s,x,y);g.shadowBlur=0}
function tube(g,x,y0,y1,w){ /* cased well */
 g.fillStyle='#8c8880';g.fillRect(x-w/2-2,y0,w+4,y1-y0);g.fillStyle='#24272a';g.fillRect(x-w/2,y0,w,y1-y0);
 g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x-w/2-2,y0,1,y1-y0)}

/* ---------- scene 1: the reservoir ---------- */
function Reservoir(api){
 var W,H,D,bg,wash,xi,xp,yg,owc,N=small?520:1250,M=small?300:700; /* 1,950 particles at most */
 var ox=new Float32Array(N),ov=new Float32Array(N),os=new Float32Array(N),ol=new Uint8Array(N),
     cx=new Float32Array(M),cv=new Float32Array(M),cs=new Float32Array(M),cl=new Uint8Array(M),cr=new Float32Array(M),
     dist=0,push=0,fade=1,ending=false,out=0,t=0,rate=1,x0,x1,front=new Float32Array(12),rings=[],i;
 function arch(x){var u=(x/W-.5)/(W<H*.85?.4:.33);return Math.exp(-u*u)}
 function wob(x,k){return Math.sin(x*.006+k*1.7)*H*.004+Math.sin(x*.017+k*3.1)*H*.002}
 function edge(base,f,k){return function(x){return H*(base-.13*f*arch(x))+wob(x,k)}}
 var top,base;
 function bottom(x){return Math.min(base(x)-3,owc)}
 function yOf(x,v){var a=top(x)+3;return a+(bottom(x)-a)*v}
 function reset(){
  var r=seeded(41),k;dist=0;ending=false;out=0;front.fill(xi);
  for(k=0;k<N;k++){do{ox[k]=lerp(x0,x1,r())}while(r()*.13*H>bottom(ox[k])-top(ox[k]));ov[k]=r();os[k]=r();ol[k]=0}
  for(k=0;k<M;k++){cl[k]=0;cs[k]=r()}
 }
 this.size=function(w,h,d){
  W=w;H=h;D=d;var port=W<H*.85,r=seeded(7),g,x;
  xi=W*(port?.2:.25);xp=W*(port?.8:.75);yg=H*.33;owc=H*.705;
  top=edge(.7,1,4);base=edge(.86,.95,5);
  x0=W/2;while(x0>4&&bottom(x0-3)-top(x0-3)>9)x0-=3;x1=W/2;while(x1<W-4&&bottom(x1+3)-top(x1+3)>9)x1+=3;
  bg=layer(W,H,D);g=bg.g;
  dusk(g,W,yg,W*.62,r);ridge(g,W,yg,H*.07,'#6f7470',r);ridge(g,W,yg,H*.035,'#555b56',r);
  var rows=[{y:edge(.33,0,0),col:'#5b513e',kind:'shale'},{y:edge(.352,.05,1),col:'#a98f66',kind:'sand'},{y:edge(.455,.32,2),col:'#6e675b',kind:'shale'},
   {y:edge(.545,.62,6),col:'#9c8058',kind:'sand'},{y:edge(.625,.88,3),col:'#34383b',kind:'cap'},{y:top,col:'#bfa273',kind:'sand'},{y:base,col:'#5a5449',kind:'shale'}];
  strata(g,W,H,rows,r);
  /* water below the oil */
  g.save();g.beginPath();g.moveTo(0,top(0));for(x=0;x<=W+8;x+=8)g.lineTo(x,top(x));for(;x>=-8;x-=8)g.lineTo(x,base(x));g.closePath();g.clip();
  g.fillStyle='rgba(66,104,124,.42)';g.fillRect(0,owc,W,H);g.restore();
  /* wells */
  var tw=port?5:7,bi=yOf(xi,.75),bp=yOf(xp,.6);
  tube(g,xi,yg-4,bi,tw);tube(g,xp,yg-4,bp,tw);
  [[xi,bi],[xp,bp]].forEach(function(p){g.fillStyle='#d8d2c4';for(var k=0;k<4;k++){g.fillRect(p[0]-tw/2-6,p[1]-4-k*6,4,2);g.fillRect(p[0]+tw/2+2,p[1]-4-k*6,4,2)}});
  /* injection wellhead and compressor */
  var s=clamp(Math.min(W,H)/800,.6,1.25);g.fillStyle='#23292c';
  g.save();g.translate(xi,yg);g.scale(s,s);g.fillRect(-5,-40,10,42);g.fillRect(-15,-32,30,5);g.fillRect(-12,-18,24,5);g.fillRect(-9,-46,18,6);
  g.fillRect(-92,-24,52,26);g.fillRect(-84,-44,8,22);g.fillRect(-66,-34,20,12);g.fillRect(-42,-15,40,4);g.restore();
  wash=rows;
  var px=port?12:clamp(H*.0165,13,16),lx=port?10:W*.03;
  function mid(a,b){return(a(lx+30)+b(lx+30))/2}
  label(g,'Sandstone',lx,mid(rows[1].y,rows[2].y),px);label(g,'Shale',lx,mid(rows[2].y,rows[3].y),px);
  label(g,'Caprock (seal)',lx,mid(rows[4].y,rows[5].y),px);label(g,port?'Reservoir':'Reservoir sandstone',lx,H*.765,px);
  label(g,'Oil',W*(port?.92:.84),owc+px*1.3,px,'center');label(g,'CO2 plume',W*(port?.3:.34),owc+px*1.3,px,'center');
  label(g,'CO2 injection well',xi+(port?-20:14*s),yg-(port?58*s:22*s),px,port?'center':'left');label(g,'Production well',xp+(port?14:0),yg-(port?62:74)*s,px,'center');
  reset();
 };
 this.point=function(x,y,tap){rate=Math.min(5,rate+(tap?1.6:.35));push=1;this.px=x;this.py=y;if(tap){rings.push({r:4,a:1});if(rings.length>4)rings.shift()}};
 this.step=function(dt){
  t+=dt;rate+=(1-rate)*Math.min(1,dt*.55);push*=Math.exp(-dt*.8);
  var span=xp-xi,Q=span/48*rate*dt,k,b,x,sp;api.level=clamp((rate-1)/3,0,1);
  if(ending){fade-=dt/3;if(fade<=0){fade=0;reset()}return}
  fade=Math.min(1,fade+dt/3);dist+=Q;
  for(k=0;k<N;k++){
   if(ol[k]===2)continue;
   if(ol[k]===1){ov[k]-=dt*H*.22;if(ov[k]<yg-6)ol[k]=2;continue}
   if(os[k]<.3)continue; /* residual oil: held in the pores */
   x=ox[k];b=clamp(ov[k]*12|0,0,11);
   if(x<xi)sp=-.12*Math.exp((x-xi)/span*8);else if(x<xp)sp=.72+(front[b]>x-26?.75:0)+os[k]*.2;else sp=-.25*Math.exp((xp-x)/span*5);
   x+=sp*Q;if(x<x0)x=x0;ox[k]=x;ov[k]=clamp(ov[k]+Math.sin(t*.6+os[k]*40)*.0006,0,1);
   if(Math.abs(x-xp)<5+Q){ol[k]=1;out++;ox[k]=xp+(os[k]-.65)*4;ov[k]=yOf(xp,ov[k])}
  }
  out=Math.max(0,out-dt*8);
  /* CO2: comes down the tubing, leaves through the perforations, rises under the caprock */
  var want=Math.min(M,dist/span*M*.8+M*.04)|0;
  for(b=0;b<12;b++)front[b]=xi;
  for(k=0;k<want;k++){
   if(!cl[k]){cl[k]=1;cv[k]=yg-30-cs[k]*40;cr[k]=0;continue}
   if(cl[k]===1){cv[k]+=dt*H*(.16+.05*rate);if(cv[k]>yOf(xi,.6)){cl[k]=2;cx[k]=xi+(cs[k]-.4)*10;cv[k]=.55+cs[k]*.4}continue}
   if(cl[k]===3){cv[k]-=dt*H*.22;if(cv[k]<yg-6){cl[k]=1;cv[k]=yg-30}continue} /* separated at surface and injected again */
   cr[k]=Math.min(1,cr[k]+dt*.6);
   var side=cs[k]<.14?-1:1,vv=cv[k];x=cx[k];
   vv+=((cs[k]*7.3%1)*.95-vv)*Math.min(1,dt*.22*rate);
   sp=side<0?-(.12+3.6*cs[k])*Math.exp((x-xi)/span*(5+30*(cs[k]*31.7%1))):(1.22-.55*vv)*(.75+.5*(cs[k]*13.7%1));
   if(x>xp)sp=0;
   x+=sp*Q+Math.sin(t*.7+k)*.05;
   if(push>.02&&this.px>xi&&this.px<xp){var dx=this.px-x,yy=yOf(x,vv),dy=this.py-yy,q=Math.exp(-(dx*dx+dy*dy)/(W*W*.012));x+=clamp(dx,-40,40)*q*push*dt*.5;vv+=clamp(dy/80,-1,1)*q*push*dt*.25}
   cx[k]=clamp(x,x0,x1);cv[k]=clamp(vv,.02,.98);
   b=cv[k]*12|0;if(cx[k]>front[b])front[b]=cx[k];
   if(side>0&&cx[k]>xp-3){cl[k]=3;cx[k]=xp+(cs[k]-.5)*4;cv[k]=yOf(xp,vv)}
  }
  for(k=rings.length-1;k>=0;k--){rings[k].r+=dt*W*.09;rings[k].a*=Math.exp(-dt*1.5);if(rings[k].a<.05)rings.splice(k,1)}
  if(dist>span*1.75)ending=true;
 };
 this.draw=function(g){
  var k,r=clamp(Math.sqrt((x1-x0)*H*.08/N)*1.25,4,9),y;
  g.drawImage(bg.c,0,0,W,H);
  g.save();g.beginPath();g.moveTo(0,top(0));for(k=0;k<=W+8;k+=8)g.lineTo(k,top(k));for(;k>=-8;k-=8)g.lineTo(k,base(k));g.closePath();g.clip();
  g.globalAlpha=fade;
  for(k=0;k<N;k++)if(!ol[k])dot(g,OIL,ox[k],yOf(ox[k],ov[k]),os[k]<.3?r*.62:r);
  var R=clamp(W*.02,11,30);
  for(k=0;k<M;k++)if(cl[k]===2){g.globalAlpha=fade*cr[k]*.5;dot(g,CO2,cx[k],yOf(cx[k],cv[k]),R*(.7+.6*cs[k]))}
  for(k=0;k<M;k+=2)if(cl[k]===2){g.globalAlpha=fade*cr[k]*.8;dot(g,CORE,cx[k],yOf(cx[k],cv[k]),1.8)}
  g.strokeStyle='#f3c493';g.lineWidth=1.5;
  for(k=0;k<rings.length;k++){g.globalAlpha=rings[k].a*.7;g.beginPath();g.arc(xi,yOf(xi,.5),rings[k].r,0,TAU);g.stroke()}
  g.restore();
  g.globalAlpha=1;
  for(k=0;k<M;k++)if(cl[k]===1||cl[k]===3){if(cv[k]>yg)dot(g,cl[k]===1?CORE:CO2,cl[k]===1?xi+(cs[k]-.5)*3:cx[k],cv[k],cl[k]===1?2.6:3)}
  g.fillStyle='#9a7446';for(k=0;k<N;k++)if(ol[k]===1&&ov[k]>yg)g.fillRect(ox[k]-1,ov[k]-2,2,4);
  /* pumpjack at the production well */
  var s=clamp(Math.min(W,H)/800,.6,1.25),a=Math.sin(t*1.1)*.16;
  g.save();g.translate(xp,yg);g.scale(s,s);g.strokeStyle='#23292c';g.fillStyle='#23292c';g.lineCap='round';
  g.lineWidth=4;g.beginPath();g.moveTo(26,2);g.lineTo(42,-44);g.lineTo(58,2);g.stroke();g.fillRect(18,-1,84,4);
  g.beginPath();g.arc(84,-12,9,0,TAU);g.fill();
  var hy=-44+Math.sin(a)*40;g.lineWidth=1.5;g.beginPath();g.moveTo(0,hy+6);g.lineTo(0,2);g.moveTo(42+42*Math.cos(a),-44-Math.sin(a)*-42*-1);g.lineTo(84,-12);g.stroke();
  g.save();g.translate(42,-44);g.rotate(-a);g.fillRect(-36,-3,80,6);g.beginPath();g.arc(-28,2,15,Math.PI*.72,Math.PI*1.3);g.lineWidth=7;g.stroke();g.restore();
  g.fillRect(-4,-8,8,10);g.restore();
 };
 this.still=function(){reset();rate=1;for(var k=0;k<900;k++){this.step(1/30)}fade=1};
}

/* ---------- scene 2: inside the pores ---------- */
function Pores(api){
 var W,H,D,bg,cell=6,gw,gh,sd,gx,gy,N=small?380:900,M=small?320:750,t=0,on=0,fr=-1,ptr={x:0,y:0,vx:0,vy:0,p:0};
 function P(n){return{x:new Float32Array(n),y:new Float32Array(n),s:new Float32Array(n),st:new Uint8Array(n)}}
 var o=P(N),c=P(M),free=[];
 function at(a,x,y){var i=clamp(x/cell|0,0,gw-1),j=clamp(y/cell|0,0,gh-1);return a[j*gw+i]}
 function fillOil(r){for(var k=0;k<N;k++){var p=free[r()*free.length|0];o.x[k]=p[0]+r()*cell;o.y[k]=p[1]+r()*cell;o.s[k]=r();o.st[k]=0}}
 this.size=function(w,h,d){
  W=w;H=h;D=d;var r=seeded(23),i,j,k,gr=[],S=clamp(Math.min(W,H)*.085,34,82),tries=0;
  /* grains: packed largest first, so the gaps stay connected */
  while(tries<16000&&gr.length<1200){tries++;var rad=S*(tries<2500?.75+r()*.45:tries<7000?.45+r()*.3:.2+r()*.2),x=r()*(W+S*2)-S,y=r()*(H+S*2)-S,ok=true;
   for(k=0;k<gr.length;k++)if(Math.hypot(gr[k].x-x,gr[k].y-y)<gr[k].r+rad+S*.12){ok=false;break}
   if(ok)gr.push({x:x,y:y,r:rad,a:r()*TAU,e:.86+r()*.12,c:r()})}
  gw=Math.ceil(W/cell)+1;gh=Math.ceil(H/cell)+1;sd=new Float32Array(gw*gh).fill(99);gx=new Float32Array(gw*gh);gy=new Float32Array(gw*gh);free=[];
  gr.forEach(function(q){var R=q.r+40;for(j=Math.max(0,(q.y-R)/cell|0);j<Math.min(gh,(q.y+R)/cell);j++)for(i=Math.max(0,(q.x-R)/cell|0);i<Math.min(gw,(q.x+R)/cell);i++){
   var dx=(i+.5)*cell-q.x,dy=(j+.5)*cell-q.y,l=Math.hypot(dx,dy)||1,v=l-q.r*.97;if(v<sd[j*gw+i]){sd[j*gw+i]=v;gx[j*gw+i]=dx/l;gy[j*gw+i]=dy/l}}});
  for(j=0;j<gh;j++)for(i=0;i<gw;i++)if(sd[j*gw+i]>3)free.push([i*cell,j*cell]);
  bg=layer(W,H,D);var g=bg.g,q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'#3a4a50');q.addColorStop(1,'#2c3839');g.fillStyle=q;g.fillRect(0,0,W,H);
  gr.forEach(function(p){
   var tone=[['#c9b083','#7d6846'],['#b79b70','#6d5a3e'],['#a5977f','#635a4a'],['#c0a184','#745c47']][p.c*4|0];
   g.save();g.translate(p.x,p.y);g.rotate(p.a);g.beginPath();
   for(k=0;k<=24;k++){var an=k/24*TAU,rr=p.r*(.965+.035*Math.sin(an*3+p.a*5)+.02*Math.sin(an*5+p.c*9));g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*lerp(p.e,1,.5))}
   g.closePath();g.rotate(-p.a);var z=g.createRadialGradient(-p.r*.35,-p.r*.4,p.r*.1,0,0,p.r*1.05);z.addColorStop(0,tone[0]);z.addColorStop(1,tone[1]);g.fillStyle=z;
   g.shadowColor='rgba(10,14,16,.55)';g.shadowBlur=10;g.fill();g.shadowBlur=0;g.clip();
   for(k=0;k<p.r*1.2;k++){g.fillStyle=r()<.5?'rgba(255,244,214,.13)':'rgba(40,28,16,.14)';g.fillRect((r()*2-1)*p.r,(r()*2-1)*p.r,1+r()*2,1+r()*1.5)}
   g.restore();
  });
  [[0,H*.2,.72,0],[H,H*.84,.7,0]].forEach(function(z){q=g.createLinearGradient(0,z[0],0,z[1]);q.addColorStop(0,'rgba(24,30,33,'+z[2]+')');q.addColorStop(1,'rgba(24,30,33,0)');g.fillStyle=q;g.fillRect(0,Math.min(z[0],z[1]),W,Math.abs(z[1]-z[0]))});
  fillOil(r);for(k=0;k<M;k++){c.s[k]=r();c.st[k]=0}
  fr=on?W*1.2:-1;if(on)this.settle();
 };
 this.when=function(v){on=v;if(on)fr=0;else{var r=Math.random;fr=-1;fillOil(r);c.st.fill(0)}};
 this.settle=function(){for(var k=0;k<1400;k++)this.step(1/30)};
 this.point=function(x,y){ptr.vx=clamp(x-ptr.x,-30,30);ptr.vy=clamp(y-ptr.y,-30,30);ptr.x=x;ptr.y=y;ptr.p=1};
 function move(p,k,vx,vy,dt){
  var x=p.x[k],y=p.y[k],d=at(sd,x,y),nx=at(gx,x,y),ny=at(gy,x,y);
  if(ptr.p>.02){var dx=x-ptr.x,dy=y-ptr.y,e=Math.exp(-(dx*dx+dy*dy)/9000)*ptr.p;vx+=ptr.vx*e*7;vy+=ptr.vy*e*7}
  if(d<9){var into=vx*nx+vy*ny;if(into<0){vx-=nx*into;vy-=ny*into;
    /* slide round the grain, never stop dead on its face */
    var tx=-ny,ty=nx,si=(tx*1+ty*Math.sin(p.s[k]*50)*.5)>0?1:-1;vx+=tx*si*-into*.7;vy+=ty*si*-into*.7}
   if(d<5){vx+=nx*(5-d)*9;vy+=ny*(5-d)*9}}
  p.x[k]=x+vx*dt;p.y[k]=y+vy*dt;
 }
 this.step=function(dt){
  t+=dt;ptr.p*=Math.exp(-dt*2.4);var V=W*.045+14,k;
  if(on)fr+=V*1.1*dt;api.level=on?.45:.1;
  for(k=0;k<N;k++){
   if(o.st[k]===2)continue;
   var x=o.x[k],free_=on&&x<fr&&o.s[k]>.28;
   if(free_)move(o,k,V*(.7+o.s[k]*.6),Math.sin(t*.8+o.s[k]*30)*7,dt);
   else move(o,k,Math.sin(t*.5+o.s[k]*60)*1.6,Math.cos(t*.4+o.s[k]*90)*1.6,dt);
   if(o.x[k]>W+12)o.st[k]=2;
  }
  if(on)for(k=0;k<M;k++){
   if(!c.st[k]){if(Math.random()<dt*.22){c.st[k]=1;c.x[k]=-10;var tr=0;do{c.y[k]=Math.random()*H}while(at(sd,2,c.y[k])<4&&++tr<20)}continue}
   if(c.st[k]===2){move(c,k,Math.sin(t*.4+k)*1.2,Math.cos(t*.5+k)*1.2,dt);continue}
   move(c,k,V*(.8+c.s[k]*.7),Math.sin(t*.9+c.s[k]*40)*9,dt);
   if(c.s[k]<.45&&c.x[k]>W*(c.s[k]/.45))c.st[k]=2; /* trapped: this share stays stored */
   if(c.x[k]>W+14)c.st[k]=0;
  }
 };
 this.draw=function(g){
  var k,R=clamp(Math.min(W,H)*.013,6,12);g.drawImage(bg.c,0,0,W,H);
  for(k=0;k<N;k++)if(o.st[k]!==2)dot(g,OIL,o.x[k],o.y[k],R*(.8+.5*o.s[k]));
  for(k=0;k<M;k++)if(c.st[k]){g.globalAlpha=.85;dot(g,CO2,c.x[k],c.y[k],R*1.35);g.globalAlpha=1;dot(g,CORE,c.x[k],c.y[k],R*.28)}
 };
 this.still=function(){if(on){fr=W*1.2;c.st.fill(0);this.settle()}};
}

/* ---------- scene 3: the coast ---------- */
function Coast(api){
 var W,H,D,bg,hz,t=0,port,s,xs,pondX,flareX,wellX,dispX,rows,parts=[],birds=[],act={},reeds=[],self=this,rnd=seeded(5);
 var kinds={smoke:small?50:110,gas:small?35:80,flame:40,leak:small?50:100,stain:small?60:130,drop:small?40:90,brine:small?50:100};
 Object.keys(kinds).forEach(function(k){for(var i=0;i<kinds[k];i++)parts.push({k:k,p:rnd(),s:rnd(),q:rnd(),v:.8+rnd()*.4})});
 for(var i=0;i<(small?12:22);i++)birds.push({a:rnd()*TAU,r:rnd(),p:rnd()*9,s:rnd()});
 function land(x){ /* ground or seabed */
  var u=x/W;return u<.28?lerp(H*.635,hz,smooth(0,.28,u)):hz-H*.012*smooth(.28,.4,u)+Math.sin(x*.012)*2+pond(x)}
 function pond(x){var d=(x-pondX)/(W*.055);return H*.022*Math.exp(-d*d*d*d)}
 function strat(f,k){return function(x){return H*f+Math.sin(x/W*3.4+1)*H*.02+Math.sin(x*.009+k)*H*.004+(x>fault(H*f)?H*.022:0)}}
 function fault(y){return W*.93-(y-H*.5)*.22*(W/H)*.6}
 this.active=function(k){act={};if(k)act[k]=1};
 var boost={};
 this.size=function(w,h,d){
  W=w;H=h;D=d;port=W<H*.85;hz=H*.475;s=clamp(Math.min(W,H)/800,.6,1.25);
  xs=W*.28;pondX=W*.6;flareX=W*.84;wellX=W*.46;dispX=W*.78;
  var r=seeded(19),g,x,y,k;bg=layer(W,H,D);g=bg.g;
  dusk(g,W,hz,W*.2,r);g.save();g.beginPath();g.rect(W*.3,0,W,H);g.clip();ridge(g,W,hz,H*.06,'#6d726d',r,W*.3);g.restore();ridge(g,W,hz+4,H*.012,'#59625f',r);
  /* sea */
  var q=g.createLinearGradient(0,hz,0,H*.64);q.addColorStop(0,'#7d939a');q.addColorStop(.12,'#4f7180');q.addColorStop(1,'#26414d');g.fillStyle=q;g.fillRect(0,hz,W*.32,H*.2);
  rows=[{y:land,col:'#655a43',kind:'shale'},{y:function(x){return land(x)+H*.022},col:'#a48b62',kind:'sand'},{y:strat(.63,2),col:'#6e675b',kind:'shale'},{y:strat(.72,3),col:'#34383b',kind:'cap'},{y:strat(.775,4),col:'#b0956a',kind:'sand'},{y:strat(.87,5),col:'#565047',kind:'shale'}];
  strata(g,W,H,rows,r);
  /* fresh groundwater in the upper sandstone, oil under the caprock */
  function band(a,b,x0,x1,col){g.fillStyle=col;g.beginPath();for(x=x0;x<=x1;x+=6)g.lineTo(x,a(x));for(x=x1;x>=x0;x-=6)g.lineTo(x,b(x));g.fill()}
  band(function(x){return lerp(rows[2].y(x),land(x)+H*.055,smooth(.27,.42,x/W))},rows[2].y,W*.26,W+6,'rgba(74,122,146,.5)');
  g.save();g.globalAlpha=.85;for(k=0;k<(small?500:1100);k++){x=W*(.22+r()*.44);y=lerp(rows[4].y(x),rows[4].y(x)+H*.05*(1-Math.abs(x/W-.44)/.23),r());dot(g,OIL,x,y,5+r()*3)}g.restore();
  /* fault */
  g.strokeStyle='rgba(18,16,14,.8)';g.lineWidth=2.5;g.beginPath();g.moveTo(fault(H*.64),H*.64);g.lineTo(fault(H),H);g.stroke();
  /* wells: an old one with a broken casing, a disposal well by the fault */
  tube(g,wellX,land(wellX)-6,rows[4].y(wellX)+H*.02,5);tube(g,dispX,land(dispX)-8,H*.9,5);
  g.fillStyle='#23292c';g.fillRect(wellX-7,land(wellX)-12,14,8);g.fillRect(dispX-9,land(dispX)-20*s,18,20*s);g.fillRect(dispX-15,land(dispX)-14*s,30,4);
  /* pond, pipe, tanks, flare stack */
  g.fillStyle='#6f7f77';g.beginPath();var py=hz-H*.008;for(x=pondX-W*.05;x<=pondX+W*.05;x+=4)g.lineTo(x,Math.max(py,land(x)));for(x=pondX+W*.05;x>=pondX-W*.05;x-=4)g.lineTo(x,py);g.fill();
  g.fillStyle='#23292c';var tx=pondX+W*.075;g.fillRect(tx,land(tx)-30*s,24*s,32*s);g.fillRect(tx+28*s,land(tx)-24*s,20*s,26*s);
  g.fillRect(pondX+W*.035,py-15*s,W*.045,5*s);g.fillRect(pondX+W*.035,py-15*s,5*s,9*s);
  g.fillRect(flareX-2.5*s,hz-H*.1,5*s,H*.1);g.lineWidth=1;g.strokeStyle='#23292c';g.beginPath();g.moveTo(flareX,hz-H*.085);g.lineTo(flareX-26*s,hz);g.moveTo(flareX,hz-H*.085);g.lineTo(flareX+26*s,hz);g.stroke();
  /* tanker on the horizon */
  g.save();g.translate(W*.1,hz+3);g.scale(s*(port?.6:1),s*(port?.6:1));g.fillStyle='#2b3439';g.beginPath();g.moveTo(-70,-12);g.lineTo(72,-12);g.lineTo(62,3);g.lineTo(-62,3);g.fill();g.fillRect(-58,-32,20,20);g.fillRect(-52,-42,7,12);g.fillRect(-20,-16,60,4);g.restore();
  reeds=[];for(k=0;k<(small?60:120);k++){x=W*(.29+r()*.13);reeds.push([x,(16+r()*30)*s*(1-Math.abs(x/W-.355)*6),r()*9,(r()-.5)*.3])}
  var px=port?12:clamp(H*.0165,13,16);
  if(!port){label(g,'Caprock',W*.03,(rows[3].y(W*.05)+rows[4].y(W*.05))/2,px);label(g,'Oil',W*.34,H*.8,px,'center');label(g,'Fresh groundwater',W*.36,H*.585,px)}
 };
 this.step=function(dt){t+=dt;api.level=.2;['spill','habitat','water','flare','leak','ground','quake'].forEach(function(k){boost[k]=(boost[k]||0)+((act[k]?1:0)-(boost[k]||0))*Math.min(1,dt*2.5)});
  for(var i=0;i<parts.length;i++){var p=parts[i],v={smoke:.09,gas:.07,flame:.9,leak:.1,stain:.02,drop:.07,brine:.22}[p.k];p.p+=dt*v*p.v;if(p.p>1)p.p-=1}};
 this.draw=function(g){
  var i,p,x,y,a,f,b=boost;g.drawImage(bg.c,0,0,W,H);
  /* light on the water, then the slick */
  g.save();g.beginPath();g.moveTo(0,hz);g.lineTo(xs,hz);for(x=xs;x>=0;x-=8)g.lineTo(x,land(x));g.closePath();g.clip();
  for(i=0;i<34;i++){y=hz+3+i*i*.075*s;f=Math.sin(i*7.7)*.5+.5;g.fillStyle='rgba(236,220,186,'+(.13*(1-i/40))+')';g.fillRect(W*(.02+.22*f)+Math.sin(t*.5+i)*9,y,(18+f*60)*s,1.4)}
  f=1+.35*(b.spill||0);
  for(i=0;i<9;i++){x=W*(.13+Math.sin(i*2.4)*.055*f)+Math.sin(t*.22+i)*6;y=hz+(7+i*2.1)*s+Math.sin(t*.6+i*1.3)*1.4;g.fillStyle='rgba(20,16,13,.62)';g.beginPath();g.ellipse(x,y,W*.036*f*(1+.18*Math.sin(t*.3+i*2)),(3.5+i*.35)*s,0,0,TAU);g.fill()}
  g.strokeStyle='rgba(208,190,156,.4)';g.lineWidth=1;for(i=0;i<4;i++){g.beginPath();g.ellipse(W*.13+Math.sin(t*.2+i*2)*8,hz+(9+i*4)*s,W*(.03+i*.012)*f,(2+i)*s,0,.2,2.6);g.stroke()}
  g.restore();
  /* reeds and birds of the marsh */
  g.strokeStyle='#2c2f27';g.lineWidth=1.3;g.beginPath();
  for(i=0;i<reeds.length;i++){p=reeds[i];y=land(p[0])+3;a=p[3]+Math.sin(t*.8+p[2])*.07;g.moveTo(p[0],y);g.quadraticCurveTo(p[0],y-p[1]*.6,p[0]+Math.sin(a)*p[1],y-p[1])}g.stroke();
  g.lineWidth=1.6;g.strokeStyle='#262b2d';f=1+.8*(b.habitat||0);
  for(i=0;i<birds.length;i++){p=birds[i];a=p.a+t*(.16+p.s*.12);x=W*.36+Math.cos(a)*W*(.05+.09*p.r)*f;y=hz-H*(.1+.05*f)+Math.sin(a*1.3+p.p)*H*.045*f;var wy=Math.sin(t*(5+p.s*3)+p.p)*3.2*s,z=(4+p.s*3)*s;g.beginPath();g.moveTo(x-z,y-wy);g.quadraticCurveTo(x-z*.4,y-1,x,y);g.quadraticCurveTo(x+z*.4,y-1,x+z,y-wy);g.stroke()}
  var fy=hz-H*.1,k3=rows[3].y(wellX),wl=function(k){return .75+.6*(b[k]||0)};
  for(i=0;i<parts.length;i++){p=parts[i];a=p.p;var env=Math.min(1,a*6)*(1-a);
   switch(p.k){
    case'smoke':g.globalAlpha=env*.6*wl('flare');dot(g,SMOKE,flareX+a*W*.12+(p.s-.5)*a*70*s+Math.sin(t*.5+p.q*9)*8*a,fy-20*s-a*H*.19-(p.q-.5)*a*40,(8+a*42)*s);break;
    case'gas':g.globalAlpha=env*.55*wl('flare');dot(g,HAZE,flareX-a*W*.05+(p.s-.5)*a*110*s,hz-8-a*H*.2,(6+a*32)*s);break;
    case'flame':g.globalAlpha=(1-a)*.8;dot(g,FLAME,flareX+a*13*s+Math.sin(t*6+p.s*9)*3*a*s,fy-2-a*30*s,(9*(1-a)+2)*s);break;
    case'leak':y=lerp(rows[4].y(wellX)+6,k3-H*.1,a);g.globalAlpha=Math.min(1,a*8)*(1-a*a)*.9*Math.min(1,wl('leak'));x=wellX+(p.s<.5?-1:1)*(6+smooth(.35,1,a)*p.q*W*.035)+Math.sin(t+p.s*20)*2;dot(g,CO2,x,y,(5+a*8)*s*wl('leak'));dot(g,CORE,x,y,1.8);break;
    case'stain':x=pondX+(p.s-.5)*W*.05*(1+a)+a*W*.12*(p.q+.2);y=land(pondX)+H*.02+Math.sqrt(a)*H*.095*(.4+p.q*.6);g.globalAlpha=env*.75*wl('ground');dot(g,p.q<.35?OIL:BRINE,x,y,(p.q<.35?5:12)*s);break;
    case'drop':x=W*.13+(p.s-.5)*W*.12;y=hz+12*s+a*H*.11;g.globalAlpha=y>land(x)-3?0:(1-a)*.7*wl('spill');dot(g,OIL,x+Math.sin(t*.7+p.q*9)*3,y,(1.6+p.q*2.2)*s);break;
    case'brine':x=pondX+W*.035+2.5*s-a*a*W*.012;y=hz-H*.008-7*s;g.globalAlpha=.9;if(a<.4)dot(g,BRINE,x+(p.s-.5)*3,y+a/.4*7*s,2.6*s);else{g.globalAlpha=(1-a)*wl('water');dot(g,BRINE,x-(a-.4)*W*.11*p.q,hz-H*.008+2+p.s*4,(4+a*7)*s)}break;
   }}
  g.globalAlpha=1;
  /* pressure spreading from the disposal well until the fault slips */
  var qx=fault(H*.86),qy=H*.86,cyc=t%7/7;f=.6+.7*(b.quake||0);
  for(i=0;i<3;i++){a=(cyc*1.4-i*.14);if(a>0&&a<1){g.strokeStyle='rgba(150,186,196,'+(1-a)*.6*Math.min(1,f)+')';g.lineWidth=1.5;g.beginPath();g.arc(dispX,H*.89,a*(qx-dispX)*1.1+4,0,TAU);g.stroke()}
   a=(cyc-.5-i*.08)*2;if(a>0&&a<1){g.strokeStyle='rgba(241,237,228,'+(1-a)*.85*Math.min(1,f)+')';g.lineWidth=2;g.beginPath();g.arc(qx,qy,a*H*.15*f+3,0,TAU);g.stroke()}}
 };
 this.still=function(){t=5.1};
}

/* ---------- sound, made here: off until asked for ---------- */
var ac=null,sn={},soundOn=false;
function audio(){
 var C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();
 var n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),l=0,i;for(i=0;i<n;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}
 function gain(v,to){var g=ac.createGain();g.gain.value=v;g.connect(to);return g}
 function noise(type,f,q,v,off,to){var s=ac.createBufferSource(),k=ac.createBiquadFilter(),g=gain(v,to);s.buffer=b;s.loop=true;k.type=type;k.frequency.value=f;k.Q.value=q;s.connect(k);k.connect(g);s.start(0,off);return g}
 function lfo(f,depth,p){var o=ac.createOscillator(),g=ac.createGain();g.gain.value=depth;o.frequency.value=f;o.connect(g);g.connect(p);o.start()}
 sn.out=gain(0,ac.destination);sn.deep=noise('lowpass',150,.6,0,0,sn.out);sn.flow=noise('bandpass',520,.8,0,1,sn.out);
 sn.sea=gain(0,sn.out);lfo(.09,.09,noise('lowpass',620,.4,.13,2,sn.sea).gain);sn.next=0;return true}
function blip(at,v){var o=ac.createOscillator(),g=ac.createGain(),f=220+Math.random()*420;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*1.9,at+.09);
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.015);g.gain.exponentialRampToValueAtTime(.0005,at+.13);o.connect(g);g.connect(sn.out);o.start(at);o.stop(at+.15)}
function sing(){if(!ac||!soundOn||!cur)return;var T=ac.currentTime,k=cur.id,l=cur.api.level;
 sn.deep.gain.setTargetAtTime(k==='risks'?.1:.34,T,.6);sn.flow.gain.setTargetAtTime(k==='risks'?0:.03+.11*l,T,.4);sn.sea.gain.setTargetAtTime(k==='risks'?1:0,T,.8);
 if(sn.next<T)sn.next=T+.05;while(sn.next<T+.15){if(k!=='risks')blip(sn.next,.012+.03*Math.random()*(.4+l));sn.next+=(.1+Math.random()*.6)/(.35+l)}}
function sndOut(){if(!ac)return;var play=soundOn&&cur&&!document.hidden;if(play)ac.resume();sn.out.gain.setTargetAtTime(play&&!paused?.7:0,ac.currentTime,.3)}

/* ---------- run ---------- */
var scenes=[],cur=null;
function Stage(id,Make){
 var el=document.getElementById(id),cv=el.querySelector('canvas'),g=cv.getContext('2d'),me={id:id,el:el,cv:cv,api:{level:0},vis:0},W=0,H=0,D=1,raf=0,last=0,cap=2,acc=0,n=0;
 var sc=me.sc=new Make(me.api),shown=false;
 function size(){var w=el.clientWidth,h=el.clientHeight,d=Math.min(window.devicePixelRatio||1,cap,small?2:1.75);if(!w||!h||(w===W&&h===H&&d===D))return false;
  W=w;H=h;D=d;cv.width=Math.round(W*D);cv.height=Math.round(H*D);sc.size(W,H,D);shown=false;return true}
 function paint(){g.setTransform(D,0,0,D,0,0);g.globalAlpha=1;sc.draw(g)}
 me.refresh=function(){if(!me.vis)return;size();
  if(calm){sc.still();sc.step(0);paint();shown=true}
  else if(!shown){sc.step(0);paint();shown=true}};
 function frame(now){raf=requestAnimationFrame(frame);var real=last?(now-last)/1000:.016,dt=Math.min(real,1/30);last=now;
  sc.step(dt);paint();if(cur===me)sing();
  /* a slow device gets a lower resolution, never fewer facts */
  acc+=Math.min(real,.1);if(++n>=90){if(acc/n>.03&&cap>.8){cap=Math.max(.75,Math.min(D,cap)-.35);size()}acc=n=0}}
 me.sync=function(){var go=me.vis>0&&!document.hidden&&!calm&&!paused;if(go&&!raf){last=0;acc=n=0;raf=requestAnimationFrame(frame)}else if(!go&&raf){cancelAnimationFrame(raf);raf=0}};
 function pt(e,tap){if(!sc.point||calm||paused)return;var b=cv.getBoundingClientRect();sc.point(e.clientX-b.left,e.clientY-b.top,tap);if(id==='reservoir')hush(el)}
 el.addEventListener('pointermove',function(e){if(e.target===cv||e.pointerType==='mouse')pt(e,false)});
 cv.addEventListener('pointerdown',function(e){pt(e,true)});
 cv.addEventListener('keydown',function(e){if(id==='reservoir'&&(e.key===' '||e.key==='Enter')&&!calm&&!paused){e.preventDefault();sc.point(W/2,H*.62,true);hush(el)}});
 me.resize=function(){if(me.vis&&size()){if(calm){sc.still();sc.step(0)}else sc.step(0);paint();shown=true}};
 scenes.push(me);return me}
function hush(el){var h=el.querySelector('.hint');if(h&&!h.dataset.t)h.dataset.t=setTimeout(function(){h.classList.add('gone')},3500)}

function start(){
 var res=Stage('reservoir',Reservoir),ben=Stage('benefits',Pores),risk=Stage('risks',Coast);
 function hints(){
  res.el.querySelector('.hint').textContent=calm?'Still picture: CO2 pushes the oil towards the production well':coarse?'Tap the rock to inject CO2':'Move the pointer to inject CO2'}
 hints();
 /* only the scenes on screen run; the most visible one owns the sound */
 var io=new IntersectionObserver(function(es){es.forEach(function(e){scenes.forEach(function(s){if(s.el===e.target)s.vis=e.isIntersecting?e.intersectionRect.height:0})});
  cur=null;scenes.forEach(function(s){if(s.vis>0){s.refresh();if(!cur||s.vis>cur.vis)cur=s}s.sync()});sndOut()},{threshold:[0,.25,.5,.75,1]});
 scenes.forEach(function(s){io.observe(s.el)});
 var pend=0;window.addEventListener('resize',function(){clearTimeout(pend);pend=setTimeout(function(){scenes.forEach(function(s){s.resize()})},80)});
 document.addEventListener('visibilitychange',function(){scenes.forEach(function(s){s.sync()});sndOut()});
 function onCalm(){calm=calmQ.matches;hints();btns('.js-pause',function(b){b.hidden=calm});scenes.forEach(function(s){s.refresh();s.sync()})}
 if(calmQ.addEventListener)calmQ.addEventListener('change',onCalm);

 function btns(sel,fn){[].forEach.call(document.querySelectorAll(sel),fn)}
 btns('.js-pause',function(b){b.hidden=calm;b.addEventListener('click',function(){paused=!paused;btns('.js-pause',function(x){x.setAttribute('aria-pressed',paused)});scenes.forEach(function(s){s.sync()});sndOut()})});
 btns('.js-snd',function(b){b.addEventListener('click',function(){if(!ac&&!audio())return;soundOn=!soundOn;btns('.js-snd',function(x){x.setAttribute('aria-pressed',soundOn)});sndOut();sing()})});

 /* scene 2: before and after */
 btns('[data-when]',function(b){b.addEventListener('click',function(){var v=+b.getAttribute('data-when');btns('[data-when]',function(x){x.setAttribute('aria-pressed',x===b)});ben.sc.when(v);ben.el.querySelector('.hint').textContent=v?'CO2 carries oil away, and some stays behind':'Oil sits trapped between the grains';
  if(calm||paused){ben.sc.still();ben.cv.getContext('2d').globalAlpha=1;ben.sc.draw(ben.cv.getContext('2d'))}})});

 /* scene 3: markers and cards */
 var open=null,marks=[].slice.call(document.querySelectorAll('.mark'));
 function card(m){return document.getElementById(m.getAttribute('aria-controls'))}
 function show(m,focusBack){
  if(open&&open!==m||!m){if(open){open.setAttribute('aria-expanded','false');card(open).hidden=true;if(focusBack)open.focus()}open=null}
  risk.sc.active(m&&m.getAttribute('data-risk'));if(!m)return;
  open=m;m.setAttribute('aria-expanded','true');var c=card(m),W=risk.el.clientWidth,H=risk.el.clientHeight;c.hidden=false;risk.el.querySelector('.hint').classList.add('gone');c.classList.toggle('up',m.offsetTop>H*.5);
  /* the first spot, near the marker, that hides no marker */
  var w=c.offsetWidth,h=c.offsetHeight,x=m.offsetLeft,y=m.offsetTop,best=null;
  [[x+42,y-h*.4],[x-w-42,y-h*.4],[x+42,y-h+20],[x-w-42,y-h+20],[x-w/2,y-h-32],[x+42,y-20],[x-w-42,y-20],[x-w/2,y+48],[x-w*.2,y-h-32],[x-w*.8,y-h-32],[x+110,y-h*.4],[x-w-110,y-h*.4]].forEach(function(q){
   var a=clamp(q[0],12,W-w-12),b=clamp(q[1],64,Math.max(64,H-h-60)),hit=0;
   marks.forEach(function(k){if(Math.abs(k.offsetLeft-a-w/2)<w/2+k.offsetWidth/2&&Math.abs(k.offsetTop-b-h/2)<h/2+k.offsetHeight/2)hit+=k===m?3:1});
   if(!best||hit<best[2])best=[a,b,hit]});
  c.style.setProperty('--cx',best[0]+'px');c.style.setProperty('--cy',best[1]+'px');
 }
 marks.forEach(function(m){
  var byHover=0;
  m.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&open!==m){show(m);byHover=Date.now()}});
  m.addEventListener('click',function(){if(open===m&&Date.now()-byHover>500)show(null);else show(m)});
  card(m).querySelector('.x').addEventListener('click',function(){show(null,true)})});
 risk.cv.addEventListener('pointerdown',function(){show(null)});
 risk.el.addEventListener('keydown',function(e){if(e.key==='Escape'&&open){e.stopPropagation();show(null,true)}});

 /* moving between scenes: links, or the left and right arrow keys */
 function go(s,focus){s.el.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});if(focus)s.el.querySelector('h1,h2').focus({preventScroll:true})}
 btns('.scene-nav a',function(a){a.addEventListener('click',function(e){e.preventDefault();var id=a.getAttribute('href').slice(1);scenes.forEach(function(s){if(s.id===id)go(s,true)});history.replaceState(null,'','#'+id)})});
 document.addEventListener('keydown',function(e){
  if((e.key!=='ArrowRight'&&e.key!=='ArrowLeft')||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  if(e.target.closest&&e.target.closest('input,textarea,select,nav.top,.srch,.risk'))return;
  if(!cur)return;var i=scenes.indexOf(cur)+(e.key==='ArrowRight'?1:-1);if(scenes[i]){e.preventDefault();go(scenes[i],true)}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
