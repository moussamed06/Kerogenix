/* The reservoir calculator of the Mauritania page (tools/mauritania-page.py).
   In the rock = area × thickness × porosity × filled share ÷ oil shrinkage, or × gas expansion.
   Then: × share of the sand connected to the wells, × share produced from that sand. */
(function(){
'use strict';
var form=document.getElementById('rv');if(!form)return;
var W=JSON.parse(form.dataset.words),BBL=6.28981,FT3=35.3147,$=function(k){return document.getElementById('rv-'+k)};
function say(v,most){return new Intl.NumberFormat(W.lang,{maximumFractionDigits:most}).format(v)}
function round(v){return say(v,v<10?1:0)}
function kind(){return form.querySelector('[name=rv-kind]:checked').value}
function pair(v,u,w,x){return '<b><bdi>'+round(v)+'</bdi></b> '+u+'<small><bdi>'+(w<100?say(w,1):round(w))+'</bdi> '+x+'</small>'}
function show(){
 var gas=kind()==='gas',v={},rock;
 form.querySelector('[data-row=b]').hidden=gas;form.querySelector('[data-row=e]').hidden=!gas;
 ['a','h','p','s','b','e','c','r'].forEach(function(k){
  v[k]=+$(k).value;var o=form.querySelector('output[for=rv-'+k+']');
  o.textContent=say(v[k],2)+o.dataset.unit;
 });
 rock=v.a*1e6*v.h*v.p/100*v.s/100*(gas?v.e:1/v.b);                       /* m³ at the surface */
 [rock,rock*v.c/100,rock*v.c/100*v.r/100].forEach(function(m,i){
  form.querySelector('[data-out="'+i+'"]').innerHTML=gas?pair(m/1e9,W.unit[2],m*FT3/1e12,W.unit[3]):pair(m*BBL/1e6,W.unit[0],m/1e6,W.unit[1]);
  form.querySelector('[data-bar="'+i+'"]').style.width=m/rock*100+'%';
 });
}
form.addEventListener('input',show);
form.addEventListener('submit',function(e){e.preventDefault()});
form.addEventListener('click',function(e){
 var b=e.target.closest('[data-set]');if(!b)return;
 var p=JSON.parse(b.dataset.set);
 form.querySelector('[name=rv-kind][value='+p.kind+']').checked=true;
 Object.keys(p).forEach(function(k){if(k!=='kind')$(k).value=p[k]});
 show();
});
show();
})();
