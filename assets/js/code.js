/* Sheet 03A · The code (code.html). Decode effect, seismic model, layers of tools, notes on the samples, live parts and quiz.
   Without JavaScript every explanation is still on the page, one below the other. */
(function(){
'use strict';
var D=document,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function btn(x,f){var b=el('button','',x);b.type='button';b.onclick=f;return b}

/* ---- decode: a wave runs through the headline. Raw signal goes in, letters come out. The text stays readable for screen readers. */
var SIGNS='<>/{}[]()=+*#01;:_%&$';
function sign(){return SIGNS[Math.random()*SIGNS.length|0]}
function decode(h){
 if(calm||h._d)return;h._d=1;
 var text=h.textContent,html=h.innerHTML,cells=[],t0=0;h.setAttribute('aria-label',text);h.textContent='';
 text.split(' ').forEach(function(w,i){
  if(i)h.append(' ');var s=el('span','dw');s.setAttribute('aria-hidden','true');
  w.split('').forEach(function(ch){var c=el('span','dc',ch);c.dataset.g=sign();s.append(c);cells.push(c)});h.append(s)});
 var each=Math.min(42,1000/cells.length),last=0;
 requestAnimationFrame(function f(t){
  t0=t0||t;var T=t-t0-150,swap=t-last>60,left=0;if(swap)last=t;
  cells.forEach(function(c,i){
   var a=T-i*each,w=Math.exp(-Math.abs(a)/170)*Math.sin(a/48);
   c.style.setProperty('--y',(w*.42).toFixed(3)+'em');
   if(a<0){left++;if(swap)c.dataset.g=sign();c.dataset.p=w>0?1:0}
   else if(c.dataset.g){delete c.dataset.g}
   if(a<700)left++});
  if(left)requestAnimationFrame(f);else{h.innerHTML=html;h.removeAttribute('aria-label');h._d=0}
 });
}

/* ---- the seismic model: characters of our own files as reflections */
var TEXT;
function read(){TEXT= $$('.layer').map(function(l){return $$('.src li:not(.cut) span',l).map(function(x){return x.textContent}).join('').replace(/\s+/g,'')||'code'})}
function ink(){var p=el('i');p.style.display='none';D.body.append(p);
 function col(n){p.style.color='var('+n+')';return getComputedStyle(p).color}
 var o={pos:'#ff5600',neg:col('--blue'),ink:col('--ink'),fill:col('--bg'),text:TEXT};p.remove();return o}
var redraw=[];
new MutationObserver(function(){redraw.forEach(function(f){f()})}).observe(D.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',function(){redraw.forEach(function(f){f()})});

function model(){
 var c=$('#model'),g=c.getContext('2d'),s={yaw:.62,cut:0},on=-1,noise=calm?0:1,W,H,hit,col=ink(),seen=true,held=false,sway=0,cut=$('#cut'),keys=$$('#key a');
 function shoot(){s.faces=Seis.faces(Object.assign({cols:W<560?66:84,cell:W<560?11:14,noise:noise,seed:Math.random()*9,on:on,cut:s.cut},col));s.ink=col.ink}
 function draw(){g.setTransform(1,0,0,1,0,0);var d=Math.min(devicePixelRatio||1,2);g.scale(d,d);hit=Seis.cube(g,W,H,s)}
 function size(){W=c.clientWidth;H=c.clientHeight;if(!W)return;var d=Math.min(devicePixelRatio||1,2);c.width=W*d;c.height=H*d;shoot();draw()}
 function focus(i){if(i===on)return;on=i;keys.forEach(function(k,n){k.classList.toggle('on',n===i)});shoot();draw()}
 size();new ResizeObserver(size).observe(c);redraw.push(function(){col=ink();shoot();draw()});
 D.fonts&&D.fonts.ready.then(function(){shoot();draw()});
 /* processing: the raw recording becomes an image */
 function process(){if(calm)return;var t0=0,last=0;noise=1;requestAnimationFrame(function f(t){t0=t0||t;if(t-last>85){last=t;noise=Math.max(0,1-(t-t0-300)/1500);noise=Math.min(1,noise);shoot();draw()}if(noise>0)requestAnimationFrame(f)})}
 process();$('#again').onclick=function(){if(calm){noise=noise?0:1;shoot();draw()}else process()};
 cut.oninput=function(){s.cut=cut.value/100;shoot();draw()};
 var x0=0,y0=0,moved=0;
 c.onpointerdown=function(e){held=true;x0=e.clientX;moved=0;c.setPointerCapture(e.pointerId)};
 c.onpointermove=function(e){
  if(held){moved+=Math.abs(e.clientX-x0);s.yaw=Math.max(.12,Math.min(1.42,s.yaw+(e.clientX-x0)/220));x0=e.clientX;draw()}
  else if(e.pointerType==='mouse'){var r=c.getBoundingClientRect(),i=hit(e.clientX-r.left,e.clientY-r.top);c.style.cursor=i<0?'grab':'pointer';focus(i)}};
 c.onpointerup=function(e){if(held&&moved<6){var r=c.getBoundingClientRect(),i=hit(e.clientX-r.left,e.clientY-r.top);if(i>=0){focus(i);keys[i].click()}}held=false};
 c.onpointercancel=function(){held=false};c.onpointerleave=function(){if(!held)focus(-1)};
 keys.forEach(function(k,i){k.onmouseenter=k.onfocus=function(){focus(i)};k.onmouseleave=k.onblur=function(){focus(-1)}});
}
/* each layer, cut out of the same model */
function strips(){
 $$('.layer').forEach(function(l,i){var c=$('.cutout',l),box=$('.sec',l),done=0;
  function go(){var w=box.clientWidth,k=w<600?7:10,cols=Math.floor(w/k),img=Seis.strip(cols,w<600?14:15,i,Object.assign({cell:k*2,noise:0,on:-1},ink(),{fill:null}));c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0)}
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();done=1;(D.fonts?D.fonts.ready:Promise.resolve()).then(go)}},{rootMargin:'400px'}).observe(box);
  var W=box.clientWidth;addEventListener('resize',function(){if(done&&box.clientWidth!==W){W=box.clientWidth;go()}});redraw.push(function(){if(done)go()})});
}

