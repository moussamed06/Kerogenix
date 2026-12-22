/* Checks the scoring of the two-team PetroBowl match (core in assets/js/petrobowl.js). Run: node tools/test-petrobowl.js */
'use strict';
var path=require('path'),assert=require('assert');
var core=require(path.join(__dirname,'..','assets','js','petrobowl.js'));
var R=require(path.join(__dirname,'..','data','petrobowl.json')).rules,ok=0;
function t(name,fn){fn();ok++;console.log('ok  '+name)}
function d(a){return core.deltas(a,R.points_correct,R.points_wrong)}

t('the first team is right: only it scores, whatever the other team said',function(){
 assert.deepStrictEqual(d([{t:0,ok:true}]),[10,0]);
 assert.deepStrictEqual(d([{t:1,ok:true},{t:0,ok:null}]),[0,10]);
 assert.deepStrictEqual(d([{t:1,ok:true},{t:0,ok:false}]),[0,10]);
});
t('the first team is wrong: the other team is scored in the same way',function(){
 assert.deepStrictEqual(d([{t:0,ok:false}]),[-5,0]);
 assert.deepStrictEqual(d([{t:0,ok:false},{t:1,ok:true}]),[-5,10]);
 assert.deepStrictEqual(d([{t:1,ok:false},{t:0,ok:false}]),[-5,-5]);
});
t('nobody buzzes: no points; one team never answers twice',function(){
 assert.deepStrictEqual(d([]),[0,0]);
 assert.deepStrictEqual(d([{t:0,ok:false},{t:0,ok:true}]),[-5,0]);
});
t('the end of a match: winner, sudden death, draw',function(){
 assert.strictEqual(core.next(3,10,16,[10,0]),'ask');
 assert.strictEqual(core.next(10,10,16,[10,0]),'win');
 assert.strictEqual(core.next(10,10,16,[-5,-5]),'tie');
 assert.strictEqual(core.next(11,10,16,[5,5]),'tie');
 assert.strictEqual(core.next(12,10,16,[5,-5]),'win');
 assert.strictEqual(core.next(16,10,16,[5,5]),'draw');
 assert.strictEqual(core.next(16,16,16,[0,0]),'draw');
});
console.log(ok+' checks passed');
