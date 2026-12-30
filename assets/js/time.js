/* The landing page: one swarm of particles goes from living plankton to the finished well, 150 million years in one scroll.
   Nine shapes, one per stop. render() draws the whole picture from the scroll position, so scrolling up plays it backwards.
   Day and night follow the site's theme switch. No library: raw WebGL2. The words are ordinary HTML (landing-source/time/build.py). */
{
const root=document.documentElement,trip=document.getElementById('trip'),$=i=>document.getElementById(i);
root.classList.add('home-js');
const LAND='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQVVUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAqqqqqlBVVVVVVVUBFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACqCqiqQlVVVVVVVVUVAAAAAAAAVQUAAIACAAAAAAAAqAoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIoKKooqoCVFVVVVVVVVUVAAAAAABVAQAAAAAAAAAAAAAAAIAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAAqCoAUFVVVVVVVVUVAAAAAABUAAAAAAAAAAAAAAAAAAAKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKCKAiqgAAIAAABVVVVVVVUVAAAAAAAAAAAAAAAAgCoAAAAAoKqqqgAAAACqAAAAAAAAAAAAAAAAAAAAqAAAAAAAAAAAAABQVVVVVVUFAAAAAAAAAAAAAAAAKAAAAACgqqqqAgAAAAAAAAAAAAAAAAAAAAAAAAAAqKIiCioKqgoAAABAVVVVVVUBAAAAAAAAAAAAAACAAgCgAKCqqqqqqqqqCgAoAAAAAAAACgAAgAAAAAAAIKCqCgAKqqqqAAAAVFVVVVUBAAAAAAAAAAAAAACACgCoqKqqqqqqqqqqCqqqqgIAAACAAACAqqqqCgCqIKCqqiIKgACqKgAAVVVVVVUAAAAAAAAAVFUJAAAAAAKoqKqqqqqqqqqqqqqqqqoKAKgKCgCoqqqqqqqqqqoACqCoggKAKgAAVFVVVQAAAAAAAABQVZWqCiigqKqioqqqqqqqqqqqqqqqqqqqqqqqKgoAqqqqqqqqqqqqqqqqqgKAqioAVVVVAQAAAAAAAABUVVWqKqCqqqqqqKqqqqqqqqqqqqqqqqqqqqqqgAKoqqqqqqqqqqqqqqqqigCqKggAVFUBAABUFQAAAABVBVQqgKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqAAAAqKqqqqqqqqqqqqqqoCgAqgIAUFUBAABQAAAAAFBVQVWqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqoqAACgqqqqqqqqqqqqqqoKAAIqoAAAQFUAAAAAAAAAAFVVUFWpqqqqqqqqqqqqqqqqqqqqqqqqqqqqoqoKAACgqqqiqqqqqqqqqqoCAACqCgAAABQAAAAAAAAAQFVVUJWqqqqqqqqqqqqqqqqqqqqqqqqqqqoAqAoAAAAAqgIAgKqqqqqqqqoCAACqCgoAAAAAAAAAAAAAAFVVAJWqqqqqqqqqqqqqqqqqqqqqqqqqICiAAgAAAAAAgAoAAICqqqqqqqoKAACoqioAAAAAAAAAAAABAAAVAKWqqqqqqqqqqqqqqqqqqqqqqqoCAACoAAAAAAAACAAAAACqqqqqqqqqCgCoqioAAAAAAAAAAAAFABQVUJWqqqqqqqqqqqqqqqqqqqqqqqoAAACqAgAAAAAgAAAAAACoqqqqqqqqqoKqqqoKAAAAAAAAAEAUABBAaFWpqqqqqqqVqqqqqqqqqqqqqgoAAACqAAAAAAAAAAAAAICgqqqqqqqqqoKqqqoqAAAAAAAAAFBUQFVVVVWlqqqqqlZVVaqqqqqqqqqqqqoqAAAqAAAAAAAAAAAAAACAqqqqqqqqqoqqqqoKAAAAAAAAAABUQVVVVVWVqqqqqlVVVamqqqqqqqqqqqoqAAACAAAAAAAAAAAAAACAqqqqqqqqqqqqqqAAAAAAAAAAAAAFVFVVVVVVqapVVVVVVVWqlVaZqqqqqqqKAAAAAAAAAAAAAAAAAAAAqqqqqqqqqqqqigKoAAAAAAAAAABEVVVVVVVVpWpVVVVVVVVlVVVVVamqqqoCAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqqqqgIAAgAAAAAAAABQVVVVVVVVqapVVVVVVZWpVVVVVVWqqqoCAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqqqqqoAAAAAAAAAAABAVVVVVVUgqKpAVVVVVZWqVVVVVamqqqoAAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqqqCgIAAAAAAAAAAABAVVVQVRUAoCpQVVVVVaWqqlVVpaqqqipQAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqqqAgAAAAAAAAAAAFBVBUABVRUAAKlAVVVVVamqqlVVqaqqqgBUAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqqqAAAAAAAAAAAAAFBVAQAUVBVUQVUBVVVVVaqqqqqqqqqqBQAAAAAAAAAAAAAAAAAAAAAAqKqqqqqqqqoqAAAAAAAAAAAAAFBVAAAQFFBVVVUBVVVVqaqqqqqqqqpIAQAUAAAAAAAAAAAAAAAAAAAAoKqqqqqqqqoKAAAAAAAAAAAAAFBVAAAQUFBVVaUCVVVVpaqqqqqqqipABQAEAAAAAAAAAAAAAAAAAAAAgKqqqqqqqqoCAAAAAAAAAAAAAAAVEBUAAFBVVaqqqlVVlaqqqqqqqqoCBUAFAAAAAAAAAAAAAAAAAAAAgKqqqqqqqqoCAAAAAAAAAAAAAABFVRUAAAUQVaqqqlZVVaqqqqqqqqoABVUFAAAAAAAAAAAAAAAAAAAAAKiqqqqqqqoAAAAAAAAAAAAAAEBVVRUAAAAApaqqqlVVVamqqqqqqqoAABUAAAAAAAAAAAAAAAAAAAAAAFCqqqqqqgoAAAAAAAAAAAAAAFBVVVUFFABApaqqqlZVVaqqqqqqqqoCQAAAAAAAAAAAAAAAAAAAAAAAAEBUpaqqqgoAAAAAAAAAAAAAAFBVVVVVVFVVqaqqqlZVVamqqqqqqqoCAAAAAAAAAAAAAAAAAAAAAAAAAEBUVamCAAgAAAAAAAAAAAAAAFRVVVVVVVWVqqqgqlZVVVWqqqqqqqoCAAAAAAAAAAAAAAAAAAAAAAAAAEBRVSUAAAgAAAAAAAAAAAAAQFVVVVVVVVUFqqqCqlpVVVVVVamqqqoCAAAAAAAAAAAAAAAAAAAAAAAAAABEVSUAACgBAAAAAAAAAAAAUFVVVVVVVVUVqqoCpFZVVVVVVaWqqqoAAAAAAAAAAAAAAAAAAAAAAAAAAAAEVRUAAAAAAAAAAAAAAAAAUFVVVVVVVVUVqKoKBgBUVVVVVamqqioAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVBUAAAAAAAAAAAAAAAAAVFVVVVVVVVVVoKqqFgBQVVVVVaWqqgoBAAAAAAAAAAAAAAAAAAAAAAAAAAAAUBUAAEAAAAAAAAAAAAAAVFVVVVVVVVVVoaqqVgBQVVUVVJVVKgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUBUABQAVAAAAAAAAAAAAVFVVVVVVVVVVgaqqFgAAVFUFUFUVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQFVABQAABQAAAAAAAAAAVFVVVVVVVVVVgapWBQAAVFUAQFUVCgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFRVAQAAAAAAAAAAAAAAVFVVVVVVVVVVBZZVAQAAVBUAQFUVAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBQVQAAAAAAAAAAAAAAVFVVVVVVVVVVBVUVAAAAVAUAQFRVAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAVQEAAAAAAAAAAAAAVFVVVVVVVVVVVVQBAAAAUAEAAFRVAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAVFVVVVVVVVVVVQUAAAAAUAEAAFBVAQAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQABABAAAAAAAAAAAUFVVVVVVVVVVVQEFAAAAQAEAAABUAABEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFQVBUAAAAAAAAAQFVVVVVVVVVVVVUFAAAAQAEAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARVVVUAAAAAAAAAQFVVVVVVVVVVVVUBAAAAAAQAABQAAABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVVUBAAAAAAAAAFVVVVVVVVVVVVUBAAAAAAQAAEAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVVVVAQAAAAAAAFBVQFVVVVVVVVUAAAAAAAAAAEEBABQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABUValVCQAAAAAAAAAAAFBVVVVVVVUAAAAAAAAAAEUBAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVaWVCQAAAAAAAAAAAFBVVVVVVRUAAAAAAAAAABQBUBUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBVpaqqKgAAAAAAAAAAAFBVVVVVVQEAAAAAAAAAAFABVBUVBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBVpaqqqgIAAAAAAAAAAFBVVVVVVQAAAAAAAAAAAEABVAUABAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBVpaqqqgoAAAAAAAAAAFBVVVVVFQAAAAAAAAAAAEAFVEUBAEQBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFBVqaqqqqoKAAAAAAAAAEBVVVVVFQAAAAAAAAAAAAAVAAEEAVRVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFCVqqqqqqqqAAAAAAAAAABVVVVVBQAAAAAAAAAAAAAUAAAAAABVAQAAAAAAAAAAAAAAAAAAAAAAAAAAAFCVqqqqqqqqAgAAAAAAAABVVVVVBQAAAAAAAAAAAABQEAAAAARVBQABAAAAAAAAAAAAAAAAAAAAAAAAAECVqqqqqqqqAgAAAAAAAABUVVVVBQAAAAAAAAAAAAAAUAEAAABVFAAQAAAAAAAAAAAAAAAAAAAAAAAAAABVqqqqqqqqAAAAAAAAAABUVVVVFQAAAAAAAAAAAAAAAAAQAAAAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVaqqqqoqAAAAAAAAAABUVVVVFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABUVaWqqqoqAAAAAAAAAABUVVVVFQAAAAAAAAAAAAAAAAAAQBVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABUVVWqqqoKAAAAAAAAAABVVVVVFQABAAAAAAAAAAAAAAAAURVQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQVVWqqqoKAAAAAAAAAABVVVVVFUAFAAAAAAAAAAAAAABAVRVQAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVWpqqoKAAAAAAAAAABVVVVVAVQBAAAAAAAAAAAAAABQVVVRAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFWlqqoKAAAAAAAAAABVVVVVAFQBAAAAAAAAAAAAAABUVVVVBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFWpqqoCAAAAAAAAAABUVVUVAFAAAAAAAAAAAAAAAEBVVVVVFQAABAAAAAAAAAAAAAAAAAAAAAAAAAAAVFWpqqoCAAAAAAAAAABUVVVVAFQAAAAAAAAAAAAAAFRVVVVVVQAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAVFWVqioAAAAAAAAAAABQVVVVAFQAAAAAAAAAAAAAAFVVVVVVVQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFVVqgAAAAAAAAAAAABQVVUVABQAAAAAAAAAAAAAAFVVVVVVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFVVqgAAAAAAAAAAAABQVVUFAAAAAAAAAAAAAAAAAFVVVVVVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVFWVqgAAAAAAAAAAAABQVVUFAAAAAAAAAAAAAAAAAFVVVVVVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVWlKgAAAAAAAAAAAABAVVUBAAAAAAAAAAAAAAAAAFRVVVVVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVWVCgAAAAAAAAAAAAAAVVUAAAAAAAAAAAAAAAAAAFRVVVVVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVVVAgAAAAAAAAAAAAAAVRUAAAAAAAAAAAAAAAAAAFRVAVRVVQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVVVAAAAAAAAAAAAAAAAVQEAAAAAAAAAAAAAAAAAAFQVABBVVQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVVUFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVQAAAEAAAAAAAAAAAAAAAAAAAAAAAABAVVUFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABUVQAAAAABAAAAAAAAAAAAAAAAAAAAAABAVVUBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQBAAAAAAVAAAAAAAAAAAAAAAAAAAAAABAVRUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAABAVQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAABAAAAAAAAAAAAAAAAAAAAAABAVQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAFAAAAAAAAAAAAAAAAAAAAAAAABQVQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAAAAAAAABQFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAUAAAAAAAAAAAAAAAAAAAAAAABQVQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQBUABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAEAAAAAAAAAAAAAAAAAAAAAAABQBQAAAAAQAEAVVAVUVRUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAFRVVVUFAFRVVVVVVVVVVVVVFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVQUAAAAAAAAAAAAAAAAAAABUVVVVVVUFUFVVVVVVVVVVVVVVVVUFAAAAAAAAAAAAAAAAAAAAAAAAAABARRUAAAAAAAAAAEBQVFVVVVVVVVVVVVUFVVVVVVVVVVVVVVVVVVVVVQEAAAAAAAAAAAAAAAAAAAAAAQAAQBUAAAAAAAAAQFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQUAAAAAAAAAAAAAAFQBAFRVVVVVVRUAAAAAAAAAUFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVFQAAAAAAAABQVVVVVVVVVVVVVVVVFQAAAAAAAABQVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAQAAAAAAEAVVVVVVVVVVVVVVVVUFAAAAAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAQAAAABAAVVVVVVVVVVVVVVVVVUAAAAAQBUAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVFQAAAAAAAABQVVVVVVVVVVVVVVUFAEAAVQUAAFRVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUVAAAAAAAAAFRVVVVVVVVVVVVVVVVVVQUAQAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVAAAAAAAAAFBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQAAVVUFAAAAVFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
const still=matchMedia('(prefers-reduced-motion: reduce)'),dark=matchMedia('(prefers-color-scheme: dark)'),rtl=root.dir==='rtl'?-1:1;
/* the static version: every scene is one still picture in an ordinary scrolling page. The button in the top bar switches, and the choice is remembered */
const flat=root.classList.contains('flat');
const isNight=()=>{const t=root.getAttribute('data-theme');return t?t==='dark':dark.matches};
const nav=document.querySelector('nav.top'),stage=$('stage'),says=[...document.querySelectorAll('.say')],LAST=says.length-1;
/* million years ago at each stop */
const AGE=[150,150,140,60,30,0,0,0,0];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const past=()=>nav.classList.toggle('past',root.classList.contains('nogl')||flat||trip.getBoundingClientRect().bottom<70);
addEventListener('scroll',past,{passive:true});
const gl=$('gl').getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const plain=()=>{root.classList.remove('flat');root.classList.add('nogl');past();root.setAttribute('data-ready','')};
if(!gl)plain();else try{start()}catch(e){plain();console.error(e)}
past();

function start(){
const coarse=matchMedia('(pointer: coarse)').matches||innerWidth<760;
const N=coarse?30000:80000;let draw=N;
let seed=7;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
const sph=(r=1)=>{const u=R()*2-1,a=R()*6.2832,q=Math.sqrt(1-u*u);return[q*Math.cos(a)*r,u*r,q*Math.sin(a)*r]};
const dome=(x,z)=>1.25*Math.exp(-(x*x+z*z*.8)/1.7);

/* every shape gives each particle a place (x,y,z) and a kind k. k>=2 marks one that drifts. */
const shape=f=>{const a=new Float32Array(N*4);for(let i=0;i<N;i++)a.set(f(i),i*4);return a};

let W=1,H=1,asp=1,tall=false;const F=1.9,DIST=6;
function word(end){ // the name: spelled by living plankton at the start, by oil at the end
 const c=document.createElement('canvas');c.width=1500;c.height=380;const x=c.getContext('2d',{willReadFrequently:true});
 x.font='800 280px Inter, system-ui, sans-serif';try{x.letterSpacing='-17px'}catch(e){}
 x.textAlign='center';x.fillText('Kerogenix',750,270);const d=x.getImageData(0,0,1500,380).data,p=[];let lo=1500,hi=0;
 for(let j=0;j<380;j+=2)for(let i=0;i<1500;i+=2)if(d[(j*1500+i)*4+3]>128){p.push(i,j);lo=Math.min(lo,i);hi=Math.max(hi,i)}
 const half=DIST/F*asp,s=half*2*(.86)/(hi-lo),mid=(lo+hi)/2,y0=end?(tall?1.25:1.05):tall?1.05:.95;
 return shape(()=>{if(R()<(end?.07:.2))return[(R()*2-1)*half*1.5,(R()*2-1)*4,(R()*2-1)*3,R()];const q=(R()*p.length/2|0)*2;
  return[(p[q]+R()*2-mid)*s,(190-p[q+1]-R()*2)*s+y0,G()*.05,R()]})}
function lattice(n){const c=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996;c.push([Math.cos(a)*r,y,Math.sin(a)*r])}
 return w=>{for(let t=0;t<60;t++){const p=sph();let a=9,b=9;for(const q of c){const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<a){b=a;a=d}else if(d<b)b=d}if(Math.sqrt(b)-Math.sqrt(a)<w)return p}return sph()}}
