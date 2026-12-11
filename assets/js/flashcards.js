/* Sheet 11.1 · Glossary flashcards.
   Every glossary term becomes a card. Cards are studied with spaced repetition: each right answer sends a card
   one casing string deeper (levels 0 to 6, named after the homepage well) and it comes back after a longer wait.
   Progress lives in this browser only: localStorage['kx-flashcards-v1'], keyed by the glossary anchor (term id).
   The scheduling rules are plain functions in FC.core, with no page code, so they can be tested on their own.
   On glossary pages this file only fills the "Due today · New today" line under the flashcards button. */
(function(G){
'use strict';

/* ---------- scheduling core (no DOM) ---------- */
var INT=[0,1,3,7,16,35,90];                 /* wait in days for each level */
var NEW_PER_DAY=10,MORE=10,REQUEUE=4,KEY='kx-flashcards-v1';
var SP=['geoscience','reservoir','drilling','completions','production','midstream','hse','general'];

function pad(n){return (n<10?'0':'')+n}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addDays(s,n){var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);d.setDate(d.getDate()+n);return ymd(d)}
function fresh(){return {v:1,cards:{},newDay:{date:'',count:0,extra:0}}}
function copy(o){return JSON.parse(JSON.stringify(o))}
/* A stored value is used only when it is version 1 and well formed; anything else starts fresh. */
function parse(raw){
 try{var o=JSON.parse(raw);if(o&&o.v===1&&o.cards&&typeof o.cards==='object'){
  if(!o.newDay||typeof o.newDay!=='object')o.newDay={date:'',count:0,extra:0};delete o.lang;return o}}catch(e){}
 return fresh();
}
/* New cards still allowed today: 10, plus 10 per "Learn 10 more", minus the new cards already rated today. */
function newLeft(store,today){
 var nd=store.newDay||{},same=nd.date===today;
 return Math.max(0,NEW_PER_DAY+(same?nd.extra||0:0)-(same?nd.count||0:0));
}
/* Where a rating sends a card. p is the stored progress, or null for a new card. days 0 = later today. */
function nextStep(p,r){
 var l=p?p.l:0,l2;
 if(r==='again')return {l:0,days:0};
 if(r==='hard'){if(l===0)return {l:0,days:0};l2=Math.max(1,l);return {l:l2,days:Math.max(1,Math.round(INT[l2]/2))}}
 if(r==='good'){l2=Math.min(6,l+1);return {l:l2,days:INT[l2]}}
 l2=Math.min(6,l+2);return {l:l2,days:INT[l2]};
}
/* Rate one card. Returns a new store plus what the session needs: requeue (show again 4 cards later) and missed. */
function rate(store,id,r,today){
 var s=copy(store),p=s.cards[id],wasNew=!p;
 if(!p)p={l:0,n:0,lapses:0};
 var nx=nextStep(wasNew?null:p,r);
 p.l=nx.l;p.due=addDays(today,nx.days);p.n=(p.n||0)+1;p.last=today;p.lapses=p.lapses||0;
 if(r==='again')p.lapses++;
 s.cards[id]=p;
 if(wasNew){if(!s.newDay||s.newDay.date!==today)s.newDay={date:today,count:0,extra:0};s.newDay.count++}
 return {store:s,requeue:nx.days===0,missed:r==='again',step:nx};
}
/* "Learn 10 more": raise today's new-card limit by 10. */
function more(store,today){
 var s=copy(store);
 if(!s.newDay||s.newDay.date!==today)s.newDay={date:today,count:0,extra:0};
 s.newDay.extra=(s.newDay.extra||0)+MORE;return s;
}
function deckCards(cards,d){return cards.filter(function(c){return d==='all'||c.sp===d})}
/* Counts for a deck. Stored ids that are no longer in the glossary are never counted. */
function stats(cards,store,today){
 var r={due:0,newc:0,lv:[0,0,0,0,0,0,0],mast:0,prog:0};
 cards.forEach(function(c){
  var p=store.cards[c.id];
  if(!p){r.newc++;r.lv[0]++;return}
  r.lv[p.l]++;
  if(p.l===6)r.mast++;else r.prog++;
  if(p.due<=today)r.due++;
 });
 r.newToday=Math.min(r.newc,newLeft(store,today));
 return r;
}
/* Study order: due cards first (oldest due first, then A to Z), then new cards up to today's limit.
   In the All terms deck new cards take turns by specialty, in site order, each specialty A to Z. */
function queue(cards,d,store,today){
 var cs=deckCards(cards,d),due=[],nw=[];
 cs.forEach(function(c){var p=store.cards[c.id];if(!p)nw.push(c);else if(p.due<=today)due.push({c:c,due:p.due})});
 due.sort(function(a,b){return a.due<b.due?-1:a.due>b.due?1:a.c.n-b.c.n});
 nw.sort(function(a,b){return a.n-b.n});
 if(d==='all'){
  var groups=SP.map(function(sp){return nw.filter(function(c){return c.sp===sp})}),mixed=[],go=true;
  for(var i=0;go;i++){go=false;groups.forEach(function(g){if(i<g.length){mixed.push(g[i]);go=true}})}
  nw=mixed;
 }
 return due.map(function(x){return x.c.id}).concat(nw.slice(0,newLeft(store,today)).map(function(c){return c.id}));
}
/* Put a card back into the session queue 4 cards after the current one. */
function requeue(q,idx,id){var o=q.slice();o.splice(Math.min(o.length,idx+REQUEUE),0,id);return o}
/* The soonest review after today in a deck, and how many cards share it. */
function nextReview(cards,store,today){
 var best=null,n=0;
 cards.forEach(function(c){var p=store.cards[c.id];if(!p||p.due<=today)return;
  if(!best||p.due<best){best=p.due;n=1}else if(p.due===best)n++});
 return {date:best,count:n};
}
var core={INT:INT,NEW_PER_DAY:NEW_PER_DAY,KEY:KEY,SP:SP,ymd:ymd,addDays:addDays,fresh:fresh,parse:parse,newLeft:newLeft,
 nextStep:nextStep,rate:rate,more:more,deckCards:deckCards,stats:stats,queue:queue,requeue:requeue,nextReview:nextReview};
if(typeof module!=='undefined'&&module.exports)module.exports=core;
if(typeof document==='undefined'||!G.PP)return;

/* ---------- page ---------- */
var PP=G.PP,FC=G.FC=G.FC||{};FC.core=core;
var LANG=PP.lang_;
/* Casing sizes (30″, 13⅜″ …) are kept left to right inside Arabic text with an LTR isolate. */
function iso(x){return LANG!=='ar'?String(x):String(x).replace(/(\d+[⅜⅝]?″)/g,'⁦$1⁩')}
function arCards(n){if(n===1)return 'بطاقة واحدة';if(n===2)return 'بطاقتان';if(n>=3&&n<=10)return n+' بطاقات';return n+' بطاقة'}
function arDays(n){if(n===1)return 'يوم واحد';if(n===2)return 'يومان';if(n>=3&&n<=10)return n+' أيام';return n+' يوماً'}
var LOC={en:'en-GB',fr:'fr-FR',de:'de-DE',es:'es-419',ar:'ar-u-nu-latn'};
/* Level colours, surface to pay zone */
var LCOL=['var(--edge)','light-dark(#c3c7f4,#2a2f6e)','light-dark(#949bee,#3c44a8)','light-dark(#5a62e3,#5a62e3)','light-dark(#2f3bff,#7c82ff)','light-dark(#0007cb,#b9bdff)','#ff5600'];

/* All text that this page puts on screen, one set per language. */
var STR = {
 en:{cards:function(n){return n===1?'1 card':n+' cards';},scaleV:'NTS · A',cleared:'Progress cleared.',glossBtn:'Study with flashcards',crumbG:'Glossary',crumbF:'Flashcards',sheet:'Sheet 11.1 · Flashcards',
  h1:'Learn the glossary a few cards a day.',h1p:'Each card goes deeper as you remember it.',
  intro:'Pick a deck, say what a term means, then turn the card. Cards you know come back less often. Cards you miss come back soon.',
  sDue:'Due today',sNew:'New today',sProg:'In progress',sMast:'Mastered',
  wellTitle:'Depth of each card',wellNote:'A right answer sends a card down one casing string. At the pay zone it is mastered.',
  lv:['Surface · new','30″ conductor','20″ surface casing','13⅜″ intermediate','9⅝″ production casing','7″ liner','Pay zone · mastered'],
  today:'today',every:function(n){return n===1?'back in 1 day':'back in '+n+' days';},days:function(n){return n===1?'1 day':n+' days';},
  againInt:'Later today',
  decks:'Decks',all:'All terms',tot:function(t){return t+' terms in the glossary';},due:'Due',newW:'New',study:'Study',
  foot:'No account needed. Your progress is saved in this browser only, so another device starts fresh.',
  reset:'Reset progress',confirm:'Clear progress on every card? This can’t be undone.',clear:'Clear progress',keep:'Keep it',
  storageOff:'This browser isn’t saving progress, so it resets when you close the page.',
  tbProject:'Project',tbSheet:'Sheet',tbSheetV:'11.1 of 14',tbTitle:'Title',tbScale:'Scale / Rev',
  of:function(i,n){return 'Card '+i+' of '+n;},card:'Card',
  prompt:'What does it mean? Say it out loud, then turn the card.',show:'Show answer',ask:'How well did you know it?',
  r:['Again','Hard','Good','Easy'],see:'See also',
  tbCard:'Card No.',tbSpec:'Specialty',tbDepth:'Depth',tbNext:'Next review',newCard:'New card',
  keys:'Keys: Space turns the card, 1 to 4 rate it',
  doneH:'That’s the deck for today.',doneP:'Come back when cards are due.',dRev:'Reviewed',dMiss:'Missed',
  backDecks:'Back to decks',more:'Learn 10 more new cards',openG:'Open the glossary',
  emptyH:function(d){return 'Nothing due in '+d+'.';},
  emptyNext:function(dt){return 'Next review: '+dt+'. Come back then, or pick another deck.';},
  emptyNew:'Today’s 10 new cards are done. More open tomorrow, or learn 10 more now.',
  emptyAll:'Every card in this deck is mastered for now.',
  segLabel:function(a){return 'By depth: '+a;},
  spec:{geoscience:'Geoscience',reservoir:'Reservoir',drilling:'Drilling',completions:'Completions',production:'Production',midstream:'Midstream',hse:'HSE',general:'General'}},
 fr:{cards:function(n){return n===1?'1 carte':n+' cartes';},scaleV:'NTS · A',cleared:'Progression effacée.',glossBtn:'Réviser avec les fiches',crumbG:'Glossaire',crumbF:'Fiches de révision',sheet:'Planche 11.1 · Fiches de révision',
  h1:'Apprenez le glossaire, quelques cartes par jour.',h1p:'Chaque carte descend plus profondément à mesure que vous la retenez.',
  intro:'Choisissez un paquet, dites ce que signifie le terme, puis retournez la carte. Les cartes que vous connaissez reviennent moins souvent, celles que vous ratez reviennent vite.',
  sDue:'À revoir aujourd’hui',sNew:'Nouvelles aujourd’hui',sProg:'En cours',sMast:'Maîtrisées',
  wellTitle:'Profondeur de chaque carte',wellNote:'Une bonne réponse fait descendre la carte d’un tubage. À la zone productrice, elle est maîtrisée.',
  lv:['Surface · nouvelle','Conducteur 30″','Tubage de surface 20″','Tubage intermédiaire 13⅜″','Tubage de production 9⅝″','Liner 7″ (colonne perdue)','Zone productrice · maîtrisée'],
  today:'aujourd’hui',every:function(n){return n===1?'retour dans 1 jour':'retour dans '+n+' jours';},days:function(n){return n===1?'1 jour':n+' jours';},
  againInt:'Plus tard aujourd\u2019hui',
  decks:'Paquets',all:'Tous les termes',tot:function(t){return t+' termes dans le glossaire';},due:'À revoir',newW:'Nouvelles',study:'Réviser',
  foot:'Aucun compte. Votre progression est enregistrée dans ce navigateur seulement : un autre appareil repart de zéro.',
  reset:'Effacer la progression',confirm:'Effacer la progression de toutes les cartes ? Impossible d’annuler.',clear:'Effacer',keep:'Annuler',
  storageOff:'Ce navigateur n’enregistre pas la progression : elle s’efface à la fermeture de la page.',
  tbProject:'Projet',tbSheet:'Planche',tbSheetV:'11.1 sur 14',tbTitle:'Titre',tbScale:'Échelle / Rév.',
  of:function(i,n){return 'Carte '+i+' sur '+n;},card:'Carte',
  prompt:'Que signifie ce terme ? Dites-le à voix haute, puis retournez la carte.',show:'Voir la réponse',ask:'La connaissiez-vous bien ?',
  r:['Encore','Difficile','Correct','Facile'],see:'Voir aussi',
  tbCard:'N° de carte',tbSpec:'Spécialité',tbDepth:'Profondeur',tbNext:'Prochaine révision',newCard:'Nouvelle carte',
  keys:'Clavier : Espace pour retourner la carte, 1 à 4 pour noter',
  doneH:'Ce paquet est terminé pour aujourd’hui.',doneP:'Revenez quand des cartes seront à revoir.',dRev:'Révisées',dMiss:'Ratées',
  backDecks:'Retour aux paquets',more:'Apprendre 10 cartes de plus',openG:'Ouvrir le glossaire',
  emptyH:function(d){return 'Rien à revoir dans « '+d+' ».';},
  emptyNext:function(dt){return 'Prochaine révision : '+dt+'. Revenez à ce moment-là ou choisissez un autre paquet.';},
  emptyNew:'Les 10 nouvelles cartes du jour sont faites. D’autres arrivent demain, ou apprenez-en 10 de plus maintenant.',
  emptyAll:'Toutes les cartes de ce paquet sont maîtrisées pour l’instant.',
  segLabel:function(a){return 'Par profondeur : '+a;},
  spec:{geoscience:'Géosciences',reservoir:'Réservoir',drilling:'Forage',completions:'Complétion',production:'Production',midstream:'Midstream',hse:'HSE',general:'Général'}},
 de:{cards:function(n){return n===1?'1 Karte':n+' Karten';},scaleV:'NTS · A',cleared:'Fortschritt gelöscht.',glossBtn:'Mit Lernkarten üben',crumbG:'Glossar',crumbF:'Lernkarten',sheet:'Blatt 11.1 · Lernkarten',
  h1:'Lerne das Glossar, ein paar Karten am Tag.',h1p:'Jede Karte wandert tiefer, je besser du sie dir merkst.',
  intro:'Wähle einen Stapel, sag, was der Begriff bedeutet, und dreh die Karte um. Karten, die du kennst, kommen seltener wieder. Karten, die du nicht wusstest, kommen bald zurück.',
  sDue:'Heute fällig',sNew:'Heute neu',sProg:'In Arbeit',sMast:'Gemeistert',
  wellTitle:'Tiefe jeder Karte',wellNote:'Mit jeder richtigen Antwort rutscht die Karte eine Rohrtour tiefer. In der Produktionszone gilt sie als gemeistert.',
  lv:['Oberfläche · neu','Standrohr 30″','Ankerrohrtour 20″','Zwischenrohrtour 13⅜″','Förderrohrtour 9⅝″','Liner 7″','Produktionszone · gemeistert'],
  today:'heute',every:function(n){return n===1?'wieder in 1 Tag':'wieder in '+n+' Tagen';},days:function(n){return n===1?'1 Tag':n+' Tage';},
  againInt:'Später heute',
  decks:'Stapel',all:'Alle Begriffe',tot:function(t){return t+' Begriffe im Glossar';},due:'Fällig',newW:'Neu',study:'Lernen',
  foot:'Kein Konto nötig. Dein Fortschritt wird nur in diesem Browser gespeichert, auf einem anderen Gerät fängst du neu an.',
  reset:'Fortschritt löschen',confirm:'Fortschritt aller Karten löschen? Das lässt sich nicht rückgängig machen.',clear:'Löschen',keep:'Abbrechen',
  storageOff:'Dieser Browser speichert deinen Fortschritt nicht. Er geht verloren, wenn du die Seite schließt.',
  tbProject:'Projekt',tbSheet:'Blatt',tbSheetV:'11.1 von 14',tbTitle:'Titel',tbScale:'Maßstab / Rev',
  of:function(i,n){return 'Karte '+i+' von '+n;},card:'Karte',
  prompt:'Was bedeutet der Begriff? Sag es laut, dann dreh die Karte um.',show:'Antwort zeigen',ask:'Wie gut wusstest du es?',
  r:['Nochmal','Schwer','Gut','Leicht'],see:'Siehe auch',
  tbCard:'Karten-Nr.',tbSpec:'Fachgebiet',tbDepth:'Tiefe',tbNext:'Nächste Wiederholung',newCard:'Neue Karte',
  keys:'Tastatur: Leertaste dreht die Karte um, 1 bis 4 zum Bewerten',
  doneH:'Der Stapel ist für heute geschafft.',doneP:'Komm wieder, wenn Karten fällig sind.',dRev:'Wiederholt',dMiss:'Nicht gewusst',
  backDecks:'Zurück zu den Stapeln',more:'10 weitere neue Karten lernen',openG:'Glossar öffnen',
  emptyH:function(d){return 'In „'+d+'“ ist nichts fällig.';},
  emptyNext:function(dt){return 'Nächste Wiederholung: '+dt+'. Komm dann wieder oder nimm einen anderen Stapel.';},
  emptyNew:'Die 10 neuen Karten für heute sind geschafft. Morgen gibt es mehr, oder lerne jetzt 10 weitere.',
  emptyAll:'Alle Karten in diesem Stapel sind vorerst gemeistert.',
  segLabel:function(a){return 'Nach Tiefe: '+a;},
  spec:{geoscience:'Geowissenschaften',reservoir:'Lagerstätte',drilling:'Bohren',completions:'Komplettierung',production:'Produktion',midstream:'Midstream',hse:'HSE',general:'Allgemein'}},
 es:{cards:function(n){return n===1?'1 tarjeta':n+' tarjetas';},scaleV:'S/E · A',cleared:'Progreso borrado.',glossBtn:'Estudiar con tarjetas',crumbG:'Glosario',crumbF:'Tarjetas',sheet:'Lámina 11.1 · Tarjetas',
  h1:'Aprende el glosario con unas pocas tarjetas al día.',h1p:'Cada tarjeta baja más hondo a medida que la recuerdas.',
  intro:'Elige un mazo, di qué significa el término y da la vuelta a la tarjeta. Las que sabes vuelven con menos frecuencia. Las que fallas vuelven pronto.',
  sDue:'Pendientes hoy',sNew:'Nuevas hoy',sProg:'En curso',sMast:'Dominadas',
  wellTitle:'Profundidad de cada tarjeta',wellNote:'Cada acierto baja la tarjeta un revestimiento. En la zona productora, está dominada.',
  lv:['Superficie · nueva','Conductor de 30″','Revestimiento superficial de 20″','Revestimiento intermedio de 13⅜″','Revestimiento de producción de 9⅝″','Liner de 7″','Zona productora · dominada'],
  today:'hoy',every:function(n){return n===1?'vuelve en 1 día':'vuelve en '+n+' días';},days:function(n){return n===1?'1 día':n+' días';},
  againInt:'Más tarde hoy',
  decks:'Mazos',all:'Todos los términos',tot:function(t){return t+' términos en el glosario';},due:'Pendientes',newW:'Nuevas',study:'Estudiar',
  foot:'No necesitas cuenta. Tu progreso se guarda solo en este navegador, así que otro dispositivo empieza de cero.',
  reset:'Borrar el progreso',confirm:'¿Borrar el progreso de todas las tarjetas? No se puede deshacer.',clear:'Borrar',keep:'Cancelar',
  storageOff:'Este navegador no guarda el progreso, así que se pierde al cerrar la página.',
  tbProject:'Proyecto',tbSheet:'Lámina',tbSheetV:'11.1 de 14',tbTitle:'Título',tbScale:'Escala / Rev',
  of:function(i,n){return 'Tarjeta '+i+' de '+n;},card:'Tarjeta',
  prompt:'¿Qué significa? Dilo en voz alta y luego da la vuelta a la tarjeta.',show:'Ver respuesta',ask:'¿Qué tan bien la sabías?',
  r:['Otra vez','Difícil','Bien','Fácil'],see:'Véase también',
  tbCard:'N.º de tarjeta',tbSpec:'Especialidad',tbDepth:'Profundidad',tbNext:'Próximo repaso',newCard:'Tarjeta nueva',
  keys:'Teclado: Espacio para dar la vuelta, del 1 al 4 para valorar',
  doneH:'Mazo terminado por hoy.',doneP:'Vuelve cuando haya tarjetas pendientes.',dRev:'Repasadas',dMiss:'Falladas',
  backDecks:'Volver a los mazos',more:'Aprender 10 tarjetas nuevas más',openG:'Abrir el glosario',
  emptyH:function(d){return 'No hay nada pendiente en «'+d+'».';},
  emptyNext:function(dt){return 'Próximo repaso: '+dt+'. Vuelve entonces o elige otro mazo.';},
  emptyNew:'Ya hiciste las 10 tarjetas nuevas de hoy. Mañana hay más, o aprende 10 más ahora.',
  emptyAll:'Por ahora dominas todas las tarjetas de este mazo.',
  segLabel:function(a){return 'Por profundidad: '+a;},
  spec:{geoscience:'Geociencias',reservoir:'Yacimientos',drilling:'Perforación',completions:'Terminación',production:'Producción',midstream:'Midstream',hse:'HSE',general:'General'}},
 ar:{cards:arCards,scaleV:'بلا مقياس · A',cleared:'تم مسح التقدّم.',glossBtn:'ادرس بالبطاقات التعليمية',crumbG:'المسرد',crumbF:'البطاقات التعليمية',sheet:'اللوحة 11.1 · البطاقات التعليمية',
  h1:'تعلّم المسرد ببضع بطاقات كل يوم.',h1p:'كلما تذكّرت البطاقة نزلت أعمق في البئر.',
  intro:'اختر مجموعة، وقل معنى المصطلح، ثم اقلب البطاقة. البطاقات التي تعرفها تعود على فترات أطول، والتي تخطئ فيها تعود قريباً.',
  sDue:'للمراجعة اليوم',sNew:'جديدة اليوم',sProg:'قيد التعلّم',sMast:'متقنة',
  wellTitle:'عمق كل بطاقة',wellNote:'كل إجابة صحيحة تُنزل البطاقة سلسلةَ تغليف واحدة إلى الأسفل. وعند المنطقة المنتجة تصبح متقنة.',
  lv:['السطح · جديدة','الأنبوب التوجيهي 30″','أنابيب التغليف السطحية 20″','أنابيب التغليف الوسيطة 13⅜″','أنابيب تغليف الإنتاج 9⅝″','البطانة 7″','المنطقة المنتجة · متقنة'],
  today:'اليوم',every:function(n){return 'تعود بعد '+arDays(n);},days:arDays,
  againInt:'لاحقاً اليوم',
  decks:'المجموعات',all:'كل المصطلحات',tot:function(t){return 'في المسرد: '+t;},due:'للمراجعة',newW:'جديدة',study:'ادرس',
  foot:'لا حاجة إلى حساب. يُحفظ تقدّمك في هذا المتصفح فقط، فيبدأ أي جهاز آخر من الصفر.',
  reset:'مسح التقدّم',confirm:'مسح التقدّم في كل البطاقات؟ لا يمكن التراجع عن ذلك.',clear:'مسح',keep:'إلغاء',
  storageOff:'هذا المتصفح لا يحفظ التقدّم، فيضيع عند إغلاق الصفحة.',
  tbProject:'المشروع',tbSheet:'اللوحة',tbSheetV:'11.1 من 14',tbTitle:'العنوان',tbScale:'المقياس / المراجعة',
  of:function(i,n){return 'البطاقة '+i+' من '+n;},card:'بطاقة',
  prompt:'ما معناه؟ قله بصوت عالٍ، ثم اقلب البطاقة.',show:'اعرض الإجابة',ask:'ما مدى معرفتك بها؟',
  r:['مرة أخرى','صعب','جيد','سهل'],see:'انظر أيضاً',
  tbCard:'رقم البطاقة',tbSpec:'التخصص',tbDepth:'العمق',tbNext:'المراجعة التالية',newCard:'بطاقة جديدة',
  keys:'مفتاح المسافة يقلب البطاقة، والأرقام من 1 إلى 4 للتقييم',
  doneH:'انتهت المجموعة لهذا اليوم.',doneP:'عُد عندما يحين موعد مراجعة البطاقات.',dRev:'تمت مراجعتها',dMiss:'أخطأت فيها',
  backDecks:'العودة إلى المجموعات',more:'تعلّم 10 بطاقات جديدة أخرى',openG:'افتح المسرد',
  emptyH:function(d){return 'لا بطاقات للمراجعة في «'+d+'».';},
  emptyNext:function(dt){return 'المراجعة التالية: '+dt+'. عُد حينها أو اختر مجموعة أخرى.';},
  emptyNew:'أنهيت البطاقات الجديدة العشر لهذا اليوم. المزيد غداً، أو تعلّم 10 أخرى الآن.',
  emptyAll:'أتقنت كل بطاقات هذه المجموعة في الوقت الحالي.',
  segLabel:function(a){return 'حسب العمق: '+a;},
  spec:{geoscience:'علوم الأرض',reservoir:'المكامن',drilling:'الحفر',completions:'إكمال الآبار',production:'الإنتاج',midstream:'القطاع الأوسط',hse:'الصحة والسلامة والبيئة',general:'عام'}}
};

var T=PP.pick(STR),ESC=PP.esc;
function $(id){return document.getElementById(id)}
function today(){return ymd(new Date())}
function num(n){return '00'.concat(n).slice(-3)}
function specName(k){return T.spec[k]||k}
function fmtDate(s){
 if(!s)return T.newCard;
 if(s<=today())return T.today;
 var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);
 try{return new Intl.DateTimeFormat(LOC[LANG]||'en-GB',{weekday:'short',day:'numeric',month:'short'}).format(d)}catch(e){return s}
}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}

