/* My progress (progress.html and its four language twins).
   Reads what this browser already keeps and shows it on one page: pages read (reader.js, KX), the career quiz,
   the flashcards, the mock exam and PetroBowl. Nothing leaves the browser.
   next() decides what to suggest. It has no page code, so tools/test-progress.js can test it. */
(function(G){
'use strict';
/* What to do next, best first. s = {pages: KX store, quiz: specialty id or null, cards: {n,due}, exam: {open,n}} */
function next(s,KX){
 var o=s.pages,out=[],un=KX.ALL.filter(function(k){return KX.state(o,k)==='new'}),read=KX.count(o);
 var open=KX.ALL.filter(function(k){return KX.state(o,k)==='open'}).sort(function(a,b){
  var x=o.pages[a],y=o.pages[b];return (y.at||'').localeCompare(x.at||'')||KX.part(b,y)-KX.part(a,x)});
 if(s.exam.open)out.push({k:'examgo'});
 if(open[0])out.push({k:'open',id:open[0]});
 if(s.cards.due)out.push({k:'due'});
 if(un.indexOf('what-is.html')>-1)out.push({k:'read',id:'what-is.html'});
 if(!s.quiz)out.push({k:'quiz'});
 else if(un.indexOf('specialties/'+s.quiz+'.html')>-1)out.push({k:'spec',id:'specialties/'+s.quiz+'.html'});
 if(!s.exam.n&&!s.exam.open&&read>=8)out.push({k:'exam'});
 if(!s.cards.n&&read>=3)out.push({k:'cards'});
 un.filter(function(k){return !out.some(function(x){return x.id===k})}).slice(0,3).forEach(function(k){out.push({k:'read',id:k})});
 return out.slice(0,3);
}
/* the specialty the career quiz points to; the same sum as on quiz.html */
var ORDER=['geoscience','reservoir','drilling','completions','production','midstream','hse'];
function quizTop(ans,Q){
 if(!Array.isArray(ans)||ans.length!==Q.length)return null;
 var s={},ok=ans.every(function(a,i){var o=Q[i].options[a];if(!o)return false;for(var k in o.w)s[k]=(s[k]||0)+o.w[k];return true});
 return ok?ORDER.slice().sort(function(a,b){return (s[b]||0)-(s[a]||0)||ORDER.indexOf(a)-ORDER.indexOf(b)})[0]:null;
}
function cards(c,today){
 var n=0,due=0;if(c&&c.v===1&&c.cards)for(var k in c.cards){n++;if(c.cards[k].due<=today)due++}
 return {n:n,due:due};
}
function exam(e,now){
 var c=e&&e.cur,h=(e&&Array.isArray(e.hist)?e.hist:[]).filter(function(x){return x&&x.n>0}).map(function(x){return Math.round(x.k/x.n*100)});
 return {open:!!(c&&c.t0&&!c.done&&(!c.end||c.end>now)),n:h.length,last:h[0],best:h.length?Math.max.apply(null,h):null};
}
/* everything the "Delete my progress" button removes; colours, language and units stay */
var KEYS=['kx-progress-v1','pp-quiz-v1','kx-flashcards-v1','kx-exam-v1','pp-petrobowl-best','pp-petrobowl-extra-best'];
var core={next:next,quizTop:quizTop,cards:cards,exam:exam,KEYS:KEYS};
if(typeof module!=='undefined'&&module.exports)module.exports=core;
if(typeof document==='undefined')return;

var E=PP.esc,L=PP.lang_,ROOT=document.documentElement.getAttribute('data-root')||'',$=function(i){return document.getElementById(i)};
var T=PP.pick({
 en:{next:'What to do next',done:'You have read everything here. Keep the terms fresh with the flashcards, or try a mock exam.',
  a_examgo:'Go on with your mock exam',a_open:'Finish: {x}',a_due:'Review your flashcards for today',a_read:'Read: {x}',a_quiz:'Find the specialty that fits you',a_spec:'Read about your best match: {x}',a_exam:'Try a mock exam',a_cards:'Learn the terms with flashcards',
  sheets:'The guide',spec:'Specialties',lab:'Lessons and 3D',book:'Geology book',of:'{n} of {a}',read:'Read: {x}',part:'started, {p}%',en:'in English',
  quiz:'Career quiz',match:'Best match: {x}',noquiz:'Not taken yet',qgo:'Take the quiz',qsee:'See the result',
  cards:'Flashcards',cn:'Cards started: {n}. To review today: {d}.',nocards:'No cards yet',cgo:'Open the flashcards',
  exam:'Mock exam',en1:'Last: {l}%. Best: {b}%.',noexam:'No exam yet',egoing:'You have an exam in progress.',ego:'Open the mock exam',
  pb:'PetroBowl practice',pn:'Best score: {n}.',px:'Extra practice: {n}.',nopb:'No round yet',pgo:'Open PetroBowl',
  saved:'Pages saved on this device: {n}',size:'about {m} MB',nosave:'This browser cannot save pages for offline use.',
  gone:'Your progress was deleted.',freed:'The saved pages were removed.',blocked:'This browser does not let the site save anything, so your progress cannot be kept. Private windows often do this.'},
 fr:{next:'Que faire maintenant',done:'Vous avez tout lu. Entretenez votre vocabulaire avec les fiches, ou essayez un examen blanc.',
  a_examgo:'Reprendre votre examen blanc',a_open:'Terminer : {x}',a_due:'Réviser vos fiches du jour',a_read:'Lire : {x}',a_quiz:'Trouver la spécialité qui vous correspond',a_spec:'Lire la page de votre spécialité : {x}',a_exam:'Essayer un examen blanc',a_cards:'Apprendre le vocabulaire avec les fiches',
  sheets:'Le guide',spec:'Spécialités',lab:'Leçons et 3D',book:'Livre de géologie',of:'{n} sur {a}',read:'Lu : {x}',part:'commencé, {p} %',en:'en anglais',
  quiz:'Quiz d’orientation',match:'Votre spécialité : {x}',noquiz:'Pas encore fait',qgo:'Faire le quiz',qsee:'Voir le résultat',
  cards:'Fiches de révision',cn:'Fiches commencées : {n}. À réviser aujourd’hui : {d}.',nocards:'Aucune fiche pour l’instant',cgo:'Ouvrir les fiches',
  exam:'Examen blanc',en1:'Dernier : {l} %. Meilleur : {b} %.',noexam:'Aucun examen pour l’instant',egoing:'Vous avez un examen en cours.',ego:'Ouvrir l’examen blanc',
  pb:'Entraînement PetroBowl',pn:'Meilleur score : {n}.',px:'Entraînement supplémentaire : {n}.',nopb:'Aucune partie pour l’instant',pgo:'Ouvrir PetroBowl',
  saved:'Pages enregistrées sur cet appareil : {n}',size:'environ {m} Mo',nosave:'Ce navigateur ne peut pas enregistrer de pages pour une lecture hors ligne.',
  gone:'Votre progression a été effacée.',freed:'Les pages enregistrées ont été supprimées.',blocked:'Ce navigateur empêche le site d’enregistrer quoi que ce soit : votre progression ne peut pas être conservée. C’est souvent le cas en navigation privée.'},
 de:{next:'Wie es weitergeht',done:'Du hast alles gelesen. Halte die Begriffe mit den Lernkarten frisch oder versuche eine Probeklausur.',
  a_examgo:'Probeklausur fortsetzen',a_open:'Zu Ende lesen: {x}',a_due:'Heutige Lernkarten wiederholen',a_read:'Lesen: {x}',a_quiz:'Finde das Fachgebiet, das zu dir passt',a_spec:'Lies über dein Fachgebiet: {x}',a_exam:'Eine Probeklausur versuchen',a_cards:'Begriffe mit Lernkarten lernen',
  sheets:'Der Leitfaden',spec:'Fachgebiete',lab:'Lektionen und 3D',book:'Geologiebuch',of:'{n} von {a}',read:'Gelesen: {x}',part:'angefangen, {p} %',en:'auf Englisch',
  quiz:'Karrierequiz',match:'Passt am besten: {x}',noquiz:'Noch nicht gemacht',qgo:'Quiz machen',qsee:'Ergebnis ansehen',
  cards:'Lernkarten',cn:'Angefangene Karten: {n}. Heute zu wiederholen: {d}.',nocards:'Noch keine Karten',cgo:'Lernkarten öffnen',
  exam:'Probeklausur',en1:'Letzte: {l} %. Beste: {b} %.',noexam:'Noch keine Klausur',egoing:'Du hast eine angefangene Klausur.',ego:'Probeklausur öffnen',
  pb:'PetroBowl-Training',pn:'Bestes Ergebnis: {n}.',px:'Zusatzübung: {n}.',nopb:'Noch keine Runde',pgo:'PetroBowl öffnen',
  saved:'Auf diesem Gerät gespeicherte Seiten: {n}',size:'etwa {m} MB',nosave:'Dieser Browser kann keine Seiten für die Offline-Nutzung speichern.',
  gone:'Dein Fortschritt wurde gelöscht.',freed:'Die gespeicherten Seiten wurden entfernt.',blocked:'Dieser Browser lässt die Website nichts speichern, dein Fortschritt kann also nicht behalten werden. In privaten Fenstern ist das oft so.'},
 es:{next:'Qué hacer ahora',done:'Ya leíste todo. Repasa los términos con las tarjetas o prueba un examen de práctica.',
  a_examgo:'Seguir con tu examen de práctica',a_open:'Terminar: {x}',a_due:'Repasar tus tarjetas de hoy',a_read:'Leer: {x}',a_quiz:'Descubre la especialidad que va contigo',a_spec:'Leer sobre tu especialidad: {x}',a_exam:'Probar un examen de práctica',a_cards:'Aprender los términos con tarjetas',
  sheets:'La guía',spec:'Especialidades',lab:'Lecciones y 3D',book:'Libro de geología',of:'{n} de {a}',read:'Leído: {x}',part:'empezado, {p} %',en:'en inglés',
  quiz:'Cuestionario de carrera',match:'La que mejor encaja: {x}',noquiz:'Aún sin hacer',qgo:'Hacer el cuestionario',qsee:'Ver el resultado',
  cards:'Tarjetas',cn:'Tarjetas empezadas: {n}. Para repasar hoy: {d}.',nocards:'Aún no hay tarjetas',cgo:'Abrir las tarjetas',
  exam:'Examen de práctica',en1:'Último: {l} %. Mejor: {b} %.',noexam:'Aún no hay exámenes',egoing:'Tienes un examen en curso.',ego:'Abrir el examen de práctica',
  pb:'Práctica de PetroBowl',pn:'Mejor puntuación: {n}.',px:'Práctica extra: {n}.',nopb:'Aún no hay rondas',pgo:'Abrir PetroBowl',
  saved:'Páginas guardadas en este dispositivo: {n}',size:'unos {m} MB',nosave:'Este navegador no puede guardar páginas para usarlas sin conexión.',
  gone:'Se borró tu progreso.',freed:'Se quitaron las páginas guardadas.',blocked:'Este navegador no permite que el sitio guarde nada, así que tu progreso no se puede conservar. Suele pasar en las ventanas privadas.'},
 ar:{next:'ماذا تفعل الآن',done:'لقد قرأت كل شيء. راجع المصطلحات بالبطاقات التعليمية أو جرّب امتحانًا تجريبيًا.',
  a_examgo:'أكمل امتحانك التجريبي',a_open:'أكمل قراءة: {x}',a_due:'راجع بطاقات اليوم',a_read:'اقرأ: {x}',a_quiz:'اكتشف التخصص الذي يناسبك',a_spec:'اقرأ عن التخصص الأنسب لك: {x}',a_exam:'جرّب امتحانًا تجريبيًا',a_cards:'تعلّم المصطلحات بالبطاقات التعليمية',
  sheets:'الدليل',spec:'التخصصات',lab:'الدروس والعروض ثلاثية الأبعاد',book:'كتاب الجيولوجيا',of:'{n} من {a}',read:'مقروء: {x}',part:'بدأت، {p}%',en:'بالإنجليزية',
  quiz:'اختبار التخصص',match:'الأنسب لك: {x}',noquiz:'لم تجرّبه بعد',qgo:'ابدأ الاختبار',qsee:'شاهد النتيجة',
  cards:'البطاقات التعليمية',cn:'البطاقات التي بدأتها: {n}. للمراجعة اليوم: {d}.',nocards:'لا توجد بطاقات بعد',cgo:'افتح البطاقات',
  exam:'الامتحان التجريبي',en1:'الأخير: {l}%. الأفضل: {b}%.',noexam:'لا توجد امتحانات بعد',egoing:'لديك امتحان لم يكتمل.',ego:'افتح الامتحان التجريبي',
  pb:'تدريب PetroBowl',pn:'أفضل نتيجة: {n}.',px:'التدريب الإضافي: {n}.',nopb:'لا توجد جولات بعد',pgo:'افتح PetroBowl',
  saved:'الصفحات المحفوظة على هذا الجهاز: {n}',size:'نحو {m} ميغابايت',nosave:'لا يستطيع هذا المتصفح حفظ الصفحات لاستخدامها دون إنترنت.',
  gone:'تم حذف تقدّمك.',freed:'تمت إزالة الصفحات المحفوظة.',blocked:'هذا المتصفح لا يسمح للموقع بحفظ أي شيء، لذلك لا يمكن الاحتفاظ بتقدّمك. يحدث هذا غالبًا في النوافذ الخاصة.'}
});
function fmt(s,o){return s.replace(/\{(\w)\}/g,function(m,k){return o[k]})}
function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}

/* names, and where each page lives in this language: lessons and 3D are in English, the book also in French and Arabic */
var NAME={},LESSON={'shoot':'From reservoir to tanker','logs':'How a well is built','well':'Reading the logs','field':'You make the call'};
function href(k){return /^(lessons|field-lab|journey)\//.test(k)||(/^book\//.test(k)&&(L==='de'||L==='es'))?ROOT+k:k}
function foreign(k){return href(k)!==k&&L!=='en'}
function names(sp,book){
 document.querySelectorAll('nav.top .links a').forEach(function(a){var h=a.getAttribute('href');NAME[h.replace(/^(\.\.\/)+/,'')]=a.textContent.trim()});
 sp.specialties.forEach(function(s){NAME['specialties/'+s.id+'.html']=s.name});
 book.chapters.forEach(function(c){NAME['book/ch'+(c.num<10?'0':'')+c.num+'.html']=c.num+'. '+c.title});
 for(var k in LESSON)NAME['lessons/'+k+'.html']=LESSON[k];
}
function tag(k){return /^(lessons|book)\//.test(k)&&foreign(k)?' lang="en" dir="ltr"':''}
function named(k){return tag(k)?'<bdi'+tag(k)+'>'+E(NAME[k])+'</bdi>':E(NAME[k])}

var S,Q=[];
function load(){
 S={pages:KX.read(),quiz:quizTop(get('pp-quiz-v1'),Q),cards:cards(get('kx-flashcards-v1'),KX.day()),exam:exam(get('kx-exam-v1'),Date.now()),
  pb:get('pp-petrobowl-best'),px:get('pp-petrobowl-extra-best')};
}
var TO={examgo:'exam.html',exam:'exam.html',due:'flashcards.html',cards:'flashcards.html',quiz:'quiz.html#quiz'};
function drawTop(){
 var n=KX.count(S.pages),a=KX.ALL.length,list=next(S,KX);
 document.querySelector('.pg-ground').style.setProperty('--d',n/a);
 $('pg-n').textContent=n;
 $('pg-count').textContent=fmt(T.of,{n:n,a:a});
 $('pg-next').innerHTML='<h2>'+E(T.next)+'</h2>'+(list.length?'<ul>'+list.map(function(x){
  return '<li><a href="'+E(x.id?href(x.id):TO[x.k])+'">'+E(T['a_'+x.k]).replace('{x}',function(){return named(x.id)})+'</a></li>'}).join('')+'</ul>':'<p>'+E(T.done)+'</p>');
}
function status(k){
 var p=S.pages.pages[k];
 return (KX.state(S.pages,k)==='open'?fmt(T.part,{p:KX.part(k,p)}):'');
}
function group(g){return '<b>'+E(fmt(T.of,{n:KX.count(S.pages,KX.LIST[g]),a:KX.LIST[g].length}))+'</b>'}
function drawList(){
 $('pg-list').innerHTML=['sheets','spec','lab','book'].map(function(g){
  return '<section class="pg-'+g+'"><h3>'+E(T[g])+' <span data-g="'+g+'">'+group(g)+'</span></h3><ul>'+KX.LIST[g].map(function(k){
   return '<li><label><input type="checkbox" data-k="'+k+'" aria-label="'+E(fmt(T.read,{x:NAME[k]}))+'"'+(KX.state(S.pages,k)==='done'?' checked':'')+'></label>'+
    '<a href="'+E(href(k))+'">'+named(k)+'</a><small>'+E([foreign(k)?T.en:'',status(k)].filter(Boolean).join(L==='ar'?'، ':', '))+'</small></li>'}).join('')+'</ul></section>'}).join('');
}
function drawScores(){
 var x=S.exam,r=[
  [T.quiz,S.quiz?fmt(T.match,{x:NAME['specialties/'+S.quiz+'.html']}):T.noquiz,'quiz.html#quiz',S.quiz?T.qsee:T.qgo],
  [T.cards,S.cards.n?fmt(T.cn,{n:S.cards.n,d:S.cards.due}):T.nocards,'flashcards.html',T.cgo],
  [T.exam,[x.n?fmt(T.en1,{l:x.last,b:x.best}):'',x.open?T.egoing:''].filter(Boolean).join(' ')||T.noexam,'exam.html',T.ego],
  [T.pb,[typeof S.pb==='number'?fmt(T.pn,{n:S.pb}):'',typeof S.px==='number'?fmt(T.px,{n:S.px}):''].filter(Boolean).join(' ')||T.nopb,'petrobowl.html',T.pgo]];
 $('pg-scores').innerHTML=r.map(function(y){return '<li><h3>'+E(y[0])+'</h3><p>'+E(y[1])+'</p><a href="'+y[2]+'">'+E(y[3])+'</a></li>'}).join('');
}
function drawSaved(){
 var p=$('pg-saved'),b=$('pg-free');
 if(!('caches' in window)||!navigator.serviceWorker){p.textContent=T.nosave;b.hidden=true;return Promise.resolve()}
 return Promise.all([caches.has('kx-pages-1').then(function(h){return h?caches.open('kx-pages-1').then(function(c){return c.keys()}):[]}),
  navigator.storage&&navigator.storage.estimate?navigator.storage.estimate():{}]).then(function(r){
  var n=r[0].filter(function(q){return !/\/stage\.html$/.test(q.url)}).length;
  p.textContent=fmt(T.saved,{n:n})+(n&&r[1].usage?' ('+fmt(T.size,{m:Math.max(1,Math.round(r[1].usage/1e6))})+')':'')+'.';
  b.hidden=!n;
 }).catch(function(){p.textContent=T.nosave;b.hidden=true});
}
function draw(){load();drawTop();drawList();drawScores();drawSaved()}
function say(t){var m=$('pg-msg');m.textContent='';setTimeout(function(){m.textContent=t},60)}

function init(){
 names.apply(null,DATA);
 try{localStorage.setItem('kx-t','1');localStorage.removeItem('kx-t')}catch(e){$('pg-warn').textContent=T.blocked;$('pg-warn').hidden=false}
 draw();
 $('pg-app').hidden=false;
 $('pg-list').addEventListener('change',function(e){
  var k=e.target.getAttribute('data-k'),o=KX.read();if(!k)return;
  if(e.target.checked){var p=o.pages[k]=o.pages[k]||{s:0,p:0};p.done=p.at=KX.day()}else delete o.pages[k];
  KX.write(o);load();drawTop();
  e.target.closest('li').querySelector('small').textContent=foreign(k)?T.en:'';
  var h=e.target.closest('section').querySelector('[data-g]');h.innerHTML=group(h.getAttribute('data-g'));
 });
 var conf=$('pg-conf'),del=$('pg-del');
 function ask(on){conf.hidden=!on;del.setAttribute('aria-expanded',on?'true':'false')}
 del.addEventListener('click',function(){ask(conf.hidden);if(!conf.hidden)$('pg-keep').focus()});
 $('pg-keep').addEventListener('click',function(){ask(false);del.focus()});
 $('pg-yes').addEventListener('click',function(){
  KEYS.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});
  ask(false);draw();del.focus();say(T.gone);
 });
 $('pg-free').addEventListener('click',function(){
  Promise.all(['kx-pages-1','kx-files-1'].map(function(n){return caches.delete(n)})).then(drawSaved).then(function(){del.focus();say(T.freed)});
 });
 addEventListener('storage',draw);
 addEventListener('pageshow',function(e){if(e.persisted)draw()});
}
/* reader.js arrives after this file: wait for it and for the names */
var DATA;
document.addEventListener('DOMContentLoaded',function(){
 var kx=new Promise(function(ok,no){(function w(n){if(G.KX&&KX.read)ok();else if(n>400)no(new Error('reader.js did not load'));else setTimeout(w,25,n+1)})(0)});
 Promise.all([PP.load('data/specialties.json'),PP.load('data/book.json'),PP.load('data/quiz.json'),kx]).then(function(d){DATA=d;Q=d[2].questions;init()})
  .catch(function(e){console.warn(e&&e.message);var w=$('pg-warn');w.textContent=PP.t.loadFail;w.hidden=false});
});
})(typeof window!=='undefined'?window:this);
