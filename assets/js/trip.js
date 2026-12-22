/* The journey down the well. render(p) draws the whole stage from scroll progress p, 0 to 1, and keeps no state of its
   own, so scrolling up plays it backwards. tick() eases p toward the scroll position. */
(function(){
'use strict';
var root=document.documentElement,trip=document.getElementById('trip');if(!trip)return;
root.classList.add('home-js');
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var Q=new URLSearchParams(location.search),calm=root.classList.contains('rm'),base=(root.getAttribute('data-root')||'')+'assets/home/';
var clamp=function(v,a,b){a=a===undefined?0:a;b=b===undefined?1:b;return v<a?a:v>b?b:v},lerp=function(a,b,t){return a+(b-a)*t},seg=function(p,a,b){return clamp((p-a)/(b-a))},
 smooth=function(t){return t*t*(3-2*t)},out=function(t){return 1-Math.pow(1-t,3)};

/* The track is measured in pixels of scroll. While drilling, the rock moves exactly as far as the reader scrolls.
   Z: through the rotary table. C: total depth. Then the liner, back up to the reservoir, the perforations, the dive into
   a pore, the ride up the tubing, out of the wellhead at night, up to see the world, and a new morning. */
var Z,C,LINER,BACK,FIRE,DIVE,RIDE,OUT,RISE,DAWN,T,TD,AT={},rtl=root.dir==='rtl',UNIT=root.lang==='ar'?' م':' m';
/* casing shoes, as fractions of a frame down the column of six frames, and the depth each one stands for */
var SHOE=[.72,1.87,2.84,3.86],DEPTH=[];

/* ---------- pictures ---------- */
var S={},F={},P={};
['s1','s2','s8','s9','ride','floor','floor0'].forEach(function(i){S[i]=document.getElementById(i)});
$$('[data-l]',trip).forEach(function(e){F[e.dataset.k||e.dataset.l]=e});
$$('[data-s]',trip).forEach(function(e){(P[e.dataset.s]=P[e.dataset.s]||[]).push(e)});
/* rows of perforations between 3130 and 3240 m, a pair to a row */
var ROWS=8,shots=[],jets=[],LEN=[.86,1,.78,.95,.9,.74,1,1,.92,.8,.97,.88,.82,.94,.76,.9];
for(var i=0;i<ROWS*2;i++){var a=new Image(),b=new Image();a.alt=b.alt='';a.dataset.s='shot';b.dataset.s='jet';$('#shots').appendChild(a);$('#jets').appendChild(b);shots.push(a);jets.push(b)}
/* the well: for each string, the open hole the bit leaves and the casing that is run into it */
var CAS=[['cas30',1500,1440],['cas20',1600,1540],['cas13',1700,1640],['cas9',2000,1940]],SEC=[];
var mk=function(c,p){var e=document.createElement('div');e.className=c;p.appendChild(e);return e},im=function(n,p){var e=new Image();e.alt='';e.dataset.s=n;p.appendChild(e);(P[n]=P[n]||[]).push(e);return e};
for(i=4;i>=0;i--){var se=mk('sec',$('#well')),op=mk('open',se);SEC[i]={e:se,open:op,holes:(i<4?[0,1,2]:[0,1,2,3,4,5,6]).map(function(){return im('hole26',op)})};if(i<4){SEC[i].run=mk('run',se);SEC[i].cas=[0,1,2].map(function(){return im(CAS[i][0],SEC[i].run)}).reverse()}}
var LSHOE,LIN=mk('sec',$('#lin')),LRUN=mk('run',LIN),LC=[0,1,2,3,4,5,6].map(function(){return im('cas7',LRUN)}),CH=[];LSHOE=im('shoe7',LRUN);
var TB=[0,1,2,3,4,5,6].map(function(){var e=new Image();e.alt='';e.className='fr';e.dataset.l='tube';$('#tb').appendChild(e);return e}),RG=$$('.ring',trip),GN=1500;
for(i=0;i<9;i++)CH.push($('#tool').insertBefore(document.createElement('i'),P.pipe[0]));
var mq=matchMedia('(prefers-color-scheme: dark)'),night=false,tall=innerWidth<innerHeight,big;
function isNight(){var t=root.getAttribute('data-theme');return t?t==='dark':mq.matches}
function url(e){var n=e.dataset.l||e.dataset.s,t=night||e.dataset.n!==undefined?'-night':'';return base+n+t+'-'+(e.dataset.s?'1':tall?'p':big?'3840':'2048')+'.webp'}
function pics(r){return r.matches('img')?[r]:$$('img',r)}
var want=[];
function load(list){want=want.concat(list);return Promise.all(list.map(function(e){var u=url(e);if(e.getAttribute('src')===u)return;e.src=u;return e.decode?e.decode().catch(function(){}):0}))}
function reink(){night=isNight();root.toggleAttribute('data-night',night);want.forEach(function(e){var u=url(e);if(e.getAttribute('src')!==u)e.src=u})}

/* ---------- layout ---------- */
var ww,vw,vh,W,H,X,Y,u0,q,ax,sk,wall,tip,HW=[],G=[],diag,word=$('#word'),stage=$('#stage');
var BOX={bop:[160,380],fossil:[300,300],'rig-mast':[900,1560],'rig-base':[2300,430],deck:[640,560],table:[400,400],bore:[500,500],pipe:[120,1500],bit26:[270,340],shot:[620,150],jet:[260,200],throat:[1000,1000]};
/* sprites keep a large natural size and are scaled down, so a zoom never runs out of pixels early */
var NAT={bop:1500,'rig-mast':1300,'rig-base':2600,deck:1900,table:1800,bore:1800,throat:2000};
function unit(n){return (NAT[n]||BOX[n][0])/BOX[n][0]}
var GL=[[.155,.3],[.135,.71],[.36,.835],[.64,.835],[.865,.7],[.845,.3],[.5,.165]],GS=[[.13,.47],[.37,.47],[.61,.47],[.85,.47],[.13,.81],[.37,.81],[.61,.81]],GP=[[.25,.355],[.7,.38],[.27,.53],[.72,.555],[.26,.705],[.7,.73],[.27,.88]];
var ZR=function(d){return (d-3030)/260};
function layout(){
 vw=stage.clientWidth;vh=stage.clientHeight;var t=vw<vh;if(t!==tall){tall=t;reink()}
 var ar=tall?.5:16/9;H=Math.max(vh,vw/ar)*1.04;W=H*ar;X=(vw-W)/2;Y=(vh-H)/2;diag=Math.hypot(vw,vh)/2;
 Object.keys(F).map(function(k){return F[k]}).concat(TB).forEach(function(e){e.style.width=W+'px';e.style.height=H+'px'});
 Object.keys(BOX).forEach(function(k){var e=k==='shot'?shots:k==='jet'?jets:P[k];(e||[]).forEach(function(i){i.style.width=BOX[k][0]*unit(k)+'px';i.style.height=BOX[k][1]*unit(k)+'px'})});
 u0=tall?Math.min(vh*.56,vw*1.5)/1830:vh*.735/1830;
 q=tall?Math.min(vw/390*.4,vh/844*.5):Math.min(vh/900,vw/1300)*.9;ax=Math.round(vw*(tall?.165:.7));if(rtl)ax=vw-ax;
 Z=vh*1.5;C=Z+5*H;var at=C,leg=function(rest,run){at+=vh*rest;var a=at;at+=vh*run;return [a,at]};
 LINER=leg(.3,.5);BACK=leg(.15,.75);FIRE=leg(-.1,.7);DIVE=leg(.05,1.05);RIDE=leg(.35,1);OUT=leg(0,1);RISE=leg(.12,.9);DAWN=leg(.45,.85);T=DAWN[1]+vh*.2;trip.style.height=T+vh+'px';
 ['s2-soil','s3-water','s4-shale','s5-deep','s7-rock','s6-base'].forEach(function(n,i){F[n].style.height=H+1+'px';put(F[n],X,i*H,1)});
 /* each hole is as wide as the casing above it, so the well narrows as it goes down */
 var ks=[q];ks[1]=270*q/364;ks[2]=280*ks[1]/315;ks[3]=241*ks[2]/294;ks[4]=231*ks[3]/221;HW=[324*q,364*ks[1],315*ks[2],294*ks[3],221*ks[4]];
 var bw=[380,420,370,350,270];
 TD=5*H+vh*(tall?.6:.66)-Y;
 SEC.forEach(function(s,i){var k=ks[i],w=bw[i]*k,t=i?SHOE[i-1]*H:-H*.2,L=(i<4?SHOE[i]*H:TD)-t,kh=HW[i]/234,pad=i<4?24*k:0;s.t=t;s.L=L;
  box(s.e,ax-w/2,t,w,L+pad);
  s.holes.forEach(function(e,n){box(e,w/2-140*kh,n*1480*kh,280*kh,1500*kh)});
  if(s.cas)s.cas.forEach(function(e,n){box(e,0,L-CAS[i][2]*k-n*1260*k,w,CAS[i][1]*k)})});
 var k7=ks[4],s4=SEC[4];LINL=5*H+(TD-5*H)*110/190-s4.t;box(LIN,ax-135*k7,s4.t,270*k7,LINL+13*k7);box(LSHOE,0,LINL-380*k7,270*k7,420*k7);LC.forEach(function(e,n){box(e,0,n*1200*k7,270*k7,1300*k7)});
 sk=tall?q*.8:q*.72;wall=110*k7;tip=[ax+(tall!==rtl?1:-1)*(wall+606*sk),Y+H*ZR(lerp(3134,3236,3/(ROWS-1)))];
 /* on a phone the dark dune rises to carry a longer first line */
 N1=tall?1+Math.max(0,SAY.t1.offsetHeight-90)/(vh*.17):1;
 DEPTH=[[0,0],[SHOE[0]*H,80],[SHOE[1]*H,600],[SHOE[2]*H,1800],[SHOE[3]*H,2900],[4*H,3030],[5*H,3290],[TD,3480]];
 /* the words lie in the calm bed of each frame */
 [['t2',0,.36,.32],['t3',1,.36,.31],['t4',2,.27,.3],['t5',3,.3,.25],['t6',5,.3,.27]].forEach(function(a){SAY[a[0]].style.top=(a[1]+a[tall?3:2])*H+'px'});
 SAY.t7.style.top=4*H-Y+(tall?74:Math.max(72,vh*.078))+'px';
 WT=['t2','t3','t4','t5','t6','t7'].map(function(n){return {e:SAY[n],y:SAY[n].offsetTop,h:SAY[n].offsetHeight,kids:[].map.call(SAY[n].children,function(k){return {e:k,y:SAY[n].offsetTop+k.offsetTop}})}});
 AT={t1:0,t2:Z+vh*.06,t3:Z+H*1.02,t4:Z+H*2,t5:Z+H*3,t6:C,t7:FIRE[1],t8:DIVE[1]+vh*.15,t9:RISE[1]+vh*.2,t10:T};
 var lk=(tall?vw*.5:vh*.27)/300,ly=tall?.66:.05,lh=tall?.31:.83,lx=tall?vw*.38:vw*.785;LK=[lk,ly,lh];box(LOG,rtl?vw-lx-300*lk:lx,3*H+ly*H,300*lk,lh*H);box(LOG.firstChild,0,0,300*lk,1080*lk);
 V0=W/(14*u0);var a9=344/14*W;box($('#line'),-W/2,-166/14*W,W,a9);RG.forEach(function(e){e.style.width=e.style.height='1000px'});P.globe[0].style.width=P.globe[0].style.height=GN+'px';
 var fs=tall?vw*.192:Math.min(vw*.19,vh*.38);word.style.fontSize=fs+'px';
 var low=!tall&&vh<=520,L=tall?GP:low?GS:GL,r=tall?Math.min(vw*.385,vh*.172):low?vh*.33:Math.min(vh*.305,vw*.195);ww=word.offsetWidth;
 G=$$('.grains a').map(function(e,i){e.style.width=e.style.height=r+'px';e.style.fontSize=clamp(r*.069,13.5,22)+'px';return {e:e,x:(rtl?1-L[i][0]:L[i][0])*vw,y:L[i][1]*vh,r:r}});
}
var N1=1,WT=[],box=function(e,x,y,w,h){var s=e.style;s.left=x.toFixed(2)+'px';s.top=y.toFixed(2)+'px';s.width=w.toFixed(2)+'px';s.height=h.toFixed(2)+'px'};
/* a part inherits, so it always goes when its scene goes */
var show=function(e,v){var s=v?(e.classList.contains('sc')?'visible':'inherit'):'hidden';if(e._v!==s)e.style.visibility=e._v=s;return !!v};
var put=function(e,x,y,sx,sy){e.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+sx.toFixed(5)+(sy===undefined||sy===sx?'':','+sy.toFixed(5))+')'};
/* a sprite by its own units: (bx,by) in its box lands on (x,y), k px to a unit, ky for foreshortening */
var pin=function(e,n,bx,by,x,y,k,ky){ky=ky===undefined?k:ky;var c=unit(n);put(e,x-bx*k,y-by*ky,k/c,ky/c)};
/* a full frame scaled by k about frame point (fx,fy), which lands on (x,y) */
var frame=function(n,fx,fy,x,y,k){put(F[n],x-fx*W*k,y-fy*H*k,k)};
/* the dark foreground dune sits under the words, so it swaps sides with them */
var dune=function(n,y,k){var f=tall?.5:.1,x=(tall?.5:.1)*vw;if(rtl)put(F[n],vw-x+f*W*k,y-H*k,-k,k);else frame(n,f,1,x,y,k)};
var circle=function(e,x,y,rx,ry){e.style.clipPath=rx>diag*1.6&&ry>diag*1.6?'none':'ellipse('+rx.toFixed(1)+'px '+ry.toFixed(1)+'px at '+x.toFixed(1)+'px '+y.toFixed(1)+'px)'};

/* ---------- the drawing: s is pixels scrolled into the journey ---------- */
function render(s){
 var z=seg(s,vh*.05,Z),cx=vw/2,dr=seg(s,0,vh*.05),i;
 /* 1. The rig. The camera cranes over it: the side view foreshortens as the plan view of the floor opens up. */
 var on1=z<1,zl=z*(.35+.65*z)*1.0,rEnd=diag*1.12,zs=Math.exp(Math.log(rEnd/(42.5*u0))*zl),k=u0*zs;
 var th=lerp(.1,Math.PI/2,smooth(seg(z,.1,.66))),co=Math.cos(th),si=Math.sin(th);
 var gy=vh*(tall?.745:.8),fy0=gy-372*u0,fx=cx,fy=lerp(fy0,vh/2,smooth(seg(z,0,.55)));
 show(S.floor,on1);show(S.floor0,on1);var side=on1&&z<.68;
 if(show(S.s1,side)){
  var g=fy+(350*si+372*co)*k,b=Math.pow(zs,.42),drift=dr*.012;
  frame('s1-sky',.5,tall?.6:.63,cx,(tall?.6:.63)*H+Y-(gy-g)*.35-si*vh*.55*smooth(seg(z,.1,.6))+0,1+.12*z+.02);
  put(word,-ww/2,vh*(tall?.165:.09)-z*vh*.9-drift*vh,1+z*.9);
  frame('s1-mid',.5,(gy-Y)/H,cx,g,b);
  pin(P['rig-base'][0],'rig-base',1150,0,fx,fy+350*si*k,k,k*co);
 }
 if(on1){
  var rh=42.5*k,tb=230/400*k;
  pin(P.deck[0],'deck',320,280,fx,fy,k*1.25,k*1.25*si);pin(P.table[0],'table',200,200,fx,fy,tb,tb*si);
  show(P.deck[0],rh<diag*.8);
  /* the derrick is nearer the lens than the floor, so it opens up and passes on every side */
  var mk=k*Math.exp(2.3*smooth(seg(z,.2,.62)));if(show(P['rig-mast'][0],mk*150<diag*1.4&&z<.62))pin(P['rig-mast'][0],'rig-mast',450,1560,fx,fy,mk,mk*Math.max(co,.12));
  /* down the hole: the bore closes ahead, then passes */
  var gb=Math.exp(Math.log(3.1)*smooth(seg(z,.5,1))),ri=rh*.371*gb,bk=rh/248*gb;
  put($('#pit'),fx-rh*1.03,fy-rh*1.03*si,rh*1.03/100,rh*1.03*si/100);
  var bo=P.bore[0];if(show(bo,z>.18)){pin(bo,'bore',250,250,fx,fy,bk,bk*si);var c=rh/bk*unit('bore')*1.02,m=250*unit('bore');bo.style.clipPath='circle('+c.toFixed(1)+'px at '+m+'px '+m+'px)'}
 }
 if(show(F['s1-near'],z<.5))dune('s1-near',vh-Y+z*vh*1.5-dr*vh*.01,(tall?N1:1.3)+z*1.4);


 /* 2 to 7. Drilling. One long column of rock; the bit holds its place on screen and cuts down through it. */
 var cam=s<C?clamp(s-Z,0,5*H):5*H-H*smooth(seg(s,BACK[0],BACK[1])),d=seg(s,DIVE[0],DIVE[1]),v=1,ox=0,oy=0,B=0;
 var tx=lerp(tip[0],cx,smooth(seg(d,0,.6))),ty=lerp(tip[1],vh*(tall?.45:.5),smooth(seg(d,0,.6)));
 if(show(S.s2,z>.45&&d<.86)){
  if(on1)circle(S.s2,fx,fy,ri,ri*si);else if(S.s2.style.clipPath!=='none')S.s2.style.clipPath='none';
  var dx=0;
  if(z<1){v=lerp(1.9,1,smooth(seg(z,.5,1)));ox=cx*(1-v);oy=vh/2*(1-v);dx=(cx-ax)*(1-smooth(seg(z,.62,.97)))}
  if(d>0){v=Math.exp(Math.log(16)*d*d*(1.6-.6*d));ox=tx-tip[0]*v;oy=ty-tip[1]*v}
  var go=function(e,x,y){put(e,ox+x*v,oy+y*v,v)},top=Y-cam;
  go(ROCK,0,top);go(WELL,dx,top);
  /* boulders and ledges nearer the lens slide by a little faster */
  [['s2-near',0],['s4-near',2],['s7-near',4]].forEach(function(a){var h=cam-a[1]*H;if(show(F[a[0]],Math.abs(h)<H*1.1))go(F[a[0]],X,Y-h*1.18)});
  var fo=P.fossil[0],fk=(tall?vw*.27:vh*.27)/300,fx0=vw*(tall?.55:.775),fw=2*H+H*(tall?.77:.44),fys=fw+top-(cam-2*H)*.12;if(show(fo,z>=1&&fys<vh+200&&fys>-300))fo.style.transform='translate3d('+(rtl?vw-fx0-300*fk:fx0).toFixed(1)+'px,'+fys.toFixed(1)+'px,0) scale('+fk.toFixed(4)+') rotate('+((cam-2*H)/vh*7).toFixed(2)+'deg)';
  /* the bit, and the hole it leaves */
  var out1=smooth(seg(s,C,LINER[1]))*vh*1.15,by=vh*lerp(tall?.5:.52,tall?.6:.66,smooth(seg(s,Z,Z+vh*.4)));B=s<C?by+cam-Y:TD;by-=out1;
  var hw=HW[0];for(i=0;i<4;i++)hw=lerp(hw,HW[i+1],smooth(seg(B,SHOE[i]*H-vh*.02,SHOE[i]*H+vh*.1)));
  go(LOGC,0,top);var lc=Math.max(0,(3*H+(LK[1]+LK[2])*H)-B);if(show(LOG,B>(3+LK[1])*H&&cam<4.2*H)&&LOG.c!==lc){LOG.c=lc;LOG.style.clipPath='inset(0 0 '+lc.toFixed(1)+'px 0)'}
  var bk=hw/262,sh=z<1?0:Math.sin(cam/5)*.9;
  if(show(TOOL,s<LINER[1])){go(TOOL,dx,0);pin(P.bit26[0],'bit26',135,325,ax+sh,by,bk);
   var pk=bk*.92,pt=by-318*bk;for(i=0;i<3;i++)pin(P.pipe[i],'pipe',60,1500,ax,pt-i*1498*pk,pk);
   /* cuttings carried up beside the pipe, faster than the rock goes by */
   var rg=by-280*bk;CH.forEach(function(e,n){var u=(cam*1.5+n*Math.abs(rg)/9)%Math.max(1,rg),x=(n%2?-1:1)*hw*(.27+(n*7%5)*.022);e.style.transform='translate3d('+(ax+x-4).toFixed(1)+'px,'+(rg-u).toFixed(1)+'px,0) rotate('+(u*2+n*50|0)+'deg)'})}
  SEC.forEach(function(e,i){var bot=e.t+e.L,on=bot>cam-Y-60&&e.t<cam-Y+vh+60&&B>e.t;if(!show(e.e,on||z<1&&i===0))return;
   var c=Math.max(0,bot-(B-60*bk));if(e.c!==c){e.c=c;e.open.style.clipPath='inset(0 0 '+c.toFixed(1)+'px 0)'}
   if(e.run){var r=out(seg(B,bot+vh*.03,bot+vh*.4));if(show(e.run,r>0))e.run.style.transform='translate3d(0,'+(-(e.L+30)*(1-r)).toFixed(1)+'px,0)'}});
  /* the liner goes in with the guns inside it, then they fire row by row */
  var ln=out(seg(s,LINER[0],LINER[1]));if(show(LINE,ln>0)){go(LINE,0,top);LRUN.style.transform='translate3d(0,'+(-(LINL+40)*(1-ln)).toFixed(1)+'px,0)'}
  var f=seg(s,FIRE[0],FIRE[1])*(ROWS+1.6),fr=show(SHOTS,f>0);show(JETS,f>0);
  if(fr){go(SHOTS,0,top);go(JETS,0,top);
   for(i=0;i<ROWS*2;i++){var r=i>>1,dir=i%2?-1:1,k1=clamp((f-r)/1.6),y=4*H+H*ZR(lerp(3134,3236,r/(ROWS-1)));
    if(show(shots[i],k1>0))shots[i].style.transform='translate3d('+(ax+dir*wall*.9).toFixed(1)+'px,'+(y-75).toFixed(1)+'px,0) scale('+(dir*sk*LEN[i]*out(k1)).toFixed(4)+','+(sk*(.55+.45*k1)).toFixed(4)+')';
    var j=clamp((f-r)/.9),jk=Math.sin(Math.PI*Math.pow(j,.6));if(show(jets[i],j>0&&j<1))jets[i].style.transform='translate3d('+(ax+dir*wall*.7).toFixed(1)+'px,'+(y-100).toFixed(1)+'px,0) scale('+(dir*sk*1.3*jk).toFixed(4)+','+(sk*1.3*jk).toFixed(4)+')'}}
 }

 /* into the pore: the mouth is ringed with sand grains */
 var pr=lerp(.6,1,seg(d,0,.05))*Math.exp(lerp(Math.log(vh*.006),Math.log(diag*1.35),smooth(seg(d,.05,1))*.35+seg(d,.05,1)*.65)),tro=document.getElementById('throat');
 if(show(tro,d>.05&&d<1))pin(tro,'throat',500,500,tx,ty,pr/120);
 SAY.t8.style.opacity=d>.05?1:0;
 rt=seg(s,RIDE[0],RIDE[1]);if(show(S.s8,d>.05&&rt<.9)){
  circle(S.s8,tx,ty,d<1?pr*1.42:1e6,d<1?pr*1.42:1e6);
  var a=smooth(seg(d,.35,1)),st=seg(s,DIVE[1],T),c0=vw/2,c1=vh*(tall?.45:.5);
  frame('pore-oil',.5,tall?.45:.5,lerp(tx,c0,a),lerp(ty,c1,a),lerp(1.35,1.06,a)-st*.02);
  G.forEach(function(g,i){var far=.8+(i*37%10)/25,n=lerp(.12,1,Math.pow(a,far)),xx=lerp(lerp(tx,c0,a)+(g.x-c0)*n,g.x,st),yy=lerp(ty,c1,a)+(g.y-c1)*n;g.e.style.transform='translate3d('+(xx-g.r/2).toFixed(1)+'px,'+(yy-g.r/2+Math.sin(st*3+i)*3*st).toFixed(1)+'px,0) scale('+lerp(.16,1,Math.pow(a,far)).toFixed(4)+')'});
  var pn=smooth(seg(d,.7,1));frame('pore-near',.5,.5,cx,vh/2,lerp(1.9,1.02,pn));
  var hd=seg(d,.86,1);T8.forEach(function(e){e.style.opacity=hd.toFixed(3)});
 }

 climb(s,cx,rt);

 /* words: the first line leaves with the rig, the rest ride with the rock */
 var o1=1-seg(s,vh*.06,vh*.26);if(SAY.t1._o!==o1){SAY.t1._o=o1;SAY.t1.style.opacity=o1;SAY.t1.style.transform='translate3d(0,'+(-(1-o1)*40).toFixed(1)+'px,0)';SAY.t1.classList.toggle('on',o1>.5)}
 var wo=smooth(seg(z,.95,1))*(1-seg(d,0,.1));WORDS.style.opacity=wo;put(WORDS,0,Y-cam,1);
 WT.forEach(function(w){var y=w.y+Y-cam,on=wo>.5&&y+w.h>0&&y<vh;if(w.on!==on){w.on=on;w.e.classList.toggle('on',on)}
  /* each line is gone before it runs under the menu */
  w.kids.forEach(function(k){var o=seg(k.y+Y-cam,34,64);if(k.o!==o)k.e.style.opacity=k.o=o})});
 var t8=d>.84&&rt<.2;if(SAY.t8._on!==t8){SAY.t8._on=t8;SAY.t8.classList.toggle('on',t8)}
 var m=0;if(rt>0)m=3185*(1-UPY);else if(s>C)m=lerp(3480,3185,smooth(seg(s,BACK[0],FIRE[1])));else if(z>=1){for(i=1;i<DEPTH.length;i++)if(B<=DEPTH[i][0]||i===DEPTH.length-1){m=lerp(DEPTH[i-1][1],DEPTH[i][1],seg(B,DEPTH[i-1][0],DEPTH[i][0]));break}}else m=smooth(seg(z,.4,1))*render.m0;
 if(z>=1&&s-Z<1)render.m0=m;
 m=Math.round(m);if(m!==render.m){render.m=m;depth.textContent=(m>999?Math.floor(m/1000)+' '+('00'+m%1000).slice(-3):m)+UNIT}
 mark.style.transform='translate3d(0,'+(gh*s/T).toFixed(1)+'px,0)';
 /* light ink on steel and shale, dark ink on sand */
 var mid=(cam-Y+vh*.47)/H,gc=(rt>0?s<DAWN[0]+vh*.4||night:night?d<.6:z<1?z>.45&&z<.93:mid>1.95&&mid<4.28||mid>5.12)?'#f6efe2':'#111';if(gc!==render.c){render.c=gc;stage.style.setProperty('--gc',gc)}
 nav.classList.toggle('chip',s>vh*.12);ctl.classList.toggle('done',s>T-4);
 var hc=!tall||s>vh*.1&&d<.6||rt>.1&&s<RISE[0]+vh*.4;gauge.style.opacity=hc?1:0;ctl.style.opacity=hc?1:0;ctl.style.visibility=hc?'':'hidden';
}
var T8=[$('#t8 .mid')],SAY={},depth=$('#depth'),mark=$('#mark'),nav=$('nav.top'),ctl=$('#ctl'),gauge=$('#gauge'),gh=0;
$$('.say',trip).forEach(function(e){SAY[e.id]=e});
var ROCK=$('#rock'),WELL=$('#well'),TOOL=$('#tool'),LINE=$('#lin'),SHOTS=$('#shots'),JETS=$('#jets'),WORDS=$('#words');render.m0=70;
var LOGC=$('#logc'),LOG=mk('sec',LOGC),LK,LINL,V0,UPY=0,rt=0;im('log',LOG);

/* ---------- the way back up ---------- */
var site=function(R,rot){var a=(67.9+rot)*Math.PI/180;return [Math.sin(a)*R*.886,-Math.cos(a)*R*.886]};
function climb(s,cx,rt){
 var ot=seg(s,OUT[0],OUT[1]),r=seg(s,RISE[0],RISE[1]),w=seg(s,DAWN[0],DAWN[1]),gy=vh*(tall?.745:.8),rs=smooth(r),i;
 /* the camera backs out of the tubing, through the steel of the wellhead, until the whole rig stands there */
 var ev=smooth(ot)*.35+ot*.65,v=ot<1?Math.exp(Math.log(V0)*(1-ev)):Math.exp(Math.log(.012)*r*(.4+.6*r)),cy=lerp(vh/2,gy-192*u0,smooth(ot)),rx=cx;
 UPY=Math.min(1,(rt*rt*.5+rt*.5)*.92+ot*.08);
 /* the world: hidden below the dunes at first, then shrinking to a globe, then a wide horizon again */
 var R0=vw*(tall?5:2.6),R1=tall?Math.min(vw*.42,vh*.22):Math.min(vh*.37,vw*.25),R2=tall?vw*1.25:vw*.82,t0=gy+vh*.02,gx=tall?cx:vw*(rtl?.29:.71),t1=tall?vh*.31-R1:vh*.52-R1,t2=vh*(tall?.76:.745),dw=smooth(w);
 var R=Math.exp(lerp(lerp(Math.log(R0),Math.log(R1),rs),Math.log(R2),dw)),tp=lerp(lerp(t0,t1,rs),t2,dw),xx=lerp(lerp(cx,gx,rs),cx,dw),rot=-67.9*(1-rs)-67.9*dw,m=site(R,rot);
 if(show(S.s9,ot>0)){
  put(F['n-sky'],X,Y-rs*vh*.015,1);
  if(show(P.globe[0],r>0))P.globe[0].style.transform='translate3d('+(xx-GN/2).toFixed(1)+'px,'+(tp+R-GN/2).toFixed(1)+'px,0) rotate('+rot.toFixed(2)+'deg) scale('+(R/480*1000/GN).toFixed(4)+')';
  var b=Math.pow(Math.max(1,v),.22),down=r*r*.6+r*.6;
  if(show(F['n-mid'],r<1))frame('n-mid',.5,(gy-Y)/H,cx,gy+down*vh*.95,b+r*.25);
  if(show(F['n-near'],r<1))dune('n-near',vh-Y+down*vh*1.5+(b-1)*vh*1.3,(tall?1:1.3)*b+r*.3);
  /* the rig shrinks to one light on the globe */
  if(r>0){rx=lerp(cx,xx+m[0],rs);cy=lerp(gy,tp+R+m[1],rs)-192*u0*v}
  var rig=[P['rig-base'][1],P['rig-mast'][1],P.bop[0]],ry=cy-180*u0*v;
  rig[0].style.opacity=seg(v,9,6);show(rig[0],v<9&&r<1)&&pin(rig[0],'rig-base',1150,0,rx,ry,u0*v);show(rig[1],v<9&&r<1)&&pin(rig[1],'rig-mast',450,1560,rx,ry,u0*v);show(rig[2],r<1)&&pin(rig[2],'bop',80,0,rx,ry,u0*v);
  if(show(DOT,r>.8)){var ds=seg(r,.8,1);DOT.style.transform='translate3d('+(xx+m[0]-10).toFixed(1)+'px,'+(tp+R+m[1]-10).toFixed(1)+'px,0) scale('+(ds*(1+w*.35)).toFixed(3)+')'}
  /* morning comes up behind the horizon in flat rings of light */
  var sr=Math.min(vh*.2,vw*.3),sy=lerp(tp+R,t2-sr*.12,out(w)),rr=[diag*2.5,vh*.98,vh*.74,vh*.53,vh*.35,sr];
  RG.forEach(function(e,i){var q=i===5?1:Math.pow(seg(w,.04*(4-i),.55+.09*i),1.3);if(show(e,w>0&&q>0))e.style.transform='translate3d('+(xx-500).toFixed(1)+'px,'+(sy-500).toFixed(1)+'px,0) scale('+(rr[i]*q/500).toFixed(4)+')'});
 }
 if(show(S.ride,rt>0&&r<.8)){
  var k=14*u0*v/W,yb=6*H*(rt*rt*.55+rt*.45)+ot*H*1.2,k0=Math.floor((yb-vh/2)/H);if(ot===0){k=1;cy=vh/2;rx=cx}
  put(TBE,rx,cy,k);
  var ko=ot>0?seg(k,.17,.3):1;TB.forEach(function(e,i){e.style.opacity=ko;var n=k0-3+i;if(show(e,ko>0&&n>=0&&(ot>0||Math.abs(i-3)<2)))put(e,-W/2,yb-(n+1)*H-vh/2,1,1.001)});
  if(show(F['tube-end'],yb<vh*1.05))put(F['tube-end'],-W/2,yb-vh/2-1,1);
  show(LN,ot>.12);
 }
 var o9=seg(r,.86,1)*(1-seg(w,0,.07)),o10=seg(w,.84,.98);
 [['t9',o9],['t10',o10]].forEach(function(a){var e=SAY[a[0]];if(e._o!==a[1]){e._o=a[1];e.style.opacity=a[1];e.classList.toggle('on',a[1]>.5)}});
}
var TBE=$('#tb'),LN=$('#line'),DOT=$('#dot');

/* ---------- driving: the page scrolls natively and is never held; this only reads where it is ---------- */
var top=function(){return trip.getBoundingClientRect().top+scrollY};
var wasPast=false,cur=0,last=-1,ride=0,then=0,pos=0,btn=$('#auto'),TRIPTIME=75;
function drive(v){ride=v;pos=scrollY;btn.setAttribute('aria-pressed',v?'true':'false');btn.textContent=btn.getAttribute(v?'data-on':'data-off')}
function target(){var s=clamp(scrollY-top(),0,T);return calm?Object.keys(AT).map(function(k){return AT[k]}).reduce(function(a,b){return Math.abs(b-s)<Math.abs(a-s)?b:a}):s}
function goto(n,slow){drive(0);scrollTo({top:top()+AT[n],behavior:slow&&!calm?'smooth':'instant'})}
function tick(now){
 var gap=Math.min(250,now-then),dt=Math.min(50,gap);then=now;
 /* auto-drill gives way the moment the page is moved by anything else, scrollbar included */
 if(ride&&Math.abs(scrollY-pos)>4)drive(0);
 if(ride){pos+=T*gap/1000/TRIPTIME;var end=top()+T;if(pos>=end){pos=end;scrollTo(0,pos);drive(0)}else scrollTo({top:pos,behavior:'instant'})}
 var past=scrollY>top()+T+20;if(past!==wasPast){wasPast=past;nav.classList.toggle('past',past);last=-1}
 var t=target();cur=calm||Math.abs(t-cur)<.3?t:cur+(t-cur)*(1-Math.exp(-dt/45));if(hum.on)hum.set(cur,(cur-last)/Math.max(1,dt));
 if(cur!==last){render(cur);last=cur}
 requestAnimationFrame(tick);
}
['wheel','touchstart','pointerdown','keydown'].forEach(function(n){addEventListener(n,function(e){var own=e.target.closest&&e.target.closest('#auto')&&n!=='wheel'&&(n!=='keydown'||e.key==='Enter'||e.key===' ');if(ride&&!own)drive(0)},{passive:true})});
btn.onclick=function(){drive(ride?0:1)};
/* a gentle push through the table; the reader drills on from there */
$('#start').onclick=function(){goto('t2',1)};
$$('[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();goto(a.dataset.go,1)})});
/* tabbing to a link brings its scene with it */
stage.addEventListener('focusin',function(e){var s=e.target.closest('.say');if(s){var r=e.target.getBoundingClientRect();if(!s.classList.contains('on')||r.top<70||r.bottom>vh-10){goto(s.id);cur=target()}}stage.scrollTop=stage.scrollLeft=0});
if(calm)btn.hidden=true;

/* ---------- sound, off until asked for: a rotary table turning, softer or harder with the rock ---------- */
var hum={on:false,ctx:null,set:function(s,v){var h=hum,t=h.ctx.currentTime,B=(s-Z)/H,sp=Math.min(1,Math.abs(v)/2.2),q=function(p,x){p.setTargetAtTime(x,t,.12)};
 var up=s>RIDE[0]&&s<OUT[1],air=s>=OUT[1]||s<Z*.5,row=air?[52,240,.05]:up?[70,1500,.5]:B<.9?[46,520,.4]:B<1.9?[42,380,.45]:B<2.9?[38,300,.5]:B<3.9?[33,760,.62]:[36,540,.5];
 q(h.o1.frequency,row[0]*(1+sp*.12));q(h.o2.frequency,row[0]*1.504*(1+sp*.12));q(h.f.frequency,row[1]*(1+sp*.7));q(h.ng.gain,(up?.16:.05)*(.35+sp));q(h.og.gain,air?.02:up?.03:.11*(.45+sp*.55));q(h.lfo.frequency,air?.2:2+sp*2.4)},
 go:function(v){var h=hum;h.on=v;snd.setAttribute('aria-pressed',v?'true':'false');if(v&&!h.ctx){var c=h.ctx=new (window.AudioContext||window.webkitAudioContext)(),b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   var g=function(x){var n=c.createGain();n.gain.value=x;return n},o=function(t,f){var n=c.createOscillator();n.type=t;n.frequency.value=f;n.start();return n};
   h.m=g(0);h.m.connect(c.destination);h.f=c.createBiquadFilter();h.f.type='lowpass';h.f.frequency.value=400;var am=g(.8);h.f.connect(am);am.connect(h.m);h.lfo=o('sine',2);var ld=g(.18);h.lfo.connect(ld);ld.connect(am.gain);
   h.og=g(.08);h.og.connect(h.f);h.o1=o('sawtooth',42);h.o2=o('triangle',63);h.o1.connect(h.og);h.o2.connect(h.og);h.ng=g(.04);h.ng.connect(h.f);var n=c.createBufferSource();n.buffer=b;n.loop=true;n.connect(h.ng);n.start()}
  if(h.ctx){if(v)h.ctx.resume();h.m.gain.setTargetAtTime(v?.9:0,h.ctx.currentTime,.15);if(v)h.set(cur,0)}}},snd=$('#snd');
if(!(window.AudioContext||window.webkitAudioContext))snd.hidden=true;
snd.onclick=function(){hum.go(!hum.on)};
document.addEventListener('visibilitychange',function(){if(hum.ctx)document.hidden||!hum.on?hum.ctx.suspend():hum.ctx.resume()});

function size(){layout();gh=$('#gauge').clientHeight;$$('#gauge a').forEach(function(a){a.style.top=AT[a.dataset.go]/T*100+'%'});last=-1}
var lw=0;addEventListener('resize',function(){if(innerWidth===lw&&Math.abs(stage.clientHeight-vh)<2)return;lw=innerWidth;size()});
big=innerWidth*Math.min(devicePixelRatio||1,2)>2100&&!matchMedia('(pointer: coarse)').matches;
reink();size();lw=innerWidth;cur=target();render(cur);
new MutationObserver(function(){reink();last=-1}).observe(root,{attributes:true,attributeFilter:['data-theme']});mq.addEventListener('change',function(){reink();last=-1});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){size()});
/* the first scene, then each next one decoded before it is reached */
var by=function(){return [].concat.apply([],[].map.call(arguments,function(n){return F[n]||P[n]}))};
var first=[F['s1-sky'],F['s1-mid'],F['s1-near']].concat([P['rig-mast'][0],P['rig-base'][0]]);
var rest=[P.deck.concat(P.table,P.bore),by('s2-soil','s2-near','hole26','pipe','bit26','cas30'),by('s3-water','cas20'),by('s4-shale','s4-near','cas13','fossil'),by('s5-deep','cas9','log'),by('s7-rock','s7-near','cas7','shoe7','s6-base').concat(shots,jets,P.throat),pics(S.s8),TB.concat(F['tube-end']),pics(S.s9)];
requestAnimationFrame(function(t){then=t;tick(t)});
load(first).then(function(){root.setAttribute('data-first','');return rest.reduce(function(a,g){return a.then(function(){return load(g)})},Promise.resolve())}).then(function(){root.setAttribute('data-ready','')});
window.TRIP={at:function(p){drive(0);cur=typeof p==='string'?AT[p]:p*T;scrollTo({top:top()+cur,behavior:'instant'});render(cur);last=cur},where:function(){return AT}};
})();