/* ---- the layers: a tool opens inside its own layer */
function layers(){
 var tools=$$('.names a'),arts=$$('.tool');
 function show(id,go){
  var a=D.getElementById(id);if(!a||!a.classList.contains('tool'))return false;
  arts.forEach(function(x){x.classList.toggle('on',x===a)});
  tools.forEach(function(t){if(t.dataset.id===id)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current')});
  $$('.layer').forEach(function(l){var n=$$('.names a',l),i=n.findIndex(function(t){return t.dataset.id===id});l.classList.toggle('has',i>=0);if(i>=0)$('.sec',l).style.setProperty('--at',(i+.5)/n.length)});
  live(a);if(go){a.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});a.focus({preventScroll:true});decode($('h3',a))}
  return true;
 }
 arts.forEach(function(a,i){
  var s=el('p','step'),L=arts[(i+arts.length-1)%arts.length],N=arts[(i+1)%arts.length];
  [['← '+$('h3',L).textContent,L],[$('h3',N).textContent+' →',N]].forEach(function(q){var k=el('a','',q[0]);k.href='#'+q[1].id;s.append(k)});a.append(s);
  /* a note lights its lines, a line lights its note */
  var notes=$$('.notes button',a),lines=$$('.src li',a);
  function light(b){notes.forEach(function(x){x.classList.toggle('on',x===b)});lines.forEach(function(l,k){l.classList.toggle('hl',!!b&&k+1>=+b.dataset.a&&k+1<=+b.dataset.b)})}
  notes.forEach(function(b){b.onmouseenter=b.onfocus=b.onclick=function(){light(b)}});
  lines.forEach(function(l,k){l.onmouseenter=l.onclick=function(){light(notes.find(function(b){return k+1>=+b.dataset.a&&k+1<=+b.dataset.b})||null)}});
 });
 $('#layers').classList.add('live');
 var first=location.hash.slice(1);if(!show(first,!!first))show('html');
 addEventListener('hashchange',function(){show(location.hash.slice(1),true)});
 /* a second tap on the same link does not change the address, so it is handled here */
 D.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&show(a.hash.slice(1),true))e.preventDefault()});
}