function radiolarian(){const big=lattice(110),small=lattice(34),spines=[...Array(20)].map((_,i)=>{const y=1-2*(i+.5)/20,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
 const kids=[[2.5,1.35,-1,.3],[-2.3,-1.3,-1.2,.36],[1.9,-1.75,.4,.22],[-1.9,1.6,.3,.2],[2.9,-.5,-2,.4]];
 return shape(()=>{const u=R();if(u<.5){const p=big(.05),r=1.3+G()*.012;return[p[0]*r,p[1]*r,p[2]*r,.15+R()*.35]}
  if(u<.62){const p=small(.12),r=.62;return[p[0]*r,p[1]*r,p[2]*r,.8+R()*.2]}
  if(u<.74){const s=spines[R()*20|0],t=R(),r=1.3+t*.75,w=(1-t)*.03;return[s[0]*r+G()*w,s[1]*r+G()*w,s[2]*r+G()*w,.5+t*.5]}
  if(u<.86){const k=kids[R()*5|0],p=small(.13);return[k[0]+p[0]*k[3],k[1]+p[1]*k[3],k[2]+p[2]*k[3],.4+R()*.4]}
  return[(R()*2-1)*6,(R()*2-1)*3.6,(R()*2-1)*3,R()*.6]})}
const fold=(x,z,l)=>.16*Math.sin(x*.9+l*.35)+.1*Math.sin(z*1.3+x*.4)+.05*Math.sin(x*2.3-l);
function strata(){return shape(()=>{const x=(R()*2-1)*3.3,z=(R()*2-1)*1.9;if(R()<.14)return[x,R()*2.3,z,2+R()];
 const l=R()*9|0,rich=l===5,q=R(),X=q>.72&&q<.86?-3.3:x,Z=q<.72?1.9:z,y=.35-l*.25+fold(X,Z,l)+(R()-.5)*(rich?.2:l%2?.07:.13);return[X,l?y:.35+fold(x,z,0),l?Z:z,rich?.88+R()*.12:[.04,.34,.16][l%3]+R()*.08]})}
function octane(){const C=[],Hs=[],B=[],s=.46;for(let i=0;i<8;i++){const e=i%2?1:-1,c=[(i-3.5)*1.27*s,e*.42*s,0];C.push(c);if(i)B.push([C[i-1],c]);
  for(const q of[-1,1]){const h=[c[0],c[1]+e*.63*s,q*.89*s];Hs.push(h);B.push([c,h])}
  if(i===0||i===7){const h=[c[0]+(i?1:-1)*1*s,c[1]-e*.4*s,0];Hs.push(h);B.push([c,h])}}
 const tilt=p=>{const a=.42;return[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]]};
 return shape(()=>{const u=R();if(u<.42){const c=C[R()*8|0],p=sph(.2+G()*.004);return[...tilt([c[0]+p[0],c[1]+p[1],c[2]+p[2]]),0]}
  if(u<.72){const c=Hs[R()*18|0],p=sph(.12+G()*.003);return[...tilt([c[0]+p[0],c[1]+p[1],c[2]+p[2]]),1]}
  if(u<.8){const b=B[R()*B.length|0],t=R();return[...tilt([0,1,2].map(j=>mix(b[0][j],b[1][j],t)+G()*.014)),.5]}
  return[(R()*2-1)*5.5,(R()*2-1)*3.2,(R()*2-1)*2.6,2+R()]})}
function trap(){return shape(()=>{const u=R(),x=(R()*2-1)*2.7,z=(R()*2-1)*1.7;
 if(u<.46){const l=R()*5|0,y=dome(x,z)-.35+l*.17;return[x,y+G()*.008,z,.05+l*.07]}
 if(u<.8){for(let t=0;t<40;t++){const a=(R()*2-1)*1.5,b=(R()*2-1)*1.4,top=dome(a,b)-.42,y=mix(-.05,.83,R());if(y<top)return[a,y,b,1]}return[0,.3,0,1]}
 if(u<.9){const j=(R()*9|0)-4;return[j*.27+G()*.035,R(),((j*37)%5-2)*.3+G()*.035,2+R()]};return[x,-.5-R()*1.1+fold(x,z,2)*.6,z,.02]})}
function rig(){const S=[],add=(a,b,k=0,j=.007)=>S.push([a,b,k,j,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])]);
 const w=y=>mix(.44,.1,y/2.35),cor=y=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>[q[0]*w(y),y,q[1]*w(y)]);
 let a=cor(0);for(let i=1;i<=9;i++){const b=cor(2.35*(1-(1-i/9)**1.15));for(let j=0;j<4;j++){const n=(j+1)%4;add(a[j],b[j],0,.012);add(a[j],b[j],0,.012);add(b[j],b[n]);add(a[j],b[n],0,.004);add(a[n],b[j],0,.004)}a=b}
 add([-.17,2.42,0],[.17,2.42,0],0,.03);add([0,2.42,0],[0,2.7,0]);
 for(let i=-4;i<=4;i++){add([-.72,0,i*.15],[.72,0,i*.15],0,.012);add([i*.18,0,-.6],[i*.18,0,.6],0,.012)}
 for(const x of[-.66,-.22,.22,.66])for(const z of[-.55,.55]){add([x,0,z],[x,-.5,z],0,.012);if(x<.5)add([x,0,z],[x+.44,-.5,z])}
 for(let i=0;i<7;i++)add([-.42+i*.03,.02,.34],[-.2+i*.014,1.55,.14],0,.004);
 for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)add([1.1,-.44+i*.09,-.4+j*.11+i*.055],[2,-.44+i*.09,-.4+j*.11+i*.055],0,.03);
 for(let i=0;i<3;i++){add([0,2.4,0],[0,-1.7,0],i?0:.0,.014)}
 const L=S.reduce((s,q)=>s+q[4],0);
 return shape(()=>{const u=R();if(u<.52){let t=R()*L,q=S[0];for(q of S){t-=q[4];if(t<0)break}const f=R();return[0,1,2].map(j=>mix(q[0][j],q[1][j],f)+G()*q[3]).concat(q[2])}
  const x=(R()*2-1)*3.4,z=(R()*2-1)*1.8;
  if(u<.66)return[x,-.5+fold(x,z,0)*.22,z,.3];
  if(u<.84){const l=1+(R()*4|0);return[x,-.5-l*.3+fold(x,z,l)*.4,z,.42]}
  const p=sph(Math.cbrt(R()));return[p[0]*1.25,-1.86+p[1]*.17,p[2]*.8,1]})}