/* Cards from the glossary data of this page's language. The English term stays in `term`; a translation sits under its language code. */
function buildCards(d){
 var terms=(d&&d.terms)||[],by={};
 terms.forEach(function(t){by[slug(t.term)]=t});
 return terms.map(function(t,i){
  var name=(LANG!=='en'&&t[LANG])||t.term;
  return {id:slug(t.term),n:i+1,sp:t.specialty,ab:t.abbr||'',term:name,en:t.term,def:t.def,
   see:(t.see||[]).map(function(x){var o=by[slug(x)];return o?{id:slug(x),name:(LANG!=='en'&&o[LANG])||o.term}:null}).filter(Boolean)};
 });
}

/* ---------- storage ---------- */
var storageOff=false,mem=null;
function loadStore(){
 if(mem)return copy(mem);
 var raw=null;try{raw=G.localStorage.getItem(KEY)}catch(e){storageOff=true}
 return parse(raw);
}
function save(s){
 mem=copy(s);
 try{G.localStorage.setItem(KEY,JSON.stringify(s))}catch(e){storageOff=true;showWarn()}
}
function storageWorks(){try{G.localStorage.setItem(KEY+'-t','1');G.localStorage.removeItem(KEY+'-t');return true}catch(e){return false}}
function showWarn(){var w=$('fc-warn');if(w&&storageOff){w.textContent=T.storageOff;w.hidden=false}}

