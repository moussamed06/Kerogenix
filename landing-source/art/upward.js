/* Total depth, then the way back up: inside the tubing, the wellhead, the night sky and the world. */
ART['s6-base']={sizes:LU,q:.7,paint(P,C,{w,h,port}){const D=DEEP(C),S=C.shale,W=C.wet,r=rng(61);P.fill(rect(0,0,w,h),W[1]);
  P.clip(rect(0,0,w,h*.2),()=>{for(let x=-200;x<w+100;x+=40+r()*20){const q=new Path2D();q.moveTo(x,-20);q.quadraticCurveTo(x+60,h*.08,x+200,h*.2);P.line(q,hex(W[0],.35),1.6)}});
  const L=[[.105,S[3],10],[.15,S[0],18],[.2,D[0],14],[.62,D[1],20],[.7,D[3],12],[.74,D[2],24]];
  L.forEach(([y,c,a],i)=>{const b=bed(P,h*y,a,600+i,i<3?26:-30),p=under(P,b),n=(L[i+1]||[1.1])[0];P.fill(p,c);P.shade(p,D[4],{l:[0,h*y,0,h*n]},[[0,0],[1,i===5?.95:.6]]);P.clip(p,()=>laminae(P,h*y,h*n+16,Math.max(4,(n-y)*30|0),mix(c,D[4],.55),630+i,0,.65));P.line(poly(b,false),hex(D[4],.85),2.6)});
  /* crystalline basement: big facets */
  const b=bed(P,h*.83,26,650,20),q=under(P,b);P.fill(q,D[4]);P.clip(q,()=>{for(let i=0;i<(port?26:46);i++){const x=r()*w,y=lerp(h*.83,h,r()),s=50+r()*110,a=r()*6.28,p=poly([0,1,2,3].map(k=>[x+Math.cos(a+k*1.57+r()*.5)*s*(.6+r()*.7),y+Math.sin(a+k*1.57+r()*.5)*s*.6]));P.fill(p,mix(D[4],D[i%2],.25+r()*.4));P.shade(p,D[4],{l:[x-s,y-s,x+s,y+s]},[[0,0],[1,.8]],{bb:[x-s*1.4,y-s*1.4,s*2.8,s*2.8]})}});P.line(poly(b,false),hex(D[4],.95),4);
}};
const WALL=p=>p?.1:.085;
/* one length of tubing full of moving oil; top and bottom meet */
function oilflow(P,C,x0,x1,h,seed,n){const O=C.oil,r=rng(seed),q=rect(x0,0,x1-x0,h),W=x1-x0;P.fill(q,O[2]);P.shade(q,O[3],{l:[x0,0,x0+W*.2,0]},[[0,1],[1,0]]);P.shade(q,O[3],{l:[x1-W*.24,0,x1,0]},[[0,0],[1,1]]);P.shade(q,O[1],{l:[x0+W*.16,0,x0+W*.72,0]},[[0,0],[.45,.8],[1,0]]);
  P.clip(q,()=>{for(let i=0;i<n;i++){const u=r(),x=x0+u*W,y=r()*h,L=h*(.16+r()*.42),t=3+r()*W*.016,e=Math.abs(u-.45)*2,c=e>.75?(r()>.4?O[4]:O[3]):r()>.5?O[1]:r()>.4?O[0]:O[3];for(const d of [-h,0,h]){const p=new Path2D(),s=(r.k=0,Math.sin(i)*10);p.moveTo(x,y-L/2+d);p.bezierCurveTo(x+t+s,y-L*.1+d,x+t*.7-s,y+L*.2+d,x+s*.4,y+L/2+d);p.bezierCurveTo(x-t*.6-s,y+L*.2+d,x-t+s,y-L*.1+d,x,y-L/2+d);P.fill(p,hex(c,.5+(i%5)*.1))}}
    /* gas coming out of solution */
    for(let i=0;i<n*.5;i++){const x=x0+W*(.08+r()*.84),R=4+r()**3*26,y=R+30+r()*(h-2*R-60);P.fill(disc(x,y,R),hex(O[0],.9));P.fill(disc(x+R*.14,y+R*.14,R*.8),O[1]);P.fill(disc(x-R*.35,y-R*.38,R*.2),C.sun)}})}