const mask=Uint8Array.from(atob(LAND),c=>c.charCodeAt(0));
function globe(){ // land, with the ten largest oil producers apart, and stars around it
 return shape(()=>{if(R()<.1){const p=sph(3+R()*3);return[p[0],p[1],p[2]-1,2+R()]}
  for(let t=0;t<200;t++){const p=sph(),x=Math.floor((Math.atan2(p[0],p[2])/6.28319+.5)*240)%240,y=Math.min(119,Math.floor(Math.acos(p[1])/3.14159*120)),i=y*240+x,v=mask[i>>2]>>(i&3)*2&3;
   if(v||R()<.02)return[p[0]*1.5,p[1]*1.5,p[2]*1.5,v===2?1:v?0:.5]}return[0,0,0,0]})}
let spots=[];
function drops(){const half=DIST/F*asp;spots=Array.from({length:7},(_,i)=>tall?[(i===6?0:(i%2?1:-1)*half*.45)*rtl,1.1-(i>>1)*.97,0]:[(i-3)*half*.262*rtl,innerHeight<=520?(i%2?-.12:.22):i%2?-.72:-.12,0]);
 const s=tall?.29:Math.min(.56,half*.105);
 return shape(()=>{const i=R()*7|0,t=Math.acos(1-2*R()),r=Math.sin(t)*Math.sin(t/2)**1.25*(R()<.75?1:Math.sqrt(R())),a=R()*6.2832,o=spots[i];
  return[o[0]+r*Math.cos(a)*s*1.05,o[1]+Math.cos(t)*s,r*Math.sin(a)*s*1.05,i]})}

const VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 r;
uniform float T,time,asp,px,day,night,hov,calm;uniform vec2 rot,off,scl,ptr;uniform float push;uniform vec4 box;
out vec4 col;out float soft;
vec3 hx(int c){return vec3(float((c>>16)&255),float((c>>8)&255),float(c&255))/255.;}
vec3 dn(int d,int n){return mix(hx(d),hx(n),night);}
vec3 spin(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
float dome(float x,float z){return 1.25*exp(-(x*x+z*z*.8)/1.7);}
vec3 film(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}
void scene(int i,vec4 v,out vec3 p,out vec3 c,out float a,out float s){
 float t=time,k=v.w;p=v.xyz;a=.6;s=1.;
 if(i==0){p+=.018*vec3(sin(t*1.3+r.x*40.),cos(t*1.1+r.y*40.),sin(t+r.z*40.));c=mix(hx(0x5fe3c2),hx(0xf4ffe6),k);a=.62;s=.95;}
 else if(i==1){p=spin(p,t*.16);p.y+=.05*sin(t*.6);c=mix(hx(0x4fd6c0),hx(0xffffe2),k);}
 else if(i==2){if(k>=2.){p.y=mod(p.y-t*(.1+.1*r.x),2.3)+.35;p.x+=.08*sin(t+r.y*30.);c=hx(0xbfe8d2);a=.7;}else{c=k>.8?hx(0xffc46b):mix(hx(0x6b4a38),hx(0xd9b795),k*2.4);a=k>.8?.85:.6;s=.85;}}
 else if(i==3){if(k>=2.){p.y=mod(p.y+3.2+t*(.15+.25*r.x),6.4)-3.2;p.x+=.12*sin(t*1.5+r.y*30.);c=mix(hx(0xff6a1a),hx(0xffd27a),r.z);a=.6*r.w;s=1.2;}else{p=spin(p,.5*sin(t*.35));p+=.006*sin(t*20.+r.xyz*60.);c=mix(hx(0xffe9c4),hx(0xff8a3a),k);a=.5;s=.9;}}
 else if(i==4){if(k>=2.){float f=fract(p.y+t*(.05+.06*r.x));p.x+=.06*sin(f*9.+r.z);float top=dome(p.x,p.z)-.45;p.y=mix(-1.9,max(top,-.3),f);c=mix(hx(0xffb44a),film(p.y*.5+t*.05),.35);a=.95*sin(f*3.14);s=1.5;}
  else if(k>.9){p.y+=.012*sin(t*1.2+p.x*5.);vec3 g=film(length(p.xz)*.5+p.y*.8-t*.06+.1*sin(p.x*4.+t*.4));c=mix(hx(0xff9a2e),g,.5+.3*sin(p.y*7.+p.x*2.));a=.45;s=1.1;}else{c=mix(hx(0x57607a),hx(0xaab4d0),k*2.5);a=.5;}}
 else if(i==5){c=k<.1?dn(0x141210,0xf6efe2):k<.35?dn(0x5a1d04,0x8b97e0):k<.6?dn(0xa63a06,0x5a66b8):dn(0xfff3da,0xff6a1a);a=k<.1?.95:.8;s=k<.1?.66:.85;}
 else if(i==6){float on=step(abs(k-hov),.1);p.y+=.05*sin(t*.9+k*1.3);c=mix(dn(0x141210,0xff5600),hx(0xfffaf0),on);a=.9;s=1.15+.3*on;}
 else if(i==7){if(k>=2.){c=hx(0xc9d2ff);a=.5*r.x;s=.8;}else{p=spin(p,t*.13-.6);float f=smoothstep(-.15,.35,p.z);c=k>.9?hx(0xff6a1a):k>.4?hx(0x9aa8ff):hx(0xf6efe2);a=(k>.9?1.:k>.4?.5:.8)*mix(.05,1.,f);s=k>.9?1.25:.9;}}
 else{p+=.012*vec3(sin(t*1.1+r.x*40.),cos(t+r.y*40.),0.);c=r.z<.09?hx(0xff5600):dn(0x0007cb,0xf6efe2);a=.85;s=.95;}
}
void main(){
 int i=int(min(floor(T),${LAST-1}.));float f=T-float(i);
 vec3 pa,pb,ca,cb;float aa,ab,sa,sb;scene(i,A,pa,ca,aa,sa);scene(i+1,B,pb,cb,ab,sb);
 float p=smoothstep(r.x*.45,r.x*.45+.55,f);
 vec3 q=mix(pa,pb,p);float m=sin(3.14159*p)*calm;
 q+=m*.5*vec3(sin(q.y*2.1+time*.5+r.z*3.),cos(q.x*1.7-time*.4+r.w*3.),sin(q.x*1.3+q.y*1.9+r.y*4.));
 q=spin(q,rot.x);float c=cos(rot.y),s=sin(rot.y);q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);
 q*=scl.x;float w=6.-q.z;vec2 n=vec2(q.x/asp,q.y)*1.9/w+off;
 vec2 d=(n-ptr)*vec2(asp,1.);n+=normalize(d+1e-5)*vec2(1./asp,1.)*exp(-dot(d,d)*14.)*push*(.4+r.y*.8);
 float near=smoothstep(4.2,2.6,w);
 float size=px*mix(sa,sb,p)*(.55+r.y*.9)*6./w*(1.+near*3.5);
 vec2 e=smoothstep(box.xy-.12,box.xy+.02,n)*smoothstep(box.zw+.12,box.zw-.02,n);
 float al=mix(aa,ab,p)*mix(1.,.12,e.x*e.y)*(1.-near*.8)*mix(.12,1.,smoothstep(-.93,-.72,n.y));
 if(size<1.5){al*=size/1.5;size=1.5;}
 gl_Position=w<.4?vec4(9.,9.,9.,1.):vec4(n,0.,1.);gl_PointSize=min(size,60.);
 col=vec4(mix(ca,cb,p),al);soft=mix(.15,.7,day)*(1.-near);
}`;
const FS=`#version 300 es
precision highp float;in vec4 col;in float soft;uniform float day;out vec4 o;
void main(){float d=length(gl_PointCoord-.5)*2.;float a=col.a*smoothstep(1.,soft,d);o=vec4(col.rgb*a,a*day);}`;
const BV=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
const BF=`#version 300 es
precision highp float;uniform vec2 res;uniform float time;uniform vec3 top,mid,bot;uniform vec4 fx;uniform vec2 sun;uniform vec3 disc;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=gl_FragCoord.xy/res;float A=res.x/res.y;vec2 p=vec2((u.x-.5)*A,u.y);
 vec3 c=u.y>.5?mix(mid,top,smoothstep(.5,1.,u.y)):mix(bot,mid,smoothstep(0.,.5,u.y));
 if(fx.x>.01){vec2 s=p-vec2(.15,1.5);float a=atan(s.x,-s.y);float ray=n(vec2(a*9.+time*.08,time*.12))*.6+n(vec2(a*23.-time*.1,2.))*.4;c+=fx.x*vec3(.35,.8,.7)*pow(ray,2.2)*smoothstep(-.1,1.1,u.y)*.55;}
 if(fx.y>.01){float q=n(vec2(p.x*3.,p.y*2.6-time*.35)+n(p*5.-vec2(0.,time*.5)));c+=fx.y*vec3(1.,.32,.05)*pow(q,2.)*(1.-u.y)*.6;}
 if(fx.z>.01){float d=length(p-sun);float r=.0;r+=smoothstep(.302,.3,d)*.9;r+=smoothstep(.452,.45,d)*.28;r+=smoothstep(.652,.65,d)*.2;c=mix(c,disc,fx.z*min(r*.7,1.));}
 c+=(h(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1.);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const k=gl.createShader(t);gl.shaderSource(k,s);gl.compileShader(k);if(!gl.getShaderParameter(k,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(k));gl.attachShader(p,k)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const pts=prog(VS,FS),bg=prog(BV,BF),vao=gl.createVertexArray(),none=gl.createVertexArray();
gl.bindVertexArray(vao);const bufs=[...Array(LAST+2)].map(()=>gl.createBuffer());
const put=(i,a)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bufs[i]);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW)};
const use=(at,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bufs[i]);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,4,gl.FLOAT,false,0,0)};

