// Shared cutting-room: every frame is a pure function of its number, so chunks can be rendered in parallel.
const W=1080,H=1920,FPS=60,TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, inv=(a,b,x)=>cl((x-a)/(b-a));
const E={out:t=>1-Math.pow(1-cl(t),4),in:t=>Math.pow(cl(t),4),io:t=>{t=cl(t);return t<.5?8*t**4:1-Math.pow(-2*t+2,4)/2},expo:t=>t<=0?0:t>=1?1:1-2**(-10*t),back:t=>{t=cl(t)-1;return 1+2.7*t*t*t+1.7*t*t}};
// velocity edit: fast, almost frozen, fast
const ramp=(t,hold=.18)=>{t=cl(t);const a=.36,b=.64;return t<a?(1-Math.pow(1-t/a,3))*(.5-hold/2):t<b?mix(.5-hold/2,.5+hold/2,(t-a)/(b-a)):.5+hold/2+Math.pow((t-b)/(1-b),3)*(.5-hold/2)};
const hs=n=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}, rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true});cv.width=W;cv.height=H;
const T1=mk(),x1=T1.getContext('2d',{willReadFrequently:true}),T2=mk(),x2=T2.getContext('2d'),T3=mk(270,480),x3=T3.getContext('2d');
const G=[0,1,2,3].map(k=>{const c=mk(540,960),x=c.getContext('2d'),d=x.createImageData(540,960),r=rnd(k+9);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c});
// ---- light: additive floating-point points with real motion blur and depth of field
const L=new Float32Array(W*H*3),I=new ImageData(W,H),TM=new Uint8ClampedArray(4097);for(let i=0;i<4097;i++){const v=i/4096*8;TM[i]=255*Math.pow(1-Math.exp(-v),1/1.9)}
const clearL=()=>L.fill(0);
function showL(bg=[4,3,8]){const d=I.data;for(let i=0,j=0;i<L.length;i+=3,j+=4){const r=L[i],g=L[i+1],b=L[i+2],w=Math.max(0,(r+g+b)*.33-1.1)*.5;d[j]=TM[Math.min(4096,(r+w)*512)|0]+bg[0];d[j+1]=TM[Math.min(4096,(g+w)*512)|0]+bg[1];d[j+2]=TM[Math.min(4096,(b+w)*512)|0]+bg[2];d[j+3]=255}X.putImageData(I,0,0)}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function cam(p,t,fov=60,roll=0){const f=nrm(sub(t,p));let up=Math.abs(f[1])>.985?[0,0,-1]:[0,1,0];let r=nrm(crs(f,up)),u=crs(r,f);const c=Math.cos(roll),s=Math.sin(roll);const r2=r.map((v,i)=>v*c+u[i]*s),u2=u.map((v,i)=>v*c-r[i]*s);return{p,r:r2,u:u2,f,k:H/2/Math.tan(fov*Math.PI/360)}}
const pj=(c,x,y,z)=>{const a=x-c.p[0],b=y-c.p[1],d=z-c.p[2],w=a*c.f[0]+b*c.f[1]+d*c.f[2];return w<.01?null:[W/2+(a*c.r[0]+b*c.r[1]+d*c.r[2])*c.k/w,H/2-(a*c.u[0]+b*c.u[1]+d*c.u[2])*c.k/w,w]};
// P: {n,p:Float32Array xyz,c:Float32Array rgb}. cams: cameras across the open shutter. focus/ap: depth of field
function splat(P,cams,o={}){const{gain=1,focus=0,ap=0,seed=1,step=1,size=1,near=.5,mod=null,scale=1,fog=0}=o;let s=(seed*2654435761)>>>0;const p=P.p,q=P.c,nc=cams.length;
 for(let i=0;i<P.n;i+=step){s=(Math.imul(s,1664525)+1013904223)>>>0;const u=(s>>>8)/16777216,c=cams[(u*nc)|0],a=p[3*i]-c.p[0],b=p[3*i+1]-c.p[1],d=p[3*i+2]-c.p[2],w=a*c.f[0]+b*c.f[1]+d*c.f[2];if(w<near)continue;const k=c.k/w;let x=W/2+(a*c.r[0]+b*c.r[1]+d*c.r[2])*k,y=H/2-(a*c.u[0]+b*c.u[1]+d*c.u[2])*k;
  if(x<-60||x>W+60||y<-60||y>H+60)continue;let g=gain;if(fog)g*=Math.exp(-w/fog);if(mod)g*=mod(i,w,u);if(g<.003)continue;
  let R=0;if(ap){R=Math.min(70,ap*Math.abs(1/w-1/focus)*c.k)}
  const n=R>1.5?Math.min(14,2+R*R*.12|0):1,m=size*k*scale;const h=m>1.4?Math.min(4,m|0):0;const e=g/n/(h?(h*h*.6):1);
  for(let j=0;j<n;j++){let xx=x,yy=y;if(R>.4){s=(Math.imul(s,1664525)+1013904223)>>>0;const an=(s>>>8)/16777216*TAU;s=(Math.imul(s,1664525)+1013904223)>>>0;const rr=R*Math.sqrt((s>>>8)/16777216);xx+=Math.cos(an)*rr;yy+=Math.sin(an)*rr}
   const X0=xx|0,Y0=yy|0;for(let v=0;v<=(h?h-1:0);v++)for(let z=0;z<=(h?h-1:0);z++){const A=X0+z,B=Y0+v;if(A<0||A>=W||B<0||B>=H)continue;const t=(B*W+A)*3;L[t]+=q[3*i]*e;L[t+1]+=q[3*i+1]*e;L[t+2]+=q[3*i+2]*e}}}}