/* ---------- glossary page: the line under "Study with flashcards" ---------- */
function glossaryCount(el,cards){
 var st=stats(cards,loadStore(),today());
 el.innerHTML=ESC(T.sDue)+(LANG==='fr'?' : ':': ')+'<b>'+st.due+'</b> · '+ESC(T.sNew)+(LANG==='fr'?' : ':': ')+'<b>'+st.newToday+'</b>';
 el.hidden=false;
}

/* ---------- flashcards page ---------- */
var CARDS=[],BY={},S={screen:'decks',deck:'all',q:[],idx:0,flipped:false,sess:null};

function show(name){
 S.screen=name;
 $('fc-decks').hidden=name!=='decks';$('fc-study').hidden=name!=='study';$('fc-end').hidden=name!=='done'&&name!=='empty';
}
function focus(id){var el=$(id);if(el){try{el.focus({preventScroll:true})}catch(e){el.focus()}}}
/* A new screen starts at the top of the flashcards area, below the site menu */
function toTop(){var a=$('fc-app');if(a&&a.getBoundingClientRect().top<0)a.scrollIntoView({block:'start'})}

function wellSvg(){
 var mk=[[122,12,0],[18,62,1],[122,112,2],[18,172,3],[122,236,4],[18,250,5],[122,273,6]];
 return '<svg class="fc-well" viewBox="0 0 140 330" aria-hidden="true" focusable="false">'+
  '<rect x="0" y="0" width="140" height="330" style="fill:var(--bg)"/>'+
  '<path d="M0 22 H140" style="stroke:var(--ink)" stroke-width="1.5"/>'+
  '<path d="M4 22 l8 -8 M16 22 l8 -8 M100 22 l8 -8 M112 22 l8 -8 M124 22 l8 -8" style="stroke:var(--ink)" stroke-width="1"/>'+
  '<rect x="0" y="262" width="140" height="22" style="fill:var(--pay)"/>'+
  '<path d="M0 262 H140 M0 284 H140" style="stroke:var(--orange)" stroke-width="1.2" stroke-dasharray="4 3"/>'+
  '<rect x="36" y="22" width="68" height="40" style="fill:var(--chalk)"/>'+
  '<g style="stroke:var(--ink)"><path d="M36 22 V62 M104 22 V62" stroke-width="2.4"/><path d="M42 22 V112 M98 22 V112" stroke-width="2"/><path d="M48 22 V172 M92 22 V172" stroke-width="1.8"/><path d="M54 22 V246 M86 22 V246" stroke-width="1.6"/></g>'+
  '<g style="fill:var(--ink)"><path d="M36 62 l-5 0 l5 -6 Z M104 62 l5 0 l-5 -6 Z"/><path d="M42 112 l-5 0 l5 -6 Z M98 112 l5 0 l-5 -6 Z"/><path d="M48 172 l-5 0 l5 -6 Z M92 172 l5 0 l-5 -6 Z"/><path d="M54 246 l-5 0 l5 -6 Z M86 246 l5 0 l-5 -6 Z"/></g>'+
  '<path d="M59 232 V306 M81 232 V306" style="stroke:var(--blue)" stroke-width="1.6"/>'+
  '<path d="M59 306 l-4 0 l4 -5 Z M81 306 l4 0 l-4 -5 Z" style="fill:var(--blue)"/>'+
  '<path d="M57 232 l4 -4 M83 232 l-4 -4" style="stroke:var(--blue)" stroke-width="1.2"/>'+
  '<path d="M62 266 h-10 M62 272 h-10 M62 278 h-10 M78 266 h10 M78 272 h10 M78 278 h10" style="stroke:var(--orange)" stroke-width="1.6"/>'+
  '<path d="M70 300 C70 300 64 308 64 312 A6 6 0 0 0 76 312 C76 308 70 300 70 300 Z" style="fill:var(--orange)"/>'+
  '<g font-family="IBM Plex Mono,monospace" font-size="10" font-weight="500">'+mk.map(function(m){
   return '<circle cx="'+m[0]+'" cy="'+m[1]+'" r="8" style="fill:'+(m[2]===6?'var(--orange)':'var(--bg)')+';stroke:var(--ink)"/><text x="'+m[0]+'" y="'+(m[1]+3.5)+'" text-anchor="middle" style="fill:'+(m[2]===6?'#111':'var(--ink)')+'">'+m[2]+'</text>'}).join('')+
  '</g></svg>';
}

