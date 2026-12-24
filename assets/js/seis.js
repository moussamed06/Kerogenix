/* A seismic model written in code. Reflections are drawn with characters from the site's own source: orange where the
   signal is positive, blue where it is negative. Five layers of rock stand for the five groups of tools.
   Used by code.html (assets/js/code.js) and by the PDF of the code guide (docs/code-guide/make.mjs). */
window.Seis=(function(){
'use strict';
var PI=Math.PI,sin=Math.sin,cos=Math.cos;
function hash(a,b){var s=sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
/* where a point sits in the pile of layers: folds, and one fault that drops the right-hand side */
function level(x,y,z){
 var f=z+.085*sin(5.4*x+1.7*y+.4)+.03*sin(9.5*x-4*y)-.05*cos(3.1*y-1.2*x);
 if(x>.63+.2*(z-.5)-.16*y)f-=.1;
 return .5+(f-.5)*.94;
}
function layer(s){return Math.max(0,Math.min(4,Math.floor(s*5)))}
/* signal at a level: strong at the layer boundaries, with a different beat inside each layer */
var BEAT=[1.5,1,2,1,1.5],LOUD=[.45,.75,.4,.85,.55];
function amp(s){
 var g=layer(s),u=s*5-g,d=Math.min(u,1-u)*5,a=LOUD[g]*sin(2*PI*BEAT[g]*u+g);
 return a+1.25*Math.exp(-d*d*3.2)*cos(d*3.4)*(1-.35*(g%2));
}
/* one face: at(i,j) gives the point of the cube under a cell. noise 1 = raw recording, 0 = finished image. on = layer in focus, -1 = all */
function face(cols,rows,at,o){
 var c=document.createElement('canvas'),k=o.cell;c.width=Math.max(1,cols*k);c.height=Math.max(1,Math.round(rows*k*1.25));
 var g=c.getContext('2d'),q=[[],[],[],[],[],[],[],[],[],[]];
 if(o.fill){g.fillStyle=o.fill;g.fillRect(0,0,c.width,c.height)}
 for(var j=0;j<rows;j++)for(var i=0;i<cols;i++){
  var p=at((i+.5)/cols,(j+.5)/rows),s=level(p[0],p[1],p[2]),l=layer(s),a=amp(s);
  if(o.only!=null&&(l!==o.only||s<0||s>1))continue;
  if(o.noise)a=a*(1-o.noise)+(hash(i*3.1+(o.seed||0),j*1.7)*2.6-1.3)*o.noise;
  a=Math.max(-1,Math.min(1,a));if(o.on>=0&&o.on!==l)a*=.22;
  var b=Math.min(4,Math.floor(Math.abs(a)*5.2)),t=o.text[l],n=(j*cols+i)%t.length;
  var T=Math.abs(a)*.42;if(T>.05){g.globalAlpha=T;g.fillStyle=a>0?o.pos:o.neg;g.fillRect(i*k,j*k*1.25,k+.5,k*1.25+.5)}
  q[b+(a>0?5:0)].push(t[n],(i+.5)*k,(j+.55)*k*1.25);
 }
 g.globalAlpha=1;g.font='500 '+(k*1.42).toFixed(1)+'px "IBM Plex Mono",Mono,monospace';g.textAlign='center';g.textBaseline='middle';
 q.forEach(function(L,b){g.fillStyle=b>4?o.pos:o.neg;g.globalAlpha=[.22,.45,.75,1,1][b%5];for(var m=0;m<L.length;m+=3)g.fillText(L[m],L[m+1],L[m+2])});
 return c;
}
/* the cube, seen from above one corner. yaw turns it, cut removes its front part. Returns a function: point on the canvas -> layer */
var X=1.5,Y=1.05,Z=.86;
function cube(g,W,H,s){
 var th=.5,cy=cos(s.yaw),sy=sin(s.yaw),k=Math.min(W/2.02,H/1.98)*(s.zoom||1);
 function P(x,y,z){x=(x-.5)*X;y=(y-.5)*Y;var a=x*cy+y*sy,d=-x*sy+y*cy;return [W/2+a*k,H/2+((z-.5)*Z*cos(th)-d*sin(th))*k]}
 var F=s.faces,c=s.cut||0,L=[];
 function put(img,o,u,v){g.save();g.transform((u[0]-o[0])/img.width,(u[1]-o[1])/img.width,(v[0]-o[0])/img.height,(v[1]-o[1])/img.height,o[0],o[1]);g.drawImage(img,0,0);g.restore()}
 function edge(a){g.beginPath();a.forEach(function(p,i){i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke()}
 var A=P(0,c,0),B=P(1,c,0),C=P(1,c,1),D=P(0,c,1),E=P(1,1,0),G=P(1,1,1),T=P(0,1,0);
 g.clearRect(0,0,W,H);g.strokeStyle=s.ink;g.lineWidth=1;
 if(c>.01){g.save();g.globalAlpha=.35;g.setLineDash([4,4]);var a=P(0,0,0),b=P(1,0,0),e=P(1,0,1),f=P(0,0,1);edge([A,a,b,B]);edge([a,f,D]);edge([f,e,C]);edge([b,e]);g.restore()}
 put(F.top,T,E,A);put(F.front,A,B,D);put(F.side,B,E,C);
 g.lineWidth=1.4;edge([A,B,C,D,A]);edge([B,E,G,C]);edge([A,T,E]);
 L.push([A,B,D,function(u,v){return [u,c,v]}],[B,E,C,function(u,v){return [1,c+u*(1-c),v]}],[T,E,A,function(u,v){return [u,1-v*(1-c),0]}]);
 return function(x,y){for(var i=0;i<3;i++){var o=L[i][0],u=L[i][1],v=L[i][2],a=u[0]-o[0],b=u[1]-o[1],d=v[0]-o[0],e=v[1]-o[1],t=a*e-b*d,p=((x-o[0])*e-(y-o[1])*d)/t,q=((y-o[1])*a-(x-o[0])*b)/t;
  if(p>=0&&p<=1&&q>=0&&q<=1){var w=L[i][3](p,q);return layer(level(w[0],w[1],w[2]))}}return -1};
}
function faces(o){var n=o.cols,c=o.cut||0,d=Math.max(4,Math.round(n*Y/X*(1-c))),r=Math.round(n*Z/X/1.25);
 return {front:face(n,r,function(u,v){return [u,c,v]},o),side:face(d,r,function(u,v){return [1,c+u*(1-c),v]},o),top:face(n,Math.max(3,Math.round(d/1.25)),function(u,v){return [u,1-v*(1-c),0]},o)}}
/* one layer cut out of the section, with its real folds; or the whole section when only is null */
function strip(cols,rows,only,o){
 var a=only==null?0:only/5-.13,b=only==null?1:(only+1)/5+.13;
 return face(cols,rows,function(u,v){return [u,.15,a+(b-a)*v]},Object.assign({},o,{only:only}))}
return {cube:cube,faces:faces,strip:strip};
})();
