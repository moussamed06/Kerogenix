/* A small screen-print painter. Flat shapes with crisp edges, shading laid on as stipple (as an airbrush through a
   coarse screen would), and dry-brush streaks. Everything is seeded, so a render is repeatable.
   Coordinates are world units; the export width only changes the resolution. */
window.rng=function(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
window.lerp=(a,b,t)=>a+(b-a)*t;
/* smooth 1-D noise, -1..1 */
window.wave=function(seed){const r=rng(seed),v=Array.from({length:256},()=>r()*2-1);return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(v[i&255],v[(i+1)&255],u)}};
window.hex=(c,a=1)=>{const n=parseInt(c.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
window.mix=(a,b,t)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round(lerp(p>>s&255,q>>s&255,t));return '#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)};
/* Catmull-Rom through points, sampled */
window.curve=function(pts,n=14){const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}
  o.push(pts[pts.length-1]);return o};
window.poly=(pts,close=true)=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));if(close)p.closePath();return p};
window.rect=(x,y,w,h)=>{const p=new Path2D();p.rect(x,y,w,h);return p};
window.disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,2*Math.PI);return p};

const NZ=1024;let noise=null;
function mkNoise(){const r=rng(7),w=new Float32Array(NZ*NZ);for(let i=0;i<w.length;i++)w[i]=r();
  const b=new Float32Array(w.length);for(let y=0;y<NZ;y++)for(let x=0;x<NZ;x++){const X=(x+1)%NZ,Y=(y+1)%NZ;b[y*NZ+x]=(w[y*NZ+x]+w[y*NZ+X]*.8+w[Y*NZ+x]*.8+w[Y*NZ+X]*.6)/3.2}
  const s=Float32Array.from(b).sort(),N=s.length;noise=new Float32Array(N);for(let i=0;i<N;i++){let lo=0,hi=N;const v=b[i];while(lo<hi){const m=lo+hi>>1;s[m]<v?lo=m+1:hi=m}noise[i]=lo/N}}

window.Painter=class{
  constructor(w,h,px){this.w=w;this.h=h;this.s=px/w;const mk=()=>{const c=document.createElement('canvas');c.width=px;c.height=Math.round(h*this.s);return c};
    this.c=mk();this.g=this.c.getContext('2d');this.o=mk();this.og=this.o.getContext('2d',{willReadFrequently:true});this.g.scale(this.s,this.s);this.og.scale(this.s,this.s);if(!noise)mkNoise()}
  fill(path,color){this.g.fillStyle=color;this.g.fill(path);return this}
  line(path,color,w,cap='round'){const g=this.g;g.strokeStyle=color;g.lineWidth=w;g.lineCap=cap;g.lineJoin='round';g.stroke(path);return this}
  /* stipple shading: grad {l:[x0,y0,x1,y1]} or {r:[x,y,r0,r1]}, stops [[t,alpha]..]; bb limits the work */
  shade(path,color,grad,stops,{amt=.72,soft=2.6,bb,op='source-over'}={}){
    const G=this.og,s=this.s,W=this.c.width,H=this.c.height;G.save();G.setTransform(1,0,0,1,0,0);G.clearRect(0,0,W,H);G.restore();
    const g=grad.l?G.createLinearGradient(...grad.l):G.createRadialGradient(grad.r[0],grad.r[1],grad.r[2],grad.r[0],grad.r[1],grad.r[3]);
    for(const [t,a] of stops)g.addColorStop(t,hex(color,a));G.fillStyle=g;G.fill(path);
    const [x,y,w,h]=bb?[Math.max(0,Math.floor(bb[0]*s)),Math.max(0,Math.floor(bb[1]*s)),Math.ceil(bb[2]*s),Math.ceil(bb[3]*s)]:[0,0,W,H];
    const ww=Math.min(w,W-x),hh=Math.min(h,H-y);if(ww<1||hh<1)return this;
    const im=G.getImageData(x,y,ww,hh),d=im.data,q=s>1.5?.62:1; /* finer sampling at high resolution keeps the dot the same size on screen */
    for(let j=0;j<hh;j++){const ny=((((j+y)*q)|0)&1023)*NZ;for(let i=0;i<ww;i++){const k=(j*ww+i)*4+3,a=d[k];if(!a||a===255)continue;
      const v=a/255,vv=v*(1+1/soft)-.5/soft,n=noise[ny+(((i+x)*q|0)&1023)];let t=(vv-n)*soft+.5;t=t<0?0:t>1?1:t;d[k]=255*(v+(t-v)*amt)}}
    G.putImageData(im,x,y);const M=this.g;M.save();M.setTransform(1,0,0,1,0,0);M.globalCompositeOperation=op;M.drawImage(this.o,x,y,ww,hh,x,y,ww,hh);M.restore();return this}
  /* dry-brush streaks inside a path */
  dry(path,color,{n=60,x=0,y=0,w=this.w,h=this.h,ang=0,len=240,th=3,a=.5,seed=1,bend=0}={}){const g=this.g,r=rng(seed);g.save();g.clip(path);g.fillStyle=hex(color,a);
    for(let i=0;i<n;i++){const cx=x+r()*w,cy=y+r()*h,L=len*(.35+r()),T=th*(.3+r()),A=ang+(r()-.5)*.08,b=bend*(r()-.3);g.save();g.translate(cx,cy);g.rotate(A);
      g.beginPath();g.moveTo(-L/2,0);g.quadraticCurveTo(0,-T+b,L/2,0);g.quadraticCurveTo(0,T+b,-L/2,0);g.fill();g.restore()}
    g.restore();return this}
  clip(path,fn){this.g.save();this.g.clip(path);fn(this.g);this.g.restore();return this}
  async out(q){const b=await new Promise(r=>this.c.toBlob(r,'image/webp',q));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)}
};
window.ART={};