function renderDecks(){
 var st=loadStore(),td=today(),g=stats(CARDS,st,td);
 $('fc-stats').innerHTML=[[T.sDue,g.due],[T.sNew,g.newToday],[T.sProg,g.prog],[T.sMast,g.mast]].map(function(x){
  return '<div><span>'+ESC(x[0])+'</span><b dir="ltr">'+x[1]+'</b></div>'}).join('');
 if(!$('fc-fig').firstChild||$('fc-fig').getAttribute('data-n')!==g.lv.join(',')){
  $('fc-fig').setAttribute('data-n',g.lv.join(','));
  $('fc-fig').innerHTML=wellSvg()+'<figcaption><h2 class="mono">'+ESC(T.wellTitle)+'</h2><ul class="fc-leg">'+
   T.lv.map(function(name,i){return '<li><span class="no" dir="ltr">'+i+'</span><span class="sw" style="background:'+LCOL[i]+'"></span><span class="nm">'+ESC(iso(name))+
    '<small>'+ESC(i===0?T.today:T.every(INT[i]))+'</small></span><span class="ct" dir="ltr">'+g.lv[i]+'</span></li>'}).join('')+
   '</ul><p class="fc-fignote">'+ESC(T.wellNote)+'</p></figcaption>';
 }
 $('fc-list').innerHTML=['all'].concat(SP).map(function(d){
  var cs=deckCards(CARDS,d),s=stats(cs,st,td),name=d==='all'?T.all:specName(d);
  var segs=s.lv.map(function(c,i){return c?'<i style="flex:'+c+' 0 0;background:'+LCOL[i]+'"></i>':''}).join('');
  var lab=T.segLabel(T.lv.map(function(nm,i){return s.lv[i]?iso(nm)+' '+s.lv[i]:''}).filter(Boolean).join(', '));
  return '<article class="fc-deck'+(d==='all'?' all':'')+'"><h3>'+ESC(name)+'</h3><p class="tot">'+ESC(T.tot(cs.length))+'</p>'+
   '<div class="fc-segs" role="img" aria-label="'+ESC(lab)+'">'+segs+'</div>'+
   '<p class="fc-dn"><span class="due">'+ESC(T.due)+' <b dir="ltr">'+s.due+'</b></span><span>'+ESC(T.newW)+' <b dir="ltr">'+s.newToday+'</b></span></p>'+
   '<button type="button" class="btn'+(d==='all'?' p':'')+'" data-deck="'+d+'">'+ESC(T.study)+'<span class="vh"> '+ESC(name)+'</span></button></article>';
 }).join('');
}

