/* The show on code.html: the page's own source, character by character, turned into a landscape, a rig and the logo.
   Plain WebGL 2, no library. Every character is one point; the graphics chip moves them all at once.
   Scrolling drives it. With reduced motion only the logo is shown; without WebGL 2 the section stays hidden. */
(function(){
'use strict';
var box=document.getElementById('show');if(!box)return;
var c=box.querySelector('canvas'),g=c.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});if(!g)return;
box.hidden=false;
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,caps=[].slice.call(box.querySelectorAll('.cap'));
if(calm)box.classList.add('calm');

var VS=`#version 300 es
layout(location=0) in vec3 aCode; layout(location=1) in vec2 aLand; layout(location=2) in vec3 aRig; layout(location=3) in vec3 aLogo; layout(location=4) in vec4 aKind;
uniform float P,T,A,H,F,K; uniform vec3 M; uniform vec3 INK,BLUE,HOT;
out vec4 vCol; flat out float vGlyph;
vec3 paint(float k){ return k<.5?INK:k<1.5?HOT:BLUE; }
float go(float i,float seed){ return smoothstep(0.,1.,clamp((P-i)*1.7-seed*.7,0.,1.)); }
void main(){
  float seed=aKind.y;
  // 1: the text of the page, in sheets one behind the other
  vec3 code=aCode;
  // 2: a folded layer of rock, still moving
  float x=(aLand.x-.5)*7.6, z=-4.6+aLand.y*5.8;
  float h=.34*sin(x*1.25+T*.35)*cos(z*.9-T*.22)+.16*sin(x*2.7-z*1.6+T*.5);
  if(x>.9+z*.35) h-=.22;
  vec3 land=vec3(x,-.42+h*1.15-z*.27,z);
  // 3: the rig, turning
  float a=T*.22+P*1.1, ca=cos(a), sa=sin(a);
  vec3 rig=vec3(aRig.x*ca+aRig.z*sa,aRig.y,-aRig.x*sa+aRig.z*ca)*K;
  // 4: the logo
  vec3 logo=aLogo; logo.z+=.05*sin(T*.9+aLogo.x*3.);
  float t1=go(0.,seed), t2=go(1.,fract(seed*7.3)), t3=go(2.,fract(seed*3.7));
  vec3 p=mix(mix(mix(code,land,t1),rig,t2),logo,t3);
  // on the way, every character takes its own curved path
  float fly=sin(t1*3.1416)+sin(t2*3.1416)+sin(t3*3.1416), q=seed*6.2832;
  p+=fly*vec3(sin(q*3.+p.y*2.+T*.7),cos(q*5.+p.x*2.-T*.6),sin(q*7.+T*.5))*vec3(.34,.34,.7);
  float d=max(.35,3.-p.z);
  vec2 s=vec2(p.x/A,p.y)*3./d;
  vec2 off=(s-M.xy)*vec2(A,1.); float r=length(off);
  s+=normalize(off+1e-4)/vec2(A,1.)*M.z*.26*exp(-r*r*16.);
  gl_Position=vec4(s,0.,1.);
  float size=mix(mix(mix(1.,.9,t1),.56,t2),.44,t3);
  gl_PointSize=max(5.,F*size*3./d);
  float hill=smoothstep(-.3,.34,h);
  vec3 col=mix(mix(mix(paint(aKind.z),mix(BLUE,HOT,hill),t1),paint(floor(aKind.w/4.)),t2),paint(mod(aKind.w,4.)),t3);
  float al=mix(mix(mix(code.z<-.1?.13*exp(code.z*.5):.95,.4+.6*smoothstep(-4.6,.2,z),t1),.95,t2),.95,t3);
  vCol=vec4(col,al*smoothstep(.35,.9,d)); vGlyph=aKind.x;
}`,FS=`#version 300 es
precision mediump float; uniform sampler2D GLYPHS; in vec4 vCol; flat in float vGlyph; out vec4 o;
void main(){ vec2 at=(vec2(mod(vGlyph,10.),floor(vGlyph/10.))+gl_PointCoord)/10.; float a=texture(GLYPHS,at).a*vCol.a; if(a<.02) discard; o=vec4(vCol.rgb*a,a); }`;
function shader(type,src){var s=g.createShader(type);g.shaderSource(s,src);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));return s}
var prog=g.createProgram();g.attachShader(prog,shader(g.VERTEX_SHADER,VS));g.attachShader(prog,shader(g.FRAGMENT_SHADER,FS));g.linkProgram(prog);g.useProgram(prog);
var U={};['P','T','A','H','F','K','M','INK','BLUE','HOT'].forEach(function(n){U[n]=g.getUniformLocation(prog,n)});
g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);