/* ---- live parts, started when their tool is first opened */
var DEMO={};
function live(a){var d=$('.demo',a);if(!d||d._on)return;d._on=1;DEMO[d.dataset.demo](d)}
function head(d,t,x){d.append(el('h4','',t),el('p','d',x))}
function slider(name,min,max,step,val,unit,f){
 var l=el('label'),b=el('b'),i=el('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;
 function say(){b.textContent=name+': '+(+i.value).toLocaleString('en-GB')+(unit?' '+unit:'');f(+i.value)}
 i.oninput=say;l.append(b,i);l._go=say;l._v=function(){return +i.value};return l}
function outs(names){var o=el('div','outs'),v={};o.setAttribute('role','status');names.forEach(function(n){var r=el('div','',n),b=el('b');r.append(b);o.append(r);v[n]=b});o._v=v;return o}

DEMO.js=function(d){
 head(d,'Live: the same function','Move the sliders. The three lines of code above calculate the three results.');
 var o=outs(['p','g','sg']),L=el('div'),w=el('div','duo'),mw,tv;
 function go(){if(!mw||!tv)return;var m=mw._v(),t=tv._v();o._v.p.textContent=Math.round(.052*m*t).toLocaleString('en-GB')+' psi';o._v.g.textContent=(.052*m).toFixed(3)+' psi/ft';o._v.sg.textContent=(m/8.33).toFixed(2)}
 mw=slider('Mud weight',7,20,.1,10.5,'ppg',go);tv=slider('True vertical depth',500,25000,100,10000,'ft',go);L.append(mw,tv);w.append(L,o);d.append(w);mw._go();tv._go()};

DEMO.ts=function(d){
 head(d,'What the checker says','These are the real messages of TypeScript 7.0.2 for three ways of calling pi. Nothing has run yet: it finds the mistakes by reading.');
 var pre=el('p','msg'),out=el('p','msg'),r=el('div','row'),ok='k: 100, h: 20, mu: 1, bo: 1.2, re: 300, rw: 0.1';
 var S=[['All correct','pi({ '+ok+', skin: 0 })','No mistakes found.',0],
  ['Text instead of a number',"pi({ k: '100', h: 20, mu: 1, bo: 1.2, re: 300, rw: 0.1, skin: 0 })","error TS2322: Type 'string' is not assignable to type 'number'.",1],
  ['Skin forgotten','pi({ '+ok+' })',"error TS2741: Property 'skin' is missing in type '{ k: number; h: number; mu: number; bo: number; re: number; rw: number; }' but required in type 'WellIn'.",1]];
 out.setAttribute('role','status');
 S.forEach(function(s,i){r.append(btn(s[0],function(){pick(i)}))});
 function pick(i){$$('button',r).forEach(function(b,k){b.setAttribute('aria-pressed',String(k===i))});pre.textContent=S[i][1];out.textContent=S[i][2];out.className='msg'+(S[i][3]?' bad':'')}
 d.append(r,pre,out);pick(0)};

DEMO.three=function(d){
 head(d,'Live: why sides cost triangles','A tube in Three.js is a ring of flat sides. Each side is two triangles, on every step along the tube. Drag the slider, and drag the drawing to turn it.');
 var c=el('canvas'),o=outs(['Sides','Triangles']),n=6,turn=.5,L=el('div'),w=el('div','duo'),RINGS=10;c.style.height='280px';c.style.touchAction='pan-y';c.setAttribute('role','img');c.setAttribute('aria-label','A bent well tube drawn as triangles');
 function draw(){
  var W=c.clientWidth,H=280,k=Math.min(devicePixelRatio||1,2);if(!W)return;c.width=W*k;c.height=H*k;var g=c.getContext('2d');g.scale(k,k);
  var R=[],i,j;for(j=0;j<=RINGS;j++){var u=j/RINGS,px=-50+104*u*u,py=-88+176*u,tilt=Math.atan(208*u/176),q=[];
   for(i=0;i<n;i++){var a=i/n*6.28319,x=px+32*Math.cos(a)*Math.cos(tilt),y=py-32*Math.cos(a)*Math.sin(tilt),z=32*Math.sin(a),X=x*Math.cos(turn)+z*Math.sin(turn),Z=-x*Math.sin(turn)+z*Math.cos(turn),f=520/(520+Z);q.push([W/2+X*f,H/2+y*f,Z])}R.push(q)}
  var F=[];for(j=0;j<RINGS;j++)for(i=0;i<n;i++){var A=R[j][i],B=R[j][(i+1)%n],C=R[j+1][i],E=R[j+1][(i+1)%n];F.push([A,B,C],[B,E,C])}
  F.sort(function(a,b){return (b[0][2]+b[1][2]+b[2][2])-(a[0][2]+a[1][2]+a[2][2])});
  F.forEach(function(t){var l=Math.max(0,Math.min(1,.55-(t[0][2]+t[1][2]+t[2][2])/220));g.beginPath();g.moveTo(t[0][0],t[0][1]);g.lineTo(t[1][0],t[1][1]);g.lineTo(t[2][0],t[2][1]);g.closePath();
   g.fillStyle='rgb('+(70+185*l|0)+','+(22+64*l|0)+','+(8+6*l|0)+')';g.fill();g.strokeStyle='rgba(8,9,12,.7)';g.lineWidth=.8;g.stroke()});
  o._v.Sides.textContent=n;o._v.Triangles.textContent=(2*n*RINGS).toLocaleString('en-GB')}
 var s=slider('Sides',3,32,1,6,'',function(v){n=v;draw()});L.append(s,o);w.append(c,L);d.append(w);s._go();
 var x0=null;c.onpointerdown=function(e){x0=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=function(e){if(x0!=null){turn+=(e.clientX-x0)/90;x0=e.clientX;draw()}};c.onpointerup=c.onpointercancel=function(){x0=null};
 new ResizeObserver(draw).observe(c)};

DEMO.glsl=function(d){
 head(d,'Live: change the sea','This is the same function, running on your graphics chip and seen from above. Change a number, such as 0.012 to 0.03. A mistake shows the message of the compiler.');
 var c=el('canvas'),t=el('textarea'),m=el('p','msg'),w=el('div','duo'),lab=el('label'),src='float h(vec2 p){ return sin(p.x*0.012+uTime*0.6)*0.9\n  + sin(p.y*0.017-uTime*0.45)*0.7\n  + sin((p.x+p.y)*0.006+uTime*0.3)*1.2; }';
 c.style.height='240px';c.setAttribute('role','img');c.setAttribute('aria-label','Moving waves drawn by the function');t.value=src;t.rows=7;t.wrap='off';t.spellcheck=false;t.setAttribute('autocapitalize','off');m.setAttribute('role','status');lab.append(el('b','','The function h'),t);
 var L=el('div');L.append(lab,m);w.append(c,L);d.append(w);
 var g=c.getContext('webgl');if(!g){m.textContent='This browser has no WebGL, so the waves cannot be drawn here.';return}
 var P=null,seen=true,raf=0,T=0,last=0;
 function sh(type,s){var o=g.createShader(type);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)){var e=g.getShaderInfoLog(o)||'It does not compile.';g.deleteShader(o);throw e}return o}
 function build(){try{
  var f=sh(g.FRAGMENT_SHADER,'precision highp float; uniform float uTime; uniform vec2 uR;\n#line 1\n'+t.value+'\nvoid main(){ vec2 p=gl_FragCoord.xy/uR.x*1600.; float e=6.; float a=h(p); vec3 n=normalize(vec3(a-h(p+vec2(e,0.)),a-h(p+vec2(0.,e)),.09)); float l=max(dot(n,normalize(vec3(.5,.35,.6))),0.); vec3 c=mix(vec3(.03,.04,.12),vec3(.40,.43,1.),l); c+=pow(l,40.)*vec3(1.,.5,.25); gl_FragColor=vec4(c,1.); }');
  var v=sh(g.VERTEX_SHADER,'attribute vec2 a; void main(){ gl_Position=vec4(a,0.,1.); }'),p=g.createProgram();g.attachShader(p,v);g.attachShader(p,f);g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))throw g.getProgramInfoLog(p);
  if(P)g.deleteProgram(P);P=p;g.useProgram(p);var l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);m.textContent='Compiled. The chip is running it.';m.className='msg';paint()
 }catch(e){m.textContent=String(e&&e.message||e).replace(/\u0000/g,'').trim();m.className='msg bad'}}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 function paint(){if(!P||!c.clientWidth)return;var k=Math.min(devicePixelRatio||1,1.5),W=Math.round(c.clientWidth*k),H=Math.round(240*k);if(c.width!==W||c.height!==H){c.width=W;c.height=H}g.viewport(0,0,W,H);g.uniform1f(g.getUniformLocation(P,'uTime'),T);g.uniform2f(g.getUniformLocation(P,'uR'),W,H);g.drawArrays(g.TRIANGLES,0,3)}
 function tick(now){raf=0;if(!seen)return;T+=Math.min(.05,(now-last)/1000);last=now;paint();raf=requestAnimationFrame(tick)}
 var wait;t.oninput=function(){clearTimeout(wait);wait=setTimeout(build,250)};build();
 new IntersectionObserver(function(e){seen=e[0].isIntersecting;if(calm)paint();else if(seen&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}).observe(c)};