function toDecks(){closeConfirm(false);renderDecks();show('decks');toTop();focus('fc-h1')}

function start(d){
 var st=loadStore(),q=queue(CARDS,d,st,today());
 S.deck=d;S.sess={seen:{},miss:{},reviewed:0,missed:0};closeConfirm(false);$('fc-cleared').textContent='';
 if(!q.length){renderEmpty();return}
 S.q=q;S.idx=0;S.flipped=false;
 show('study');renderStudy(true);toTop();focus('fc-show');
}
function deckName(){return S.deck==='all'?T.all:specName(S.deck)}

function face(c,p,back){
 var tbl='<div class="fc-tb fc-sm"><div><span>'+ESC(T.tbCard)+'</span><b dir="ltr">'+num(c.n)+'</b></div><div><span>'+ESC(T.tbSpec)+'</span><b>'+ESC(specName(c.sp))+'</b></div>'+
  '<div><span>'+ESC(T.tbDepth)+'</span><b>'+ESC(iso(T.lv[p?p.l:0]))+'</b></div><div><span>'+ESC(T.tbNext)+'</span><b>'+ESC(p?fmtDate(p.due):T.newCard)+'</b></div></div>';
 var head='<div class="zones t" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div><p class="fc-crow mono">'+ESC(T.card+' '+num(c.n)+' · '+specName(c.sp))+'</p>';
 var hidden=back!==S.flipped?' aria-hidden="true" inert':'';
 if(!back){
  var showEn=LANG!=='en'&&c.term.indexOf(c.en)<0;
  return '<section class="sheet fc-face" aria-labelledby="fc-fterm"'+hidden+'>'+head+'<div class="fc-fbody">'+
   '<h2 class="fc-term" id="fc-fterm" lang="'+LANG+'">'+ESC(c.term)+'</h2>'+
   (c.ab?'<p class="fc-abbr" dir="ltr">'+ESC(c.ab)+'</p>':'')+
   (showEn?'<p class="mono fc-enl"><span dir="ltr" lang="en">EN · '+ESC(c.en)+'</span></p>':'')+
   '<p class="serif fc-prompt">'+ESC(T.prompt)+'</p></div>'+tbl+'</section>';
 }
 return '<section class="sheet fc-face back" id="fc-back" tabindex="-1" aria-labelledby="fc-bterm fc-def"'+hidden+'>'+head+'<div class="fc-fbody">'+
  '<h2 class="fc-bterm" id="fc-bterm" lang="'+LANG+'">'+ESC(c.term)+(c.ab?'<span class="fc-abbr2" dir="ltr">'+ESC(c.ab)+'</span>':'')+'</h2>'+
  '<p class="fc-def" id="fc-def">'+ESC(c.def)+'</p>'+
  (c.see.length?'<p class="fc-see"><span class="mono">'+ESC(T.see)+'</span> '+c.see.map(function(x){return '<a href="glossary.html#'+ESC(x.id)+'">'+ESC(x.name)+'</a>'}).join('')+'</p>':'')+
  '</div>'+tbl+'</section>';
}

