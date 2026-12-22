/* Checks the mock exam (core in assets/js/exam.js) and its question bank. Run: node tools/test-exam.js */
'use strict';
var path=require('path'),fs=require('fs'),assert=require('assert'),R=path.join(__dirname,'..');
var core=require(path.join(R,'assets/js/exam.js'));
function load(f){return JSON.parse(fs.readFileSync(path.join(R,f),'utf8'))}
/* calc.js is page code: give it just enough of a page to define its formulas */
global.window=global;global.PP={lang_:'en',esc:String};global.document={addEventListener:function(){}};
require(path.join(R,'assets/js/calc.js'));
var exam=load('data/exam.json'),gl=load('data/glossary.json'),pb=load('data/petrobowl.json'),bank=core.bank(exam,gl,pb);
var LANGS=['en','fr','de','es','ar'],failed=0;
function dir(l){return l==='en'?'data/':'data/'+l+'/'}
function t(name,fn){try{fn();console.log('ok  '+name)}catch(e){failed++;console.log('FAIL '+name+'\n'+e.message)}}
var ids={};gl.terms.forEach(function(x){ids[core.slug(x.term)]=x});

t('every term, clash and chapter in the bank exists',function(){
 var q={};pb.questions.forEach(function(x){q[x.id]=x});
 Object.keys(exam.defs).forEach(function(k){assert(ids[k],k);assert.strictEqual(new Set(exam.defs[k].concat(k)).size,4,k);exam.defs[k].forEach(function(w){assert(ids[w],k+': '+w)})});
 Object.keys(exam.clash).forEach(function(k){assert(q[k],k);exam.clash[k].forEach(function(w){assert(ids[w],w)})});
 Object.keys(exam.book).forEach(function(k){assert(exam.defs[k]||q[k]||PP.CALC[k.slice(2)],k);
  ['book','fr/book','ar/book'].forEach(function(b){assert(fs.existsSync(path.join(R,b,'ch'+String(exam.book[k]).padStart(2,'0')+'.html')),k)})});
});
t('no definition names its own term, in any language, and the four options differ',function(){
 var bad=[];
 LANGS.forEach(function(l){var g=load(dir(l)+'glossary.json'),by={};g.terms.forEach(function(x){by[core.slug(x.term)]=x});
  Object.keys(exam.defs).forEach(function(k){
   if(!core.clue(by[k].def,core.names(by[k],l)))bad.push(l+' '+k+': '+by[k].def.slice(0,90));
   var o=[k].concat(exam.defs[k]).map(function(x){return core.norm(core.optName(by[x],l))});
   if(new Set(o).size<4)bad.push(l+' '+k+': two options read the same');
  })});
 assert(!bad.length,bad.join('\n'));
});
t('every model answer and accepted answer is marked right, in every language',function(){
 LANGS.forEach(function(l){load(dir(l)+'petrobowl.json').questions.forEach(function(q){
  if(!bank.short.some(function(s){return s.id===q.id}))return;
  var all=[q.answer].concat(q.accept||[]);all.forEach(function(a){assert.strictEqual(core.textOk(a,all),2,l+' '+q.id+' '+a);assert.strictEqual(core.textOk('  '+a.toUpperCase()+'. ',all),2,l+' '+q.id+' '+a)})})});
});
t('no answer to another question is marked right, unless the bank says they are the same thing',function(){
 var same=[];
 LANGS.forEach(function(l){var qs=load(dir(l)+'petrobowl.json').questions.filter(function(q){return bank.short.some(function(s){return s.id===q.id})});
  qs.forEach(function(a){qs.forEach(function(b){if(a!==b&&core.textOk(a.answer,[b.answer].concat(b.accept||[])))same.push(l+' '+a.id+' = '+b.id+': '+a.answer)})})});
 assert(!same.length,same.join('\n'));
});
t('spelling slips pass, other terms do not',function(){
 assert.strictEqual(core.textOk('antycline',['An anticline','anticline']),1);
 assert.strictEqual(core.textOk('syncline',['An anticline','anticline']),0);
 assert.strictEqual(core.textOk('un anticlinal',['Un anticlinal','anticlinal']),2);
 assert.strictEqual(core.textOk('43',['42']),0);
 assert.strictEqual(core.textOk('kerogen',['Kerogen']),2);assert.strictEqual(core.textOk('',['Kerogen']),0);
 assert.strictEqual(core.textOk('H₂S',['Hydrogen sulfide','H2S']),2);assert.strictEqual(core.textOk('lock out tag out',['Lockout/tagout']),2);
});
t('another substance or process is not a spelling slip; the English term is right in every language',function(){
 assert.deepStrictEqual(exam.strict,['hse-01','mid-07']);
 assert.strictEqual(core.textOk('hydrogen sulfate',['Hydrogen sulfide','H2S'],true),0);assert.strictEqual(core.textOk('hydrogen sulfide',['Hydrogen sulfide'],true),2);
});
t('numbers are read in every notation',function(){
 [['5460',5460],['5,460',5460],['5.460',5460],['5 460',5460],['5,460.5 psi',5460.5],['5.460,5',5460.5],['0,85',0.85],['٥٤٦٠',5460],['٠٫٨٥',0.85],['5.46e3',5460],['-3',-3],['1,234,567',1234567],["5'460",5460],['12،5',12.5],['1.2x10^3',1200],['1.2 × 10³',1200],['approx. 5000',5000],['q = 5,460',5460],['.85',0.85]].forEach(function(x){assert(core.readNums(x[0]).some(function(y){return Math.abs(y-x[1])<1e-9}),x[0]+' -> '+core.readNums(x[0]))});
 assert.deepStrictEqual(core.readNums('abc'),[]);assert.deepStrictEqual(core.readNums(''),[]);
 assert(core.numOk('5500',5460));assert(!core.numOk('5600',5460));
});
t('codes survive a round trip, and bad codes are refused',function(){
 var s={seed:'7KQ2M',n:20,u:'F',topics:core.TOPICS.slice()},c=core.code(s);
 assert.strictEqual(c,'7KQ2M-20F-GRDCPMHX');assert.deepStrictEqual(core.parseCode(c),s);assert.deepStrictEqual(core.parseCode('https://example.org/fr/exam.html#exam='+c),s);assert.deepStrictEqual(core.parseCode(' 7kq2m 20f grdcpmhx'),s);
 ['','7KQ2M','7KQ2M-30F-G','7KQ2M-20Z-G','1KQ2M-20F-G','7KQ2M-20F-'].forEach(function(x){assert.strictEqual(core.parseCode(x),null,x)});
 for(var i=0;i<50;i++)assert(core.parseCode(core.newSeed()+'-10S-GX'));
});
t('3,000 papers: right length, no repeats, no clashes, even topics, same code same paper',function(){
 for(var i=0;i<3000;i++){
  var r=core.rng('t'+i),topics=core.TOPICS.filter(function(){return r()<(i%3?0.5:1)});if(!topics.length)topics=['drilling'];
  var cap=core.capacity(bank,topics),n=core.LENS.filter(function(x){return x<=cap}).sort(function(){return r()-0.5})[0];if(!n)continue;
  var s={seed:core.newSeed(),n:n,u:i%2?'S':'F',topics:topics},p=core.build(bank,s),seen={},gone={},count={};
  assert.strictEqual(p.length,n,JSON.stringify(s)+' '+p.length);assert.deepStrictEqual(core.build(bank,s),p);
  p.forEach(function(q){assert(!seen[q.k+q.id]);seen[q.k+q.id]=1;assert(topics.indexOf(q.t)>-1);count[q.t]=(count[q.t]||0)+1;if(q.k==='s')(exam.clash[q.id]||[]).forEach(function(d){gone[d]=1})});
  p.forEach(function(q){if(q.k==='d'){assert(!gone[q.id],q.id);assert.strictEqual(q.opts.length,4);assert(q.opts.indexOf(q.id)>-1)}});
  if(topics.length===8)topics.forEach(function(x){assert(count[x]>=Math.floor(n/8)-1,JSON.stringify(count))});
 }
});
t('capacity: every topic can fill a 10-question paper',function(){core.TOPICS.forEach(function(x){assert(core.capacity(bank,[x])>=10,x+' '+core.capacity(bank,[x]))})});
t('2,000 problems of each kind have a sensible answer, and the inputs matter',function(){
 var lim={hydrostatic:[2000,9000],mwreq:[8,15],ecd:[0,10000],kill:[9,2000],annvel:[50,700],ooip:[0.2,700],ogip:[0.5,5000],darcy:[0.01,30000],arps:[0.1,5000],api:[0.8,0.97]};
 Object.keys(core.CALC).forEach(function(id){[0,1].forEach(function(u){var r=core.rng(id+u);for(var i=0;i<2000;i++){
  var q=core.problem(id,u,r),a=core.solve(q,PP.CALC,PP.UNITS);assert(isFinite(a.y)&&a.y>0,JSON.stringify(q)+a.y);
  if(!u)assert(a.y>=lim[id][0]&&a.y<=lim[id][1],id+' '+JSON.stringify(q.v)+' '+q.o+' '+a.y);
  assert(core.numOk(String(+a.y.toPrecision(4)),a.y,core.CALC[id].tol),'4 figures are enough');
  /* inputs the problem does not show must not change the answer */
  var c=PP.CALC[id];c.in.forEach(function(p){if(q.need.indexOf(p[0])>-1)return;var w=JSON.parse(JSON.stringify(q));w.v[p[0]]=(w.v[p[0]]||p[2])*(p[0]==='pwf'?0.9:1.05);assert(Math.abs(core.solve(w,PP.CALC,PP.UNITS).y-a.y)<1e-6*a.y,id+' '+q.o+' depends on '+p[0])});
 }})});
});
t('worked by hand: 10 ppg at 10,000 ft is 5,200 psi; 35 °API is 0.850; 1,000 STB/d at 40%/yr, b = 0, after 5 years is 135 STB/d',function(){
 function y(id,o,v,u){return core.solve({id:id,o:o,v:v,u:u||0},PP.CALC,PP.UNITS).y}
 assert.strictEqual(Math.round(y('hydrostatic','p',{mw:10,tvd:10000})),5200);
 assert.strictEqual(y('api','sg',{api:35}).toFixed(3),'0.850');
 assert.strictEqual(Math.round(y('arps','qt',{qi:1000,di:40,b:0,t:5})),135);
 var si=1200*9.80665*3000/1e5;assert(Math.abs(y('hydrostatic','p',{mw:1200,tvd:3000},1)/si-1)<0.004);
});
if(failed){console.log(failed+' failed');process.exit(1)}
console.log(Object.keys(exam.defs).length+' definitions, '+bank.short.length+' short answers, '+Object.keys(core.CALC).length+' calculations');