/* the age, in the page's language */
const when=$('when'),W1=when.dataset;
const say=n=>n<1?W1.now:(n===1?W1.one:n===2&&W1.two||n<11&&W1.few||W1.many).replace('{n}',n);

const hex=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
/* sky per stop, top to bottom: by day, by night. The last one is the page's own paper, so the story runs into the rest of the page */
const DAY=[[0x1f9c92,0x07585e,0x032229],[0x0f6f6f,0x053f47,0x02181e],[0x1b4d4b,0x3b2a20,0x160e0a],[0x240705,0x6a1606,0xc93f08],[0x14141c,0x0b0b10,0x040405],[0xff6a10,0xffa03c,0xff5600],[0xff5600,0xff5600,0xff5600],[0x0007cb,0x0007cb,0x0007cb],[0xffffff,0xffffff,0xffffff]].map(s=>s.map(hex));
const NIGHT=[[0x0a3a4c,0x041d2c,0x010a12],[0x08303c,0x031722,0x01080d],[0x0f2b30,0x1c1412,0x0a0606],[0x140303,0x3d0b04,0x8f2905],[0x0b0b12,0x060609,0x020203],[0x10143a,0x212a68,0x171d50],[0x0f1012,0x0f1012,0x0f1012],[0x0a0d26,0x0a0d26,0x0a0d26],[0x0f1012,0x0f1012,0x0f1012]].map(s=>s.map(hex));
const FX=[[1,0,0],[.6,0,0],[.2,0,0],[0,1,0],[0,0,0],[0,0,1],[0,0,0],[0,0,0],[0,0,0]];
const INK=[0,0,0,0,0,1,1,0,1]; /* dark words, by day */
const YAW=[.1,.12,.32,.1,.4,.45,0,.12,.08],PIT=[0,.08,.2,.05,.16,.08,0,.32,0];
/* where the picture sits: wide screens give it the far side, tall ones the top */
const WIDE=[[0,0,1],[.36,0,1.12],[.3,-.2,1],[.34,.02,1.1],[.3,-.1,1.08],[.36,-.17,.98],[0,0,1],[.36,-.02,1.12],[0,0,1]].map(p=>[p[0]*rtl,p[1],p[2]]);
const TALL=[[0,0,1],[0,.32,.6],[0,.36,.62],[0,.36,.52],[0,.34,.6],[0,.34,.5],[0,0,1],[0,.36,.62],[0,0,1]];