function renderStudy(snap){
 var id=S.q[S.idx],c=BY[id],st=loadStore(),p=st.cards[id]||null,n=S.q.length,of=T.of(S.idx+1,n);
 var rates=['again','hard','good','easy'].map(function(k,i){
  var nx=nextStep(p,k);
  return '<button type="button" class="fc-rate '+k+'" id="fc-'+k+'" data-rate="'+k+'"><span class="k" dir="ltr">'+(i+1)+'</span><span class="l">'+ESC(T.r[i])+'</span><span class="i">'+ESC(nx.days===0?T.againInt:T.days(nx.days))+'</span></button>'}).join('');
 $('fc-study').innerHTML='<div class="fc-shead"><button type="button" class="btn q" data-act="decks"><svg class="fc-flipx" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'+ESC(T.decks)+'</button>'+
  '<h1 id="fc-sh1">'+ESC(deckName())+'</h1><span class="mono fc-of" id="fc-of" aria-live="polite">'+ESC(of)+'</span></div>'+
  '<div class="fc-drill" role="progressbar" aria-label="'+ESC(deckName())+'" aria-valuemin="0" aria-valuemax="'+n+'" aria-valuenow="'+S.idx+'" aria-valuetext="'+ESC(of)+'"><i style="width:'+(n?Math.round(S.idx/n*100):0)+'%"></i></div>'+
  '<div class="fc-cardwrap"><div class="fc-flip"><div class="fc-fin'+(S.flipped?' on':'')+(snap?' snap':'')+'">'+face(c,p,false)+face(c,p,true)+'</div></div>'+
  '<div class="fc-ctrl">'+(S.flipped?'<p class="mono fc-ask" id="fc-ask">'+ESC(T.ask)+'</p><div class="fc-rates" role="group" aria-labelledby="fc-ask">'+rates+'</div>':
   '<button type="button" class="btn p fc-big" id="fc-show" aria-describedby="fc-of fc-fterm" data-act="flip">'+ESC(T.show)+'</button>')+
  '<p class="mono fc-keys">'+ESC(T.keys)+'</p></div></div>';
 if(snap)requestAnimationFrame(function(){requestAnimationFrame(function(){var f=document.querySelector('.fc-fin');if(f)f.classList.remove('snap')})});
}