/* the alphabet, drawn once into a picture */
function alphabet(){
 var a=document.createElement('canvas'),x=a.getContext('2d');a.width=a.height=640;x.font='500 46px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
 for(var i=0;i<95;i++)x.fillText(String.fromCharCode(32+i),(i%10)*64+32,Math.floor(i/10)*64+34);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,a);g.generateMipmap(g.TEXTURE_2D);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)}

var W,H,A,N=0,font,src='',rnd;
function random(){rnd=(rnd*16807)%2147483647;return rnd/2147483647}

/* shape 1: the source, coloured like in an editor: tags blue, quoted text orange */
function layCode(max){
 var cols=W<700?44:Math.round(W/10.5),cw=2*A/cols,ch=cw*1.9,rows=Math.ceil(2/ch)+1,out=[],tag=0,quote=0,col=0,row=0,sheet=0;font=cw*H/2/.6;
 for(var i=0;i<src.length&&out.length<max;i++){
  var s=src[i],k=src.charCodeAt(i),kind;
  if(s==='\n'){if(col){col=0;row++}}
  else{
   if(s==='<')tag=1;if(tag&&s==='"')quote=1-quote;kind=tag?(quote||s==='"'?1:2):0;if(s==='>'&&!quote)tag=0;
   if(k>32&&k<127){var f=(3+sheet*.8)/3;out.push([(-A+(col+.5)*cw)*f,(1-(row+.6)*ch)*f,-sheet*.8,k-32,kind])}
   if(++col>=cols){col=0;row++}}
  if(row>=rows){row=0;sheet++}
  if(i===src.length-1&&out.length<max&&out.length)i=-1;
 }return out}