const scenes=flat?says.map((s,k)=>{const d=document.createElement('div'),p=document.createElement('p'),n=when.dataset;d.className='scene';d.appendChild(document.createElement('canvas'));s.before(d);d.append(s);if(k===6)d.append($('seven'));p.className='age';p.textContent=say(AGE[k]);d.append(p);return d}):[];
const room=flat?scenes[0]:stage;
const size=()=>{const w=room.clientWidth,h=room.clientHeight,d=Math.min(devicePixelRatio||1,coarse?2:1.5);if(!w||!h)return;const nw=Math.round(w*d),nh=Math.round(h*d);if(nw===W&&nh===H)return;
 const a0=asp,t0=tall;W=$('gl').width=nw;H=$('gl').height=nh;asp=W/H;tall=innerWidth<=760||asp<=1;if(Math.abs(asp-a0)>.02||tall!==t0){put(0,word());put(6,drops());put(8,word(1))}wake()};
put(LAST+1,shape(()=>[R(),R(),R(),R()]));put(1,radiolarian());put(2,strata());put(3,octane());put(4,trap());put(5,rig());put(7,globe());

let todo=[],hov=-1,ptr=[9,9],aim=[9,9],push=0,last=0,time=flat||still.matches?4:0,on=true,playing=false,at=null,speed=1,slow=0,frames=0,raf=0,night=isNight()?1:0,want=night,air=1;
stage.addEventListener('pointermove',e=>{const b=stage.getBoundingClientRect();if(flat)return;aim=[(e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2];if(ptr[0]>5)ptr=[...aim];push=Math.min(1,push+.12);wake()});
[...$('seven').querySelectorAll('a')].forEach((a,i)=>{for(const e of['pointerenter','focus'])a.addEventListener(e,()=>{if(!flat){hov=i;wake()}});for(const e of['pointerleave','blur'])a.addEventListener(e,()=>{if(!flat){hov=-1;wake()}})});
const span=()=>trip.offsetHeight-stage.clientHeight,topY=()=>trip.getBoundingClientRect().top+scrollY;
const go=(i,now)=>scrollTo({top:flat?scenes[i].getBoundingClientRect().top+scrollY:topY()+span()*i/LAST,behavior:now||still.matches?'instant':'smooth'});
for(const a of document.querySelectorAll('[data-go]'))a.addEventListener('click',e=>{e.preventDefault();play(false);go(+a.dataset.go)});
/* tabbing to a link brings its stop with it */
stage.addEventListener('focusin',e=>{if(flat)return;const s=e.target.closest('.say,#seven');if(s&&!s.classList.contains('on')){play(false);go(s.id==='seven'?6:says.indexOf(s),true)}stage.scrollTop=stage.scrollLeft=0});

const auto=$('auto'),spd=$('spd'),snd=$('snd');
const play=v=>{playing=v;at=null;auto.setAttribute('aria-pressed',v);auto.setAttribute('aria-label',v?auto.dataset.on:auto.dataset.off);auto.title=auto.getAttribute('aria-label');wake()};
auto.addEventListener('click',()=>{if(playing)return play(false);if(scrollY>=topY()+span()-4)scrollTo({top:topY(),behavior:'instant'});play(true)});
spd.addEventListener('click',()=>{speed=speed===1?2:speed===2?.5:1;spd.textContent=(speed===.5?'½':speed)+'×';spd.setAttribute('aria-label',spd.dataset.word+' '+speed+'×')});
for(const e of['wheel','touchstart','keydown'])addEventListener(e,ev=>{if(playing&&!ev.target.closest?.('#ctl'))play(false)},{passive:true});
if(still.matches)auto.hidden=spd.hidden=true;

/* music: off until asked for, and only fetched then; softer underground */
{const AC=window.AudioContext||window.webkitAudioContext,m={on:false};if(!AC)snd.hidden=true;
 const load=async()=>{if(m.src||m.busy)return;m.busy=true;try{const r=await fetch(snd.dataset.src);if(!r.ok)throw 0;const b=await m.ctx.decodeAudioData(await r.arrayBuffer()),n=m.src=m.ctx.createBufferSource();
  /* the file runs a second past the loop at both ends */
  n.buffer=b;n.loop=true;n.loopStart=.5;n.loopEnd=.5+24*4*60/92;n.connect(m.f);n.start(0,1.05)}catch(e){flip(false)}m.busy=false};
 const flip=v=>{m.on=v;snd.setAttribute('aria-pressed',v);
  if(v&&!m.ctx){const c=m.ctx=new AC();m.v=c.createGain();m.v.gain.value=0;m.f=c.createBiquadFilter();m.f.type='lowpass';m.f.Q.value=.3;m.f.connect(m.v);m.v.connect(c.destination)}
  clearTimeout(m.t);if(v){m.ctx.resume();load();air=-1}else m.t=setTimeout(()=>m.ctx.suspend(),900);m.v.gain.setTargetAtTime(v?.6:0,m.ctx.currentTime,v?.4:.15)};
 snd.addEventListener('click',()=>flip(!m.on));
 document.addEventListener('visibilitychange',()=>{if(m.ctx&&m.on)document.hidden?m.ctx.suspend():m.ctx.resume()});
 start.air=v=>{if(m.on&&Math.abs(v-air)>.02){air=v;m.f.frequency.setTargetAtTime(mix(2600,15000,v),m.ctx.currentTime,.25)}}}


if(!flat)addEventListener('scroll',()=>wake(),{passive:true});
new IntersectionObserver(e=>{on=e[0].isIntersecting;last=0;wake()}).observe(stage);
still.addEventListener('change',()=>wake());
const theme=()=>{want=isNight()?1:0;if(still.matches)night=want;wake()};
new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']});dark.addEventListener('change',theme);
function wake(){if(flat){const y=e=>Math.abs(scenes[e].getBoundingClientRect().top);todo=scenes.map((_,k)=>k).sort((a,b)=>y(a)-y(b));if(!raf)raf=requestAnimationFrame(still1)}else if(!raf&&on)raf=requestAnimationFrame(frame)}
/* static version: draw one scene, copy it into its own place in the page, then the next */
function still1(){raf=0;const k=todo.shift();if(k===undefined)return;const d=scenes[k],c=d.firstChild,i=Math.min(LAST-1,k),ink=want?0:INK[k];night=want;
 d.style.setProperty('--t',ink?'#141210':k>4?'#f6efe2':'#f3fff9');d.style.setProperty('--ti',ink?'#fffaf0':'#141210');
 if(k===6)seat(d);paint(i,k-i,boxOf(says[k],d));c.width=W;c.height=H;c.getContext('2d').drawImage($('gl'),0,0);if(todo.length)raf=requestAnimationFrame(still1)}
const boxOf=(s,r)=>{const b=s.getBoundingClientRect(),g=r.getBoundingClientRect();return[(b.left-g.left)/g.width*2-1,1-(b.bottom-g.top)/g.height*2,(b.right-g.left)/g.width*2-1,1-(b.top-g.top)/g.height*2]};
const seat=r=>{const sv=$('seven'),gw=r.clientWidth,gh=r.clientHeight;sv.style.setProperty('--w',(tall?gw*.42:gw*.125)+'px');sv.style.setProperty('--h',(tall?gh*.165:Math.min(gh*.44,gw*.215))+'px');
  sv.querySelectorAll('a').forEach((a,k)=>{const q=spots[k];a.style.transform=`translate(${(q[0]*F/DIST/asp+1)*gw/2}px,${(1-q[1]*F/DIST)*gh/2}px)`})};
let pair=-1,clock='';

function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||0);
 /* a slow machine draws fewer particles, never fewer scenes */
 if(!still.matches&&last&&!document.hidden){frames++;slow+=now-last;if(frames===40){if(slow/40>26&&draw>N*.3&&!start.keep)draw=draw*.75|0;frames=slow=0}}
 last=now;if(!still.matches)time+=dt;
 night+=clamp(want-night,-dt*2.5,dt*2.5);
 if(playing){if(at===null)at=scrollY;at+=dt*speed*span()/52;const end=topY()+span();scrollTo({top:Math.min(at,end),behavior:'instant'});if(at>=end)play(false)}
 const raw=clamp(-trip.getBoundingClientRect().top/Math.max(1,span()))*LAST,i=Math.min(LAST-1,Math.floor(raw)),f=raw-i;
 const e=clamp((f-.26)/.5),T=i+e;                       // each shape holds, then the next one forms
 ptr=ptr.map((v,j)=>mix(v,aim[j],.14));push*=.965;
 const n=Math.round(T),ink=want?0:INK[n];
 document.body.style.setProperty('--t',ink?'#141210':n>4?'#f6efe2':'#f3fff9');document.body.style.setProperty('--ti',ink?'#fffaf0':'#141210');
 let box=[9,9,9,9];
 says.forEach((s,k)=>{const o=k===LAST&&raw>LAST-.2?1:clamp(1.9-Math.abs(raw-k)/.36*1.55);s.style.opacity=o;s.classList.toggle('on',o>.5)});
 const near=says[Math.round(raw)];if(+near.style.opacity>.05)box=boxOf(near,stage);
 const so=ss(5.62,5.95,T)*(1-ss(6.02,6.2,T)),sv=$('seven');sv.style.opacity=so;sv.classList.toggle('on',so>.5);
 if(so>0)seat(stage);
 const c=say(Math.round(mix(AGE[i],AGE[i+1],e)));if(c!==clock)when.textContent=clock=c;
 $('bead').style.transform=`translateX(${raw/LAST*($('ticks').clientWidth-28)*rtl}px)`;
 start.air(1-ss(1.2,2,T)+ss(4.3,5,T));

 paint(i,e,box);
 if(!still.matches||playing||night!==want)wake()}