function line3(c,a,b,col,g=1,wd=1){const A=pj(c,...a),B=pj(c,...b);if(!A||!B)return;const n=Math.min(2600,Math.hypot(A[0]-B[0],A[1]-B[1])|0)+1;for(let i=0;i<n;i++){const t=i/n,x=mix(A[0],B[0],t),y=mix(A[1],B[1],t);for(let k=0;k<wd;k++){const X0=(x+k)|0,Y0=y|0;if(X0<0||X0>=W||Y0<0||Y0>=H)continue;const j=(Y0*W+X0)*3;L[j]+=col[0]*g;L[j+1]+=col[1]*g;L[j+2]+=col[2]*g}}}
// ---- finishing
function bloom(a=.6,b=14){x3.globalCompositeOperation='copy';x3.filter=`blur(${b/4}px)`;x3.drawImage(cv,0,0,270,480);x3.filter='none';X.save();X.globalCompositeOperation='lighter';X.globalAlpha=a;X.imageSmoothingQuality='high';X.drawImage(T3,0,0,W,H);X.restore()}
function punch(z=1,dx=0,dy=0,rot=0){if(Math.abs(z-1)<.001&&!dx&&!dy&&!rot)return;x1.globalCompositeOperation='copy';x1.drawImage(cv,0,0);X.save();X.setTransform(1,0,0,1,0,0);z=Math.max(z,1+2*Math.abs(dx)/W+Math.abs(rot)*1.9,1+2*Math.abs(dy)/H+Math.abs(rot)*.6);X.translate(W/2+dx,H/2+dy);X.rotate(rot);X.scale(z,z);X.drawImage(T1,-W/2,-H/2);X.restore()}
function whip(dx,dy,n=14){if(Math.hypot(dx,dy)<3)return;x1.globalCompositeOperation='copy';x1.drawImage(cv,0,0);X.save();for(let i=0;i<n;i++){const t=i/(n-1)-.5;X.globalAlpha=1/(i+1);const ox=dx*t,oy=dy*t;X.drawImage(T1,ox,oy);if(ox)X.drawImage(T1,ox+(ox>0?-W:W),oy);if(oy)X.drawImage(T1,ox,oy+(oy>0?-H:H))}X.restore()}
function zblur(z,n=12){if(z<.004)return;x1.globalCompositeOperation='copy';x1.drawImage(cv,0,0);X.save();for(let i=0;i<n;i++){const s=1+z*i/n;X.globalAlpha=1/(i+1);X.drawImage(T1,W/2-W/2*s,H/2-H/2*s,W*s,H*s)}X.restore()}
function split(d,dy=0){if(Math.abs(d)<1)return;x1.globalCompositeOperation='copy';x1.drawImage(cv,0,0);X.save();X.globalCompositeOperation='copy';X.fillStyle='#000';X.fillRect(0,0,W,H);for(const[c,k]of[['#f00',-1],['#0f0',0],['#00f',1]]){x2.globalCompositeOperation='copy';{const m=Math.abs(d)+Math.abs(dy);x2.drawImage(T1,k*d-m,k*dy-m*H/W,W+2*m,H+2*m*H/W)}x2.globalCompositeOperation='multiply';x2.fillStyle=c;x2.fillRect(0,0,W,H);X.globalCompositeOperation='lighter';X.drawImage(T2,0,0)}X.restore()}
function slices(a,sd,n=16){if(a<2)return;x1.globalCompositeOperation='copy';x1.drawImage(cv,0,0);for(let i=0;i<n;i++){const y=hs(sd+i*3.1)*H|0,h=8+hs(sd+i*5.7)*110|0,d=(hs(sd+i*7.3)-.5)*2*a;X.drawImage(T1,0,y,W,h,d,y,W,h)}}
function invert(){X.save();X.globalCompositeOperation='difference';X.fillStyle='#fff';X.fillRect(0,0,W,H);X.restore()}
function flash(a,c='#fff'){if(a<.01)return;X.save();X.globalAlpha=cl(a);X.fillStyle=c;X.fillRect(0,0,W,H);X.restore()}
function grain(f,a=.1){X.save();X.globalCompositeOperation='overlay';X.globalAlpha=a;X.imageSmoothingEnabled=false;X.drawImage(G[f%4],(f*37)%2?0:-40,-((f*53)%80),W+60,H+100);X.restore()}
function vig(a=.6){const g=X.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.66);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${a})`);X.fillStyle=g;X.fillRect(0,0,W,H)}
const jolt=(t,a,sd=0)=>t<0?[0,0,0]:[Math.sin(t*71+sd)*a*Math.exp(-t*11),Math.cos(t*63+sd*2)*a*Math.exp(-t*11),Math.sin(t*57+sd)*a*.0006*Math.exp(-t*11)];
const type=(s,x,y,px,font,col='#fff',al='center',sk=0,sx=1,ls=0,cx=X)=>{cx.save();cx.font=`${px}px ${font}`;if(font.match(/^\d/))cx.font=font.replace(/^(\d+) /,`$1 ${px}px `);cx.letterSpacing=ls+'px';cx.fillStyle=col;cx.textAlign=al;cx.textBaseline='alphabetic';cx.translate(x,y);cx.transform(sx,0,sk,1,0,0);cx.fillText(s,0,0);const w=cx.measureText(s).width;cx.restore();return w};
const fit=(s,w,font,ls=0)=>{X.save();X.font=font.match(/^\d/)?font.replace(/^(\d+) /,'$1 100px '):`100px ${font}`;X.letterSpacing='0px';const m=X.measureText(s).width;X.restore();return 100*w/m};
// the Kerogenix K, for the last frame of every film
function mark(x,y,s,ink,sq,drop,cx=X){cx.save();cx.translate(x,y);cx.scale(s,s);cx.lineCap='square';cx.fillStyle=sq;cx.fillRect(0,0,16,16);cx.strokeStyle=ink;const P=(d,w,a=1)=>{cx.globalAlpha=a;cx.lineWidth=w;cx.stroke(new Path2D(d));cx.globalAlpha=1};P('M8 16 V92',7);P('M20 50 L58 6',5);P('M20 37 L48 5',2.4,.55);P('M30 59 L64 20',2.4,.55);P('M11 50 C22 50 30 56 38 66 L50 80',7);if(drop){cx.fillStyle=drop;cx.fill(new Path2D('M60 74 C60 74 51 85 51 91 A9 9 0 0 0 69 91 C69 85 60 74 60 74 Z'))}cx.restore()}
let FILM;async function boot(){await Promise.all([...document.fonts].map(f=>f.load()));if(FILM.init)await FILM.init()}
function shot(f,q=.95){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';FILM.frame(f/FPS,f);if(f>=FILM.frames){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.filter='none';qrcard(window.FN,(f-FILM.frames)/FPS)}return cv.toDataURL('image/jpeg',q)}
