/* Kerogenix · PetroBowl practice engine (Sheet 13B).
   Reads data/petrobowl.json (English: rules + every question) and data/<lang>/petrobowl.json
   (translated text, matched by id). A question missing from a translation is shown in English.
   Flow per toss-up: the question is "read" word by word -> 5 s buzz window -> buzz -> 5 s to answer -> feedback.
   Scoring comes from data rules (2025 PetroBowl: +10 correct, -5 wrong, 0 no buzz). All values go through PP.esc. */
(function(){
'use strict';
var T=PP.pick({
 en:{setupH:'Round settings',specsL:'Specialties',allB:'All',noneB:'None',lenL:'Questions in the round',allN:'All {n}',start:'Start the round',pickSpec:'Choose at least one specialty that has questions.',
  rules:'Correct +{c} · Wrong {w} · {b} s to buzz after the question is read · {a} s to answer',keys:'Keys: Space to buzz, 1 to 4 or A to D to answer, Enter for the next question.',
  ph:'These are placeholder questions to test the page. Real questions are being written.',phTag:'placeholder',
  qOf:'Question {i} of {n}',score:'Score',buzz:'Buzz',reading:'Reading the question',win:'Buzz now',ans:'Answer now',secs:'{s} s',
  right:'Correct',wrong:'Wrong',noBuzz:'No buzz',timeUp:'Time ran out',early:'You buzzed before the end of the question',pts:'{p} points',answer:'Answer',why:'Why',src:'Source',
  next:'Next question',seeRes:'See the results',quit:'End round',resK:'Round over',resH:'{s} points',best:'Best score on this device: {b}',newBest:'New best score on this device',
  nRight:'Correct',nWrong:'Wrong',nMiss:'No buzz',avg:'Average buzz time',bySpec:'By specialty',thSpec:'Specialty',thAsked:'Asked',thRight:'Correct',thPts:'Points',
  review:'Review',you:'Your answer',noAns:'no answer',again:'Play again',change:'Change settings',loadErr:'The practice round could not load. Please refresh the page.',empty:'No questions yet.'},
 fr:{setupH:'Réglages de la manche',specsL:'Spécialités',allB:'Toutes',noneB:'Aucune',lenL:'Questions dans la manche',allN:'Toutes ({n})',start:'Lancer la manche',pickSpec:'Choisissez au moins une spécialité qui a des questions.',
  rules:'Bonne réponse +{c} · Mauvaise {w} · {b} s pour buzzer après la lecture · {a} s pour répondre',keys:'Touches : Espace pour buzzer, 1 à 4 ou A à D pour répondre, Entrée pour la question suivante.',
  ph:'Ce sont des questions provisoires pour tester la page. Les vraies questions sont en cours de rédaction.',phTag:'provisoire',
  qOf:'Question {i} sur {n}',score:'Score',buzz:'Buzzer',reading:'Lecture de la question',win:'Buzzez maintenant',ans:'Répondez',secs:'{s} s',
  right:'Correct',wrong:'Faux',noBuzz:'Pas de buzz',timeUp:'Temps écoulé',early:'Vous avez buzzé avant la fin de la question',pts:'{p} points',answer:'Réponse',why:'Pourquoi',src:'Source',
  next:'Question suivante',seeRes:'Voir les résultats',quit:'Arrêter la manche',resK:'Fin de la manche',resH:'{s} points',best:'Meilleur score sur cet appareil : {b}',newBest:'Nouveau meilleur score sur cet appareil',
  nRight:'Correctes',nWrong:'Fausses',nMiss:'Sans buzz',avg:'Temps moyen de buzz',bySpec:'Par spécialité',thSpec:'Spécialité',thAsked:'Posées',thRight:'Correctes',thPts:'Points',
  review:'Revue',you:'Votre réponse',noAns:'pas de réponse',again:'Rejouer',change:'Changer les réglages',loadErr:'La manche n’a pas pu se charger. Veuillez actualiser la page.',empty:'Pas encore de questions.'},
 de:{setupH:'Einstellungen der Runde',specsL:'Fachgebiete',allB:'Alle',noneB:'Keine',lenL:'Fragen in der Runde',allN:'Alle {n}',start:'Runde starten',pickSpec:'Wähle mindestens ein Fachgebiet mit Fragen.',
  rules:'Richtig +{c} · Falsch {w} · {b} s zum Buzzern nach dem Vorlesen · {a} s zum Antworten',keys:'Tasten: Leertaste zum Buzzern, 1 bis 4 oder A bis D zum Antworten, Enter für die nächste Frage.',
  ph:'Das sind Platzhalterfragen zum Testen der Seite. Echte Fragen werden gerade geschrieben.',phTag:'Platzhalter',
  qOf:'Frage {i} von {n}',score:'Punkte',buzz:'Buzzer',reading:'Die Frage wird vorgelesen',win:'Jetzt buzzern',ans:'Jetzt antworten',secs:'{s} s',
  right:'Richtig',wrong:'Falsch',noBuzz:'Kein Buzz',timeUp:'Zeit abgelaufen',early:'Du hast vor dem Ende der Frage gebuzzert',pts:'{p} Punkte',answer:'Antwort',why:'Warum',src:'Quelle',
  next:'Nächste Frage',seeRes:'Ergebnis ansehen',quit:'Runde beenden',resK:'Runde vorbei',resH:'{s} Punkte',best:'Bestwert auf diesem Gerät: {b}',newBest:'Neuer Bestwert auf diesem Gerät',
  nRight:'Richtig',nWrong:'Falsch',nMiss:'Kein Buzz',avg:'Mittlere Buzz-Zeit',bySpec:'Nach Fachgebiet',thSpec:'Fachgebiet',thAsked:'Gestellt',thRight:'Richtig',thPts:'Punkte',
  review:'Rückblick',you:'Deine Antwort',noAns:'keine Antwort',again:'Noch einmal',change:'Einstellungen ändern',loadErr:'Die Runde konnte nicht geladen werden. Bitte lade die Seite neu.',empty:'Noch keine Fragen.'},
 es:{setupH:'Ajustes de la ronda',specsL:'Especialidades',allB:'Todas',noneB:'Ninguna',lenL:'Preguntas en la ronda',allN:'Todas ({n})',start:'Empezar la ronda',pickSpec:'Elige al menos una especialidad que tenga preguntas.',
  rules:'Correcta +{c} · Incorrecta {w} · {b} s para pulsar tras la lectura · {a} s para responder',keys:'Teclas: Espacio para pulsar, 1 a 4 o A a D para responder, Intro para la siguiente pregunta.',
  ph:'Son preguntas provisionales para probar la página. Las preguntas reales se están escribiendo.',phTag:'provisional',
  qOf:'Pregunta {i} de {n}',score:'Puntos',buzz:'Pulsar',reading:'Leyendo la pregunta',win:'Pulsa ahora',ans:'Responde ahora',secs:'{s} s',
  right:'Correcta',wrong:'Incorrecta',noBuzz:'Sin pulsar',timeUp:'Se acabó el tiempo',early:'Pulsaste antes del final de la pregunta',pts:'{p} puntos',answer:'Respuesta',why:'Por qué',src:'Fuente',
  next:'Siguiente pregunta',seeRes:'Ver los resultados',quit:'Terminar la ronda',resK:'Fin de la ronda',resH:'{s} puntos',best:'Mejor puntuación en este dispositivo: {b}',newBest:'Nueva mejor puntuación en este dispositivo',
  nRight:'Correctas',nWrong:'Incorrectas',nMiss:'Sin pulsar',avg:'Tiempo medio de pulsación',bySpec:'Por especialidad',thSpec:'Especialidad',thAsked:'Hechas',thRight:'Correctas',thPts:'Puntos',
  review:'Repaso',you:'Tu respuesta',noAns:'sin respuesta',again:'Jugar otra vez',change:'Cambiar ajustes',loadErr:'La ronda no se pudo cargar. Actualiza la página.',empty:'Aún no hay preguntas.'},
 ar:{setupH:'إعدادات الجولة',specsL:'التخصصات',allB:'الكل',noneB:'لا شيء',lenL:'عدد أسئلة الجولة',allN:'الكل ({n})',start:'ابدأ الجولة',pickSpec:'اختر تخصصًا واحدًا على الأقل فيه أسئلة.',
  rules:'إجابة صحيحة ‎+{c} · خاطئة ‎{w} · {b} ثوانٍ للضغط على الجرس بعد قراءة السؤال · {a} ثوانٍ للإجابة',keys:'المفاتيح: المسافة للجرس، ومن 1 إلى 4 أو من A إلى D للإجابة، وEnter للسؤال التالي.',
  ph:'هذه أسئلة مؤقتة لتجربة الصفحة. الأسئلة الحقيقية قيد الكتابة.',phTag:'مؤقت',
  qOf:'السؤال {i} من {n}',score:'النقاط',buzz:'الجرس',reading:'تتم قراءة السؤال',win:'اضغط الجرس الآن',ans:'أجب الآن',secs:'{s} ث',
  right:'صحيح',wrong:'خطأ',noBuzz:'لم تضغط الجرس',timeUp:'انتهى الوقت',early:'ضغطت الجرس قبل نهاية السؤال',pts:'{p} نقاط',answer:'الإجابة',why:'السبب',src:'المصدر',
  next:'السؤال التالي',seeRes:'عرض النتائج',quit:'إنهاء الجولة',resK:'انتهت الجولة',resH:'{s} نقطة',best:'أفضل نتيجة على هذا الجهاز: {b}',newBest:'أفضل نتيجة جديدة على هذا الجهاز',
  nRight:'صحيحة',nWrong:'خاطئة',nMiss:'دون جرس',avg:'متوسط زمن الضغط على الجرس',bySpec:'حسب التخصص',thSpec:'التخصص',thAsked:'الأسئلة',thRight:'صحيحة',thPts:'النقاط',
  review:'المراجعة',you:'إجابتك',noAns:'لا إجابة',again:'العب مرة أخرى',change:'غيّر الإعدادات',loadErr:'تعذّر تحميل الجولة. يرجى تحديث الصفحة.',empty:'لا توجد أسئلة بعد.'}
});
var ORDER=['geoscience','reservoir','drilling','completions','production','midstream','hse'];
var BEST='pp-petrobowl-best',SET='pp-petrobowl-set';
var app,R,ALL=[],NAMES={},cfg,round,qi,st,timers=[],raf=0;
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function fmt(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function E(v){return PP.esc(v)}
/* a real minus sign, not a hyphen, for negative points; the left-to-right mark keeps it before the digits on the Arabic page */
function num(n){return n<0?'\u200E\u2212'+(-n):String(n)}
function signed(n){return n>0?'+'+n:num(n)}
function nm(id){return NAMES[id]||id}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function clearT(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf)}
function later(f,ms){timers.push(setTimeout(f,ms))}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}

/* merge English questions with this page's translation (same id); drop malformed entries */
function merge(en,tr){
 var byId={};((tr&&tr.questions)||[]).forEach(function(q){if(q&&q.id)byId[q.id]=q});
 return ((en&&en.questions)||[]).map(function(q){var t=byId[q.id]||{},o={};for(var k in q)o[k]=q[k];['q','options','explain'].forEach(function(k){if(t[k]!=null)o[k]=t[k]});return o})
  .filter(function(q){return q.id&&ORDER.indexOf(q.specialty)>-1&&q.q&&Array.isArray(q.options)&&q.options.length>=2&&q.options.length<=4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length});
}

/* ---------- setup ---------- */
function setup(){
 clearT();
 var saved=store(SET)||{},count={};ORDER.forEach(function(s){count[s]=0});ALL.forEach(function(q){count[q.specialty]++});
 var on=Array.isArray(saved.specs)?saved.specs:ORDER;
 var specs=ORDER.map(function(s){var dis=!count[s];return '<label class="pb-chip'+(dis?' off':'')+'"><input type="checkbox" name="spec" value="'+s+'"'+(on.indexOf(s)>-1&&!dis?' checked':'')+(dis?' disabled':'')+'><span>'+E(nm(s))+'</span><b>'+count[s]+'</b></label>'}).join('');
 var hasPh=ALL.some(function(q){return q.placeholder});
 app.innerHTML='<form class="pb-setup" novalidate><h3 class="pb-h">'+E(T.setupH)+'</h3>'+
  (hasPh?'<p class="pb-ph" role="note">'+E(T.ph)+'</p>':'')+
  '<fieldset><legend class="mono">'+E(T.specsL)+'</legend><div class="pb-quick"><button type="button" class="btn s pb-sm" data-a="all">'+E(T.allB)+'</button><button type="button" class="btn s pb-sm" data-a="none">'+E(T.noneB)+'</button></div><div class="pb-chips">'+specs+'</div></fieldset>'+
  '<fieldset><legend class="mono">'+E(T.lenL)+'</legend><div class="pb-lens" id="pb-lens"></div></fieldset>'+
  '<p class="pb-rules mono">'+E(fmt(T.rules,{c:R.points_correct,w:signed(R.points_wrong),b:R.buzz_after_read_s,a:R.answer_s}))+'</p>'+
  '<p class="pb-hint" role="status" aria-live="polite"></p>'+
  '<div class="acts"><button type="submit" class="btn p">'+E(T.start)+'</button></div>'+
  '<p class="note pb-keys">'+E(T.keys)+'</p></form>';
 var f=app.querySelector('form'),hint=f.querySelector('.pb-hint');
 function avail(){var sel=[].map.call(f.querySelectorAll('input[name=spec]:checked'),function(i){return i.value});return {sel:sel,n:ALL.filter(function(q){return sel.indexOf(q.specialty)>-1}).length}}
 function lens(){
  var a=avail(),box=f.querySelector('#pb-lens'),cur=(f.querySelector('input[name=len]:checked')||{}).value||String(saved.len||'');
  var opts=(R.round_sizes||[10]).filter(function(n){return n<a.n});opts.push('all');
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

/* ---------- round ---------- */
function start(){
 var pool=shuffle(ALL.filter(function(q){return cfg.specs.indexOf(q.specialty)>-1}));
 if(cfg.len!=='all')pool=pool.slice(0,cfg.len);
 round={qs:pool.map(function(q){return {q:q,order:shuffle(q.options.map(function(_,i){return i}))}}),log:[],score:0};
 qi=0;ask();
 /* bring the question card into view: the setup card above it is taller */
 app.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
}
function bar(sel,ms,from){
 var el=app.querySelector(sel);if(!el)return;var i=el.querySelector('i'),lab=el.querySelector('.pb-s'),t0=performance.now()-(from||0);
 (function tick(){var left=Math.max(0,ms-(performance.now()-t0));i.style.width=(left/ms*100)+'%';if(lab)lab.textContent=fmt(T.secs,{s:Math.ceil(left/1000)});if(left>0)raf=requestAnimationFrame(tick)})();
}
function ask(){
 clearT();
 var item=round.qs[qi],q=item.q,n=round.qs.length,words=String(q.q).split(/\s+/);
 st={phase:'read',t0:performance.now(),shown:0,words:words,early:false,buzzAt:null};
 app.innerHTML='<div class="pb-play">'+
  '<div class="pb-top"><p class="mono">'+E(fmt(T.qOf,{i:qi+1,n:n}))+'</p><p class="pb-score"><span class="mono">'+E(T.score)+'</span> <b>'+E(num(round.score))+'</b></p></div>'+
  '<div class="pb-bar pb-prog" aria-hidden="true"><i style="width:'+Math.round(qi/n*100)+'%"></i></div>'+
  '<p class="pb-tag mono"><span class="pb-sq" aria-hidden="true"></span>'+E(nm(q.specialty))+(q.placeholder?' <span class="tag-confirm">'+E(T.phTag)+'</span>':'')+'</p>'+
  '<p class="pb-q" id="pb-q"><span class="pb-txt"></span><span class="pb-cur" aria-hidden="true"></span></p>'+
  '<div class="pb-zone">'+
   '<p class="pb-state mono" role="status" aria-live="polite">'+E(T.reading)+'</p>'+
   '<div class="pb-bar pb-clock" hidden><i></i><span class="pb-s mono"></span></div>'+
   '<button type="button" class="pb-buzz" data-a="buzz"><span class="pb-ring" aria-hidden="true"></span><span>'+E(T.buzz)+'</span><kbd aria-hidden="true">Space</kbd></button>'+
   '<div class="pb-opts" hidden></div>'+
  '</div>'+
  '<div class="pb-fb" hidden></div>'+
  '<div class="acts pb-foot"><button type="button" class="btn s pb-sm" data-a="quit">'+E(T.quit)+'</button></div></div>';
 app.querySelector('[data-a=buzz]').addEventListener('click',buzz);
 app.querySelector('[data-a=quit]').addEventListener('click',function(){clearT();results()});
 var txt=app.querySelector('.pb-txt');
 /* screen readers get the whole question at once; the word-by-word reveal is visual */
 app.querySelector('#pb-q').setAttribute('aria-label',q.q);
 if(reduce){txt.textContent=q.q;st.shown=words.length;window_()}
 else{var per=1000/(R.read_words_per_s||3);(function step(){if(st.phase!=='read')return;st.shown++;txt.textContent=words.slice(0,st.shown).join(' ');if(st.shown>=words.length)window_();else later(step,per)})()}
 app.querySelector('[data-a=buzz]').focus({preventScroll:true});
}
function window_(){
 if(st.phase!=='read')return;st.phase='window';
 var ms=R.buzz_after_read_s*1000;
 app.querySelector('.pb-cur').hidden=true;
 app.querySelector('.pb-state').textContent=T.win;
 app.querySelector('.pb-clock').hidden=false;bar('.pb-clock',ms);
 later(function(){if(st.phase==='window')finish(null,'none')},ms);
}
function buzz(){
 if(st.phase!=='read'&&st.phase!=='window')return;
 st.early=st.phase==='read';st.buzzAt=performance.now()-st.t0;st.phase='answer';clearT();
 var item=round.qs[qi],ms=R.answer_s*1000;
 app.querySelector('.pb-cur').hidden=true;
 var b=app.querySelector('.pb-buzz');b.disabled=true;b.classList.add('hit');
 app.querySelector('.pb-state').textContent=T.ans;
 var o=app.querySelector('.pb-opts');o.hidden=false;o.tabIndex=-1;o.setAttribute('role','group');o.setAttribute('aria-label',T.ans);
 o.innerHTML=item.order.map(function(oi,k){return '<button type="button" class="pb-opt" data-o="'+oi+'"><span class="k" aria-hidden="true">'+String.fromCharCode(65+k)+'</span><span class="t">'+E(item.q.options[oi])+'</span></button>'}).join('');
 o.querySelectorAll('.pb-opt').forEach(function(x){x.addEventListener('click',function(){finish(+x.getAttribute('data-o'),'pick')})});
 var c=app.querySelector('.pb-clock');c.hidden=false;bar('.pb-clock',ms);
 /* focus the group, not an option: a Space key-up after buzzing must not pick answer A */
 o.focus({preventScroll:true});
 later(function(){if(st.phase==='answer')finish(null,'late')},ms);
}
function finish(pick,how){
 if(st.phase==='done')return;clearT();st.phase='done';
 var item=round.qs[qi],q=item.q,ok=pick===q.answer,res=how==='none'?'none':ok?'right':'wrong';
 var p=res==='right'?R.points_correct:res==='wrong'?R.points_wrong:R.points_no_buzz;
 round.score+=p;round.log.push({q:q,pick:pick,res:res,p:p,buzz:st.buzzAt,early:st.early});
 app.querySelector('.pb-txt').textContent=q.q;app.querySelector('.pb-cur').hidden=true;
 app.querySelector('.pb-score b').textContent=num(round.score);
 var bz=app.querySelector('.pb-buzz');bz.hidden=true;app.querySelector('.pb-clock').hidden=true;app.querySelector('.pb-state').hidden=true;
 var o=app.querySelector('.pb-opts');
 if(!o.hidden)o.querySelectorAll('.pb-opt').forEach(function(x){var v=+x.getAttribute('data-o');x.disabled=true;if(v===q.answer)x.classList.add('ok');else if(v===pick)x.classList.add('no')});
 var head=res==='right'?T.right:res==='none'?T.noBuzz:T.wrong,sub=[];
 if(how==='late')sub.push(T.timeUp);if(st.early&&res!=='none')sub.push(T.early);
 var url=PP.url(q.source_url),last=qi===round.qs.length-1;
 var fb=app.querySelector('.pb-fb');fb.hidden=false;fb.className='pb-fb '+res;
 fb.innerHTML='<p class="pb-res" role="status"><b>'+E(head)+'</b> <span class="pb-d">'+E(fmt(T.pts,{p:signed(p)}))+'</span>'+(sub.length?'<span class="pb-sub">'+E(sub.join(' · '))+'</span>':'')+'</p>'+
  '<p class="pb-a"><span class="mono">'+E(T.answer)+'</span> '+E(q.options[q.answer])+'</p>'+
  (q.explain?'<p class="pb-why"><span class="mono">'+E(T.why)+'</span> '+E(q.explain)+'</p>':'')+
  (q.source_name?'<p class="pb-src mono">'+E(T.src)+': '+(url?'<a href="'+E(url)+'" rel="noopener" target="_blank">'+E(q.source_name)+'</a>':E(q.source_name))+PP.confirm(q)+'</p>':'')+
  '<div class="acts"><button type="button" class="btn p" data-a="next">'+E(last?T.seeRes:T.next)+'</button></div>';
 var nx=fb.querySelector('[data-a=next]');nx.addEventListener('click',function(){if(last)results();else{qi++;ask()}});
 nx.focus({preventScroll:true});
 fb.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});
}

/* ---------- results ---------- */
function results(){
 clearT();
 var L=round.log,c={right:0,wrong:0,none:0},by={},bt=L.filter(function(x){return x.buzz!=null});
 L.forEach(function(x){c[x.res]++;var s=x.q.specialty;by[s]=by[s]||{n:0,r:0,p:0};by[s].n++;if(x.res==='right')by[s].r++;by[s].p+=x.p});
 var avg=bt.length?(bt.reduce(function(a,x){return a+x.buzz},0)/bt.length/1000).toFixed(1):'–';
 var prev=store(BEST),best=prev,isNew=L.length&&(prev==null||round.score>prev);if(isNew){best=round.score;store(BEST,best)}
 /* only call it a new best when it beats an earlier round, or is a first round above zero */
 var showNew=isNew&&(prev!=null||round.score>0);
 var rows=ORDER.filter(function(s){return by[s]}).map(function(s){var b=by[s];return '<tr><td>'+E(nm(s))+'</td><td class="n">'+b.n+'</td><td class="n">'+b.r+'</td><td class="n">'+E(signed(b.p))+'</td></tr>'}).join('');
 var rev=L.map(function(x,i){var mark=x.res==='right'?'✓':x.res==='wrong'?'✕':'–';
  return '<li class="'+x.res+'"><span class="pb-m" aria-hidden="true">'+mark+'</span><div><p>'+E(x.q.q)+'</p><p class="pb-rv mono">'+E(T.answer)+': '+E(x.q.options[x.q.answer])+' · '+E(T.you)+': '+E(x.pick!=null?x.q.options[x.pick]:T.noAns)+'</p></div><span class="pb-p mono">'+E(signed(x.p))+'</span></li>'}).join('');
 app.innerHTML='<div class="pb-out"><p class="mono">'+E(T.resK)+'</p><h3 class="pb-big" tabindex="-1">'+E(fmt(T.resH,{s:num(round.score)}))+'</h3>'+
  '<p class="pb-best mono">'+E(showNew?T.newBest:fmt(T.best,{b:best==null?'–':num(best)}))+'</p>'+
  '<div class="pb-stats"><div><span class="mono">'+E(T.nRight)+'</span><b>'+c.right+'</b></div><div><span class="mono">'+E(T.nWrong)+'</span><b>'+c.wrong+'</b></div><div><span class="mono">'+E(T.nMiss)+'</span><b>'+c.none+'</b></div><div><span class="mono">'+E(T.avg)+'</span><b>'+E(avg==='–'?avg:fmt(T.secs,{s:avg}))+'</b></div></div>'+
  (rows?'<h4 class="pb-h4 mono">'+E(T.bySpec)+'</h4><table class="rev stack pb-tbl"><thead><tr><th>'+E(T.thSpec)+'</th><th>'+E(T.thAsked)+'</th><th>'+E(T.thRight)+'</th><th>'+E(T.thPts)+'</th></tr></thead><tbody>'+rows+'</tbody></table>':'')+
  (rev?'<h4 class="pb-h4 mono">'+E(T.review)+'</h4><ol class="pb-rev">'+rev+'</ol>':'')+
  '<div class="acts"><button type="button" class="btn p" data-a="again">'+E(T.again)+'</button><button type="button" class="btn s" data-a="change">'+E(T.change)+'</button></div></div>';
 PP.stackLabels(app);
 app.querySelector('[data-a=again]').addEventListener('click',start);
 app.querySelector('[data-a=change]').addEventListener('click',setup);
 var h=app.querySelector('.pb-big');h.focus({preventScroll:true});app.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
}

/* keyboard: Space/B buzz, 1-4 or A-D answer */
document.addEventListener('keydown',function(e){
 if(!st||!app||e.ctrlKey||e.metaKey||e.altKey)return;
 var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
 if(document.documentElement.classList.contains('srch-on'))return;
 if((st.phase==='read'||st.phase==='window')&&(e.code==='Space'||e.key===' ')){e.preventDefault();buzz();return}
 if(st.phase==='answer'){var k=e.key.toUpperCase(),i='1234'.indexOf(k);if(i<0)i='ABCD'.indexOf(k);
  var b=app.querySelectorAll('.pb-opt')[i];if(b){e.preventDefault();b.click()}}
});

function init(){
 app=document.getElementById('pb-app');if(!app)return;
 var en=window.PP_DATA&&window.PP_DATA['data/petrobowl.json'];
 Promise.all([en?Promise.resolve(en):fetch((document.documentElement.getAttribute('data-root')||'')+'data/petrobowl.json').then(function(r){return r.json()}),
  PP.load('data/petrobowl.json'),PP.load('data/specialties.json').catch(function(){return {}})]).then(function(v){
  R=v[0].rules;((v[2]&&v[2].specialties)||[]).forEach(function(s){NAMES[s.id]=s.name});
  ALL=merge(v[0],v[1]===v[0]?null:v[1]);
  setup();
  PP.sources(document.getElementById('sources-list'),R.facts);
 }).catch(function(e){console.warn(e&&e.message);app.innerHTML='<p class="noscript-note">'+E(T.loadErr)+'</p>'});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