DEMO.numpy=function(d){
 head(d,'Live: one rule, every value','A made-up gamma ray curve of 16 readings, two of them missing. In NumPy one line marks every reading below the cut-off. Low gamma ray often means clean sandstone.');
 var gr=[92,88,71,54,38,31,29,-999.25,35,42,60,83,97,-999.25,48,33],box=el('div','cells'),code=el('p','msg'),o=outs(['Below the cut-off','Mean of those']);
 var cells=gr.map(function(v){var s=el('span','',v<0?'nan':v);box.append(s);return s});
 var s=slider('Cut-off',20,100,1,60,'API',function(v){var sum=0,n=0;gr.forEach(function(x,i){var y=x>=0&&x<v;cells[i].className=y?'on':'';if(y){sum+=x;n++}});code.textContent='sand = gr < '+v+'\ngr[sand].mean()';o._v['Below the cut-off'].textContent=n+' of 14 readings';o._v['Mean of those'].textContent=n?(sum/n).toFixed(1)+' API':'none'});
 d.append(s,box,code,o);s._go()};

DEMO.bytes=function(d){
 head(d,'Live: a number as four bytes','Type a number and see how an Eclipse file stores it, as four bytes with the largest first. Read the other way round, the same bytes give nonsense.');
 var l=el('label'),i=el('input'),box=el('div','cells four'),o=outs(['Read with the largest byte first','Read the other way round']);i.type='number';i.step='any';i.value='293.5';l.append(el('b','','Pressure in bar'),i);
 function show(x){return Math.abs(x)>=1e6||(x&&Math.abs(x)<1e-3)?x.toExponential(3):String(+x.toPrecision(7))}
 function go(){var v=new DataView(new ArrayBuffer(4));v.setFloat32(0,+i.value||0);box.textContent='';for(var k=0;k<4;k++)box.append(el('span','',('0'+v.getUint8(k).toString(16)).slice(-2)));o._v['Read with the largest byte first'].textContent=show(v.getFloat32(0));o._v['Read the other way round'].textContent=show(v.getFloat32(0,true));o.style.marginTop='14px'}
 i.oninput=go;d.append(l,box,o);go()};