/* the picture between stop i and the next, e of the way */
function paint(i,e,box){const T=i+e,m=k=>mix(k(i),k(i+1),ss(0,1,e)),P=tall?TALL:WIDE,day=ss(4.45,4.7,T);
 gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.useProgram(bg.p);gl.bindVertexArray(none);
 const v3=(name,j)=>gl.uniform3fv(bg.u[name],[0,1,2].map(c=>m(k=>mix(DAY[k][j][c],NIGHT[k][j][c],night))));
 gl.uniform2f(bg.u.res,W,H);gl.uniform1f(bg.u.time,time);v3('top',0);v3('mid',1);v3('bot',2);
 const fx=[0,1,2].map(c=>m(k=>FX[k][c]));gl.uniform4f(bg.u.fx,fx[0]*mix(1,.45,night),fx[1]*mix(1,.7,night),fx[2],0);
 gl.uniform3f(bg.u.disc,mix(1,.42,night),mix(.93,.48,night),mix(.74,.82,night));
 const ox=m(k=>P[k][0]),oy=m(k=>P[k][1]);gl.uniform2f(bg.u.sun,ox*asp/2,.5+oy/2+mix(-.35,.13,ss(4.3,5,T)));
 gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pts.p);gl.bindVertexArray(vao);const u=pts.u;
 if(pair!==i){use(0,i);use(1,i+1);use(2,LAST+1);pair=i}
 gl.uniform1f(u.T,T);gl.uniform1f(u.time,time);gl.uniform1f(u.asp,asp);gl.uniform1f(u.day,day);gl.uniform1f(u.night,night);gl.uniform1f(u.hov,hov);gl.uniform1f(u.calm,flat||still.matches?0:1);
 gl.uniform1f(u.px,H/900*(tall?2.5:2.7)*Math.sqrt(N/draw)*(coarse?1.25:1));
 gl.uniform2f(u.rot,m(k=>YAW[k])*Math.sin(time*.22+.6)+(ptr[0]<5?ptr[0]*.1*m(k=>k===6?0:1):0),m(k=>PIT[k]));
 gl.uniform2f(u.off,ox,oy);gl.uniform2f(u.scl,m(k=>P[k][2]),1);gl.uniform2f(u.ptr,ptr[0],ptr[1]);gl.uniform1f(u.push,still.matches?0:push*.16);gl.uniform4fv(u.box,box);
 gl.drawArrays(gl.POINTS,0,draw)}