function flip(){
 if(S.screen!=='study'||S.flipped)return;
 S.flipped=true;
 var fin=document.querySelector('.fc-fin'),faces=document.querySelectorAll('.fc-face');
 fin.classList.add('on');
 faces[0].setAttribute('aria-hidden','true');faces[0].setAttribute('inert','');
 faces[1].removeAttribute('aria-hidden');faces[1].removeAttribute('inert');
 var st=loadStore(),p=st.cards[S.q[S.idx]]||null;
 document.querySelector('.fc-ctrl').innerHTML='<p class="mono fc-ask" id="fc-ask">'+ESC(T.ask)+'</p><div class="fc-rates" role="group" aria-labelledby="fc-ask">'+
  ['again','hard','good','easy'].map(function(k,i){var nx=nextStep(p,k);
   return '<button type="button" class="fc-rate '+k+'" id="fc-'+k+'" data-rate="'+k+'"><span class="k" dir="ltr">'+(i+1)+'</span><span class="l">'+ESC(T.r[i])+'</span><span class="i">'+ESC(nx.days===0?T.againInt:T.days(nx.days))+'</span></button>'}).join('')+
  '</div><p class="mono fc-keys">'+ESC(T.keys)+'</p>';
 focus('fc-back');
}

function doRate(r){
 if(S.screen!=='study'||!S.flipped)return;
 var id=S.q[S.idx],res=rate(loadStore(),id,r,today());
 save(res.store);
 if(res.requeue)S.q=requeue(S.q,S.idx,id);
 if(!S.sess.seen[id]){S.sess.seen[id]=1;S.sess.reviewed++}
 if(res.missed&&!S.sess.miss[id]){S.sess.miss[id]=1;S.sess.missed++}
 S.idx++;S.flipped=false;
 if(S.idx>=S.q.length){renderDone();return}
 renderStudy(true);toTop();focus('fc-show');
}