/* ---- one page, three languages: an editor whose result runs in a closed frame that cannot reach this site */
function lab(){
 var box=$('#lab'),SRC={HTML:'<h1>Mud weight</h1>\n<p>Depth: 10,000 ft</p>\n<label for="mw">Mud weight in ppg</label>\n<input id="mw" type="range"\n  min="7" max="20" step="0.1" value="10.5">\n<p id="out">Pressure: ?</p>',
  CSS:'body {\n  font: 18px sans-serif;\n  background: #0b0d15;\n  color: white;\n  padding: 24px;\n}\nh1 { color: #ff5600; }\ninput { width: 100%; accent-color: #ff5600; }\n#out {\n  border: 1px solid #7c82ff;\n  padding: 16px;\n  font-size: 24px;\n}',
  JavaScript:"const slider = document.querySelector('#mw')\nconst out = document.querySelector('#out')\n\nfunction update() {\n  const psi = 0.052 * slider.value * 10000\n  out.textContent = slider.value + ' ppg gives '\n    + Math.round(psi) + ' psi'\n}\n\nslider.addEventListener('input', update)\nupdate()"};
 var code=Object.assign({},SRC),on={HTML:1,CSS:1,JavaScript:1},cur='HTML',ed=el('div','ed'),tabs=el('div','tabs'),t=el('textarea'),fr=el('iframe'),foot=el('div','foot'),wait;
 t.spellcheck=false;t.setAttribute('autocapitalize','off');fr.title='The result';fr.setAttribute('sandbox','allow-scripts');
 function run(){fr.srcdoc='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">'+(on.CSS?'<style>'+code.CSS+'</style>':'')+'<body>'+code.HTML+(on.JavaScript?'<script>'+code.JavaScript.replace(/<\/script/gi,'<\\/script')+'<\/script>':'')}
 function pick(k){cur=k;t.value=code[k];t.setAttribute('aria-label','The '+k+' code');$$('.nm',tabs).forEach(function(b){var s=b.dataset.k===k;b.classList.toggle('sel',s);b.setAttribute('aria-pressed',String(s))})}
 Object.keys(SRC).forEach(function(k){var s=el('span'),b=btn(k,function(){pick(k)});b.className='nm';b.dataset.k=k;s.append(b);
  if(k!=='HTML'){var w=btn('on',function(){on[k]=!on[k];w.textContent=on[k]?'on':'off';w.setAttribute('aria-checked',String(!!on[k]));run()});w.className='sw';w.setAttribute('role','switch');w.setAttribute('aria-checked','true');w.setAttribute('aria-label',k);s.append(w)}
  tabs.append(s)});
 t.oninput=function(){code[cur]=t.value;clearTimeout(wait);wait=setTimeout(run,300)};
 foot.append(btn('Start again',function(){code=Object.assign({},SRC);pick(cur);run()}));
 box.textContent='';ed.append(tabs,t,foot);box.append(ed,fr);pick('HTML');run();
}

function quiz(){
 $$('#quiz fieldset').forEach(function(f){var B=$$('button',f),why=$('.why',f);why.setAttribute('role','status');
  B.forEach(function(b,i){b.onclick=function(){var ok=i===+f.dataset.ok;b.className=ok?'ok':'no';if(ok)why.hidden=false}})});
}

D.addEventListener('DOMContentLoaded',function(){
 read();layers();model();strips();lab();quiz();
 var io=new IntersectionObserver(function(L){L.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);decode(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
 (D.fonts?D.fonts.ready:Promise.resolve()).then(function(){$$('[data-decode]').forEach(function(h){io.observe(h)})});
});
})();
