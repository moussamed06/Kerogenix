/* Kerogenix · Mock exam (Sheet 13C).
   Builds a paper from content the site already has: glossary definitions (part A, multiple choice),
   PetroBowl toss-ups (part B, typed answers) and the ten calculators (part C, typed numbers).
   data/exam.json holds only the wrong options, the clashes and the book chapters; every word a student reads comes from
   data/<lang>/glossary.json, petrobowl.json and calculators.json, so the paper works in all five languages.
   An exam code (for example 7KQ2M-20F-GRDCPMHX) fixes the paper: the same code gives the same questions.
   The rules are plain functions in core, with no page code, checked by tools/test-exam.js. */
(function(){
'use strict';
/* ---------- rules (no DOM) ---------- */
var TOPICS=['geoscience','reservoir','drilling','completions','production','midstream','hse','general'],LET='GRDCPMHX';
var LENS=[10,20,40],AB='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
var MIN={d:0.75,s:0.75,c:3}; /* minutes per question by part; a setting of this page */
/* Calculation problems. in: [min,max,step] in field units, then in SI. pick: fixed values. o: the outputs that can be asked, each with the inputs it needs.
   tol: how far the answer may be off. big: the answer is asked in millions or billions. */
var MW=[[9,14,0.1],[1080,1680,10]],TVD=[[5000,12000,100],[1500,3600,50]];
var CALC={
 hydrostatic:{t:'drilling',o:{p:'mw tvd'},in:{mw:MW,tvd:TVD}},
 mwreq:{t:'drilling',o:{emw:'pp tvd',mw:'pp tvd tm'},in:{tvd:TVD,pp:{of:'tvd',g:[[0.45,0.72],[0.102,0.163]],step:[50,5]},tm:[[0.2,0.5,0.1],[20,60,10]]}},
 ecd:{t:'drilling',o:{ecd:'mw apl tvd',bhcp:'mw apl tvd'},in:{mw:MW,apl:[[300,600,10],[20,40,1]],tvd:[[5000,10000,100],[1500,3000,50]]}},
 kill:{t:'drilling',o:{kmw:'omw sidpp tvd',fcp:'omw sidpp tvd scr'},in:{omw:MW,sidpp:[[300,900,10],[20,60,1]],tvd:TVD,scr:[[500,1200,10],[35,80,1]]}},
 annvel:{t:'drilling',o:{av:'q dh dp'},in:{q:[[350,900,10],[1300,3400,50]],dh:{pick:[[8.5,12.25],[216,311]]},dp:{pick:[[5,5.5],[127,140]]}}},
 ooip:{t:'reservoir',big:1e6,o:{n:'a h phi sw bo',r:'a h phi sw bo rf'},in:{a:[[200,2000,40],[80,800,10]],h:[[20,150,5],[6,45,1]],phi:[[10,30,1],[10,30,1]],sw:[[15,40,1],[15,40,1]],bo:[[1.1,1.6,0.05],[1.1,1.6,0.05]],rf:[[10,45,5],[10,45,5]]}},
 ogip:{t:'reservoir',big:1e9,o:{g:'a h phi sw bg',r:'a h phi sw bg rf'},in:{a:[[400,3000,40],[160,1200,10]],h:[[30,150,5],[10,45,1]],phi:[[8,25,1],[8,25,1]],sw:[[15,40,1],[15,40,1]],bg:[[0.003,0.008,0.0005],[0.003,0.008,0.0005]],rf:[[60,85,5],[60,85,5]]}},
 darcy:{t:'reservoir',o:{q:'k h pe pwf mu bo re rw s',j:'k h mu bo re rw s'},in:{k:[[10,150,10],[10,150,10]],h:[[20,60,5],[6,18,1]],pe:[[3000,5000,100],[200,350,5]],pwf:[[1000,2500,100],[70,170,5]],mu:[[0.8,5,0.1],[0.8,5,0.1]],bo:[[1.1,1.6,0.05],[1.1,1.6,0.05]],re:[[500,2000,100],[150,600,50]],rw:{pick:[[0.25,0.354],[0.1,0.108]]},s:[[-2,10,1],[-2,10,1]]}},
 arps:{t:'production',o:{qt:'qi di b t'},in:{qi:[[500,5000,100],[80,800,10]],di:[[10,60,5],[10,60,5]],b:{pick:[[0,0.5,0.8,1],[0,0.5,0.8,1]]},t:[[2,10,1],[2,10,1]]}},
 api:{t:'general',tol:0.005,o:{sg:'api'},in:{api:[[15,45,1],[15,45,1]]}}
};
function rng(seed){ /* FNV-1a hash of the code, then mulberry32 */
 var h=2166136261,i;for(i=0;i<seed.length;i++){h^=seed.charCodeAt(i);h=Math.imul(h,16777619)}
 return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
}
function shuffle(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function code(s){return s.seed+'-'+s.n+s.u+'-'+TOPICS.map(function(t,i){return s.topics.indexOf(t)>-1?LET[i]:''}).join('')}
function parseCode(c){
 var m=/^([2-9A-HJ-NP-Z]{5})-?(10|20|40)([FS])-?([GRDCPMHX]{1,8})$/.exec(String(c||'').replace(/^.*#exam=/i,'').toUpperCase().replace(/[\s\u2010-\u2015]+/g,function(x){return /\s/.test(x)?'':'-'}));
 if(!m)return null;
 var t=TOPICS.filter(function(x,i){return m[4].indexOf(LET[i])>-1});
 return {seed:m[1],n:+m[2],u:m[3],topics:t};
}
function newSeed(){for(var s='',i=0;i<5;i++)s+=AB[Math.floor(Math.random()*AB.length)];return s}
/* what the bank holds for these topics. bank: {defs:[{id,t}], short:[{id,t}], clash:{}} */
function pool(bank,topics){
 function on(x){return topics.indexOf(x.t)>-1}
 return {d:bank.defs.filter(on),s:bank.short.filter(on),c:Object.keys(CALC).filter(function(k){return topics.indexOf(CALC[k].t)>-1}).map(function(k){return {id:k,t:CALC[k].t}})};
}
/* definitions left whatever toss-ups are drawn: a toss-up removes the definitions it clashes with */
function freeDefs(bank,p){var lost={};p.s.forEach(function(q){(bank.clash[q.id]||[]).forEach(function(d){lost[d]=1})});return p.d.filter(function(d){return !lost[d.id]}).length}
function capacity(bank,topics){var p=pool(bank,topics);return p.s.length+p.c.length+freeDefs(bank,p)}
/* The paper: about half definitions, 30% short answers, 20% calculations, spread evenly over the topics.
   Where a topic has too few questions of one kind, another kind fills the gap. */
function build(bank,spec){
 var r=rng(code(spec)),p=pool(bank,spec.topics),n=spec.n,load={},out={d:[],s:[],c:[]},gone={};
 spec.topics.forEach(function(t){load[t]=0});
 var left={d:shuffle(p.d,r),s:shuffle(p.s,r),c:shuffle(p.c,r)};
 function take(k){ /* the next question of kind k from the topic with the fewest questions so far */
  var best=-1;left[k].forEach(function(q,i){if(k==='d'&&gone[q.id])return;if(best<0||load[q.t]<load[left[k][best].t])best=i});
  if(best<0)return false;
  var q=left[k].splice(best,1)[0];load[q.t]++;out[k].push(q);
  if(k==='s')(bank.clash[q.id]||[]).forEach(function(d){gone[d]=1});
  return true;
 }
 function fill(k,m){while(out[k].length<m&&take(k));}
 /* short answers come before definitions, so that a clash can always be avoided; calculations come first and fill what is still missing at the end */
 fill('c',Math.round(n*0.2));fill('s',Math.max(Math.round(n*0.3),n-out.c.length-freeDefs(bank,p)));
 fill('d',n-out.c.length-out.s.length);fill('c',n-out.s.length-out.d.length);
 var paper=[];
 shuffle(out.d,r).forEach(function(q){paper.push({k:'d',id:q.id,t:q.t,opts:shuffle([q.id].concat(bank.wrong[q.id]),r)})});
 shuffle(out.s,r).forEach(function(q){paper.push({k:'s',id:q.id,t:q.t})});
 shuffle(out.c,r).forEach(function(q){paper.push(problem(q.id,spec.u==='S'?1:0,r))});
 return paper;
}
function minutes(paper){var m=0;paper.forEach(function(q){m+=MIN[q.k]});return Math.ceil(m/5-1e-9)*5}
function snap(x,step){return +(Math.round(x/step)*step).toFixed(6)}
function problem(id,u,r){
 var c=CALC[id],outs=Object.keys(c.o),o=outs[Math.floor(r()*outs.length)],v={};
 Object.keys(c.in).forEach(function(k){
  var s=c.in[k];
  if(s.pick)v[k]=s.pick[u][Math.floor(r()*s.pick[u].length)];
  else if(s.of){var g=s.g[u];v[k]=snap(v[s.of]*(g[0]+r()*(g[1]-g[0])),s.step[u])}
  else{var a=s[u];v[k]=+(a[0]+a[2]*Math.floor(r()*(Math.round((a[1]-a[0])/a[2])+1))).toFixed(6)}
 });
 return {k:'c',id:id,t:c.t,u:u,o:o,v:v,need:c.o[o].split(' ')};
}
/* the right answer in the units of the problem. calcs, units: PP.CALC and PP.UNITS of calc.js, so the exam and the calculators never disagree */
function solve(q,calcs,units){
 var c=calcs[q.id],f={};
 c.in.forEach(function(p){var x=q.v[p[0]];f[p[0]]=x==null?p[2]:q.u?x*units[p[1]][2]:x});
 var y=c.f(f)[q.o],kind=c.out.filter(function(x){return x[0]===q.o})[0][1];
 if(q.u)y=y/units[kind][2];
 return {y:y/(CALC[q.id].big||1),big:CALC[q.id].big||0,kind:kind,unit:units[kind][q.u?1:0]};
}
/* every number a typed answer can mean: 1,234.5 · 1 234,5 · 1.234 (thousand or decimal) · ١٢٣٫٤ · 1.2e3 */
function readNums(s){
 s=String(s==null?'':s).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-0x660}).replace(/[۰-۹]/g,function(d){return d.charCodeAt(0)-0x6F0})
  .replace(/٫/g,'.').replace(/[٬،]/g,',').replace(/[⁰¹²³⁴-⁹]/g,function(d){return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)}).replace(/⁻/g,'-').replace(/[−–]/g,'-').replace(/[\s\u00a0\u202f\u200e\u200f'’]+/g,'').replace(/[x×*·]10\^?([+-]?\d+)/i,'e$1').replace(/[a-zà-ÿ]\./gi,'');
 var m=/^\D*?([+-]?[.,]?\d[\d.,]*(?:e[+-]?\d+)?)/i.exec(s);if(!m)return [];
 var ex=/e([+-]?\d+)$/i.exec(m[1]),e=ex?Math.pow(10,+ex[1]):1,t=m[1].replace(/e.*$/i,''),out=[];
 function add(x){if(/^[+-]?(\d+\.?\d*|\.\d+)$/.test(x))out.push(parseFloat(x)*e)}
 [[',','.'],['.',',']].forEach(function(p){ /* p[0] groups thousands, p[1] is the decimal mark */
  var a=t.split(p[1]);if(a.length>2)return;
  if(a[1]&&a[1].indexOf(p[0])>-1)return;
  if(a[0].indexOf(p[0])>-1&&!/^[+-]?\d{1,3}([.,]\d{3})+$/.test(a[0]))return;
  add(a[0].split(p[0]).join('')+(a.length>1?'.'+a[1]:''));
 });
 return out;
}
function numOk(s,y,tol){return readNums(s).some(function(x){return Math.abs(x-y)<=Math.abs(y)*(tol||0.01)+1e-12})}
function norm(s){
 s=String(s==null?'':s).toLowerCase().replace(/₂/g,'2').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g,'').replace(/ß/g,'ss')
  .replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^0-9a-z\u0621-\u064a]+/g,' ').trim();
 s=s.replace(/^(the|an|a|le|la|les|l|un|une|des|du|der|die|das|den|ein|eine|einen|el|los|las|una|unos|unas) (?=\S)/,'');
 return s.split(' ').map(function(w){return w.length>4?w.replace(/^ال/,''):w}).join(' ');
}
function dist(a,b){ /* edit distance; a swap of two neighbours counts as one */
 var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=0;j<=b.length;j++)d[0][j]=j;
 for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
 return d[a.length][b.length];
}
/* 2 exact, 1 right apart from the spelling, 0 no match */
function textOk(s,list,strict){
 var a=norm(s),best=0;if(!a)return 0;var j=a.replace(/ /g,'');
 list.forEach(function(x){
  String(x).replace(/\(([^)]*)\)/g,'').split('/').concat([x]).forEach(function(y){var b=norm(y).replace(/ /g,'');if(!b)return;
   if(j===b||j===b+'s'||b===j+'s'){best=2;return}
   if(strict||/\d/.test(b+j)||b.length<6)return;
   if(dist(j,b)<=(b.length>10?2:1))best=Math.max(best,1)});
 });
 return best;
}
/* A definition without the sentences that name the term. Returns '' when the first sentence itself names it. */
function sentences(s){
 var out=[],cur='';String(s).split(/(\s+)/).forEach(function(w){cur+=w;
  if(/[.!?؟]["»”)]?$/.test(w)&&w.replace(/[^0-9A-Za-z\u00c0-\u024f\u0621-\u064a]/g,'').length>2){out.push(cur.trim());cur=''}});
 if(cur.trim())out.push(cur.trim());return out;
}
function stemRe(name){
 var w=norm(name).split(' ').filter(Boolean);if(!w.length||(w.length===1&&w[0].length<3&&!/^[a-z]+$/.test(w[0])))return null;
 return new RegExp('(^| )'+w.map(function(x){return (/[\u0621-\u064a]/.test(x)?'[وفبلك]{0,2}(?:ال)?':'')+(x.length>6?x.slice(0,-2):x.length>4?x.slice(0,-1):x)+(x.length>4?'\\S*':'s?')}).join(' ')+'(?= |$)');
}
function clue(def,names,one){
 var re=names.map(stemRe).filter(Boolean);
 var ss=sentences(def).map(function(s){return {s:s,bad:re.some(function(x){return x.test(norm(s))})}});
 if(!ss.length||ss[0].bad)return '';
 return (one?ss.slice(0,1):ss).filter(function(x){return !x.bad}).map(function(x){return x.s}).join(' ');
}
/* the names of a term in one language: with and without its brackets, the short form and the English term */
function names(t,lang){
 var n=[t.term,t.abbr,t[lang]].filter(Boolean),out=[];
 n.forEach(function(x){out.push(x.replace(/\([^)]*\)/g,''));(x.match(/\(([^)]*)\)/g)||[]).forEach(function(b){b.slice(1,-1).split(/[,،;؛]/).forEach(function(y){out.push(y)})})});
 return out.map(function(x){return x.trim()}).filter(Boolean);
}
function optName(t,lang){
 if(lang==='en')return t.term+(t.abbr?' ('+t.abbr+')':'');
 var n=t[lang]||t.term,e=norm(t.term);
 return n.replace(/\s*\(([^)]*)\)/g,function(m,b){var x=norm(b);return x===e||(t.abbr&&x===norm(t.abbr))?m:''}).trim();
}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
/* one bank for every language, from the English files */
function bank(exam,gloss,pb){
 var sp={};gloss.terms.forEach(function(t){sp[slug(t.term)]=t.specialty});
 return {defs:Object.keys(exam.defs).map(function(id){return {id:id,t:sp[id]}}),wrong:exam.defs,clash:exam.clash,book:exam.book,
  short:pb.questions.filter(function(q){return q.round==='tossup'&&q.verified===true}).map(function(q){return {id:q.id,t:q.specialty}})};
}
var core={TOPICS:TOPICS,LENS:LENS,CALC:CALC,code:code,parseCode:parseCode,newSeed:newSeed,pool:pool,capacity:capacity,build:build,minutes:minutes,problem:problem,solve:solve,rng:rng,
 readNums:readNums,numOk:numOk,norm:norm,textOk:textOk,sentences:sentences,clue:clue,names:names,slug:slug,optName:optName,bank:bank};
if(typeof module!=='undefined'&&module.exports){module.exports=core;return}
/* ---------- words ---------- */
var T=PP.pick({
 en:{pend:"You have an unfinished exam. If you start this one, the other is deleted.",cont:"Continue my unfinished exam",quitQ:"Stop now? Your answers will be deleted.",quitY:"Yes, stop",oil:"In oilfield units, as in the formula",setupH:'Set up your exam',topics:'Topics',all:'All',none:'None',len:'Questions',lenO:'{n} questions · {m} min',units:'Units in the calculations',field:'Oilfield (psi, ft, STB)',si:'Metric (bar, m, m³)',time:'Clock',timed:'With a time limit',untimed:'No time limit',
  start:'Start the exam',few:'These topics hold {n} questions. Choose more topics for a longer exam.',pick:'Choose at least one topic.',codeL:'Exam code',codeH:'Have a code? Type it here to sit the same exam as someone else.',useCode:'Use this code',badCode:'This code is not complete. It looks like 7KQ2M-20F-GRDCPMHX.',codeSet:'Exam {c} is ready: {n} questions on {t} topics.',newOne:'Make a new exam instead',
  part:{d:'Part A · Definitions',s:'Part B · Short answers',c:'Part C · Calculations'},q:'Question {i} of {n}',left:'Time left',noLimit:'No time limit',map:'All questions',mapN:'Question {i}',ansd:'answered',flagd:'marked to check',open:'not answered',
  askD:'Which term fits this definition?',askS:'Type a short answer: one term or name.',given:'Given',find:'Work out',ans:'Your answer',round:'Give at least three significant figures. An answer within {p}% counts as right.',
  arpsNote:'The decline rate is nominal.',darcyNote:'Steady-state flow. Use natural logarithms.',apiNote:'Relative to water at 60 °F.',
  prev:'Previous',next:'Next',flag:'Mark to check',unflag:'Remove the mark',hand:'Hand in',sure:'Hand in now? You have not answered {k} of {n} questions.',sureAll:'Hand in now? You have answered every question.',yes:'Yes, hand in',back:'Go back',quit:'Stop without a result',
  five:'Five minutes left.',one:'One minute left.',timeUp:'Time is up. Your exam was handed in.',away:'The time ran out while the page was closed. Your answers were kept.',
  resK:'Your result',resH:'{p}%',resN:'{k} of {n} questions right',used:'Time used: {m} min',byPart:'By part',byTopic:'By topic',right:'Right',weak:'What to read again',weakN:'Based on the questions you missed.',none2:'Nothing to read again: every answer was right.',
  sheet:'Specialty sheet',cards:'Glossary flashcards',calc:'Calculator',chap:'Book, chapter {n}',inEn:'in English',what:'What is petroleum engineering',
  review:'Check your answers',missOnly:'Only the ones I missed',you:'You',no:'no answer',correct:'Right answer',also:'Also right',why:'Why',src:'Source',formula:'Formula',spell:'Marked right in spite of the spelling.',
  makeR:'Count as right',makeW:'Count as wrong',typed:'The page compares your typed answer with a list. If it judged you unfairly, change the mark yourself.',ok:'Right',ko:'Wrong',defOf:'Definition',
  again:'New exam',same:'Same exam again',copy:'Copy the link to this exam',copied:'Link copied',hist:'Your last exams',date:'Date',score:'Result',clear:'Clear this list',load:'The exam could not load. Please refresh the page.',min:'{m} min'},
 fr:{pend:"Vous avez un examen en cours. Si vous commencez celui-ci, l’autre sera supprimé.",cont:"Continuer mon examen en cours",quitQ:"Arrêter maintenant ? Vos réponses seront supprimées.",quitY:"Oui, arrêter",oil:"En unités pétrolières, comme dans la formule",setupH:'Préparez votre examen',topics:'Thèmes',all:'Tous',none:'Aucun',len:'Questions',lenO:'{n} questions · {m} min',units:'Unités des calculs',field:'Pétrolières (psi, ft, STB)',si:'Métriques (bar, m, m³)',time:'Chronomètre',timed:'Avec limite de temps',untimed:'Sans limite de temps',
  start:'Commencer l’examen',few:'Ces thèmes contiennent {n} questions. Choisissez plus de thèmes pour un examen plus long.',pick:'Choisissez au moins un thème.',codeL:'Code d’examen',codeH:'Vous avez un code ? Saisissez-le pour passer le même examen qu’une autre personne.',useCode:'Utiliser ce code',badCode:'Ce code est incomplet. Il ressemble à 7KQ2M-20F-GRDCPMHX.',codeSet:'L’examen {c} est prêt : {n} questions, thèmes : {t}.',newOne:'Créer plutôt un nouvel examen',
  part:{d:'Partie A · Définitions',s:'Partie B · Réponses courtes',c:'Partie C · Calculs'},q:'Question {i} sur {n}',left:'Temps restant',noLimit:'Sans limite de temps',map:'Toutes les questions',mapN:'Question {i}',ansd:'répondue',flagd:'à revoir',open:'sans réponse',
  askD:'Quel terme correspond à cette définition ?',askS:'Saisissez une réponse courte : un terme ou un nom.',given:'Données',find:'Calculez',ans:'Votre réponse',round:'Donnez au moins trois chiffres significatifs. Une réponse à {p} % près compte comme juste.',
  arpsNote:'Le taux de déclin est nominal.',darcyNote:'Écoulement permanent. Utilisez le logarithme népérien.',apiNote:'Par rapport à l’eau à 60 °F.',
  prev:'Précédente',next:'Suivante',flag:'Marquer à revoir',unflag:'Retirer la marque',hand:'Rendre la copie',sure:'Rendre la copie maintenant ? Questions sans réponse : {k} sur {n}.',sureAll:'Rendre la copie maintenant ? Vous avez répondu à toutes les questions.',yes:'Oui, rendre la copie',back:'Revenir',quit:'Arrêter sans résultat',
  five:'Il reste cinq minutes.',one:'Il reste une minute.',timeUp:'Le temps est écoulé. Votre copie a été rendue.',away:'Le temps s’est écoulé pendant que la page était fermée. Vos réponses ont été conservées.',
  resK:'Votre résultat',resH:'{p} %',resN:'Réponses justes : {k} sur {n}',used:'Temps utilisé : {m} min',byPart:'Par partie',byTopic:'Par thème',right:'Justes',weak:'À relire',weakN:'D’après les questions manquées.',none2:'Rien à relire : toutes les réponses sont justes.',
  sheet:'Fiche de la spécialité',cards:'Fiches de révision du glossaire',calc:'Calculateur',chap:'Livre, chapitre {n}',inEn:'en anglais',what:'Qu’est-ce que l’ingénierie pétrolière',
  review:'Vérifiez vos réponses',missOnly:'Seulement celles que j’ai manquées',you:'Vous',no:'pas de réponse',correct:'Bonne réponse',also:'Aussi juste',why:'Pourquoi',src:'Source',formula:'Formule',spell:'Comptée juste malgré l’orthographe.',
  makeR:'Compter comme juste',makeW:'Compter comme fausse',typed:'La page compare votre réponse à une liste. Si elle vous a mal jugé, changez vous-même la note.',ok:'Juste',ko:'Faux',defOf:'Définition',
  again:'Nouvel examen',same:'Refaire le même examen',copy:'Copier le lien vers cet examen',copied:'Lien copié',hist:'Vos derniers examens',date:'Date',score:'Résultat',clear:'Effacer cette liste',load:'L’examen n’a pas pu se charger. Veuillez actualiser la page.',min:'{m} min'},
 de:{pend:"Du hast eine angefangene Prüfung. Wenn du diese hier startest, wird die andere gelöscht.",cont:"Angefangene Prüfung fortsetzen",quitQ:"Jetzt beenden? Deine Antworten werden gelöscht.",quitY:"Ja, beenden",oil:"In Ölfeldeinheiten, wie in der Formel",setupH:'Stell deine Prüfung zusammen',topics:'Themen',all:'Alle',none:'Keine',len:'Fragen',lenO:'{n} Fragen · {m} min',units:'Einheiten in den Rechenaufgaben',field:'Ölfeld (psi, ft, STB)',si:'Metrisch (bar, m, m³)',time:'Uhr',timed:'Mit Zeitlimit',untimed:'Ohne Zeitlimit',
  start:'Prüfung starten',few:'Diese Themen enthalten {n} Fragen. Wähle mehr Themen für eine längere Prüfung.',pick:'Wähle mindestens ein Thema.',codeL:'Prüfungscode',codeH:'Hast du einen Code? Gib ihn hier ein, um dieselbe Prüfung wie jemand anderes zu machen.',useCode:'Diesen Code verwenden',badCode:'Dieser Code ist unvollständig. Er sieht so aus: 7KQ2M-20F-GRDCPMHX.',codeSet:'Prüfung {c} ist bereit: {n} Fragen, Themen: {t}.',newOne:'Lieber eine neue Prüfung erstellen',
  part:{d:'Teil A · Definitionen',s:'Teil B · Kurzantworten',c:'Teil C · Rechenaufgaben'},q:'Frage {i} von {n}',left:'Restzeit',noLimit:'Ohne Zeitlimit',map:'Alle Fragen',mapN:'Frage {i}',ansd:'beantwortet',flagd:'zum Prüfen markiert',open:'nicht beantwortet',
  askD:'Welcher Begriff passt zu dieser Definition?',askS:'Tippe eine kurze Antwort: ein Begriff oder ein Name.',given:'Gegeben',find:'Berechne',ans:'Deine Antwort',round:'Gib mindestens drei signifikante Stellen an. Eine Antwort mit höchstens {p} % Abweichung zählt als richtig.',
  arpsNote:'Die Förderabnahme ist die nominale Rate.',darcyNote:'Stationäre Strömung. Rechne mit dem natürlichen Logarithmus.',apiNote:'Bezogen auf Wasser bei 60 °F.',
  prev:'Zurück',next:'Weiter',flag:'Zum Prüfen markieren',unflag:'Markierung entfernen',hand:'Abgeben',sure:'Jetzt abgeben? Nicht beantwortet: {k} von {n} Fragen.',sureAll:'Jetzt abgeben? Du hast alle Fragen beantwortet.',yes:'Ja, abgeben',back:'Weiter bearbeiten',quit:'Ohne Ergebnis beenden',
  five:'Noch fünf Minuten.',one:'Noch eine Minute.',timeUp:'Die Zeit ist um. Deine Prüfung wurde abgegeben.',away:'Die Zeit ist abgelaufen, während die Seite geschlossen war. Deine Antworten sind erhalten.',
  resK:'Dein Ergebnis',resH:'{p} %',resN:'{k} von {n} Fragen richtig',used:'Benötigte Zeit: {m} min',byPart:'Nach Teil',byTopic:'Nach Thema',right:'Richtig',weak:'Zum Nachlesen',weakN:'Nach den falsch beantworteten Fragen.',none2:'Nichts nachzulesen: Alle Antworten waren richtig.',
  sheet:'Blatt zum Fachgebiet',cards:'Lernkarten zum Glossar',calc:'Rechner',chap:'Buch, Kapitel {n}',inEn:'auf Englisch',what:'Was ist Erdöltechnik',
  review:'Prüfe deine Antworten',missOnly:'Nur die falschen',you:'Du',no:'keine Antwort',correct:'Richtige Antwort',also:'Auch richtig',why:'Warum',src:'Quelle',formula:'Formel',spell:'Trotz der Schreibweise als richtig gewertet.',
  makeR:'Als richtig zählen',makeW:'Als falsch zählen',typed:'Die Seite vergleicht deine Antwort mit einer Liste. Wenn sie dich falsch bewertet hat, ändere die Wertung selbst.',ok:'Richtig',ko:'Falsch',defOf:'Definition',
  again:'Neue Prüfung',same:'Dieselbe Prüfung noch einmal',copy:'Link zu dieser Prüfung kopieren',copied:'Link kopiert',hist:'Deine letzten Prüfungen',date:'Datum',score:'Ergebnis',clear:'Diese Liste löschen',load:'Die Prüfung konnte nicht geladen werden. Bitte lade die Seite neu.',min:'{m} min'},
 es:{pend:"Tienes un examen sin terminar. Si empiezas este, el otro se borra.",cont:"Continuar mi examen",quitQ:"¿Terminar ahora? Tus respuestas se borrarán.",quitY:"Sí, terminar",oil:"En unidades petroleras, como en la fórmula",setupH:'Prepara tu examen',topics:'Temas',all:'Todos',none:'Ninguno',len:'Preguntas',lenO:'{n} preguntas · {m} min',units:'Unidades de los cálculos',field:'Petroleras (psi, ft, STB)',si:'Métricas (bar, m, m³)',time:'Reloj',timed:'Con límite de tiempo',untimed:'Sin límite de tiempo',
  start:'Empezar el examen',few:'Estos temas tienen {n} preguntas. Elige más temas para un examen más largo.',pick:'Elige al menos un tema.',codeL:'Código del examen',codeH:'¿Tienes un código? Escríbelo aquí para hacer el mismo examen que otra persona.',useCode:'Usar este código',badCode:'Este código no está completo. Se parece a 7KQ2M-20F-GRDCPMHX.',codeSet:'El examen {c} está listo: {n} preguntas, temas: {t}.',newOne:'Crear mejor un examen nuevo',
  part:{d:'Parte A · Definiciones',s:'Parte B · Respuestas cortas',c:'Parte C · Cálculos'},q:'Pregunta {i} de {n}',left:'Tiempo restante',noLimit:'Sin límite de tiempo',map:'Todas las preguntas',mapN:'Pregunta {i}',ansd:'respondida',flagd:'marcada para revisar',open:'sin responder',
  askD:'¿Qué término corresponde a esta definición?',askS:'Escribe una respuesta corta: un término o un nombre.',given:'Datos',find:'Calcula',ans:'Tu respuesta',round:'Da al menos tres cifras significativas. Una respuesta con un margen del {p} % cuenta como correcta.',
  arpsNote:'La tasa de declinación es nominal.',darcyNote:'Flujo en estado estacionario. Usa logaritmos naturales.',apiNote:'Respecto al agua a 60 °F.',
  prev:'Anterior',next:'Siguiente',flag:'Marcar para revisar',unflag:'Quitar la marca',hand:'Entregar',sure:'¿Entregar ahora? Preguntas sin responder: {k} de {n}.',sureAll:'¿Entregar ahora? Has respondido todas las preguntas.',yes:'Sí, entregar',back:'Volver',quit:'Terminar sin resultado',
  five:'Quedan cinco minutos.',one:'Queda un minuto.',timeUp:'Se acabó el tiempo. Tu examen se ha entregado.',away:'El tiempo se acabó mientras la página estaba cerrada. Tus respuestas se conservaron.',
  resK:'Tu resultado',resH:'{p} %',resN:'{k} de {n} preguntas correctas',used:'Tiempo usado: {m} min',byPart:'Por parte',byTopic:'Por tema',right:'Correctas',weak:'Qué volver a leer',weakN:'Según las preguntas que fallaste.',none2:'Nada que repasar: todas las respuestas son correctas.',
  sheet:'Lámina de la especialidad',cards:'Tarjetas del glosario',calc:'Calculadora',chap:'Libro, capítulo {n}',inEn:'en inglés',what:'Qué es la ingeniería petrolera',
  review:'Revisa tus respuestas',missOnly:'Solo las que fallé',you:'Tú',no:'sin respuesta',correct:'Respuesta correcta',also:'También correcta',why:'Por qué',src:'Fuente',formula:'Fórmula',spell:'Cuenta como correcta a pesar de la ortografía.',
  makeR:'Contar como correcta',makeW:'Contar como incorrecta',typed:'La página compara tu respuesta con una lista. Si te evaluó mal, cambia tú la nota.',ok:'Correcta',ko:'Incorrecta',defOf:'Definición',
  again:'Examen nuevo',same:'Repetir el mismo examen',copy:'Copiar el enlace a este examen',copied:'Enlace copiado',hist:'Tus últimos exámenes',date:'Fecha',score:'Resultado',clear:'Borrar esta lista',load:'El examen no se pudo cargar. Actualiza la página.',min:'{m} min'},
 ar:{pend:"لديك امتحان لم يكتمل. إذا بدأت هذا الامتحان، فسيُحذف الآخر.",cont:"أكمل امتحاني",quitQ:"هل تنهي الآن؟ ستُحذف إجاباتك.",quitY:"نعم، أنهِ",oil:"بوحدات حقول النفط كما في المعادلة",setupH:'جهّز امتحانك',topics:'المواضيع',all:'الكل',none:'لا شيء',len:'عدد الأسئلة',lenO:'{n} سؤالًا · {m} دقيقة',units:'وحدات المسائل الحسابية',field:'وحدات حقول النفط (psi, ft, STB)',si:'الوحدات المترية (bar, m, m³)',time:'المؤقت',timed:'بوقت محدد',untimed:'من دون وقت محدد',
  start:'ابدأ الامتحان',few:'عدد أسئلة هذه المواضيع: {n}. اختر مواضيع أكثر لامتحان أطول.',pick:'اختر موضوعًا واحدًا على الأقل.',codeL:'رمز الامتحان',codeH:'لديك رمز؟ اكتبه هنا لتؤدي الامتحان نفسه الذي يؤديه غيرك.',useCode:'استخدم هذا الرمز',badCode:'هذا الرمز غير مكتمل. مثال على الشكل الصحيح: ‎7KQ2M-20F-GRDCPMHX.',codeSet:'الامتحان {c} جاهز. عدد الأسئلة: {n}، وعدد المواضيع: {t}.',newOne:'أنشئ امتحانًا جديدًا بدلًا منه',
  part:{d:'الجزء أ · التعريفات',s:'الجزء ب · الإجابات القصيرة',c:'الجزء ج · المسائل الحسابية'},q:'السؤال {i} من {n}',left:'الوقت المتبقي',noLimit:'من دون وقت محدد',map:'كل الأسئلة',mapN:'السؤال {i}',ansd:'مُجاب عنه',flagd:'مُعلَّم للمراجعة',open:'من دون إجابة',
  askD:'أي مصطلح يطابق هذا التعريف؟',askS:'اكتب إجابة قصيرة: مصطلحًا أو اسمًا.',given:'المعطيات',find:'احسب',ans:'إجابتك',round:'اكتب ثلاثة أرقام معنوية على الأقل. تُعدّ الإجابة صحيحة إذا كان الفرق في حدود {p}%.',
  arpsNote:'معدل الانخفاض هو المعدل الاسمي (nominal).',darcyNote:'جريان في حالة مستقرة. استخدم اللوغاريتم الطبيعي.',apiNote:'نسبةً إلى الماء عند 60 °F.',
  prev:'السابق',next:'التالي',flag:'علّم للمراجعة',unflag:'أزل العلامة',hand:'سلّم الامتحان',sure:'هل تسلّم الآن؟ أسئلة من دون إجابة: {k} من {n}.',sureAll:'هل تسلّم الآن؟ لقد أجبت عن كل الأسئلة.',yes:'نعم، سلّم',back:'عُد إلى الأسئلة',quit:'أنهِ من دون نتيجة',
  five:'بقيت خمس دقائق.',one:'بقيت دقيقة واحدة.',timeUp:'انتهى الوقت، وسُلّم امتحانك.',away:'انتهى الوقت والصفحة مغلقة. حُفظت إجاباتك.',
  resK:'نتيجتك',resH:'{p}%',resN:'الإجابات الصحيحة: {k} من {n}',used:'الوقت المستخدم: {m} دقيقة',byPart:'حسب الجزء',byTopic:'حسب الموضوع',right:'الصحيحة',weak:'ما ينبغي أن تراجعه',weakN:'بناءً على الأسئلة التي أخطأت فيها.',none2:'لا شيء للمراجعة: كل إجاباتك صحيحة.',
  sheet:'لوحة التخصص',cards:'البطاقات التعليمية للمسرد',calc:'الحاسبة',chap:'الكتاب، الفصل {n}',inEn:'بالإنجليزية',what:'ما هي هندسة البترول',
  review:'راجع إجاباتك',missOnly:'الأسئلة التي أخطأت فيها فقط',you:'أنت',no:'من دون إجابة',correct:'الإجابة الصحيحة',also:'صحيح أيضًا',why:'لماذا',src:'المصدر',formula:'المعادلة',spell:'حُسبت صحيحة رغم الإملاء.',
  makeR:'احسبها صحيحة',makeW:'احسبها خاطئة',typed:'تقارن الصفحة ما كتبته بقائمة إجابات. إذا أخطأت في تقييمك، فعدّل التقييم بنفسك.',ok:'صحيح',ko:'خطأ',defOf:'التعريف',
  again:'امتحان جديد',same:'أعد الامتحان نفسه',copy:'انسخ رابط هذا الامتحان',copied:'نُسخ الرابط',hist:'امتحاناتك الأخيرة',date:'التاريخ',score:'النتيجة',clear:'امسح هذه القائمة',load:'تعذّر تحميل الامتحان. يرجى تحديث الصفحة.',min:'{m} دقيقة'}
});
/* ---------- page ---------- */
var E=PP.esc,L=PP.lang_,LOC={en:'en-GB',fr:'fr-FR',de:'de-DE',es:'es-419',ar:'ar-u-nu-latn'}[L]||'en-GB';
var ROOT=document.documentElement.getAttribute('data-root')||'',KEY='kx-exam-v1';
var app,live,bankD,TERM={},PBQ={},CAL,SP={},CH={},cur=null,paper=[],tick=0,S;
function fmt(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function read(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')return o}catch(e){}return {}}
function write(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function N(x,sig){return new Intl.NumberFormat(LOC,sig?{maximumSignificantDigits:sig}:{maximumFractionDigits:4}).format(x)}
function $(s){return app.querySelector(s)}
function all(s){return [].slice.call(app.querySelectorAll(s))}
function say(t){live.textContent='';setTimeout(function(){live.textContent=t},60)}
function topic(t){return t==='general'?PP.pick({en:'General PE knowledge',fr:'Culture générale pétrolière',de:'Allgemeinwissen Erdöl und Erdgas',es:'Cultura general petrolera',ar:'معارف عامة في هندسة البترول'}):(SP[t]||t)}
function term(id){var t=TERM[id];return L==='en'?t.term+(t.abbr?' ('+t.abbr+')':''):(t[L]||t.term)}
function tol(q){return core.CALC[q.id].tol||0.01}
function U(k,u){return PP.UNITS[k][u]}
/* option label: a gloss in brackets that is not the English name can give the answer away */
function opt(id){return core.optName(TERM[id],L)}
/* a number with its unit always reads left to right, also on the Arabic page */
function val(x,unit){return '<bdi dir="ltr">'+E(x)+(unit?' '+E(unit):'')+'</bdi>'}
function bigWord(b){return b===1e9?CAL.ui.bn:b===1e6?CAL.ui.mn:''}
function ansUnit(a){return (a.big?bigWord(a.big)+' ':'')+a.unit}
function solved(q){return core.solve(q,PP.CALC,PP.UNITS)}
function mark(q,i){ /* {ok, soft} for answer i */
 var a=cur.ans[i],m={ok:false};
 if(a==null||a==='')return m;
 if(q.k==='d')m.ok=a===q.id;
 else if(q.k==='s'){var p=PBQ[q.id],r=core.textOk(a,[p.answer].concat(p.accept||[],p.en),bankD.strict.indexOf(q.id)>-1);m.ok=r>0;m.soft=r===1}
 else m.ok=core.numOk(a,solved(q).y,tol(q));
 if(q.k!=='d'&&cur.fix&&cur.fix[i]!=null&&cur.fix[i]!==m.ok){m.ok=cur.fix[i];m.soft=false;m.fixed=true}
 return m;
}
function specOf(){return core.parseCode(cur.code)}
function load(code){cur.code=code;paper=core.build(bankD,core.parseCode(code))}

/* setup */
var form={topics:core.TOPICS.slice(),n:20,u:'F',timed:true,seed:null};
function chip(type,name,v,label,on,extra){return '<label class="'+(type==='checkbox'?'pb-chip':'pb-len')+'"><input type="'+type+'" name="'+name+'" value="'+v+'"'+(on?' checked':'')+'><span>'+E(label)+'</span>'+(extra||'')+'</label>'}
function lenO(n,ts){var s=fmt(T.lenO,{n:n,m:core.minutes(core.build(bankD,{seed:'AAAAA',n:n,u:'F',topics:ts}))});return L==='ar'&&n===10?s.replace('سؤالًا','أسئلة'):s}
function setup(msg){
 cur=null;clearInterval(tick);
 var h='<div class="pb-setup"><h3 class="pb-h" tabindex="-1">'+E(T.setupH)+'</h3>'+(msg?'<p class="pb-ph">'+E(msg)+'</p>':'')+'<form novalidate>'+
  '<fieldset><legend class="mono">'+E(T.topics)+'</legend><div class="pb-quick"><button type="button" class="btn s pb-sm" data-a="all">'+E(T.all)+'</button><button type="button" class="btn s pb-sm" data-a="none">'+E(T.none)+'</button></div><div class="pb-chips">'+
  core.TOPICS.map(function(t){return chip('checkbox','t',t,topic(t),form.topics.indexOf(t)>-1)}).join('')+'</div></fieldset>'+
  '<fieldset><legend class="mono">'+E(T.len)+'</legend><div class="pb-lens">'+core.LENS.map(function(n){return chip('radio','n',n,lenO(n,core.TOPICS),form.n===n)}).join('')+'</div><p class="ex-few" data-few hidden></p></fieldset>'+
  '<fieldset><legend class="mono">'+E(T.units)+'</legend><div class="pb-lens">'+chip('radio','u','F',T.field,form.u==='F')+chip('radio','u','S',T.si,form.u==='S')+'</div></fieldset>'+
  '<fieldset><legend class="mono">'+E(T.time)+'</legend><div class="pb-lens">'+chip('radio','c','1',T.timed,form.timed)+chip('radio','c','0',T.untimed,!form.timed)+'</div></fieldset>'+
  '<p class="pb-hint" role="status"></p><div class="acts"><button type="submit" class="btn p">'+E(T.start)+'</button></div></form>'+
  '<form class="ex-code" novalidate><label for="ex-code" class="mono">'+E(T.codeL)+'</label><p id="ex-code-h">'+E(T.codeH)+'</p><div class="ex-row"><input id="ex-code" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="200" aria-describedby="ex-code-h ex-code-e"><button type="submit" class="btn s">'+E(T.useCode)+'</button></div><p class="pb-hint" id="ex-code-e" role="status"></p></form>'+history_()+'</div>';
 app.innerHTML=h;
 var f=$('form'),hint=f.querySelector('.pb-hint');
 function sync(){
  form.topics=all('input[name=t]:checked').map(function(i){return i.value});
  form.u=$('input[name=u]:checked').value;form.timed=$('input[name=c]:checked').value==='1';
  var cap=core.capacity(bankD,form.topics),few=$('[data-few]'),best=0;
  all('input[name=n]').forEach(function(i){var off=+i.value>cap;i.disabled=off;i.parentNode.classList.toggle('ex-off',off);if(!off)best=+i.value;if(off)i.checked=false;i.nextElementSibling.textContent=lenO(+i.value,off||!form.topics.length?core.TOPICS:form.topics)});
  var c=$('input[name=n]:checked');if(!c&&best){$('input[name=n][value="'+best+'"]').checked=true;c=$('input[name=n]:checked')}
  form.n=c?+c.value:0;few.hidden=!form.topics.length||cap>=40;few.textContent=fmt(T.few,{n:cap});if(form.topics.length)hint.textContent='';
 }
 f.addEventListener('change',sync);sync();
 f.addEventListener('click',function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(!a)return;all('input[name=t]').forEach(function(i){i.checked=a==='all'});sync()});
 f.addEventListener('submit',function(e){e.preventDefault();if(!form.n){hint.textContent=T.pick;return}
  begin(core.code({seed:core.newSeed(),n:form.n,u:form.u,topics:form.topics}),form.timed)});
 $('.ex-code').addEventListener('submit',function(e){e.preventDefault();var s=core.parseCode($('#ex-code').value);
  if(!s||core.capacity(bankD,s.topics)<s.n){$('#ex-code-e').textContent=T.badCode;return}ready(core.code(s))});
 bindHistory();
}
/* an exam that came by code or link: nothing to choose but the clock */
function ready(code){
 var s=core.parseCode(code),old=S.cur&&!S.cur.done&&core.parseCode(S.cur.code)&&S.cur.code!==code;clearInterval(tick);
 app.innerHTML='<div class="pb-setup"><h3 class="pb-h" tabindex="-1">'+fmt(E(T.codeSet),{c:val(code),n:s.n,t:s.topics.length})+'</h3><p class="ex-tl">'+s.topics.map(topic).map(E).join(' · ')+'</p>'+(old?'<p class="pb-ph">'+E(T.pend)+'</p>':'')+'<form novalidate><fieldset><legend class="mono">'+E(T.time)+'</legend><div class="pb-lens">'+
  chip('radio','c','1',T.timed+' · '+fmt(T.min,{m:core.minutes(core.build(bankD,s))}),true)+chip('radio','c','0',T.untimed,false)+'</div></fieldset><div class="acts"><button type="submit" class="btn p">'+E(T.start)+'</button><button type="button" class="btn s" data-a="new">'+E(old?T.cont:T.newOne)+'</button></div></form></div>';
 $('form').addEventListener('submit',function(e){e.preventDefault();begin(code,$('input[name=c]:checked').value==='1')});
 $('[data-a=new]').addEventListener('click',function(){dropHash();if(old)resume();else{setup();focus('.pb-h')}});
 focus('.pb-h');
}
function dropHash(){if(/^#exam=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
function focus(s){var e=$(s);if(e){e.focus({preventScroll:true});var b=e.getBoundingClientRect();if(b.top<0||b.top>innerHeight*0.7)app.scrollIntoView({block:'start'})}}
function history_(){
 var h=S.hist||[];if(!h.length)return '';
 return '<div class="ex-hist"><p class="mono">'+E(T.hist)+'</p><table class="rev"><thead><tr><th>'+E(T.date)+'</th><th>'+E(T.codeL)+'</th><th>'+E(T.score)+'</th></tr></thead><tbody>'+h.map(function(x){
  return '<tr><td>'+E(new Intl.DateTimeFormat(LOC,{day:'numeric',month:'short'}).format(new Date(x.d)))+'</td><td>'+val(x.c)+'</td><td class="n">'+E(fmt(T.resH,{p:Math.round(x.k/x.n*100)}))+'</td></tr>'}).join('')+'</tbody></table><button type="button" class="btn s pb-sm" data-a="clear">'+E(T.clear)+'</button></div>';
}
function bindHistory(){var b=$('[data-a=clear]');if(b)b.addEventListener('click',function(){S.hist=[];write();$('.ex-hist').remove();focus('.pb-h')})}

/* What the browser kept may be old or damaged: keep only what still fits the bank. */
function clean(o){
 var c=o.cur;
 o.hist=(Array.isArray(o.hist)?o.hist:[]).filter(function(x){return x&&!isNaN(new Date(x.d))&&typeof x.d==='string'&&core.parseCode(x.c)&&x.n>0&&x.k>=0});
 if(!c||typeof c!=='object'||!core.parseCode(c.code)||!c.ans||typeof c.ans!=='object'||!(c.t0>0)){delete o.cur;return o}
 var n=core.parseCode(c.code).n;c.i=c.i>=0&&c.i<n?Math.floor(c.i):0;c.end=+c.end||0;
 ['flag','fix'].forEach(function(k){if(!c[k]||typeof c[k]!=='object')c[k]={}});
 Object.keys(c.ans).forEach(function(k){if(typeof c.ans[k]!=='string')delete c.ans[k]});
 return o;
}
function resume(){
 cur=S.cur;load(cur.code);
 paper.forEach(function(q,i){if(q.k==='d'&&q.opts.indexOf(cur.ans[i])<0)delete cur.ans[i]});
 if(cur.done){result();window.scrollTo(0,0)}
 else if(cur.end&&Date.now()>=cur.end)hand(T.away);
 else run();
}

/* the exam */
function begin(code,timed){
 cur={i:0,ans:{},flag:{},t0:Date.now()};load(code);
 cur.end=timed?cur.t0+core.minutes(paper)*60000:0;S.cur=cur;write();run();
}
function isAns(i){return cur.ans[i]!=null&&String(cur.ans[i]).trim()!==''}
function mapState(i){return (isAns(i)?T.ansd:T.open)+(cur.flag[i]?', '+T.flagd:'')}
function run(){
 dropHash();
 app.innerHTML='<div class="pb-play ex-play"><div class="pb-top"><p class="mono" data-q></p><p class="ex-clock mono'+(cur.end?' on':'')+'"><span>'+E(cur.end?T.left:T.noLimit)+'</span> <b role="timer" dir="ltr"></b></p></div><div class="pb-bar pb-prog" aria-hidden="true"><i></i></div><div data-stage></div>'+
  '<details class="ex-map"><summary class="mono">'+E(T.map)+'</summary><ol>'+paper.map(function(q,i){return '<li><button type="button" data-i="'+i+'">'+(i+1)+'</button></li>'}).join('')+'</ol></details>'+
  '<div class="acts ex-end"><button type="button" class="btn s" data-a="hand">'+E(T.hand)+'</button><button type="button" class="btn s pb-sm ex-quit" data-a="quit">'+E(T.quit)+'</button></div><div class="ex-sure" hidden></div></div>';
 $('.ex-map').open=innerWidth>700;
 all('.ex-map button').forEach(function(b){b.addEventListener('click',function(){go(+b.dataset.i)})});
 $('[data-a=hand]').addEventListener('click',askHand);
 $('[data-a=quit]').addEventListener('click',function(){ask(T.quitQ,T.quitY,function(){delete S.cur;write();setup();focus('.pb-h')})});
 clearInterval(tick);if(cur.end){clock();tick=setInterval(clock,500)}
 show(true);
}
function clock(){
 if(!cur||!cur.end)return;var s=Math.max(0,Math.ceil((cur.end-Date.now())/1000)),b=$('.ex-clock b');if(!b)return;
 b.textContent=Math.floor(s/60)+':'+(s%60<10?'0':'')+s%60;b.parentNode.classList.toggle('low',s<=60);
 if(cur.last>300&&s<=300)say(T.five);if(cur.last>60&&s<=60)say(T.one);cur.last=s;
 if(s<=0)hand(T.timeUp);
}
function paint(){
 all('.ex-map button').forEach(function(b){var i=+b.dataset.i;b.className=(isAns(i)?'on':'')+(cur.flag[i]?' fl':'');b.setAttribute('aria-label',fmt(T.mapN,{i:i+1})+', '+mapState(i));if(i===cur.i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 $('.pb-prog i').style.width=(paper.filter(function(q,i){return isAns(i)}).length/paper.length*100)+'%';
}
function set(v){cur.ans[cur.i]=v;write();paint()}
function given(q){var c=PP.CALC[q.id],t=CAL.calcs[q.id];
 return '<dl class="ex-given">'+c.in.filter(function(p){return q.need.indexOf(p[0])>-1}).map(function(p){return '<div><dt>'+E(t.in[p[0]])+'</dt><dd>'+val(N(q.v[p[0]]),U(p[1],q.u))+'</dd></div>'}).join('')+'</dl>'}
/* the formulas are written for oilfield units: a metric problem is shown converted as well */
function oil(q){
 if(!q.u)return '';
 var v={},c=PP.CALC[q.id],t=CAL.calcs[q.id];c.in.forEach(function(p){if(q.v[p[0]]!=null)v[p[0]]=q.v[p[0]]*U(p[1],2)});
 var s=solved({id:q.id,o:q.o,u:0,v:v});
 return row(T.oil,c.in.filter(function(p){return q.need.indexOf(p[0])>-1}).map(function(p){return E(t.in[p[0]])+' '+val(N(v[p[0]],4),U(p[1],0))}).join(' · ')+' → <b>'+val(N(s.y,4))+(s.big?' '+E(bigWord(s.big)):'')+(s.unit?' '+val(s.unit):'')+'</b>');
}
function row(l,v){return '<p class="ex-l"><span class="mono">'+E(l)+'</span> '+v+'</p>'}
function noteOf(q){return q.id==='arps'?T.arpsNote:q.id==='darcy'?T.darcyNote:q.id==='api'?T.apiNote:''}
function outName(q){return CAL.calcs[q.id].out[q.o]}
function defText(id){return core.clue(TERM[id].def,core.names(TERM[id],L),bankD.one.indexOf(id)>-1)}
function show(first){
 var i=cur.i,q=paper[i],a=cur.ans[i],st=$('[data-stage]'),h='<p class="mono pb-tag"><span class="pb-sq"></span>'+E(T.part[q.k])+' · '+E(topic(q.t))+'</p>';
 $('[data-q]').textContent=fmt(T.q,{i:i+1,n:paper.length});
 h+='<form novalidate>';
 if(q.k==='d')h+='<fieldset class="ex-opts"><legend tabindex="-1" class="pb-q" data-h>'+E(defText(q.id))+'</legend><p class="ex-ask">'+E(T.askD)+'</p>'+q.opts.map(function(o,j){return '<label class="ex-opt"><input type="radio" name="a" value="'+o+'"'+(a===o?' checked':'')+'><span class="k" aria-hidden="true">'+String.fromCharCode(65+j)+'</span><span>'+E(opt(o))+'</span></label>'}).join('')+'</fieldset>';
 else if(q.k==='s')h+='<h3 class="pb-q" tabindex="-1" data-h>'+E(PBQ[q.id].q)+'</h3><label class="ex-ask" for="ex-a">'+E(T.askS)+'</label><input class="ex-in" id="ex-a" type="text" dir="auto" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="80" value="'+E(a||'')+'">';
 else{var s=solved(q);h+='<h3 class="pb-q" tabindex="-1" data-h>'+E(T.find)+' · '+E(outName(q))+'</h3><p class="ex-ask">'+E(CAL.calcs[q.id].name)+'</p><p class="mono">'+E(T.given)+'</p>'+given(q)+(noteOf(q)?'<p class="ex-n">'+E(noteOf(q))+'</p>':'')+
  '<label class="mono" for="ex-a">'+E(T.ans)+'</label><div class="ex-row"><input class="ex-in" id="ex-a" type="text" inputmode="decimal" dir="ltr" autocomplete="off" maxlength="30" aria-describedby="ex-r" value="'+E(a||'')+'"><span class="ex-u" id="ex-u">'+(s.big?E(bigWord(s.big))+' ':'')+val(s.unit)+'</span></div><p class="ex-n" id="ex-r">'+E(fmt(T.round,{p:N(tol(q)*100)}))+'</p>'}
 h+='<div class="acts ex-nav"><button type="button" class="btn s" data-a="prev"'+(i?'':' disabled')+'>'+E(T.prev)+'</button><button type="button" class="btn s" data-a="flag"></button>'+
  '<button type="submit" class="btn p">'+E(i<paper.length-1?T.next:T.hand)+'</button></div></form>';
 st.innerHTML=h;
 var fl=$('[data-a=flag]');function lab(){fl.textContent=cur.flag[i]?T.unflag:T.flag}lab();
 fl.addEventListener('click',function(){if(cur.flag[i])delete cur.flag[i];else cur.flag[i]=1;write();lab();paint()});
 $('[data-a=prev]').addEventListener('click',function(){go(i-1)});
 var f=st.querySelector('form');
 f.addEventListener('submit',function(e){e.preventDefault();if(i<paper.length-1)go(i+1);else askHand()});
 f.addEventListener(q.k==='d'?'change':'input',function(e){if(q.k==='d'?e.target.name==='a':e.target.id==='ex-a')set(e.target.value)});
 $('.ex-sure').hidden=true;paint();
 focus('[data-h]');
}
function go(i){if(i<0||i>=paper.length)return;cur.i=i;write();show()}
function askHand(){
 var n=paper.length,k=paper.filter(function(q,i){return !isAns(i)}).length;
 ask(k?fmt(T.sure,{k:k,n:n}):T.sureAll,T.yes,function(){hand()});
}
function ask(q,yes,fn){
 var s=$('.ex-sure');
 s.innerHTML='<p tabindex="-1">'+E(q)+'</p><div class="acts"><button type="button" class="btn p" data-a="yes">'+E(yes)+'</button><button type="button" class="btn s" data-a="no">'+E(T.back)+'</button></div>';
 s.hidden=false;s.querySelector('p').focus({preventScroll:true});s.scrollIntoView({block:'nearest'});
 $('[data-a=yes]').addEventListener('click',fn);
 $('[data-a=no]').addEventListener('click',function(){s.hidden=true;focus('[data-h]')});
}
function hand(msg){
 clearInterval(tick);cur.done=cur.end?Math.min(Date.now(),cur.end):Date.now();cur.fix={};
 cur.d=new Date().toISOString();delete cur.last;
 S.hist=[{d:cur.d,c:cur.code,k:0,n:paper.length}].concat(S.hist||[]).slice(0,10);
 S.cur=cur;result(msg);
}

/* the result */
function tally(){var r={k:0,n:paper.length,p:{},t:{}};
 paper.forEach(function(q,i){var ok=mark(q,i).ok?1:0;r.k+=ok;[[r.p,q.k],[r.t,q.t]].forEach(function(x){var o=x[0][x[1]]=x[0][x[1]]||{k:0,n:0};o.k+=ok;o.n++})});return r}
function bars(o,keys,name){return '<ul class="ex-bars">'+keys.map(function(k){var x=o[k];return '<li><span>'+E(name(k))+'</span><b><bdi dir="ltr">'+x.k+' / '+x.n+'</bdi></b><span class="ex-trk" aria-hidden="true"><i style="width:'+x.k/x.n*100+'%"></i></span></li>'}).join('')+'</ul>'}
function bookLink(n){var own=L==='en'||L==='fr'||L==='ar',nn=(n<10?'0':'')+n;return '<a href="'+(L==='en'||!own?ROOT:'')+'book/ch'+nn+'.html">'+E(fmt(T.chap,{n:n}))+(CH[n]?': '+E(CH[n]):'')+(own?'':' ('+E(T.inEn)+')')+'</a>'}
function reread(){
 var by={};paper.forEach(function(q,i){if(mark(q,i).ok)return;var o=by[q.t]=by[q.t]||{n:0,ch:[],ca:[],d:0};o.n++;
  var b=bankD.book[q.k==='c'?'c-'+q.id:q.id];if(b&&o.ch.indexOf(b)<0)o.ch.push(b);if(q.k==='c')o.ca.push(q.id);else o.d=1});
 var ts=Object.keys(by).sort(function(a,b){return by[b].n-by[a].n});
 if(!ts.length)return '<p>'+E(T.none2)+'</p>';
 return '<p class="note">'+E(T.weakN)+'</p><div class="ex-weak">'+ts.map(function(t){var o=by[t],l=[];
  o.ch.sort(function(a,b){return a-b}).forEach(function(n){l.push(bookLink(n))});
  o.ca.forEach(function(c){l.push('<a href="calculators.html#'+c+'">'+E(T.calc)+': '+E(CAL.calcs[c].name)+'</a>')});
  l.push(t==='general'?'<a href="what-is.html">'+E(T.what)+'</a>':'<a href="specialties/'+t+'.html">'+E(T.sheet)+'</a>');
  if(o.d)l.push('<a href="flashcards.html">'+E(T.cards)+'</a>');
  return '<section><h4>'+E(topic(t))+'</h4><ul>'+l.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></section>'}).join('')+'</div>';
}
function item(q,i){
 var m=mark(q,i),a=cur.ans[i],has=isAns(i),h='<li class="'+(m.ok?'ok':'ko')+'" data-r="'+i+'"><p class="ex-rh"><span class="mono">'+(i+1)+' · '+E(T.part[q.k].split(' · ')[1])+'</span> <b class="ex-m">'+E(m.ok?T.ok:T.ko)+'</b></p>';
 if(q.k==='d')h+='<p class="ex-rq">'+E(defText(q.id))+'</p>'+row(T.you,has?'<span>'+E(term(a))+'</span>':'<i>'+E(T.no)+'</i>')+(m.ok?'':row(T.correct,'<a href="glossary.html#'+q.id+'"><b>'+E(term(q.id))+'</b></a>')+(has?row(T.defOf+' · '+term(a),E(TERM[a].def)):''));
 else if(q.k==='s'){var p=PBQ[q.id];h+='<p class="ex-rq">'+E(p.q)+'</p>'+row(T.you,has?'<bdi>'+E(a)+'</bdi>':'<i>'+E(T.no)+'</i>')+(m.soft?'<p class="ex-n">'+E(T.spell)+'</p>':'')+row(T.correct,'<b>'+E(p.answer)+'</b>')+(p.accept&&p.accept.length?row(T.also,E(p.accept.join(L==='ar'?'، ':', '))):'')+row(T.why,E(p.explain))+
  (p.source||[]).map(function(s){var u=PP.url(s.url);return row(T.src,u?'<a href="'+E(u)+'" target="_blank" rel="noopener"><bdi>'+E(s.ref)+'</bdi></a>':'<bdi>'+E(s.ref)+'</bdi>')}).join('')}
 else{var s=solved(q),t=CAL.calcs[q.id];h+='<p class="ex-rq">'+E(T.find)+' · '+E(outName(q))+'</p>'+given(q)+row(T.you,has?val(a):'<i>'+E(T.no)+'</i>')+row(T.correct,'<b>'+val(N(s.y,4))+(s.big?' '+E(bigWord(s.big)):'')+(s.unit?' '+val(s.unit):'')+'</b>')+
  oil(q)+'<pre class="ex-f" dir="ltr">'+E(t.formula)+'</pre><p class="ex-n">'+E(t.where)+'</p>'+row(T.calc,'<a href="calculators.html#'+q.id+'">'+E(t.name)+'</a>')}
 if(q.k!=='d'&&has)h+='<button type="button" class="btn s pb-sm" data-fix="'+i+'">'+E(m.ok?T.makeW:T.makeR)+'</button>';
 return h+'</li>';
}
function result(msg){
 clearInterval(tick);var r=tally(),sp=specOf(),miss=false;
 function store(){r=tally();if(S.hist)S.hist.forEach(function(x){if(x.d===cur.d){x.k=r.k}});write()}
 store();
 app.innerHTML='<div class="pb-out ex-out">'+(msg?'<p class="pb-ph">'+E(msg)+'</p>':'')+'<p class="mono">'+E(T.resK)+'</p><p class="pb-big" tabindex="-1" data-p></p><p data-n></p><p class="mono pb-played">'+E(fmt(T.used,{m:Math.max(1,Math.round((cur.done-cur.t0)/60000))}))+' · '+val(cur.code)+'</p>'+
  '<div class="ex-two"><div><h3 class="mono pb-h4">'+E(T.byPart)+'</h3><div data-bp></div></div><div><h3 class="mono pb-h4">'+E(T.byTopic)+'</h3><div data-bt></div></div></div>'+
  '<h3 class="pb-h ex-h">'+E(T.weak)+'</h3><div data-w></div>'+
  '<h3 class="pb-h ex-h">'+E(T.review)+'</h3><p class="note">'+E(T.typed)+'</p><label class="ex-miss"><input type="checkbox"> '+E(T.missOnly)+'</label><ol class="ex-rev">'+paper.map(item).join('')+'</ol>'+
  '<div class="acts"><button type="button" class="btn p" data-a="new">'+E(T.again)+'</button><button type="button" class="btn s" data-a="same">'+E(T.same)+'</button><button type="button" class="btn s" data-a="copy">'+E(T.copy)+'</button></div><p class="pb-hint" data-link role="status"></p></div>';
 function head(){
  $('[data-p]').textContent=fmt(T.resH,{p:Math.round(r.k/r.n*100)});$('[data-n]').textContent=fmt(T.resN,{k:r.k,n:r.n});
  $('[data-bp]').innerHTML=bars(r.p,['d','s','c'].filter(function(k){return r.p[k]}),function(k){return T.part[k]});
  $('[data-bt]').innerHTML=bars(r.t,core.TOPICS.filter(function(k){return r.t[k]}).sort(function(a,b){return r.t[a].k/r.t[a].n-r.t[b].k/r.t[b].n}),topic);
  $('[data-w]').innerHTML=reread();
 }
 function filter(){all('.ex-rev li[data-r]').forEach(function(l){l.hidden=miss&&l.className==='ok'})}
 head();
 $('.ex-miss input').addEventListener('change',function(e){miss=e.target.checked;filter()});
 $('.ex-rev').addEventListener('click',function(e){var i=e.target.getAttribute('data-fix');if(i==null)return;i=+i;
  var ok=!mark(paper[i],i).ok;cur.fix[i]=ok;store();head();
  var li=$('li[data-r="'+i+'"]');li.outerHTML=item(paper[i],i);var b=$('[data-fix="'+i+'"]');b.focus({preventScroll:true});say((ok?T.ok:T.ko)+'. '+fmt(T.resN,{k:r.k,n:r.n}))});
 $('[data-a=new]').addEventListener('click',function(){form.topics=sp.topics;form.n=sp.n;form.u=sp.u;delete S.cur;write();setup();focus('.pb-h')});
 $('[data-a=same]').addEventListener('click',function(){begin(cur.code,!!cur.end)});
 $('[data-a=copy]').addEventListener('click',function(){var u=location.href.split('#')[0]+'#exam='+cur.code,o=$('[data-link]');
  function manual(){o.innerHTML='<bdi dir="ltr">'+E(u)+'</bdi>'}
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){o.textContent=T.copied},manual);else manual()});
 focus('[data-p]');if(msg)say(msg);
}
function fromHash(){var m=/^#exam=(.+)$/.exec(location.hash);if(!m)return null;var s;try{s=core.parseCode(decodeURIComponent(m[1]))}catch(e){}return s&&core.capacity(bankD,s.topics)>=s.n?core.code(s):''}
function en(p){return window.PP_DATA&&window.PP_DATA[p]?Promise.resolve(window.PP_DATA[p]):fetch(ROOT+p).then(function(r){return r.json()})}
function init(){
 app=document.getElementById('ex-app');if(!app)return;
 live=document.createElement('p');live.className='vh';live.setAttribute('role','status');app.parentNode.appendChild(live);
 Promise.all([en('data/exam.json'),en('data/glossary.json'),en('data/petrobowl.json'),PP.load('data/glossary.json'),PP.load('data/petrobowl.json'),PP.load('data/calculators.json'),PP.load('data/specialties.json'),PP.load('data/book.json')]).then(function(v){
  bankD=core.bank(v[0],v[1],v[2]);bankD.one=v[0].one;bankD.strict=v[0].strict;
  v[3].terms.forEach(function(t){TERM[core.slug(t.term)]=t});
  v[2].questions.forEach(function(q){PBQ[q.id]=Object.assign({},q,{en:[q.answer].concat(q.accept||[])})}); /* the English term is right on every page */
  if(v[4]!==v[2])v[4].questions.forEach(function(q){if(PBQ[q.id])Object.assign(PBQ[q.id],q,{source:PBQ[q.id].source})});
  CAL=v[5];v[6].specialties.forEach(function(s){SP[s.id]=s.name});v[7].chapters.forEach(function(c){CH[c.num]=c.title});
  S=clean(read());var link=fromHash(),c=S.cur;
  if(link&&!(c&&c.code===link&&!c.done))ready(link); /* the code someone shared comes first */
  else if(c)resume();
  else setup(link===''?T.badCode:'');
  window.addEventListener('hashchange',function(){var l=fromHash();if(l&&!(cur&&!cur.done&&cur.code===l))ready(l)});
 }).catch(function(e){console.warn(e&&e.message);app.innerHTML='<p class="noscript-note">'+E(T.load)+'</p>'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
