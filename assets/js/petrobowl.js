/* Kerogenix · PetroBowl practice engine (Sheet 13B).
   Reads data/petrobowl.json (English: rules + every question) and data/<lang>/petrobowl.json
   (translated text, matched by id). A question missing from a translation is shown in English.
   Two games on the page: #pb-app runs the toss-up round, #pb-extra the Extra practice (bonus and calculation).
   Toss-up: the question is "read" word by word -> 5 s buzz window -> buzz -> say the answer aloud (5 s) ->
   the model answer is shown -> the student marks "I got it" (+10) or "I missed it" (-5). No buzz is 0.
   Bonus: whole question at once, timer by format (rules.bonus_s), self-mark, no penalty; a three-part bonus scores 0/3/6/10.
   All values go through PP.esc. */
(function(){
'use strict';
var T=PP.pick({
 en:{general:'General PE knowledge',setupH:'Round settings',xSetupH:'Extra practice settings',specsL:'Categories',allB:'All',noneB:'None',lenL:'Questions in the round',allN:'All {n}',start:'Start the round',pickSpec:'Choose at least one category that has questions.',
  rules:'Got it +{c} · Missed {w} · No buzz 0 · {b} s to buzz after the question is read · {a} s to answer',
  xRules:'Three-part bonus: {m} s, 3 points a part or 10 for all three · Other bonus: {v} s · Calculation: {k} s · Correct +{c}, no penalty',
  keys:'Keys: Space buzzes while the question is read and for {b} s after. Then Space shows the answer, 1 marks it as got and 2 as missed.',
  xKeys:'Keys: Space or Enter shows the answer. Then 1 marks it as got and 2 as missed, or 0 to 3 for a three-part bonus.',
  ph:'These are placeholder questions to test the page. Real questions are being written.',phTag:'placeholder',
  qOf:'Question {i} of {n}',score:'Score',buzz:'Buzz',reading:'Reading the question',win:'Buzz now',ans:'Say your answer aloud',work:'Work it out',
  clkBuzz:'Buzz window',clkAns:'Answer time',clkWork:'Time to work',show:'Show answer',secs:'{s} s',
  markQ:'Did you get it?',markN:'How many of the three did you get?',got:'I got it',missed:'I missed it',ofThree:'{k} of 3',
  right:'Correct',wrong:'Wrong',part:'Partly right',noBuzz:'No buzz',timeUp:'Time ran out. In a real game this counts as wrong.',xTimeUp:'Time is up.',early:'You buzzed before the end of the question',
  pts:'{p} points',annc:'{r}, {p}',answer:'Answer',sep:': ',any3:'Any three of',also:'Also accept',working:'Working',why:'Why',src:'Source',
  next:'Next question',seeRes:'See the results',quit:'End round',resK:'Round over',resH:'{s} points',best:'Best score on this device: {b}',newBest:'New best score on this device',played:'{k} of {n} questions played',
  nRight:'Got it',nWrong:'Missed',nMiss:'No buzz',avg:'Average buzz time',nFull:'Full marks',nPart:'Part marks',nNone:'Missed',nPlayed:'Played',
  bySpec:'By category',thSpec:'Category',thAsked:'Asked',thRight:'Got it',thPts:'Points',
  review:'Review',you:'You',youGot:'got it',youMissed:'missed it',noAns:'no buzz',again:'Play again',change:'Change settings',loadErr:'The practice round could not load. Please refresh the page.',empty:'No questions yet.'},
 fr:{general:'Culture générale pétrolière',setupH:'Réglages de la manche',xSetupH:'Réglages de l’entraînement supplémentaire',specsL:'Catégories',allB:'Toutes',noneB:'Aucune',lenL:'Questions dans la manche',allN:'Toutes ({n})',start:'Lancer la manche',pickSpec:'Choisissez au moins une catégorie qui a des questions.',
  rules:'Trouvée +{c} · Ratée {w} · Pas de buzz 0 · {b} s pour buzzer après la lecture · {a} s pour répondre',
  xRules:'Bonus en trois parties : {m} s, 3 points par partie ou 10 pour les trois · Autre bonus : {v} s · Calcul : {k} s · Bonne réponse +{c}, sans pénalité',
  keys:'Touches : Espace pour buzzer pendant la lecture et {b} s après. Puis Espace montre la réponse, 1 la note trouvée et 2 ratée.',
  xKeys:'Touches : Espace ou Entrée montre la réponse. Puis 1 la note trouvée et 2 ratée, ou 0 à 3 pour un bonus en trois parties.',
  ph:'Ce sont des questions provisoires pour tester la page. Les vraies questions sont en cours de rédaction.',phTag:'provisoire',
  qOf:'Question {i} sur {n}',score:'Score',buzz:'Buzzer',reading:'Lecture de la question',win:'Buzzez maintenant',ans:'Dites votre réponse à voix haute',work:'Cherchez la réponse',
  clkBuzz:'Fenêtre de buzz',clkAns:'Temps de réponse',clkWork:'Temps de travail',show:'Voir la réponse',secs:'{s} s',
  markQ:'L’avez-vous trouvée ?',markN:'Combien des trois parties avez-vous trouvées ?',got:'Je l’ai trouvée',missed:'Je l’ai ratée',ofThree:'{k} sur 3',
  right:'Correct',wrong:'Faux',part:'En partie',noBuzz:'Pas de buzz',timeUp:'Temps écoulé. En vrai match, cela compte comme faux.',xTimeUp:'Temps écoulé.',early:'Vous avez buzzé avant la fin de la question',
  pts:'{p} points',annc:'{r}, {p}',answer:'Réponse',sep:' : ',any3:'Trois parmi',also:'Accepté aussi',working:'Calcul',why:'Pourquoi',src:'Source',
  next:'Question suivante',seeRes:'Voir les résultats',quit:'Arrêter la manche',resK:'Fin de la manche',resH:'{s} points',best:'Meilleur score sur cet appareil : {b}',newBest:'Nouveau meilleur score sur cet appareil',played:'Questions jouées : {k} sur {n}',
  nRight:'Trouvées',nWrong:'Ratées',nMiss:'Sans buzz',avg:'Temps moyen de buzz',nFull:'Tous les points',nPart:'En partie',nNone:'Ratées',nPlayed:'Jouées',
  bySpec:'Par catégorie',thSpec:'Catégorie',thAsked:'Posées',thRight:'Trouvées',thPts:'Points',
  review:'Récapitulatif',you:'Vous',youGot:'trouvée',youMissed:'ratée',noAns:'pas de buzz',again:'Rejouer',change:'Changer les réglages',loadErr:'La manche n’a pas pu se charger. Veuillez actualiser la page.',empty:'Pas encore de questions.'},
 de:{general:'Allgemeinwissen Erdöl und Erdgas',setupH:'Einstellungen der Runde',xSetupH:'Einstellungen Zusatztraining',specsL:'Kategorien',allB:'Alle',noneB:'Keine',lenL:'Fragen in der Runde',allN:'Alle {n}',start:'Runde starten',pickSpec:'Wähle mindestens eine Kategorie mit Fragen.',
  rules:'Gewusst +{c} · Nicht gewusst {w} · Kein Buzz 0 · {b} s zum Buzzern nach dem Vorlesen · {a} s zum Antworten',
  xRules:'Dreiteiliger Bonus: {m} s, 3 Punkte pro Teil oder 10 für alle drei · Anderer Bonus: {v} s · Rechenaufgabe: {k} s · Richtig +{c}, kein Abzug',
  keys:'Tasten: Leertaste zum Buzzern, während die Frage gelesen wird und {b} s danach. Dann zeigt die Leertaste die Antwort, 1 wertet sie als gewusst und 2 als nicht gewusst.',
  xKeys:'Tasten: Leertaste oder Enter zeigt die Antwort. Dann 1 für gewusst und 2 für nicht gewusst, oder 0 bis 3 bei einem dreiteiligen Bonus.',
  ph:'Das sind Platzhalterfragen zum Testen der Seite. Echte Fragen werden gerade geschrieben.',phTag:'Platzhalter',
  qOf:'Frage {i} von {n}',score:'Punkte',buzz:'Buzzer',reading:'Die Frage wird vorgelesen',win:'Jetzt buzzern',ans:'Sag deine Antwort laut',work:'Überlege oder rechne',
  clkBuzz:'Buzz-Fenster',clkAns:'Antwortzeit',clkWork:'Bearbeitungszeit',show:'Antwort zeigen',secs:'{s} s',
  markQ:'Wusstest du es?',markN:'Wie viele der drei Teile wusstest du?',got:'Gewusst',missed:'Nicht gewusst',ofThree:'{k} von 3',
  right:'Richtig',wrong:'Falsch',part:'Teilweise richtig',noBuzz:'Kein Buzz',timeUp:'Zeit abgelaufen. Im echten Spiel zählt das als falsch.',xTimeUp:'Zeit abgelaufen.',early:'Du hast vor dem Ende der Frage gebuzzert',
  pts:'{p} Punkte',annc:'{r}, {p}',answer:'Antwort',sep:': ',any3:'Drei von',also:'Auch richtig',working:'Rechenweg',why:'Warum',src:'Quelle',
  next:'Nächste Frage',seeRes:'Ergebnis ansehen',quit:'Runde beenden',resK:'Runde vorbei',resH:'{s} Punkte',best:'Bestwert auf diesem Gerät: {b}',newBest:'Neuer Bestwert auf diesem Gerät',played:'{k} von {n} Fragen gespielt',
  nRight:'Gewusst',nWrong:'Nicht gewusst',nMiss:'Kein Buzz',avg:'Mittlere Buzz-Zeit',nFull:'Volle Punkte',nPart:'Teilweise',nNone:'Nicht gewusst',nPlayed:'Gespielt',
  bySpec:'Nach Kategorie',thSpec:'Kategorie',thAsked:'Gestellt',thRight:'Gewusst',thPts:'Punkte',
  review:'Rückblick',you:'Du',youGot:'gewusst',youMissed:'nicht gewusst',noAns:'kein Buzz',again:'Noch einmal',change:'Einstellungen ändern',loadErr:'Die Runde konnte nicht geladen werden. Bitte lade die Seite neu.',empty:'Noch keine Fragen.'},
 es:{general:'Cultura general petrolera',setupH:'Ajustes de la ronda',xSetupH:'Ajustes de la práctica extra',specsL:'Categorías',allB:'Todas',noneB:'Ninguna',lenL:'Preguntas en la ronda',allN:'Todas ({n})',start:'Empezar la ronda',pickSpec:'Elige al menos una categoría que tenga preguntas.',
  rules:'La sabía +{c} · No la sabía {w} · Sin pulsar 0 · {b} s para pulsar tras la lectura · {a} s para responder',
  xRules:'Bonus de tres partes: {m} s, 3 puntos por parte o 10 por las tres · Otro bonus: {v} s · Cálculo: {k} s · Correcta +{c}, sin penalización',
  keys:'Teclas: Espacio pulsa mientras se lee la pregunta y {b} s después. Luego Espacio muestra la respuesta, 1 la marca como sabida y 2 como fallada.',
  xKeys:'Teclas: Espacio o Intro muestra la respuesta. Luego 1 la marca como sabida y 2 como fallada, o de 0 a 3 en un bonus de tres partes.',
  ph:'Son preguntas provisionales para probar la página. Las preguntas reales se están escribiendo.',phTag:'provisional',
  qOf:'Pregunta {i} de {n}',score:'Puntos',buzz:'Pulsar',reading:'Leyendo la pregunta',win:'Pulsa ahora',ans:'Di tu respuesta en voz alta',work:'Resuélvela',
  clkBuzz:'Tiempo para pulsar',clkAns:'Tiempo para responder',clkWork:'Tiempo para resolver',show:'Ver la respuesta',secs:'{s} s',
  markQ:'¿La sabías?',markN:'¿Cuántas de las tres partes sabías?',got:'La sabía',missed:'No la sabía',ofThree:'{k} de 3',
  right:'Correcta',wrong:'Fallada',part:'En parte',noBuzz:'Sin pulsar',timeUp:'Se acabó el tiempo. En un partido real cuenta como fallada.',xTimeUp:'Se acabó el tiempo.',early:'Pulsaste antes del final de la pregunta',
  pts:'{p} puntos',annc:'{r}, {p}',answer:'Respuesta',sep:': ',any3:'Tres de',also:'También vale',working:'Cálculo',why:'Por qué',src:'Fuente',
  next:'Siguiente pregunta',seeRes:'Ver los resultados',quit:'Terminar la ronda',resK:'Fin de la ronda',resH:'{s} puntos',best:'Mejor puntuación en este dispositivo: {b}',newBest:'Nueva mejor puntuación en este dispositivo',played:'{k} de {n} preguntas jugadas',
  nRight:'Sabidas',nWrong:'Falladas',nMiss:'Sin pulsar',avg:'Tiempo medio de pulsación',nFull:'Puntos completos',nPart:'En parte',nNone:'Falladas',nPlayed:'Jugadas',
  bySpec:'Por categoría',thSpec:'Categoría',thAsked:'Planteadas',thRight:'Sabidas',thPts:'Puntos',
  review:'Repaso',you:'Tú',youGot:'la sabías',youMissed:'no la sabías',noAns:'sin pulsar',again:'Jugar otra vez',change:'Cambiar ajustes',loadErr:'La ronda no se pudo cargar. Actualiza la página.',empty:'Aún no hay preguntas.'},
 ar:{general:'معارف عامة في صناعة البترول',setupH:'إعدادات الجولة',xSetupH:'إعدادات التدريب الإضافي',specsL:'الفئات',allB:'الكل',noneB:'لا شيء',lenL:'عدد أسئلة الجولة',allN:'الكل ({n})',start:'ابدأ الجولة',pickSpec:'اختر فئة واحدة على الأقل فيها أسئلة.',
  rules:'عرفتها ‎+{c} · لم أعرفها {w} · دون جرس 0 · {b} ثوانٍ للضغط على الجرس بعد قراءة السؤال · {a} ثوانٍ للإجابة',
  xRules:'السؤال الإضافي ذو الأجزاء الثلاثة: {m} ثانية، 3 نقاط لكل جزء أو 10 للأجزاء الثلاثة · سؤال إضافي آخر: {v} ثانية · سؤال حسابي: {k} ثانية · الإجابة الصحيحة ‎+{c} دون خصم',
  keys:'المفاتيح: المسافة للضغط على الجرس أثناء قراءة السؤال وخلال {b} ثوانٍ بعدها. ثم المسافة لعرض الإجابة، و1 إن عرفتها و2 إن لم تعرفها.',
  xKeys:'المفاتيح: المسافة أو Enter لعرض الإجابة. ثم 1 إن عرفتها و2 إن لم تعرفها، أو من 0 إلى 3 في السؤال ذي الأجزاء الثلاثة.',
  ph:'هذه أسئلة تجريبية لاختبار الصفحة. الأسئلة الحقيقية قيد الكتابة.',phTag:'تجريبي',
  qOf:'السؤال {i} من {n}',score:'النقاط',buzz:'الجرس',reading:'تتم قراءة السؤال',win:'اضغط الجرس الآن',ans:'قل إجابتك بصوت عالٍ',work:'فكّر في الإجابة',
  clkBuzz:'مهلة الجرس',clkAns:'وقت الإجابة',clkWork:'وقت الحل',show:'اعرض الإجابة',secs:'{s} ث',
  markQ:'هل عرفتها؟',markN:'كم جزءًا من الأجزاء الثلاثة عرفت؟',got:'عرفتها',missed:'لم أعرفها',ofThree:'{k} من 3',
  right:'صحيح',wrong:'خطأ',part:'صحيح جزئيًا',noBuzz:'لم تضغط الجرس',timeUp:'انتهى الوقت. في المباراة الحقيقية تُحسب خطأ.',xTimeUp:'انتهى الوقت.',early:'ضغطت الجرس قبل نهاية السؤال',
  pts:'النقاط: {p}',annc:'{r}، {p}',answer:'الإجابة',sep:': ',any3:'ثلاثة مما يلي',also:'يُقبل أيضًا',working:'خطوات الحل',why:'السبب',src:'المصدر',
  next:'السؤال التالي',seeRes:'عرض النتائج',quit:'إنهاء الجولة',resK:'انتهت الجولة',resH:'النتيجة: {s}',best:'أفضل نتيجة على هذا الجهاز: {b}',newBest:'أفضل نتيجة جديدة على هذا الجهاز',played:'الأسئلة الملعوبة: {k} من {n}',
  nRight:'عرفتها',nWrong:'لم أعرفها',nMiss:'دون جرس',avg:'متوسط زمن الضغط على الجرس',nFull:'العلامة الكاملة',nPart:'جزئيًا',nNone:'لم أعرفها',nPlayed:'الأسئلة الملعوبة',
  bySpec:'حسب الفئة',thSpec:'الفئة',thAsked:'الأسئلة',thRight:'عرفتها',thPts:'النقاط',
  review:'المراجعة',you:'أنت',youGot:'عرفتها',youMissed:'لم تعرفها',noAns:'دون جرس',again:'العب مرة أخرى',change:'غيّر الإعدادات',loadErr:'تعذّر تحميل الجولة. يرجى تحديث الصفحة.',empty:'لا توجد أسئلة بعد.'}
});
var ORDER=['geoscience','reservoir','drilling','completions','production','midstream','hse','general'];
var TEXT=['q','answer','accept','answers_pool','working','explain'];
var R,ALL=[],NAMES={},active=null;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fmt(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function E(v){return PP.esc(v)}
/* a real minus sign, not a hyphen, for negative points; the left-to-right mark keeps it before the digits on the Arabic page */
function num(n){return n<0?'‎−'+(-n):String(n)}
function signed(n){return n>0?'\u200E+'+n:num(n)} /* the mark keeps +10 on the left in Arabic too */
function nm(id){return id==='general'?T.general:(NAMES[id]||id)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function strs(a){return Array.isArray(a)?a.filter(function(x){return typeof x==='string'&&x.trim()}):[]}

/* merge English questions with this page's translation (same id), then keep only well-formed ones */
function merge(en,tr){
 var byId={};((tr&&tr.questions)||[]).forEach(function(q){if(q&&q.id)byId[q.id]=q});
 return ((en&&en.questions)||[]).map(function(q){var t=byId[q.id]||{},o={};for(var k in q)o[k]=q[k];TEXT.forEach(function(k){if(t[k]!=null)o[k]=t[k]});return o}).filter(function(q){
  if(!q||typeof q.id!=='string'||!q.id||ORDER.indexOf(q.specialty)<0)return false;
  if(typeof q.q!=='string'||!q.q.trim()||typeof q.answer!=='string'||!q.answer.trim())return false;
  q.round=q.round==='bonus'?'bonus':'tossup';
  q.format=q.format==='multi'||q.format==='calculation'?q.format:'verbal';
  q.accept=strs(q.accept);q.answers_pool=strs(q.answers_pool);
  if(q.format==='multi'&&q.answers_pool.length<3)return false;
  q.source=Array.isArray(q.source)?q.source.filter(function(s){return s&&typeof s.ref==='string'&&s.ref}):[];
  return true;
 });
}
/* the model answer and everything that goes with it, shown after the buzz */
function answerHtml(q){
 var a=q.answer.trim().toLowerCase(),also=q.accept.filter(function(x){return x.trim().toLowerCase()!==a});
 var h=q.format==='multi'?'<div class="pb-a"><span class="mono">'+E(T.any3)+'</span><ul class="pb-pool">'+q.answers_pool.map(function(x){return '<li>'+E(x)+'</li>'}).join('')+'</ul></div>'
  :'<p class="pb-a"><span class="mono">'+E(T.answer)+'</span> <b>'+E(q.answer)+'</b></p>';
 if(also.length)h+='<p class="pb-also"><span class="mono">'+E(T.also)+'</span> '+E(also.join(' · '))+'</p>';
 if(q.format==='calculation'&&typeof q.working==='string'&&q.working)h+='<p class="pb-work"><span class="mono">'+E(T.working)+'</span> <span class="pb-wk">'+E(q.working)+'</span></p>';
 return h;
}
function moreHtml(q){
 var h=q.explain?'<p class="pb-why"><span class="mono">'+E(T.why)+'</span> '+E(q.explain)+'</p>':'';
 if(q.source.length)h+='<p class="pb-src mono">'+E(T.src)+': '+q.source.map(function(s){var u=PP.url(s.url);return u?'<a href="'+E(u)+'" rel="noopener" target="_blank">'+E(s.ref)+'</a>':E(s.ref)}).join(' · ')+(q.verified===false&&!q.placeholder?PP.confirm(q):'')+'</p>';
 return h;
}
function shortAnswer(q){return q.format==='multi'?q.answers_pool.join(', '):q.answer}

/* One game per section: kind 'tossup' (buzzer round) or 'bonus' (Extra practice). */
function Game(el,kind){
 var bonus=kind==='bonus',POOL=ALL.filter(function(q){return (q.round==='bonus')===bonus});
 var BEST=bonus?'pp-petrobowl-extra-best':'pp-petrobowl-best',SET=bonus?'pp-petrobowl-extra-set':'pp-petrobowl-set';
 var cfg,round,qi,st=null,timers=[],raf=0,stage,live,me={};
 function clearT(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf)}
 function later(f,ms){timers.push(setTimeout(f,ms))}
 function stop(){clearT();if(st)st.phase='done'}
 /* one polite live region per round; clearing first lets the same words be announced twice in a row */
 function say(t){if(!live)return;live.textContent='';requestAnimationFrame(function(){live.textContent=t})}

 function setup(){
  stop();
  if(!POOL.length){el.innerHTML='<p class="noscript-note">'+E(T.empty)+'</p>';return}
  var saved=store(SET)||{},count={};ORDER.forEach(function(s){count[s]=0});POOL.forEach(function(q){count[q.specialty]++});
  var on=Array.isArray(saved.specs)?saved.specs:ORDER;
  var specs=ORDER.map(function(s){var dis=!count[s];return '<label class="pb-chip'+(dis?' off':'')+'"><input type="checkbox" name="spec" value="'+s+'"'+(on.indexOf(s)>-1&&!dis?' checked':'')+(dis?' disabled':'')+'><span>'+E(nm(s))+'</span><b>'+count[s]+'</b></label>'}).join('');
  var bs=R.bonus_s||{},bp=R.bonus_points||{};
  var rules=bonus?fmt(T.xRules,{m:bs.multi,v:bs.verbal,k:bs.calculation,c:bp.correct}):fmt(T.rules,{c:R.points_correct,w:signed(R.points_wrong),b:R.buzz_after_read_s,a:R.answer_s});
  el.innerHTML='<form class="pb-setup" novalidate><h3 class="pb-h">'+E(bonus?T.xSetupH:T.setupH)+'</h3>'+
   (POOL.some(function(q){return q.placeholder})?'<p class="pb-ph" role="note">'+E(T.ph)+'</p>':'')+
   '<fieldset><legend class="mono">'+E(T.specsL)+'</legend><div class="pb-quick"><button type="button" class="btn s pb-sm" data-a="all">'+E(T.allB)+'</button><button type="button" class="btn s pb-sm" data-a="none">'+E(T.noneB)+'</button></div><div class="pb-chips">'+specs+'</div></fieldset>'+
   '<fieldset><legend class="mono">'+E(T.lenL)+'</legend><div class="pb-lens"></div></fieldset>'+
   '<p class="pb-rules mono">'+E(rules)+'</p>'+
   '<p class="pb-hint" role="status" aria-live="polite"></p>'+
   '<div class="acts"><button type="submit" class="btn p">'+E(T.start)+'</button></div>'+
   '<p class="note pb-keys">'+E(fmt(bonus?T.xKeys:T.keys,{b:R.buzz_after_read_s}))+'</p></form>';
  var f=el.querySelector('form'),hint=f.querySelector('.pb-hint');
  function avail(){var sel=[].map.call(f.querySelectorAll('input[name=spec]:checked'),function(i){return i.value});return {sel:sel,n:POOL.filter(function(q){return sel.indexOf(q.specialty)>-1}).length}}
  function lens(){
   var a=avail(),box=f.querySelector('.pb-lens'),cur=(f.querySelector('input[name=len]:checked')||{}).value||String(saved.len||'');
   var opts=((bonus?R.bonus_round_sizes:R.round_sizes)||[10]).filter(function(n){return n<a.n});opts.push('all');
   if(!a.n){box.innerHTML='<span class="pb-empty">'+E(T.empty)+'</span>';return}
   if(opts.map(String).indexOf(cur)<0)cur=String(opts[0]);
   box.innerHTML=opts.map(function(n){var v=String(n);return '<label class="pb-len"><input type="radio" name="len" value="'+v+'"'+(v===cur?' checked':'')+'><span>'+E(n==='all'?fmt(T.allN,{n:a.n}):n)+'</span></label>'}).join('');
  }
  f.addEventListener('change',function(e){if(e.target.name==='spec'){hint.textContent='';lens()}});
  f.querySelector('[data-a=all]').addEventListener('click',function(){f.querySelectorAll('input[name=spec]:not(:disabled)').forEach(function(i){i.checked=true});hint.textContent='';lens()});
  f.querySelector('[data-a=none]').addEventListener('click',function(){f.querySelectorAll('input[name=spec]').forEach(function(i){i.checked=false});lens()});
  f.addEventListener('submit',function(e){e.preventDefault();var a=avail();if(!a.n){hint.textContent=T.pickSpec;return}
   var lv=(f.querySelector('input[name=len]:checked')||{}).value||'all';
   cfg={specs:a.sel,len:lv==='all'?'all':+lv};store(SET,cfg);start()});
  lens();
 }

 function start(){
  if(active&&active!==me)active.end();active=me;
  var pool=shuffle(POOL.filter(function(q){return cfg.specs.indexOf(q.specialty)>-1}));
  if(cfg.len!=='all')pool=pool.slice(0,cfg.len);
  round={qs:pool,log:[],score:0};
  el.innerHTML='<div class="pb-play"><div class="pb-stage" tabindex="-1"></div><p class="vh" role="status" aria-live="polite"></p></div>';
  stage=el.querySelector('.pb-stage');live=el.querySelector('[role=status]');
  qi=0;ask();
  /* bring the question card into view: the setup card above it is taller */
  el.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
 }
 function clock(label,ms){
  var c=stage.querySelector('.pb-clock'),i=c.querySelector('i'),lab=c.querySelector('.pb-s'),t0=performance.now();
  c.hidden=false;c.setAttribute('aria-label',label);
  (function tick(){var left=Math.max(0,ms-(performance.now()-t0));i.style.width=(left/ms*100)+'%';lab.textContent=fmt(T.secs,{s:Math.ceil(left/1000)});if(left>0)raf=requestAnimationFrame(tick)})();
 }
 function ask(){
  clearT();
  var q=round.qs[qi],n=round.qs.length,words=String(q.q).split(/\s+/);
  st={phase:bonus?'work':'read',t0:performance.now(),shown:0,early:false,buzzAt:null};
  stage.innerHTML='<div class="pb-top"><p class="mono">'+E(fmt(T.qOf,{i:qi+1,n:n}))+'</p><p class="pb-score"><span class="mono">'+E(T.score)+'</span> <b>'+E(num(round.score))+'</b></p></div>'+
   '<div class="pb-bar pb-prog" aria-hidden="true"><i style="width:'+Math.round(qi/n*100)+'%"></i></div>'+
   '<p class="pb-tag mono"><span class="pb-sq" aria-hidden="true"></span>'+E(nm(q.specialty))+(q.placeholder?' <span class="tag-confirm">'+E(T.phTag)+'</span>':'')+'</p>'+
   /* screen readers get the whole question from the hidden copy; the word-by-word reveal is visual only */
   '<p class="pb-q"><span class="vh">'+E(q.q)+'</span><span class="pb-txt" aria-hidden="true"></span><span class="pb-cur" aria-hidden="true"></span></p>'+
   '<div class="pb-zone">'+
    '<p class="pb-state mono">'+E(bonus?T.work:T.reading)+'</p>'+
    '<div class="pb-bar pb-clock" role="timer" hidden><i></i><span class="pb-s mono"></span></div>'+
    (bonus?'':'<button type="button" class="pb-buzz" data-a="buzz"><span class="pb-ring" aria-hidden="true"></span><span>'+E(T.buzz)+'</span><kbd aria-hidden="true">Space</kbd></button>')+
    '<div class="acts pb-show"'+(bonus?'':' hidden')+'><button type="button" class="btn p" data-a="show">'+E(T.show)+'</button></div>'+
   '</div>'+
   '<div class="pb-fb" hidden></div>'+
   '<div class="acts pb-foot"><button type="button" class="btn s pb-sm" data-a="quit">'+E(T.quit)+'</button></div>';
  stage.querySelector('[data-a=show]').addEventListener('click',function(){reveal('tap')});
  stage.querySelector('[data-a=quit]').addEventListener('click',function(){stop();results()});
  var txt=stage.querySelector('.pb-txt');
  if(bonus){
   txt.textContent=q.q;stage.querySelector('.pb-cur').hidden=true;
   var bs=R.bonus_s||{},ms=(bs[q.format]||bs.verbal||20)*1000;
   clock(T.clkWork,ms);later(function(){if(st.phase==='work')reveal('late')},ms);
   say(T.work);stage.focus({preventScroll:true});
   return;
  }
  stage.querySelector('[data-a=buzz]').addEventListener('click',buzz);
  if(reduce){txt.textContent=q.q;st.shown=words.length;openWindow()}
  else{var per=1000/(R.read_words_per_s||3);(function step(){if(st.phase!=='read')return;st.shown++;txt.textContent=words.slice(0,st.shown).join(' ');if(st.shown>=words.length)openWindow();else later(step,per)})()}
  stage.querySelector('[data-a=buzz]').focus({preventScroll:true});
 }
 function openWindow(){
  if(st.phase!=='read')return;st.phase='window';
  var ms=R.buzz_after_read_s*1000;
  stage.querySelector('.pb-cur').hidden=true;
  stage.querySelector('.pb-state').textContent=T.win;say(T.win);
  clock(T.clkBuzz,ms);
  later(function(){if(st.phase==='window')reveal('none')},ms);
 }
 function buzz(){
  var b=stage&&stage.querySelector('.pb-buzz');
  if(!b||!st||(st.phase!=='read'&&st.phase!=='window'))return;
  st.early=st.phase==='read';st.buzzAt=performance.now()-st.t0;st.phase='answer';clearT();
  stage.querySelector('.pb-cur').hidden=true;
  b.disabled=true;b.classList.add('hit');
  stage.querySelector('.pb-state').textContent=T.ans;say(T.ans);
  stage.querySelector('.pb-show').hidden=false;
  var ms=R.answer_s*1000;clock(T.clkAns,ms);
  /* focus the card, not the button: the Space key-up from the buzz must not press Show answer */
  stage.focus({preventScroll:true});
  later(function(){if(st.phase==='answer')reveal('late')},ms);
 }
 function reveal(how){
  if(st.phase!=='answer'&&st.phase!=='work'&&st.phase!=='window')return;
  clearT();var q=round.qs[qi],noBuzz=how==='none';
  st.phase=noBuzz?'done':'mark';
  stage.querySelector('.pb-txt').textContent=q.q;stage.querySelector('.pb-cur').hidden=true;
  ['.pb-buzz','.pb-clock','.pb-state','.pb-show'].forEach(function(s){var x=stage.querySelector(s);if(x)x.hidden=true});
  var sub=[];if(how==='late')sub.push(bonus?T.xTimeUp:T.timeUp);if(st.early)sub.push(T.early);
  var fb=stage.querySelector('.pb-fb');fb.hidden=false;fb.className='pb-fb';
  fb.innerHTML='<p class="pb-res"><b>'+E(noBuzz?T.noBuzz:!bonus&&how==='late'?T.wrong:q.format==='multi'&&bonus?T.markN:T.markQ)+'</b>'+(sub.length?'<span class="pb-sub">'+E(sub.join(' · '))+'</span>':'')+'</p>'+
   answerHtml(q)+'<div class="pb-next"></div>'+moreHtml(q);
  if(noBuzz){done(null);return}
  if(how==='late')say(bonus?T.xTimeUp:T.timeUp);
  var box=fb.querySelector('.pb-next'),bp=R.bonus_points||{},btns;
  if(bonus&&q.format==='multi')btns=[0,1,2,3].map(function(k){return {v:k,l:fmt(T.ofThree,{k:k}),p:(bp.multi||[0,3,6,10])[k],key:String(k)}});
  else btns=[{v:1,l:T.got,p:bonus?bp.correct:R.points_correct,key:'1'},{v:0,l:T.missed,p:bonus?(bp.wrong||0):R.points_wrong,key:'2'}];
  /* a toss-up that ran out of answer time counts as wrong, so the only mark left is "I missed it" */
  if(!bonus&&how==='late')btns=btns.filter(function(b){return b.v===0});
  box.innerHTML='<div class="pb-mark" role="group" tabindex="-1" aria-label="'+E(fb.querySelector('.pb-res b').textContent)+'">'+btns.map(function(b){return '<button type="button" class="pb-mk" data-v="'+b.v+'"><kbd aria-hidden="true">'+b.key+'</kbd><span>'+E(b.l)+'</span><span class="pb-mp mono">'+E(signed(b.p))+'</span></button>'}).join('')+'</div>';
  box.querySelectorAll('.pb-mk').forEach(function(x){x.addEventListener('click',function(){done(+x.getAttribute('data-v'))})});
  /* focus the group, not a button: a key-up from Space or Enter must not press one */
  box.querySelector('.pb-mark').focus({preventScroll:true});
  fb.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
 }
 /* v: null no buzz; 1 got it, 0 missed; 0 to 3 parts for a three-part bonus */
 function done(v){
  if(v!==null&&st.phase!=='mark')return;
  st.phase='done';
  var q=round.qs[qi],bp=R.bonus_points||{},res,p,multi=bonus&&q.format==='multi';
  if(v===null){res='none';p=R.points_no_buzz||0}
  else if(multi){p=(bp.multi||[0,3,6,10])[v]||0;res=v===3?'right':v>0?'part':'wrong'}
  else{res=v?'right':'wrong';p=v?(bonus?bp.correct:R.points_correct):(bonus?(bp.wrong||0):R.points_wrong)}
  round.score+=p;round.log.push({q:q,v:v,res:res,p:p,buzz:st.buzzAt,multi:multi});
  stage.querySelector('.pb-score b').textContent=num(round.score);
  var head=res==='right'?T.right:res==='part'?T.part:res==='none'?T.noBuzz:T.wrong,pts=fmt(T.pts,{p:signed(p)});
  var fb=stage.querySelector('.pb-fb');fb.className='pb-fb '+res;
  var r=fb.querySelector('.pb-res');r.querySelector('b').textContent=head;
  var d=document.createElement('span');d.className='pb-d';d.textContent=pts;r.insertBefore(d,r.querySelector('.pb-sub'));
  say(fmt(T.annc,{r:head,p:pts}));
  var last=qi===round.qs.length-1,box=fb.querySelector('.pb-next');
  box.innerHTML='<div class="acts"><button type="button" class="btn p" data-a="next">'+E(last?T.seeRes:T.next)+'</button></div>';
  var nx=box.querySelector('[data-a=next]');nx.addEventListener('click',function(){if(last)results();else{qi++;ask()}});
  nx.focus({preventScroll:true});
  fb.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
 }

 /* quiet: the other game was started, so leave focus and scroll to it */
 function results(quiet){
  stop();
  var L=round.log,c={right:0,wrong:0,none:0,part:0},by={},bt=L.filter(function(x){return x.buzz!=null});
  L.forEach(function(x){c[x.res]++;var s=x.q.specialty;by[s]=by[s]||{n:0,r:0,p:0};by[s].n++;if(x.res==='right')by[s].r++;by[s].p+=x.p});
  var avg=bt.length?(bt.reduce(function(a,x){return a+x.buzz},0)/bt.length/1000).toFixed(1):'–';
  var prev=store(BEST),best=prev,isNew=L.length&&(prev==null||round.score>prev);if(isNew){best=round.score;store(BEST,best)}
  /* only call it a new best when it beats an earlier round, or is a first round above zero */
  var showNew=isNew&&(prev!=null||round.score>0);
  var stats=bonus?[[T.nFull,c.right],[T.nPart,c.part],[T.nNone,c.wrong],[T.nPlayed,L.length]]
   :[[T.nRight,c.right],[T.nWrong,c.wrong],[T.nMiss,c.none],[T.avg,avg==='–'?avg:fmt(T.secs,{s:avg})]];
  var rows=ORDER.filter(function(s){return by[s]}).map(function(s){var b=by[s];return '<tr><td>'+E(nm(s))+'</td><td class="n">'+b.n+'</td><td class="n">'+b.r+'</td><td class="n">'+E(signed(b.p))+'</td></tr>'}).join('');
  var rev=L.map(function(x){var mark=x.res==='right'?'✓':x.res==='part'?'½':x.res==='wrong'?'✕':'–';
   var you=x.v===null?T.noAns:x.multi?fmt(T.ofThree,{k:x.v}):x.v?T.youGot:T.youMissed;
   return '<li class="'+x.res+'"><span class="pb-m" aria-hidden="true">'+mark+'</span><div><p>'+E(x.q.q)+'</p><p class="pb-rv mono">'+E(T.answer)+T.sep+E(shortAnswer(x.q))+' · '+E(T.you)+T.sep+E(you)+'</p></div><span class="pb-p mono">'+E(signed(x.p))+'</span></li>'}).join('');
  el.innerHTML='<div class="pb-out"><p class="mono">'+E(T.resK)+'</p><h3 class="pb-big" tabindex="-1">'+E(fmt(T.resH,{s:num(round.score)}))+'</h3>'+
   (L.length<round.qs.length?'<p class="pb-played mono">'+E(fmt(T.played,{k:L.length,n:round.qs.length}))+'</p>':'')+
   '<p class="pb-best mono">'+E(showNew?T.newBest:fmt(T.best,{b:best==null?'–':num(best)}))+'</p>'+
   '<div class="pb-stats">'+stats.map(function(s){return '<div><span class="mono">'+E(s[0])+'</span><b>'+E(s[1])+'</b></div>'}).join('')+'</div>'+
   (rows?'<h4 class="pb-h4 mono">'+E(T.bySpec)+'</h4><table class="rev stack pb-tbl"><thead><tr><th>'+E(T.thSpec)+'</th><th>'+E(T.thAsked)+'</th><th>'+E(bonus?T.nFull:T.thRight)+'</th><th>'+E(T.thPts)+'</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+
   (rev?'<h4 class="pb-h4 mono">'+E(T.review)+'</h4><ol class="pb-rev">'+rev+'</ol>':'')+
   '<div class="acts"><button type="button" class="btn p" data-a="again">'+E(T.again)+'</button><button type="button" class="btn s" data-a="change">'+E(T.change)+'</button></div></div>';
  stage=live=null;
  PP.stackLabels(el);
  el.querySelector('[data-a=again]').addEventListener('click',start);
  el.querySelector('[data-a=change]').addEventListener('click',setup);
  if(quiet)return;
  el.querySelector('.pb-big').focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
 }

 /* keyboard, only for the game that was started last: Space buzzes; Space or Enter shows the answer; digits mark it */
 function key(e){
  if(!st||!stage||e.repeat)return;
  var t=e.target,sp=e.code==='Space'||e.key===' ',p=st.phase;
  if((sp||e.key==='Enter')&&t&&t!==stage&&/^(BUTTON|A|SUMMARY)$/.test(t.tagName)&&!t.classList.contains('pb-buzz'))return;
  if(!bonus&&(p==='read'||p==='window')&&sp){e.preventDefault();buzz();return}
  if((p==='answer'||p==='work')&&(sp||e.key==='Enter')){e.preventDefault();reveal('tap');return}
  if(p==='mark'){var b=[].filter.call(stage.querySelectorAll('.pb-mk'),function(x){return x.querySelector('kbd').textContent===e.key})[0];if(b){e.preventDefault();b.click()}}
 }
 me.stop=stop;me.end=function(){if(!el.querySelector('.pb-play'))stop();else if(round.log.length)results(true);else setup()};me.key=key;
 setup();
 return me;
}

document.addEventListener('keydown',function(e){
 if(!active||e.ctrlKey||e.metaKey||e.altKey)return;
 var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
 if(document.documentElement.classList.contains('srch-on'))return;
 active.key(e);
});

function init(){
 var a=document.getElementById('pb-app'),x=document.getElementById('pb-extra');if(!a&&!x)return;
 var en=window.PP_DATA&&window.PP_DATA['data/petrobowl.json'];
 Promise.all([en?Promise.resolve(en):fetch((document.documentElement.getAttribute('data-root')||'')+'data/petrobowl.json').then(function(r){return r.json()}),
  PP.load('data/petrobowl.json'),PP.load('data/specialties.json').catch(function(){return {}})]).then(function(v){
  R=v[0].rules;((v[2]&&v[2].specialties)||[]).forEach(function(s){NAMES[s.id]=s.name});
  ALL=merge(v[0],v[1]===v[0]?null:v[1]);
  if(a)Game(a,'tossup');
  if(x)Game(x,'bonus');
  PP.sources(document.getElementById('sources-list'),R.facts);
 }).catch(function(e){console.warn(e&&e.message);[a,x].forEach(function(n){if(n)n.innerHTML='<p class="noscript-note">'+E(T.loadErr)+'</p>'})});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