/* shape 3: a derrick from straight lines. kind: 0 ink, 1 orange, 2 blue */
function layRig(n){
 var L=[],w=function(y){return .42-.3*(y+.45)/1.35},line=function(a,b,k,f){L.push([a,b,k,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])*(f||1)])},Y=[-.45,-.18,.07,.3,.51,.7,.9],i,j,C=[[-1,-1],[1,-1],[1,1],[-1,1]];
 for(i=0;i<6;i++)for(j=0;j<4;j++){var p=C[j],q=C[(j+1)%4],a=w(Y[i]),b=w(Y[i+1]);
  line([p[0]*a,Y[i],p[1]*a],[p[0]*b,Y[i+1],p[1]*b],0,2.2);line([p[0]*b,Y[i+1],p[1]*b],[q[0]*b,Y[i+1],q[1]*b],0,1.1);
  line([p[0]*a,Y[i],p[1]*a],[q[0]*b,Y[i+1],q[1]*b],0,.8);line([q[0]*a,Y[i],q[1]*a],[p[0]*b,Y[i+1],p[1]*b],0,.8)}
 for(i=0;i<=8;i++){var t=-.13+.26*i/8;line([-.13,.93+.0,t],[.13,.93,t],2,1.6);line([t,1.0,-.13],[t,1.0,.13],2,1.6)}
 for(i=0;i<=10;i++){t=-.62+1.24*i/10;line([-.62,-.47,t],[.62,-.47,t],0,.7);line([t,-.47,-.62],[t,-.47,.62],0,.7)}
 [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(p,j){var q=C[(j+1)%4];line([p[0]*.62,-.47,p[1]*.62],[p[0]*.62,-.62,p[1]*.62],0,2);line([p[0]*.62,-.62,p[1]*.62],[q[0]*.62,-.62,q[1]*.62],0,1.4)});
 line([0,.93,0],[0,.36,0],0,1);line([-.05,.36,0],[.05,.36,0],1,6);line([-.05,.27,0],[.05,.27,0],1,6);line([-.05,.36,0],[-.05,.27,0],1,6);line([.05,.36,0],[.05,.27,0],1,6);
 line([0,.27,0],[0,-1.08,0],1,2.4);
 for(i=0;i<14;i++){a=i/14*6.283;b=(i+1)/14*6.283;line([.16*Math.cos(a),-.62,.16*Math.sin(a)],[.16*Math.cos(a),-.86,.16*Math.sin(a)],2,.8);line([Math.cos(a)*1.25,-.62,Math.sin(a)*1.25],[Math.cos(b)*1.25,-.62,Math.sin(b)*1.25],2,.9);line([.07*Math.cos(a),-1.02,.07*Math.sin(a)],[0,-1.14,0],1,2.5)}
 var sum=L.reduce(function(s,l){return s+l[3]},0),out=[],acc=0,li=0;
 for(i=0;i<n;i++){var at=(i+.5)/n*sum;while(li<L.length-1&&acc+L[li][3]<at)acc+=L[li++][3];var l=L[li],u=(at-acc)/l[3],z=function(){return (random()-.5)*.02};
  out.push([l[0][0]+(l[1][0]-l[0][0])*u+z(),l[0][1]+(l[1][1]-l[0][1])*u+z()+.06,l[0][2]+(l[1][2]-l[0][2])*u+z(),l[2]])}
 return out}

/* shape 4: the logo and the name, read back from a drawing of them */
function layLogo(n){
 var tall=A<1,a=document.createElement('canvas'),x=a.getContext('2d',{willReadFrequently:true}),w=a.width=tall?700:1300,h=a.height=tall?620:360,m=function(d){return new Path2D(d)};
 x.save();if(tall)x.translate(235,14);else x.translate(20,20);x.scale(3.15,3.15);x.lineCap='square';
 x.fillStyle='#00f';x.fillRect(0,0,16,16);x.strokeStyle='#000';
 [['M8 16V92',7],['M20 50L58 6',5],['M20 37L48 5',2.4],['M30 59L64 20',2.4],['M11 50C22 50 30 56 38 66L50 80',7]].forEach(function(p){x.lineWidth=p[1];x.stroke(m(p[0]))});
 x.fillStyle='#f00';x.fill(m('M60 74C60 74 51 85 51 91A9 9 0 0 0 69 91C69 85 60 74 60 74Z'));x.restore();
 x.font='500 '+(tall?146:200)+'px Inter,sans-serif';x.textBaseline='alphabetic';var a1='Kerogen',w1=x.measureText(a1).width,X=tall?(700-x.measureText('Kerogenix').width)/2:285,Yb=tall?540:262;x.fillStyle='#000';x.fillText(a1,X,Yb);x.fillStyle='#f00';x.fillText('ix',X+w1,Yb);
 var d=x.getImageData(0,0,w,h).data,pts=[],i,j,o;for(j=0;j<h;j+=2)for(i=0;i<w;i+=2){o=(j*w+i)*4;if(d[o+3]>140)pts.push([i,j,d[o]>120?1:d[o+2]>120?2:0])}
 for(i=pts.length-1;i>0;i--){j=random()*(i+1)|0;o=pts[i];pts[i]=pts[j];pts[j]=o}
 var k=Math.min(1.72*A/w,1.5/h),out=[];
 for(i=0;i<n;i++){o=pts[i%pts.length];out.push([(o[0]-w/2+random()*2)*k,-(o[1]-h/2+random()*2)*k+.06,(random()-.5)*.09,o[2]])}
 return out}