function tubewall(P,C,w,y0,y1,k){for(const s of [0,1]){const t=w*k,x=s?w-t:0,f=(a,b,c)=>P.fill(rect(s?w-(a+b)*t:a*t,y0,b*t+.5,y1-y0),c);f(0,.3,C.dk);f(.3,.7,C.steelD);P.shade(rect(x,y0,t,y1-y0),C.steel,{l:s?[w-t*.3,0,w-t,0]:[t*.3,0,t,0]},[[0,0],[.45,1],[.8,.1],[1,0]],{bb:[x,y0,t,y1-y0]});f(.66,.07,C.steelL);f(.95,.05,C.iron)}}
ART['tube']={sizes:LU,q:.66,paint(P,C,{w,h,port}){const k=WALL(port),t=w*k;oilflow(P,C,t,w-t,h,71,port?70:120);tubewall(P,C,w,0,h,k);
  /* a threaded coupling at each joint */
  const y=h*.44,H=h*(port?.08:.16);for(const s of [0,1]){const X=(a,b)=>s?w-(a+b)*t:a*t;P.fill(rect(X(0,1.2),y,1.2*t,H),C.iron);P.shade(rect(X(0,1.2),y,1.2*t,H),C.steel,{l:s?[w,0,w-t*1.2,0]:[0,0,t*1.2,0]},[[0,.1],[.6,.95],[1,.2]],{bb:[X(0,1.2),y,1.2*t,H]});for(let i=1;i<9;i++)P.fill(rect(X(.12,1),y+H*i/9,t,2.4),C.iron);P.fill(rect(X(.8,.06),y,.06*t,H),C.steelL)}
}};
/* the foot of the tubing, a bell-mouthed guide, with oil streaming into it */
ART['tube-end']={sizes:LU,q:.7,paint(P,C,{w,h,port}){const k=WALL(port),t=w*k,O=C.oil,r=rng(75);
  const tongue=(n,m)=>{const pts=[];for(let i=0;i<=n;i++){const x=lerp(t*.6,w-t*.6,i/n);pts.push([x,h*(i%2?m*(.75+r()*.45):.2+r()*.1)])}return poly([[t*.6,-5],...curve(pts,12),[w-t*.6,-5]])};
  P.fill(tongue(10,.8),O[3]);const q=tongue(12,.66);P.fill(q,O[2]);P.clip(q,()=>oilflow(P,C,t,w-t,h,71,port?70:120));
  tubewall(P,C,w,0,h*.2,k);
  for(const s of [-1,1]){const X=x=>s<0?x:w-x,p=new Path2D();p.moveTo(X(0),h*.2-1);p.lineTo(X(t),h*.2-1);p.quadraticCurveTo(X(t*.98),h*.3,X(t*.45),h*.36);p.quadraticCurveTo(X(t*.1),h*.37,X(0),h*.34);p.closePath();P.fill(p,C.steelD);P.shade(p,C.steel,{l:[X(0),0,X(t),0]},[[0,.1],[.6,.95],[1,.3]]);P.line(p,C.iron,3)}
}};
/* the preventer stack close up, night inks: same units as in rig-base, centre 80, y 0 at the rig floor */
ART['bop']={sizes:{1:1500},box:[160,380],q:.8,paint(P,C){const cx=80,f=(y,w,h,c=C.rig)=>P.fill(rect(cx-w,y,w*2,h),c),lit=(y,w,h,a=.5)=>P.shade(rect(cx-w,y,w*2,h),C.steelD,{l:[cx-w,0,cx+w,0]},[[0,.1],[.25,a*1.7],[.6,.15],[1,0]],{bb:[cx-w,y,w*2,h]});
  const bolts=(y,w,h)=>{for(let x=-w+4;x<=w-3;x+=8){P.fill(rect(cx+x-1.7,y-3,3.4,h+6),C.iron);P.fill(rect(cx+x-1.7,y-3,1.1,h+6),C.steel)}};
  f(0,20,46);lit(0,20,46);f(32,70,8);lit(32,70,8);bolts(32,70,8);
  {const p=new Path2D();p.moveTo(cx-30,78);p.bezierCurveTo(cx-54,88,cx-54,126,cx-34,136);p.lineTo(cx+34,136);p.bezierCurveTo(cx+54,126,cx+54,88,cx+30,78);p.closePath();f(40,24,44);lit(40,24,40);P.fill(p,C.rig);P.shade(p,C.steelD,{l:[cx-54,0,cx+54,0]},[[0,.2],[.25,1],[.6,.2],[1,0]]);P.line(poly([[cx-49,106],[cx+49,106]],false),hex(C.rim,.5),1)}
  f(136,40,8);lit(136,40,8);bolts(136,40,8);
  for(const y of [150,196,242]){f(y-6,27,46);lit(y-6,27,46);f(y+7,66,24);lit(y+7,66,24,.7);f(y+11,76,16);lit(y+11,76,16,.6);for(const s of [-1,1]){P.fill(rect(cx+s*60-2,y+7,4,24),C.iron);for(const d of [0,1])P.fill(disc(cx+s*70,y+14+d*10,2.6),C.steel)}P.fill(rect(cx-62,y+13,124,1.4),hex(C.rim,.7));f(y+38,38,8);lit(y+38,38,8);bolts(y+38,38,8)}
  f(288,22,34);lit(288,22,34);f(300,58,12);lit(300,58,12);for(const s of [-1,1]){P.fill(disc(cx+s*64,306,10),C.rig);P.line(disc(cx+s*64,306,7),C.steel,1.6)}f(322,40,10);bolts(322,40,10);f(332,28,48);lit(332,28,48)}};
