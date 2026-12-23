#!/usr/bin/env node
/* Tests the rules behind My progress: what counts as read, and what is suggested next.
   Run: node tools/test-progress.js */
const assert=require('assert'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const KX=require('../assets/js/reader.js'),P=require('../assets/js/progress.js');
const D='2026-12-23';
let n=0;const t=(name,f)=>{f();n++};

t('one name per page, in every language and address form',()=>{
 for(const [a,b] of [['/','index.html'],['/fr','index.html'],['/fr/','index.html'],['/tools','tools.html'],['/ar/tools.html','tools.html'],['/book/ch03.html','book/ch03.html'],
  ['/fr/book/ch03','book/ch03.html'],['/specialties/','specialties/index.html'],['/de/specialties/drilling.html','specialties/drilling.html'],['/field-lab/','field-lab/index.html'],['/articles.html','articles.html']])
  assert.strictEqual(KX.id(a,'/'),b,a);
 assert.strictEqual(KX.id('/site/fr/tools.html','/site/'),'tools.html');
});
t('every page in the list exists, in every language it should',()=>{
 assert.strictEqual(new Set(KX.ALL).size,45);
 KX.ALL.forEach(k=>assert(fs.existsSync(path.join(root,k)),k));
 for(const l of ['fr','ar','de','es'])[...KX.LIST.sheets,...KX.LIST.spec,...(l==='fr'||l==='ar'?KX.LIST.book:[])].forEach(k=>assert(fs.existsSync(path.join(root,l,k)),l+'/'+k));
});
t('the staff in the drawing is drawn for the same number of pages',()=>assert(fs.readFileSync(path.join(root,'assets/css/pages/progress.css'),'utf8').includes('var(--n)/'+KX.ALL.length+'*')));
t('read needs both time and scrolling',()=>{
 let o=KX.parse();KX.add(o,'tools.html',500,40,D);assert.strictEqual(KX.state(o,'tools.html'),'open');
 KX.add(o,'tools.html',1,90,D);assert.strictEqual(KX.state(o,'tools.html'),'done');
 o=KX.parse();KX.add(o,'tools.html',5,100,D);assert.strictEqual(KX.state(o,'tools.html'),'open');
 KX.add(o,'tools.html',25,10,D);assert.strictEqual(KX.state(o,'tools.html'),'done','time adds up over visits');
 o=KX.parse();KX.add(o,'field-lab/index.html',119,0,D);assert.strictEqual(KX.state(o,'field-lab/index.html'),'open');
 KX.add(o,'field-lab/index.html',1,0,D);assert.strictEqual(KX.state(o,'field-lab/index.html'),'done');
});
t('damaged storage starts fresh',()=>{for(const r of [null,'','x','[]','{"v":2,"pages":{}}','{"v":1,"pages":[]}','{"v":1}'])assert.deepStrictEqual(KX.parse(r),{v:1,pages:{}});
 assert.deepStrictEqual(KX.parse('{"v":1,"pages":{"a":1,"b":null}}').pages,{})});
t('a started page shows 1 to 99 %',()=>{const o=KX.parse();assert.strictEqual(KX.part('tools.html',KX.add(o,'tools.html',0,0,D)),1);assert.strictEqual(KX.part('tools.html',KX.add(o,'tools.html',29,100,D)),99)});

const s=(x={})=>({pages:KX.parse(),quiz:null,cards:{n:0,due:0},exam:{open:false,n:0},...x}),ids=x=>P.next(x,KX).map(y=>y.k+(y.id?':'+y.id:''));
const with_=(k,o=KX.parse())=>{k.forEach(x=>o.pages[x]={s:0,p:0,done:D,at:D});return o};
t('a new visitor starts at the beginning',()=>assert.deepStrictEqual(ids(s()),['read:what-is.html','quiz','read:tools.html']));
t('unfinished things come first, newest first',()=>{
 const o=KX.parse();KX.add(o,'ai.html',9,50,'2026-12-01');KX.add(o,'book/ch02.html',9,50,D);
 assert.deepStrictEqual(ids(s({pages:o,cards:{n:4,due:2},exam:{open:true,n:0}})),['examgo','open:book/ch02.html','due']);
});
t('the quiz result leads to its specialty page',()=>assert.deepStrictEqual(ids(s({pages:with_(['what-is.html']),quiz:'drilling'})),['spec:specialties/drilling.html','read:tools.html','read:opportunities.html']));
t('nothing is suggested twice or after it is read',()=>{
 for(let i=0;i<=45;i++){const x=s({pages:with_(KX.ALL.slice(0,i)),quiz:'hse'}),r=ids(x);assert.strictEqual(new Set(r).size,r.length);P.next(x,KX).forEach(y=>y.id&&assert(!x.pages.pages[y.id]))}
 assert.deepStrictEqual(ids(s({pages:with_(KX.ALL),quiz:'hse',cards:{n:5,due:0},exam:{open:false,n:1}})),[]);
});
t('flashcards and exam summaries',()=>{
 assert.deepStrictEqual(P.cards({v:1,cards:{a:{due:D},b:{due:'2027-01-01'}}},D),{n:2,due:1});assert.deepStrictEqual(P.cards(null,D),{n:0,due:0});
 assert.deepStrictEqual(P.exam({hist:[{k:14,n:20},{k:17,n:20}],cur:{t0:1,end:5}},9),{open:false,n:2,last:70,best:85});
 assert.strictEqual(P.exam({cur:{t0:1,end:0}},9).open,true);assert.strictEqual(P.exam({cur:{t0:1,done:3}},9).open,false);assert.strictEqual(P.exam(null,9).n,0);
});
t('damaged quiz answers are ignored',()=>{const Q=require('../data/quiz.json').questions;for(const a of [null,[],[1],Array(8).fill(9)])assert.strictEqual(P.quizTop(a,Q),null);assert(P.quizTop(Array(8).fill(0),Q))});
console.log('ok: '+n+' tests');
