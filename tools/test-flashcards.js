/* Checks the flashcards scheduling rules (FC.core in assets/js/flashcards.js). Run: node tools/test-flashcards.js */
'use strict';
var path=require('path'),assert=require('assert');
var core=require(path.join(__dirname,'..','assets','js','flashcards.js'));
var data=require(path.join(__dirname,'..','data','glossary.json'));
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
var cards=data.terms.map(function(t,i){return {id:slug(t.term),n:i+1,sp:t.specialty}});
var D='2026-12-11',ok=0;
function t(name,fn){fn();ok++;console.log('ok  '+name)}

t('intervals and next steps',function(){
 assert.deepStrictEqual(core.nextStep(null,'again'),{l:0,days:0});
 assert.deepStrictEqual(core.nextStep(null,'hard'),{l:0,days:0});
 assert.deepStrictEqual(core.nextStep(null,'good'),{l:1,days:1});
 assert.deepStrictEqual(core.nextStep(null,'easy'),{l:2,days:3});
 assert.deepStrictEqual(core.nextStep({l:3},'hard'),{l:3,days:4});   /* round(7/2) */
 assert.deepStrictEqual(core.nextStep({l:1},'hard'),{l:1,days:1});
 assert.deepStrictEqual(core.nextStep({l:6},'hard'),{l:6,days:45});
 assert.deepStrictEqual(core.nextStep({l:5},'easy'),{l:6,days:90});
 assert.deepStrictEqual(core.nextStep({l:6},'good'),{l:6,days:90});
 assert.deepStrictEqual(core.nextStep({l:4},'again'),{l:0,days:0});
});

t('rate writes the card and counts new cards',function(){
 var s=core.fresh(),r=core.rate(s,'kerogen','good',D);
 assert.deepStrictEqual(r.store.cards.kerogen,{l:1,due:'2026-12-12',n:1,last:D,lapses:0});
 assert.deepStrictEqual(r.store.newDay,{date:D,count:1,extra:0});
 assert.strictEqual(r.requeue,false);assert.strictEqual(r.missed,false);
 assert.deepStrictEqual(s.cards,{},'input store untouched');
 var r2=core.rate(r.store,'kerogen','again',D);
 assert.deepStrictEqual(r2.store.cards.kerogen,{l:0,due:D,n:2,last:D,lapses:1});
 assert.strictEqual(r2.store.newDay.count,1,'a seen card is not new');
 assert.strictEqual(r2.requeue,true);assert.strictEqual(r2.missed,true);
 var r3=core.rate(r2.store,'kerogen','hard',D);
 assert.strictEqual(r3.requeue,true);assert.strictEqual(r3.missed,false);assert.strictEqual(r3.store.cards.kerogen.lapses,1);
});

t('requeue puts the card back as the 4th card from now, or last',function(){
 assert.deepStrictEqual(core.requeue(['a','b','c','d','e','f','g'],0,'a'),['a','b','c','d','a','e','f','g']); /* same as the design preview: 4th card from now */
 assert.deepStrictEqual(core.requeue(['a','b','c'],1,'b'),['a','b','c','b']);
});

t('new-card limit: 10 a day, Learn 10 more adds 10',function(){
 var s=core.fresh(),q=core.queue(cards,'all',s,D);
 assert.strictEqual(q.length,10);
 assert.strictEqual(core.newLeft(s,D),10);
 q.forEach(function(id){s=core.rate(s,id,'good',D).store});
 assert.strictEqual(core.newLeft(s,D),0);
 assert.strictEqual(core.queue(cards,'all',s,D).length,0);
 s=core.more(s,D);
 assert.strictEqual(core.newLeft(s,D),10);
 assert.strictEqual(core.queue(cards,'all',s,D).length,10);
 assert.strictEqual(core.newLeft(s,'2026-12-12'),10,'next day starts over');
 assert.strictEqual(core.stats(cards,s,'2026-12-12').due,10);
 assert.strictEqual(core.queue(cards,'all',s,'2026-12-12').length,20,'10 due + 10 new');
});

t('All-terms deck takes new cards one specialty at a time, A to Z',function(){
 var q=core.queue(cards,'all',core.fresh(),D),by={};cards.forEach(function(c){by[c.id]=c});
 assert.deepStrictEqual(q.slice(0,8).map(function(id){return by[id].sp}),['geoscience','reservoir','drilling','completions','production','midstream','hse','general']);
 var dq=core.queue(cards,'drilling',core.fresh(),D).map(function(id){return by[id].n});
 assert.deepStrictEqual(dq,dq.slice().sort(function(a,b){return a-b}));
 assert.ok(dq.every(function(n){return cards[n-1].sp==='drilling'}));
});

t('due cards come first, oldest due first',function(){
 var s=core.fresh();
 s.cards['api-gravity']={l:2,due:'2026-12-09',n:3,last:'2026-12-06',lapses:0};
 s.cards.kerogen={l:1,due:'2026-12-01',n:1,last:'2026-11-30',lapses:0};
 s.cards['xmas-tree']={l:1,due:'2026-12-20',n:1,last:'2026-12-10',lapses:0};
 var q=core.queue(cards,'all',s,D);
 assert.deepStrictEqual(q.slice(0,2),['kerogen','api-gravity']);
 assert.ok(q.indexOf('xmas-tree')<0);
 var nr=core.nextReview(cards,s,D);assert.deepStrictEqual(nr,{date:'2026-12-20',count:1});
});

t('stats count levels, mastered and in progress',function(){
 var s=core.fresh();s.cards.kerogen={l:6,due:'2027-03-01',n:7,last:D,lapses:0};s.cards['api-gravity']={l:2,due:D,n:2,last:'2026-12-08',lapses:0};
 var st=core.stats(cards,s,D);
 assert.strictEqual(st.mast,1);assert.strictEqual(st.prog,1);assert.strictEqual(st.due,1);
 assert.strictEqual(st.lv[0],225);assert.strictEqual(st.lv[6],1);assert.strictEqual(st.newToday,10);
});

t('reset and bad storage give a fresh store; unknown ids are ignored',function(){
 assert.deepStrictEqual(core.parse(null),core.fresh());
 assert.deepStrictEqual(core.parse('not json'),core.fresh());
 assert.deepStrictEqual(core.parse('{"v":2,"cards":{}}'),core.fresh());
 var s=core.parse(JSON.stringify({v:1,cards:{'no-such-term':{l:3,due:D,n:1,last:D,lapses:0}},newDay:{date:D,count:2,extra:0},lang:'fr'}));
 assert.strictEqual(s.lang,undefined);
 var st=core.stats(cards,s,D);assert.strictEqual(st.due,0);assert.strictEqual(st.lv[0],227);
 assert.strictEqual(core.queue(cards,'all',s,D).indexOf('no-such-term'),-1);
});
console.log('\n'+ok+' checks passed');