ART['n-sky']={sizes:LS,q:.8,paint(P,C,{w,h,port}){const all=rect(0,0,w,h),r=rng(90);P.fill(all,C.sky[0]);
  /* broad flat bands of night, lightest at the horizon */
  [[.42,1],[.58,2],[.72,3]].forEach(([y,i])=>{const b=band(P,h*y,14,90+i,900),p=under(P,b);P.shade(p,C.sky[i],{l:[0,h*(y-.02),0,h*(y+.14)]},[[0,.15],[1,1]])});
  /* the milky way as a drift of fine stars */
  const a=-.42;for(let i=0;i<(port?1100:1700);i++){const t=(r()-.5)*2.4*Math.max(w,h*.8),d=(r()+r()+r()-1.5)*h*.13,x=w*.5+Math.cos(a)*t-Math.sin(a)*d,y=h*.3+Math.sin(a)*t+Math.cos(a)*d;P.fill(disc(x,y,.5+r()**5*1.6),hex(C.paper,.2+r()*.5))}
  for(let i=0;i<(port?200:330);i++){const x=r()*w,y=r()*h*.92,s=.7+r()**6*3.4;P.fill(disc(x,y,s),hex(C.paper,.4+r()*.6))}
}};
/* the Earth at night from above: orthographic, true coastlines. Box 1000, radius 480 */
window.GLOBE={lat:12,lon:-18};
window.ortho=function(lon,lat,o=GLOBE){const d=Math.PI/180,l=(lon-o.lon)*d,f=lat*d,f0=o.lat*d,c=Math.sin(f0)*Math.sin(f)+Math.cos(f0)*Math.cos(f)*Math.cos(l);return [Math.cos(f)*Math.sin(l),-(Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(l)),c]};
ART['globe']={sizes:{1:2200},box:[1000,1000],q:.74,paint(P,C){const c=500,R=480,all=disc(c,c,R),bb=[20,20,960,960];P.fill(all,'#141a4a');P.shade(all,'#24308a',{r:[c-60,c-150,60,620]},[[0,1],[1,0]],{bb});
  const land=new Path2D();for(const f of LAND){const pts=[];for(let i=0;i<f.length;i+=2){const n=(i+2)%f.length,dl=f[n]-f[i],m=Math.abs(dl)>180?1:Math.max(1,Math.ceil(Math.hypot(dl,f[n+1]-f[i+1])/3));for(let k=0;k<m;k++){const [x,y,z]=ortho(f[i]+dl*k/m,f[i+1]+(f[n+1]-f[i+1])*k/m),q=Math.hypot(x,y)||1;pts.push(z>=0?[c+x*R,c+y*R,1]:[c+x/q*R*1.02,c+y/q*R*1.02,0])}}
    if(pts.some(p=>p[2]))land.addPath(poly(pts))}
  P.clip(all,g=>{
    /* thin graticule on the water */
    for(let a=-80;a<=80;a+=20){const l=[];for(let o=-180;o<=180;o+=4){const [x,y,z]=ortho(o,a);if(z>0)l.push([c+x*R,c+y*R]);else if(l.length){P.line(poly(l.splice(0),false),hex('#5663c4',.45),1)}}if(l.length)P.line(poly(l,false),hex('#5663c4',.45),1)}
    for(let o=-180;o<180;o+=20){const l=[];for(let a=-88;a<=88;a+=4){const [x,y,z]=ortho(o,a);if(z>0)l.push([c+x*R,c+y*R])}if(l.length>1)P.line(poly(l,false),hex('#5663c4',.45),1)}
    P.line(land,hex('#5f6cd0',.55),7);P.fill(land,'#4a5594');P.shade(land,'#7a83bd',{r:[c-80,c-170,40,520]},[[0,.9],[1,0]],{bb});P.shade(land,'#262c5c',{l:[c,c,c+340,c+360]},[[0,0],[1,1]],{bb});
    P.shade(all,'#070922',{r:[c-110,c-130,330,640]},[[0,0],[.45,.35],[1,1]],{bb});
    /* town lights, thickest near these places */
    const T=[[31,30],[47,29.5],[46.7,24.7],[55,25],[3.4,6.5],[7,5],[28,-26],[18,-34],[36.8,-1.3],[-7.6,33.6],[3,36.7],[10,36.8],[2.3,48.8],[-.1,51.5],[7,51],[13.4,52.5],[9.2,45.4],[12.5,41.9],[-3.7,40.4],[-9.1,38.7],[29,41],[35,32],[44,33],[51.4,35.7],[37.6,55.7],[30.5,50.4],[18,59],[10.7,59.9],[24,38],[67,25],[72.8,19],[77,28.6],[-46.6,-23.5],[-43.2,-22.9],[-38.5,-3.7],[32.5,15.6],[-17.4,14.7],[13.2,-8.8],[39,21.5],[58,23.6]],r=rng(12);
    g.save();g.clip(land);for(const [lo,la] of T)for(let i=0;i<34;i++){const e=r()**2*7,a=r()*6.28,[x,y,z]=ortho(lo+Math.cos(a)*e,la+Math.sin(a)*e);if(z>.1)P.fill(disc(c+x*R,c+y*R,.6+r()**4*2.3),hex('#fff3cf',.45+r()*.5))}g.restore()});
  /* thin bright air at the limb */
  P.line(disc(c,c,R-1),'#8d98f0',3);P.line(disc(c,c,R+5),hex('#5a67d8',.45),7);P.line(disc(c,c,R+12),hex('#5a67d8',.2),7)}};