function build(){
 rnd=77;var max=W<700?11000:24000,code=layCode(max);N=code.length;
 var rig=layRig(N),logo=layLogo(N),b=new Float32Array(N*15),i;
 for(i=0;i<N;i++){var j=i*7919%N,r=rig[j],l=logo[i],e=code[i];b.set([e[0],e[1],e[2],random(),Math.sqrt(random()),r[0],r[1],r[2],l[0],l[1],l[2],e[3],random(),e[4],r[3]*4+l[3]],i*15)}
 g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,b,g.STATIC_DRAW);
 [[3,0],[2,3],[3,5],[3,8],[4,11]].forEach(function(a,n){g.enableVertexAttribArray(n);g.vertexAttribPointer(n,a[0],g.FLOAT,false,60,a[1]*4)});
 box.querySelector('.n').textContent=N.toLocaleString('en-GB');
}
var buf=g.createBuffer();
function rgb(name){var p=document.createElement('i');p.style.cssText='display:none;color:var('+name+')';box.append(p);var v=getComputedStyle(p).color.match(/[\d.]+/g).slice(0,3).map(function(x){return x/255});p.remove();return v}
function colours(){g.uniform3fv(U.INK,rgb('--ink'));g.uniform3fv(U.BLUE,rgb('--blue'));g.uniform3fv(U.HOT,rgb('--orange'))}
function size(){
 var w=c.clientWidth,h=c.clientHeight;if(!w||!src||w===W&&Math.abs(h-H)<130)return;/* a phone's address bar must not rebuild it */
 W=w;H=h;A=W/H;var d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;g.viewport(0,0,c.width,c.height);build();
 g.uniform1f(U.A,A);g.uniform1f(U.F,font*d*64/46);g.uniform1f(U.K,Math.min(.86,A*1.12));draw()}

/* scroll gives the stage: each shape is held for a while, then the next one forms */
var P=0,T=0,last=0,on=false,raf=0,m=[0,0,0],aim=[0,0,0];
function stage(){if(calm)return 3;var r=box.getBoundingClientRect(),v=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)))*3.55,i=Math.min(3,Math.floor(v)),f=v-i;return i>2?3:i+Math.max(0,Math.min(1,(f-.22)/.78))}
function draw(){g.uniform1f(U.P,P);g.uniform1f(U.T,T);g.uniform3fv(U.M,m);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.POINTS,0,N);
 var k=Math.round(P);caps.forEach(function(e,i){e.classList.toggle('on',i===k)})}
function tick(t){raf=0;if(!on)return;var dt=Math.min(.05,(t-last)/1000);last=t;T+=dt;P+=(stage()-P)*(1-Math.exp(-dt*7));
 for(var i=0;i<3;i++)m[i]+=(aim[i]-m[i])*(1-Math.exp(-dt*9));draw();raf=requestAnimationFrame(tick)}
function point(e){var r=c.getBoundingClientRect();aim=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2,1];if(m[2]<.02){m[0]=aim[0];m[1]=aim[1]}}
function leave(){aim=[aim[0],aim[1],0]}

fetch(location.pathname).then(function(r){return r.ok?r.text():''}).catch(function(){return ''}).then(function(t){
 src=(t||'<!DOCTYPE html>\n'+document.documentElement.outerHTML);
 return document.fonts?Promise.all([document.fonts.load('500 46px "IBM Plex Mono"'),document.fonts.load('500 146px Inter')]).catch(function(){}):0;
}).then(function(){
 alphabet();colours();size();P=stage();draw();
 new ResizeObserver(size).observe(c);
 var again=function(){colours();draw()};new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',again);
 if(calm)return;
 new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}).observe(box);
 c.addEventListener('pointermove',point);c.addEventListener('pointerdown',point);['pointerleave','pointercancel','pointerup'].forEach(function(n){c.addEventListener(n,leave)});
});
c.addEventListener('webglcontextlost',function(){on=false;box.hidden=true});
})();