function endButtons(canMore,gloss){
 return '<div class="fc-endb"><button type="button" class="btn p" data-act="decks">'+ESC(T.backDecks)+'</button>'+
  (canMore?'<button type="button" class="btn" data-act="more">'+ESC(T.more)+'</button>':'')+
  (gloss?'<a class="btn" href="glossary.html">'+ESC(T.openG)+'</a>':'')+'</div>';
}
function deckInfo(){
 var st=loadStore(),td=today(),dc=deckCards(CARDS,S.deck),unseen=0,mast=0;
 dc.forEach(function(c){var p=st.cards[c.id];if(!p)unseen++;else if(p.l===6)mast++});
 return {st:st,td:td,dc:dc,unseen:unseen,mast:mast,left:newLeft(st,td),next:nextReview(dc,st,td)};
}
var ZONES='<div class="zones t" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span></div>';
function renderDone(){
 var I=deckInfo(),nr=I.next.date?fmtDate(I.next.date)+' · '+T.cards(I.next.count):'–';
 $('fc-end').innerHTML='<section class="sheet fc-endsheet">'+ZONES+'<p class="mono fc-slab">'+ESC(deckName())+'</p>'+
  '<h1 id="fc-end-h" tabindex="-1">'+ESC(T.doneH)+' <span class="pale">'+ESC(T.doneP)+'</span></h1>'+
  '<div class="fc-tb fc-sum"><div><span>'+ESC(T.dRev)+'</span><b dir="ltr">'+S.sess.reviewed+'</b></div><div><span>'+ESC(T.dMiss)+'</span><b dir="ltr">'+S.sess.missed+'</b></div>'+
  '<div><span>'+ESC(T.tbNext)+'</span><b class="fc-nr">'+ESC(nr)+'</b></div><div><span>'+ESC(T.sMast)+'</span><b dir="ltr">'+I.mast+' / '+I.dc.length+'</b></div></div>'+
  endButtons(I.unseen>0&&I.left===0,true)+'</section>';
 show('done');toTop();focus('fc-end-h');
}
function renderEmpty(){
 var I=deckInfo(),p1,p2='',allMast=I.dc.length>0&&I.mast===I.dc.length;
 if(I.unseen>0&&I.left===0)p1=T.emptyNew;
 else if(allMast){p1=T.emptyAll;if(I.next.date)p2=T.emptyNext(fmtDate(I.next.date))}
 else p1=I.next.date?T.emptyNext(fmtDate(I.next.date)):T.emptyAll;
 $('fc-end').innerHTML='<section class="sheet fc-endsheet">'+ZONES+'<p class="mono fc-slab">'+ESC(deckName())+'</p>'+
  '<h1 id="fc-end-h" tabindex="-1">'+ESC(T.emptyH(deckName()))+'</h1><p class="serif">'+ESC(p1)+'</p>'+(p2?'<p class="serif fc-p2">'+ESC(p2)+'</p>':'')+
  endButtons(I.unseen>0&&I.left===0,false)+'</section>';
 show('empty');toTop();focus('fc-end-h');
}
function learnMore(){save(more(loadStore(),today()));start(S.deck)}

/* reset */
function openConfirm(){$('fc-conf').hidden=false;$('fc-reset').setAttribute('aria-expanded','true');$('fc-cleared').textContent='';focus('fc-keep')}
function closeConfirm(refocus){var c=$('fc-conf');if(!c)return;c.hidden=true;$('fc-reset').setAttribute('aria-expanded','false');if(refocus)focus('fc-reset')}
function doReset(){save(fresh());renderDecks();closeConfirm(true);$('fc-cleared').textContent=T.cleared}

function onKey(e){
 if(S.screen!=='study'||e.ctrlKey||e.metaKey||e.altKey)return;
 var t=e.target||{},tag=t.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||t.isContentEditable)return;
 if(document.documentElement.classList.contains('srch-on'))return;
 if(!S.flipped){if((e.key===' '||e.key==='Enter')&&tag!=='BUTTON'&&tag!=='A'){e.preventDefault();flip()}return}
 var m={'1':'again','2':'hard','3':'good','4':'easy'}[e.key];
 if(m){e.preventDefault();doRate(m)}
}

function initPage(){
 storageOff=!storageWorks();showWarn();
 var app=$('fc-app');
 app.addEventListener('click',function(e){
  var b=e.target.closest('[data-deck],[data-act],[data-rate]');if(!b)return;
  if(b.hasAttribute('data-deck'))start(b.getAttribute('data-deck'));
  else if(b.hasAttribute('data-rate'))doRate(b.getAttribute('data-rate'));
  else{var a=b.getAttribute('data-act');
   if(a==='flip')flip();else if(a==='decks')toDecks();else if(a==='more')learnMore();
   else if(a==='reset')openConfirm();else if(a==='keep')closeConfirm(true);else if(a==='clear')doReset()}
 });
 document.addEventListener('keydown',onKey);
 renderDecks();show('decks');
}

function init(){
 var count=document.querySelector('[data-fc-count]'),app=$('fc-app');
 if(!count&&!app)return;
 PP.load('data/glossary.json').then(function(d){
  CARDS=buildCards(d);CARDS.forEach(function(c){BY[c.id]=c});
  if(count)glossaryCount(count,CARDS);
  if(app)initPage();
 }).catch(function(e){console.warn(e&&e.message);if(app){var l=$('fc-list');if(l)l.textContent=PP.t.loadFail}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(typeof window!=='undefined'?window:this);
