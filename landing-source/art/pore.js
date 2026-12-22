/* Inside the sandstone: quartz grains, each wetted by a thin film of water, with oil between them */
function grain(P,C,x,y,r,seed,{tone=0,film=1,dim=0,flat=1}={}){const g=C.grain,R=rng(seed),b=blob(x,y,r,r*flat,seed,.055,8),p=poly(b),bb=[x-r*1.15,y-r*1.15,r*2.3,r*2.3];
  if(film){const f=poly(b.map(([a,c])=>[x+(a-x)*(1+.055),y+(c-y)*(1+.055)]));P.fill(f,C.film);P.shade(f,C.paper,{l:[x-r,y-r,x-r*.2,y]},[[0,.55],[1,0]],{bb})}
  const a=g[tone],s=g[tone+1],d=g[Math.min(3,tone+2)];P.fill(p,a);
  /* worn crystal faces */
  P.clip(p,()=>{const an=-.75+R()*.5,ux=Math.cos(an),uy=Math.sin(an),f=(o,l,c)=>{const cx=x-ux*o*r,cy=y-uy*o*r,q=poly([[cx-uy*2*r,cy+ux*2*r],[cx+uy*2*r,cy-ux*2*r],[cx+uy*2*r-ux*3*r,cy-ux*2*r-uy*3*r],[cx-uy*2*r-ux*3*r,cy+ux*2*r-uy*3*r]]);return q};
    const lo=poly([[x-r*1.2,y+r*(.42+R()*.12)],[x+r*.1,y+r*(.62+R()*.1)],[x+r*(.55+R()*.1),y+r*.1],[x+r*(.78),y-r*1.1],[x+r*1.4,y-r],[x+r*1.4,y+r*1.4],[x-r*1.2,y+r*1.4]]);P.fill(lo,s);P.shade(lo,d,{l:[x,y+r*.2,x+r*.7,y+r]},[[0,0],[1,.95]],{bb});
    const c3=poly([[x+r*.1,y+r*.62],[x+r*.6,y+r*.1],[x+r*1.3,y+r*.5],[x+r*.4,y+r*1.2]]);P.fill(c3,hex(d,.55))});
  P.shade(p,g[Math.max(0,tone-1)]===a?C.sun:g[tone-1],{l:[x-r*.8,y-r*.9,x,y]},[[0,.9],[1,0]],{bb});
  if(dim)P.fill(p,hex(C.oil[3],dim));return p}
ART['pore-oil']={sizes:{2048:2048,3840:3840,p:1200},q:.72,paint(P,C,{w,h,port,night}){const O=C.oil,cx=w*.5,cy=h*(port?.45:.5),M=Math.hypot(w,h)*.5,all=rect(0,0,w,h),r=rng(8);
  P.fill(all,O[2]);P.shade(all,O[3],{r:[cx,cy,M*.55,M]},[[0,0],[1,.95]]);P.shade(all,O[1],{r:[cx,cy,M*.2,M*.7]},[[0,1],[1,0]]);P.shade(all,O[0],{r:[cx,cy,0,M*.5]},[[0,night?.55:.75],[1,0]],{amt:.5});
  /* grains far off, seen through oil */
  const pts=[];for(let i=0;i<6000&&pts.length<90;i++){const q=(port?64:70)+r()*76,x=r()*w,y=r()*h,d=Math.hypot((x-cx)/(port?1:1.35),y-cy);if(d<(port?250:210))continue;if(pts.every(p=>Math.hypot(p[0]-x,p[1]-y)>(p[2]+q)*.88))pts.push([x,y,q])}
  pts.forEach(([x,y,q],i)=>{const e=Math.min(1,Math.hypot(x-cx,y-cy)/M),t=(a,b)=>mix(mix(O[1],O[2],Math.min(1,e*1.5)),b,a),R=rng(i+5),p=poly(blob(x,y,q*1.04,q*.98,300+i,.07,7)),bb=[x-q*1.2,y-q*1.2,q*2.4,q*2.4];
    P.fill(p,t(.2,O[3]));P.clip(p,()=>{const k=R()*.3;P.fill(poly([[x-q*1.3,y+q*(.3+k)],[x+q*.15,y+q*(.5+k*.5)],[x+q*(.5+k*.3),y-q*.1],[x+q*.6,y-q*1.3],[x+q*1.4,y-q],[x+q*1.4,y+q*1.4],[x-q*1.3,y+q*1.4]]),t(.42,O[3]));P.fill(poly([[x+q*.15,y+q*(.5+k*.5)],[x+q*(.5+k*.3),y-q*.1],[x+q*1.4,y+q*.4],[x+q*.4,y+q*1.4]]),t(.62,O[3]))});P.shade(p,O[0],{l:[x-q,y-q,x,y]},[[0,.6],[1,0]],{bb})});
}};
for(let i=1;i<=7;i++)ART['g'+i]={sizes:{1:860},box:[440,440],q:.8,paint(P,C){grain(P,C,220,220,198,[0,41,57,63,72,88,94,103][i],{tone:0,flat:[0,1,.96,1,.97,1,.95,1][i]})}};
ART['pore-near']={sizes:{2048:2048,3840:3840,p:1200},q:.76,paint(P,C,{w,h,port}){
  const L=port?[[-150,-60,330,1],[1200,-40,300,2],[-170,h*1.02,300,3],[1220,h*1.0,320,4]]:[[-130,-110,330,1],[1990,-130,350,2],[-90,1190,340,3],[2010,1200,330,4],[980,1330,300,6]];
  for(const [x,y,r,s] of L)grain(P,C,x,y,r,s+200,{tone:2});}};

/* the mouth of a pore: sand grains packed round an opening of radius 120 in a 1000 box. The camera passes through it. */
ART['throat']={sizes:{1:1500},box:[1000,1000],q:.55,paint(P,C){const c=500,r=rng(17),all=[];
  for(const [R,q,n] of [[455,48,34],[385,56,24],[305,60,17],[228,58,12],[168,44,11]])for(let i=0;i<n;i++){const a=i/n*6.2832+r()*.12+R,k=q*(.85+r()*.35);all.push([c+Math.cos(a)*(R+r()*10),c+Math.sin(a)*(R+r()*10),k,R])}
  const back=new Path2D();back.arc(c,c,430,0,2*Math.PI);back.arc(c,c,165,0,2*Math.PI,true);P.fill(back,C.oil[4]);
  all.forEach(([x,y,k,R],i)=>grain(P,C,x,y,k,i+400,{tone:R>420?1:R>200?(i%2):0,film:R<300?1:0}));
  const all2=rect(0,0,1000,1000);P.shade(all2,C.hole==='#05060f'?'#7d4a44':'#e2ab7c',{r:[c,c,0,500]},[[0,0],[.44,0],[.72,.85],[1,1]]);
  P.shade(all2,'#000000',{r:[c,c,0,500]},[[0,0],[.5,0],[.94,1],[1,1]],{amt:1,op:'destination-out'})}};