$('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();on=false;plain()});
size();new ResizeObserver(size).observe(stage);
document.fonts?.load('800 280px Inter').then(()=>{put(0,word());put(8,word(1));wake()}).catch(()=>{});
/* the switch between the animated and the static version sits in the top bar; the page reloads at the same scene */
{const b=$('flat'),sw=nav.querySelector('.srch-btn')||nav.querySelector('.lang-sw')||nav.querySelector('.theme-sw');nav.insertBefore(b,sw);b.hidden=false;dispatchEvent(new Event('resize'));
 const first=()=>nav.classList.toggle('away',scrollY>innerHeight*.4);addEventListener('scroll',first,{passive:true});first();
 b.addEventListener('click',()=>{const r=trip.getBoundingClientRect(),i=flat?Math.round(-r.top/room.clientHeight):Math.round(clamp(-r.top/span())*LAST);
  try{localStorage.setItem('kx-flat',flat?'0':'1');sessionStorage.setItem('kx-at',r.bottom<innerHeight*.5?'d'+Math.round(-r.bottom):clamp(i,0,LAST))}catch(e){}
  b.disabled=true;history.scrollRestoration='manual';location.reload()});
 try{const a=sessionStorage.getItem('kx-at');if(a!==null){sessionStorage.removeItem('kx-at');a[0]==='d'?scrollTo({top:topY()+trip.offsetHeight+ +a.slice(1),behavior:'instant'}):go(+a,true);b.focus({preventScroll:true});addEventListener('pagehide',()=>{if(!b.disabled)history.scrollRestoration='auto'})}}catch(e){}}
root.setAttribute('data-ready','');
window.TIME={all:()=>{start.keep=true;draw=N},at:i=>go(i,true)};
}
}
