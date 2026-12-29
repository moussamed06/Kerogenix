/* Kerogenix shared helpers. All JSON values are inserted as escaped text. */
(function(){
'use strict';
var PP=window.PP=window.PP||{};
var root=document.documentElement;
root.classList.add('js');
/* Language of this page (<html lang>): en at the site root, ar/fr/de/es copies under ar/ fr/ de/ es/.
   PP.pick({en:..,fr:..}) returns the entry for this page, English when a language has none. */
var LANG=(root.getAttribute('lang')||'en').slice(0,2).toLowerCase();
var AR=LANG==='ar';
PP.lang_=LANG;
PP.pick=function(o){return o[LANG]!=null?o[LANG]:o.en};
/* Shared UI strings, one set per language */
PP.t=PP.pick({
 en:{progress:'My progress',give:'Kerogenix is free. If it helps you, you can support it.',giveOn:'Support on Ko-fi',giveScan:'Or scan this code with your phone',giveAlt:'QR code: opens ko-fi.com/moussamed',visits:'Visits are counted without cookies.',confirm:'to confirm',confirmTitle:'Not yet checked against a primary source',asOf:'As of ',loadFail:'This part could not load. Please refresh the page.',srcFail:'Sources could not load. Please refresh the page.',createdBy:'Created by',thanks:'Special thanks',founder:'Founder of Kerogenix',mode:'Colour mode',gas:'Gas: light mode',oil:'Oil: dark mode',gasVh:'Gas (light mode)',oilVh:'Oil (dark mode)',lang:'Language',soon:'soon',sources:'Sources we use',join:'Join UGEM'},
 ar:{progress:'تقدّمي',give:'Kerogenix مجاني. إن أفادك، يمكنك دعمه.',giveOn:'ادعمنا على Ko-fi',giveScan:'أو امسح هذا الرمز بهاتفك',giveAlt:'رمز QR يفتح ko-fi.com/moussamed',visits:'نحصي الزيارات دون ملفات تعريف الارتباط.',confirm:'للتأكيد',confirmTitle:'لم يُتحقق منه بعد من مصدر أساسي',asOf:'بتاريخ ',loadFail:'تعذّر تحميل هذا الجزء. يرجى تحديث الصفحة.',srcFail:'تعذّر تحميل المصادر. يرجى تحديث الصفحة.',createdBy:'من إعداد',thanks:'شكر خاص',founder:'مؤسس Kerogenix',mode:'وضع الألوان',gas:'غاز: الوضع الفاتح',oil:'نفط: الوضع الداكن',gasVh:'غاز (الوضع الفاتح)',oilVh:'نفط (الوضع الداكن)',lang:'اللغة',soon:'قريبًا',sources:'مصادرنا',join:'الانضمام إلى UGEM'},
 fr:{progress:'Ma progression',give:'Kerogenix est gratuit. S’il vous aide, vous pouvez le soutenir.',giveOn:'Soutenir sur Ko-fi',giveScan:'Ou scannez ce code avec votre téléphone',giveAlt:'Code QR : ouvre ko-fi.com/moussamed',visits:'Les visites sont comptées sans cookies.',confirm:'à confirmer',confirmTitle:'Pas encore vérifié auprès d’une source primaire',asOf:'À jour au ',loadFail:'Cette partie n’a pas pu se charger. Veuillez actualiser la page.',srcFail:'Les sources n’ont pas pu se charger. Veuillez actualiser la page.',createdBy:'Créé par',thanks:'Remerciements',founder:'Fondateur de Kerogenix',mode:'Mode de couleur',gas:'Gaz : mode clair',oil:'Pétrole : mode sombre',gasVh:'Gaz (mode clair)',oilVh:'Pétrole (mode sombre)',lang:'Langue',soon:'bientôt',sources:'Nos sources',join:'Rejoindre l’UGEM'},
 de:{progress:'Mein Fortschritt',give:'Kerogenix ist kostenlos. Wenn es dir hilft, kannst du es unterstützen.',giveOn:'Auf Ko-fi unterstützen',giveScan:'Oder scanne diesen Code mit dem Handy',giveAlt:'QR-Code: öffnet ko-fi.com/moussamed',visits:'Besuche werden ohne Cookies gezählt.',confirm:'zu bestätigen',confirmTitle:'Noch nicht anhand einer Primärquelle geprüft',asOf:'Stand: ',loadFail:'Dieser Teil konnte nicht geladen werden. Bitte lade die Seite neu.',srcFail:'Die Quellen konnten nicht geladen werden. Bitte lade die Seite neu.',createdBy:'Erstellt von',thanks:'Besonderer Dank',founder:'Gründer von Kerogenix',mode:'Farbmodus',gas:'Gas: heller Modus',oil:'Öl: dunkler Modus',gasVh:'Gas (heller Modus)',oilVh:'Öl (dunkler Modus)',lang:'Sprache',soon:'bald',sources:'Unsere Quellen',join:'UGEM beitreten'},
 es:{progress:'Mi progreso',give:'Kerogenix es gratis. Si te ayuda, puedes apoyarlo.',giveOn:'Apoyar en Ko-fi',giveScan:'O escanea este código con tu teléfono',giveAlt:'Código QR: abre ko-fi.com/moussamed',visits:'Las visitas se cuentan sin cookies.',confirm:'por confirmar',confirmTitle:'Aún no verificado con una fuente primaria',asOf:'Actualizado a ',loadFail:'Esta parte no se pudo cargar. Actualiza la página.',srcFail:'No se pudieron cargar las fuentes. Actualiza la página.',createdBy:'Creado por',thanks:'Agradecimientos especiales',founder:'Fundador de Kerogenix',mode:'Modo de color',gas:'Gas: modo claro',oil:'Petróleo: modo oscuro',gasVh:'Gas (modo claro)',oilVh:'Petróleo (modo oscuro)',lang:'Idioma',soon:'pronto',sources:'Nuestras fuentes',join:'Únete a UGEM'}
});

PP.esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* Fetch JSON relative to the site root. <html data-root=""> or "../". */
PP.load=function(path){
 /* Data is bundled in assets/js/data.js (window.PP_DATA); fall back to fetching the JSON file. */
 /* Translated pages use data/<lang>/*.json, bundled in assets/js/data-<lang>.js as PP_DATA_<LANG>, and fall back to English. */
 var tr=LANG!=='en'&&window['PP_DATA_'+LANG.toUpperCase()],loc=tr&&tr[path];
 if(loc)return Promise.resolve(JSON.parse(JSON.stringify(loc)));
 var bundled=window.PP_DATA&&window.PP_DATA[path];
 if(bundled)return Promise.resolve(JSON.parse(JSON.stringify(bundled)));
 var base=root.getAttribute('data-root')||'';
 return fetch(base+path).then(function(r){
  if(!r.ok)throw new Error('Could not load '+path+' ('+r.status+')');
  return r.json();
 }).catch(function(e){
  /* never leave a "Loading" placeholder on screen */
  document.querySelectorAll('.noscript-note').forEach(function(n){if(/^Loading/.test(n.textContent.trim()))n.textContent=PP.t.loadFail});
  var st=document.getElementById('src-total');if(st&&/^Loading/.test(st.textContent))st.textContent=PP.t.srcFail;
  throw e;
 });
};

/* Safe URL: only http(s) links are rendered as links. */
PP.url=function(u){return /^https?:\/\//i.test(u||'')?u:''};

/* "to confirm" tag for unverified items. Returns an HTML string ('' when verified). */
PP.confirm=function(item){
 return item&&item.verified===false?' <span class="tag-confirm" title="'+PP.t.confirmTitle+'">'+PP.t.confirm+'</span>':'';
};

/* Render a de-duplicated sources list. Items: {source_name|name, source_url|url, as_of, verified}. */
PP.sources=function(listEl,items){
 if(!listEl)return;
 var seen={},out=[];
 (items||[]).forEach(function(it){
  var name=it.source_name||it.name,url=PP.url(it.source_url||it.url);
  if(!name)return;
  var key=url||name;
  if(seen[key])return;
  seen[key]=1;
  out.push('<li><span>'+(url?'<a href="'+PP.esc(url)+'" rel="noopener">'+PP.esc(name)+'</a>':PP.esc(name))+PP.confirm(it)+
   (it.as_of?'<span class="asof">'+PP.t.asOf+PP.esc(it.as_of)+'</span>':'')+'</span></li>');
 });
 listEl.innerHTML=out.join('');
};

/* Stack tables: copy header text into data-l on each cell. */
PP.stackLabels=function(scope){
 (scope||document).querySelectorAll('table.stack').forEach(function(t){
  var heads=[].map.call(t.querySelectorAll('thead th'),function(th){return th.textContent.trim()});
  t.querySelectorAll('tbody tr').forEach(function(tr){
   [].forEach.call(tr.children,function(td,i){if(!td.hasAttribute('data-l')&&heads[i])td.setAttribute('data-l',heads[i])});
  });
 });
};

/* Mobile nav toggle. */
PP.nav=function(){
 var nav=document.querySelector('nav.top');if(!nav)return;
 var btn=nav.querySelector('.menu-btn'),links=nav.querySelector('.links');
 /* My progress: second in the drop-down menu. The one-row menu has no room for it; every footer links it too (reader.js) */
 if(links&&!links.querySelector('[href$="progress.html"]')){
  var li=document.createElement('li'),pa=document.createElement('a');
  pa.className='home-l';pa.href=(root.getAttribute('data-root')||'')+(LANG==='en'?'':LANG+'/')+'progress.html';pa.textContent=PP.t.progress;
  li.appendChild(pa);links.insertBefore(li,links.children[1]||null);
 }
 /* The two close-up pages (sheets 06.1 and 06.2): under Countries, in the drop-down menu only, for the same reason */
 var land=links&&links.querySelector('[href$="countries.html"]');
 if(land)[['mauritania-reservoirs',{en:'Mauritania',fr:'Mauritanie',de:'Mauretanien',es:'Mauritania',ar:'موريتانيا'}],
  ['north-sea-and-barents',{en:'North Sea and Barents Sea',fr:'Mer du Nord et mer de Barents',de:'Nordsee und Barentssee',es:'Mar del Norte y mar de Barents',ar:'بحر الشمال وبحر بارنتس'}]].reduce(function(after,x){
  var l=document.createElement('li'),a=document.createElement('a');
  a.className='home-l close-up';a.href=(root.getAttribute('data-root')||'')+(LANG==='en'?'':LANG+'/')+x[0]+'.html';a.textContent=PP.pick(x[1]);
  l.appendChild(a);links.insertBefore(l,after.nextSibling);return l;
 },land.parentNode);
 if(btn&&links){
  btn.addEventListener('click',function(){
   var open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',open?'true':'false');
  });
  document.addEventListener('keydown',function(e){
   if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus()}
  });
 }
 /* current-page highlighting */
 var here=location.pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
 (links?links.querySelectorAll('a'):[]).forEach(function(a){
  var p=new URL(a.getAttribute('href'),location.href).pathname.replace(/index\.html$/,'').replace(/\.html$/,'');
  if(p===here||(/\/specialties\/$/.test(p)&&here.indexOf(p)===0))a.setAttribute('aria-current','page');
 });
 /* on a close-up page Countries is the section, not the page itself */
 if(land&&links.querySelector('.close-up[aria-current]'))land.setAttribute('aria-current','true');
 /* above 1320px the menu is one row; when its labels do not fit (longer translations), switch to the menu button */
 if(btn&&links){
  var fit=function(){
   nav.classList.remove('compact');
   if(window.innerWidth<=1320)return;
   var need=0;[].forEach.call(links.querySelectorAll('a'),function(a){need+=a.scrollWidth});
   if(need>links.clientWidth+1||nav.scrollWidth>nav.clientWidth+1)nav.classList.add('compact');
   else if(nav.classList.contains('open')){nav.classList.remove('open');btn.setAttribute('aria-expanded','false')}
  },raf=0;
  fit();
  window.addEventListener('resize',function(){if(!raf)raf=requestAnimationFrame(function(){raf=0;fit()})});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
 }
};


/* Sources board: a slow horizontal ticker of the organisations this site cites, at the top of every footer */
PP.board=function(){
 var f=document.querySelector('footer.site');if(!f||document.querySelector('.src-board'))return;
 var S=[["SPE", "Society of Petroleum Engineers · OnePetro", "https://www.spe.org", "https://www.spe.org/static/www/img/spe_vert_blue.svg", "جمعية مهندسي البترول · OnePetro"], ["EAGE", "Geoscientists and engineers", "https://eage.org", "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/EAGE_logo.svg/250px-EAGE_logo.svg.png", "الجيولوجيون والمهندسون"], ["IEA", "International Energy Agency", "https://www.iea.org", "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/International_Energy_Agency_%28IEA%29_logo.svg/250px-International_Energy_Agency_%28IEA%29_logo.svg.png", "وكالة الطاقة الدولية"], ["World Bank", "Energy data", "https://www.worldbank.org", "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/The_World_Bank_logo.svg/250px-The_World_Bank_logo.svg.png", "بيانات الطاقة"], ["AAPG", "Petroleum geologists", "https://www.aapg.org", "assets/img/logos/aapg.png", "الجيولوجيون البتروليون"], ["SEG", "Exploration geophysicists", "https://seg.org", "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/SEG_logo.svg/250px-SEG_logo.svg.png", "الجيوفيزيائيون"], ["IADC", "Drilling contractors", "https://www.iadc.org", "https://iadc.org/wp-content/uploads/2026/01/IADC_Logo_H_Full_CMYK_R.png", "مقاولو الحفر"], ["IOGP", "Oil and gas producers", "https://www.iogp.org", "https://www.iogp.org/wp-content/uploads/2016/09/cropped-IOGP_RGB_16pxfavicon-270x270.jpg", "منتجو النفط والغاز"], ["IWCF", "Well control", "https://www.iwcf.org", "https://www.iwcf.org/wp-content/uploads/2025/09/iwcf-ogo.svg", "التحكم في الآبار"], ["NEBOSH", "Safety training", "https://www.nebosh.org.uk", "https://nebosh.org.uk/_next/static/media/Nebosh.a71d44e1.png", "تدريب السلامة"], ["DNV", "Risk and assurance", "https://www.dnv.com", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/DNV_GL_logo.svg/250px-DNV_GL_logo.svg.png", "المخاطر والضمان"], ["World Oil", "Industry news", "https://worldoil.com", "https://worldoil.com/images/logo.png", "أخبار القطاع"], ["KPMG", "Industry reports", "https://kpmg.com", "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/KPMG_blue_logo.svg/250px-KPMG_blue_logo.svg.png", "تقارير القطاع"], ["US BLS", "Jobs and pay data", "https://www.bls.gov", "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Bureau_of_Labor_Statistics_logo.svg/250px-Bureau_of_Labor_Statistics_logo.svg.png", "بيانات الوظائف والأجور"], ["Wikimedia Commons", "Logo files", "https://commons.wikimedia.org", "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Commons-logo.svg/250px-Commons-logo.svg.png", "ملفات الشعارات"], ["GitHub", "Open-source tools", "https://github.com", "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/GitHub_Invertocat_Logo.svg/250px-GitHub_Invertocat_Logo.svg.png", "أدوات مفتوحة المصدر"]];
 /* descriptions per language, in the same order as S (Arabic is S[i][4]) */
 var SD=PP.pick({en:[],ar:S.map(function(x){return x[4]}),
  fr:['Société des ingénieurs pétroliers · OnePetro','Géoscientifiques et ingénieurs','Agence internationale de l’énergie','Données sur l’énergie','Géologues pétroliers','Géophysiciens d’exploration','Entrepreneurs de forage','Producteurs de pétrole et de gaz','Contrôle des puits','Formation à la sécurité','Risque et assurance','Actualités du secteur','Rapports sectoriels','Données emploi et salaires','Fichiers de logos','Outils open source'],
  de:['Gesellschaft der Erdölingenieure · OnePetro','Geowissenschaftler und Ingenieure','Internationale Energieagentur','Energiedaten','Erdölgeologen','Explorationsgeophysiker','Bohrunternehmen','Öl- und Gasproduzenten','Bohrlochkontrolle','Sicherheitsschulung','Risiko und Prüfung','Branchennachrichten','Branchenberichte','Arbeitsmarkt- und Gehaltsdaten','Logo-Dateien','Open-Source-Werkzeuge'],
  es:['Sociedad de Ingenieros de Petróleo · OnePetro','Geocientíficos e ingenieros','Agencia Internacional de la Energía','Datos de energía','Geólogos del petróleo','Geofísicos de exploración','Contratistas de perforación','Productores de petróleo y gas','Control de pozos','Formación en seguridad','Riesgo y certificación','Noticias del sector','Informes del sector','Datos de empleo y salarios','Archivos de logotipos','Herramientas de código abierto']});
 function items(L,hidden,o){return L.map(function(x,j){var i=j+o;return '<a class="sb-i" href="'+x[2]+'" target="_blank" rel="noopener"'+(hidden?' tabindex="-1" aria-hidden="true"':'')+' style="--h:'+Math.round((i*137.508+215)%360)+'"><i aria-hidden="true"'+(x[3]?'':' class="tint"')+' data-m="'+x[0].replace(/[^A-Za-z]/g,'').slice(0,2).toUpperCase()+'">'+(x[3]?'<img src="'+(/^https:/.test(x[3])?x[3]:(document.documentElement.getAttribute('data-root')||'')+x[3])+'" alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" onerror="var p=this.parentNode;p.className=\'tint\';p.textContent=p.getAttribute(\'data-m\')">':x[0].replace(/[^A-Za-z]/g,'').slice(0,2).toUpperCase())+'</i><b>'+x[0]+'</b><span>'+(SD[j+o]||x[1])+'</span></a>'}).join('')}
 /* two rows: the first half drifts left, the second half drifts right */
 var half=Math.ceil(S.length/2);
 function row(L,o,c){return '<div class="sb-win"><div class="sb-track'+c+'">'+items(L,false,o)+items(L,true,o)+'</div></div>'}
 f.insertAdjacentHTML('beforebegin','<section class="src-board" aria-label="'+PP.t.sources+'"><p class="mono sb-k">'+PP.t.sources+'</p>'+row(S.slice(0,half),0,'')+row(S.slice(half),half,' sb-rev')+'</section>');
};

/* Creator credit and the Ko-fi link with its QR code, added to the footer of every page. A plain link and our own picture: nothing loads from Ko-fi */
PP.credit=function(){
 var f=document.querySelector('footer.site');if(!f||f.querySelector('.credit'))return;
 var root=document.documentElement.getAttribute('data-root')||'';
 f.insertAdjacentHTML('beforeend','<div class="credit"><img src="'+root+'assets/img/moussa.jpg" alt="Moussa Mohamed Sid\u2019Ahmed" width="56" height="56"><div><span class="credit-k">'+PP.t.createdBy+'</span><b>Moussa Mohamed Sid\u2019Ahmed</b><span class="credit-s">'+PP.t.founder+'</span><span class="credit-s">'+PP.t.visits+'</span></div><div class="give"><div><p>'+PP.t.give+'</p><a href="https://ko-fi.com/moussamed" target="_blank" rel="noopener">'+PP.t.giveOn+'</a><span class="credit-s">'+PP.t.giveScan+'</span></div><img src="'+root+'assets/img/kofi-qr.svg" alt="'+PP.t.giveAlt+'" width="128" height="128" loading="lazy"></div></div>');
};

/* Special thanks, the last strip at the very bottom of every page */
PP.thanks=function(){
 var f=document.querySelector('footer.site');if(!f||f.querySelector('.thanks'))return;
 var root=document.documentElement.getAttribute('data-root')||'';
 var T=[
  ['Anthropic','https://www.anthropic.com','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.3041 3.541h-3.6718l6.696 16.918H24Zm-10.6082 0L0 20.459h3.7442l1.3693-3.5527h7.0052l1.3693 3.5528h3.7442L10.5363 3.5409Zm-.3712 10.2232 2.2914-5.9456 2.2914 5.9456Z"/></svg>'],
  ['Claude','https://claude.ai','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#D97757" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"/></svg>'],
  ['Vercel','https://vercel.com','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 1.608 12 20.784H0Z"/></svg>'],
  ['MEPC','https://mepc-two.vercel.app/','<img src="'+root+'assets/img/thanks/mepc.png" alt="" width="28" height="28" loading="lazy">','Mauritanian Energy Pioneers Club','\u0646\u0627\u062f\u064a \u0631\u0648\u0627\u062f \u0627\u0644\u0637\u0627\u0642\u0629 \u0627\u0644\u0645\u0648\u0631\u064a\u062a\u0627\u0646\u064a\u064a\u0646'],
  ['U.N.','https://www.univ-nkc.mr/','<img src="'+root+'assets/img/thanks/un.png" alt="" width="28" height="28" loading="lazy">','University of Nouakchott','\u062c\u0627\u0645\u0639\u0629 \u0646\u0648\u0627\u0643\u0634\u0648\u0637'],
  ['UGEM','https://ugem-fst.vercel.app/','<img src="'+root+'assets/img/thanks/ugem.png" alt="" width="28" height="28" loading="lazy">','Union G\u00e9n\u00e9rale des \u00c9tudiants Mauritaniens','\u0627\u0644\u0627\u062a\u062d\u0627\u062f \u0627\u0644\u0639\u0627\u0645 \u0644\u0644\u0637\u0644\u0627\u0628 \u0627\u0644\u0645\u0648\u0631\u064a\u062a\u0627\u0646\u064a\u064a\u0646']
 ];
 var TN=PP.pick({en:{},ar:{MEPC:T[3][4],'U.N.':T[4][4],UGEM:T[5][4]},
  fr:{MEPC:'Club des pionniers mauritaniens de l’énergie','U.N.':'Université de Nouakchott',UGEM:'Union Générale des Étudiants Mauritaniens'},
  de:{MEPC:'Club der mauretanischen Energiepioniere','U.N.':'Universität Nouakchott',UGEM:'Allgemeine Union der mauretanischen Studierenden'},
  es:{MEPC:'Club de Pioneros Mauritanos de la Energía','U.N.':'Universidad de Nuakchot',UGEM:'Unión General de Estudiantes Mauritanos'}});
 var h=T.map(function(x){var t=x[3]?' title="'+(TN[x[0]]||x[3])+'"':'';var inner='<i>'+x[2]+'</i><b dir="ltr">'+x[0]+'</b>';
  return x[1]?'<a class="th-i" href="'+x[1]+'" target="_blank" rel="noopener"'+t+'>'+inner+'</a>':'<span class="th-i"'+t+'>'+inner+'</span>'}).join('');
 var join='<a class="th-join mono" href="https://ugem-members.vercel.app/" target="_blank" rel="noopener">'+PP.t.join+' <span aria-hidden="true">'+(AR?'↖':'↗')+'</span></a>';
 /* two clean rows of three, with the Join button in the header line */
 f.insertAdjacentHTML('beforeend','<section class="thanks" aria-label="'+PP.t.thanks+'"><div class="th-head"><p class="th-k">'+PP.t.thanks+'</p>'+join+'</div><div class="th-row">'+h+'</div></section>');
 PP.endband(f);
};

/* Closing band: a cross-section drawn under the footer. The well spuds at the surface,
   drills through the strata and lands in the reservoir: the page has reached TD. */
PP.endband=function(f){
 if(f.querySelector('.endband'))return;
 var L=PP.pick({ar:{td:'العمق النهائي — نهاية اللوحة',up:'العودة إلى السطح',free:'مجاني لكل طالب',lay:['رمل','طين صفحي','حجر جيري','المكمن']},
  en:{td:'TD reached — end of sheet',up:'Back to surface',free:'Free for every student',lay:['Sand','Shale','Limestone','Reservoir']},
  fr:{td:'Profondeur finale atteinte — fin de la planche',up:'Retour à la surface',free:'Gratuit pour chaque étudiant',lay:['Sable','Argile','Calcaire','Réservoir']},
  de:{td:'Endteufe erreicht — Ende des Blatts',up:'Zurück zur Oberfläche',free:'Kostenlos für alle Studierenden',lay:['Sand','Tonstein','Kalkstein','Speicher']},
  es:{td:'Profundidad total alcanzada — fin de la lámina',up:'Volver a la superficie',free:'Gratis para cada estudiante',lay:['Arena','Lutita','Caliza','Yacimiento']}});
 var W=1200,H=200;
 var svg='<svg class="eb-x" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false"><defs>'+
  '<pattern id="eb-sand" width="14" height="10" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" style="fill:var(--pale)"/><circle cx="10" cy="7.5" r="1.1" style="fill:var(--pale)"/></pattern>'+
  '<pattern id="eb-shale" width="28" height="8" patternUnits="userSpaceOnUse"><path d="M2 4h12M18 4h8" style="stroke:var(--pale)" stroke-width="1"/></pattern>'+
  '<pattern id="eb-lime" width="36" height="16" patternUnits="userSpaceOnUse"><path d="M0 .5h36M0 8.5h36M12 0v8M30 8v8" style="stroke:var(--pale)" fill="none" stroke-width="1"/></pattern>'+
  '<pattern id="eb-res" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" style="fill:var(--blue)" opacity=".55"/><circle cx="9" cy="9" r="1.6" style="fill:var(--blue)" opacity=".55"/></pattern>'+
  '</defs>'+
  '<rect x="0" y="40" width="'+W+'" height="34" fill="url(#eb-sand)" opacity=".7"/>'+
  '<path d="M0 74 C300 66 600 84 900 74 S1150 70 1200 76 V118 C900 126 600 108 300 120 S60 116 0 112Z" fill="url(#eb-shale)" opacity=".8"/>'+
  '<path d="M0 112 C60 116 300 120 300 120 C600 108 900 126 1200 118 V150 C900 156 500 140 0 148Z" fill="url(#eb-lime)" opacity=".7"/>'+
  '<path d="M0 148 C500 140 900 156 1200 150 V200 H0Z" fill="url(#eb-res)"/>'+
  '<path d="M0 148 C500 140 900 156 1200 150" fill="none" style="stroke:var(--blue)" stroke-width="1.2"/>'+
  '<g fill="none" style="stroke:var(--edge)" stroke-width="1"><path d="M0 74 C300 66 600 84 900 74 S1150 70 1200 76"/><path d="M0 112 C60 116 300 120 300 120 C600 108 900 126 1200 118"/></g>'+
  '<path d="M0 40H'+W+'" style="stroke:var(--ink)" stroke-width="1.5"/>'+
  /* rig */
  '<g style="stroke:var(--ink)" fill="none" stroke-width="1.4"><path d="M150 40 L162 6 L174 40 M154 30h16 M157 20h10 M162 6v-4"/><path d="M138 40h48"/></g>'+
  '<rect x="157" y="34" width="10" height="6" style="fill:var(--blue)"/>'+
  /* well path: vertical, build, then horizontal through the reservoir */
  '<path class="eb-well" d="M162 40 V110 C162 150 200 170 260 170 H1010" fill="none" style="stroke:var(--ink)" stroke-width="2.2" stroke-linecap="square" pathLength="1000"/>'+
  '<g style="stroke:var(--orange)" stroke-width="1.4"><path d="M420 164v12M560 164v12M700 164v12M840 164v12"/></g>'+
  '<rect class="eb-tgt" x="1010" y="163" width="14" height="14" style="fill:var(--orange)"/>'+
  /* depth ticks */
  '<g style="stroke:var(--pale)" stroke-width="1"><path d="M1160 40v150M1154 40h12M1156 70h8M1156 100h8M1156 130h8M1156 160h8M1154 190h12"/></g>'+
  '</svg>';
 var lay=L.lay.map(function(n,i){return '<span style="--y:'+[28,47,66,94][i]+'%"'+(i===3?' class="res"':'')+'>'+n+'</span>'}).join('');
 f.insertAdjacentHTML('beforeend','<div class="endband"><div class="eb-fig">'+svg+'<div class="eb-lay mono" aria-hidden="true">'+lay+'</div></div>'+
  '<div class="eb-foot mono"><span class="eb-td"><i aria-hidden="true"></i>'+L.td+'</span><span class="eb-free">Kerogenix · '+L.free+' · 2026</span><a class="eb-up" href="#top">'+L.up+' <span aria-hidden="true">↑</span></a></div></div>');
 var up=f.querySelector('.eb-up');up.addEventListener('click',function(e){e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 var fig=f.querySelector('.endband');
 if('IntersectionObserver' in window){fig.classList.add('eb-wait');new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){fig.classList.add('eb-go');o.disconnect()}})},{threshold:.35}).observe(fig)}
};

/* Theme switch: gas flame = light mode, oil drop = dark mode. Choice is kept in localStorage. */
PP.theme=function(){
 var nav=document.querySelector('nav.top');if(!nav||nav.querySelector('.theme-sw'))return;
 var root=document.documentElement,mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
 function cur(){var t=root.getAttribute('data-theme');return t||(mq&&mq.matches?'dark':'light')}
 var gas='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.6 4.8 10.4A4.8 4.8 0 0 1 12 17.7a4.8 4.8 0 0 1-4.8-4.8c0-2.2 1.2-3.6 2.2-4.8.3 1.6 1 2.6 2 3.1-.5-3.2.2-6 .6-8.7z" fill="currentColor"/><path d="M12 11.2c.9 1.5 2.2 2.4 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.1.7-1.8 1.3-2.4.2.6.5.9.9 1.1z" fill="var(--bg)"/><path d="M7 21.5h10" stroke="currentColor" stroke-width="1.6"/></svg>';
 var oil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5C9.6 7 6 10.6 6 15a6 6 0 0 0 12 0c0-4.4-3.6-8-6-12.5z" fill="currentColor"/><path d="M9.2 15.4a2.9 2.9 0 0 0 2.4 2.8" fill="none" stroke="var(--bg)" stroke-width="1.5" stroke-linecap="round"/></svg>';
 var g=document.createElement('div');g.className='theme-sw';g.setAttribute('role','group');g.setAttribute('aria-label',PP.t.mode);
 g.innerHTML='<button type="button" data-t="light" title="'+PP.t.gas+'">'+gas+'<span class="vh">'+PP.t.gasVh+'</span></button><button type="button" data-t="dark" title="'+PP.t.oil+'">'+oil+'<span class="vh">'+PP.t.oilVh+'</span></button>';
 function paint(){var c=cur();g.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-t')===c?'true':'false')})}
 g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var t=b.getAttribute('data-t');root.setAttribute('data-theme',t);try{localStorage.setItem('pp-theme',t)}catch(x){}paint()});
 if(mq&&mq.addEventListener)mq.addEventListener('change',paint);
 nav.appendChild(g);paint();
};

/* Language switch: a drop-down stratigraphic column, one rock layer per language.
   English pages live at the site root; each translation is a copy under <code>/ with the same file names.
   data-root on <html> always points to the site root, so the twin page is found from the path.
   Layers run top to bottom as in a real well: overburden, cap rock, reservoir, source rock, underburden.
   `on` turns a language on once its pages exist. Each entry stays on its own line so the language PRs never collide. */
PP.LANGS=[
 /* Overburden (sands and pebbles above the trap) = French */
 {l:'fr',code:'FR',name:'Français',rock:'Terrains sus-jacents',on:true},
 /* Cap rock (shale: thin laminations) = English */
 {l:'en',code:'EN',name:'English',rock:'Cap rock',on:true},
 /* Reservoir rock (sandstone: grains) = Arabic */
 {l:'ar',code:'ع',name:'العربية',rock:'صخر المكمن',on:true},
 /* Source rock (dark organic-rich shale) = German */
 {l:'de',code:'DE',name:'Deutsch',rock:'Muttergestein',on:true},
 /* Underburden (tight limestone below the reservoir) = Spanish */
 {l:'es',code:'ES',name:'Español',rock:'Roca infrayacente',on:true}
];
PP.rockIcon=function(l){
 var box='<rect x="3" y="4" width="18" height="16" fill="none" stroke="currentColor" stroke-width="1.6"/>',g={
  fr:'<g fill="none" stroke="currentColor" stroke-width="1.2"><ellipse cx="7.5" cy="8.5" rx="2" ry="1.4"/><ellipse cx="15" cy="9" rx="2.6" ry="1.7"/><ellipse cx="10.5" cy="14.5" rx="2.4" ry="1.6"/><ellipse cx="17" cy="15.5" rx="1.5" ry="1.1"/></g><circle cx="6" cy="16" r=".9" fill="currentColor"/><circle cx="12" cy="10.5" r=".8" fill="currentColor"/>',
  en:'<path d="M5.5 8h5M13 8h5.5M5.5 11.5h8M15.5 11.5h3M5.5 15h3M10.5 15h8" stroke="currentColor" stroke-width="1.4"/>',
  ar:'<g class="gr" fill="currentColor"><circle cx="7" cy="8" r="1.3"/><circle cx="12" cy="8.5" r="1.3"/><circle cx="17" cy="8" r="1.3"/><circle cx="9.5" cy="12" r="1.3"/><circle cx="14.5" cy="12" r="1.3"/><circle cx="7" cy="16" r="1.3"/><circle cx="12" cy="15.5" r="1.3"/><circle cx="17" cy="16" r="1.3"/></g>',
  de:'<rect x="3" y="4" width="18" height="16" fill="currentColor" opacity=".28"/><path d="M5 7.5h14M5 10h14M5 12.5h14M5 15h14M5 17.5h14" stroke="currentColor" stroke-width="1"/>',
  es:'<path d="M3 9.3h18M3 14.7h18M9 4v5.3M16 4v5.3M6.5 9.3v5.4M13 9.3v5.4M19 9.3v5.4M9 14.7V20M16 14.7V20" stroke="currentColor" stroke-width="1.2" fill="none"/>'};
 return '<svg class="rk rk-'+l+'" viewBox="0 0 24 24" aria-hidden="true">'+(l==='de'?g.de+box:box+(g[l]||''))+'</svg>'};
PP.lang=function(){
 var nav=document.querySelector('nav.top');if(!nav||nav.querySelector('.lang-sw'))return;
 var r=document.documentElement,codes=PP.LANGS.map(function(x){return x.l});
 var base=new URL(r.getAttribute('data-root')||'./',location.href).pathname,path=location.pathname;
 var rel=path.indexOf(base)===0?path.slice(base.length):path.replace(/^\//,'');
 rel=rel.replace(new RegExp('^('+codes.join('|')+')/'),'');
 var cur=PP.LANGS.filter(function(x){return x.l===LANG})[0]||PP.LANGS[1],id='lang-col';
 var w=document.createElement('div');w.className='lang-sw';w.setAttribute('dir','ltr');
 var only=r.getAttribute('data-langs')||(/^(lessons|field-lab)\//.test(rel)?'en':'');only=only&&only.split(' '); /* data-langs="en" on <html>, or a section in English only: not translated yet */
 var items=PP.LANGS.map(function(x){
  var me=x.l===LANG,href=me?'#':base+(x.l==='en'?'':x.l+'/')+rel+location.hash;
  var inner=PP.rockIcon(x.l)+'<b class="lc-code">'+x.code+'</b><span class="lc-txt"><span class="lc-name">'+x.name+'</span><span class="lc-rock">'+x.rock+'</span></span>';
  if(!x.on||only&&only.indexOf(x.l)<0)return '<li class="lc-off" lang="'+x.l+'"><span class="lc-row" aria-disabled="true">'+inner+'<i class="lc-soon">'+PP.t.soon+'</i></span></li>';
  return '<li lang="'+x.l+'"><a class="lc-row" href="'+href+'" hreflang="'+x.l+'" data-l="'+x.l+'"'+(me?' aria-current="true"':'')+'>'+inner+'</a></li>'}).join('');
 w.innerHTML='<button type="button" class="lang-btn" aria-expanded="false" aria-controls="'+id+'" title="'+cur.name+': '+cur.rock+'">'+PP.rockIcon(cur.l)+'<span'+(cur.l==='ar'?' lang="ar"':'')+'>'+cur.code+'</span><span class="vh">'+PP.t.lang+': '+cur.name+'</span><i class="lang-caret" aria-hidden="true"></i></button>'+
  '<div class="lang-pop" id="'+id+'" hidden><p class="lang-k mono">'+PP.t.lang+'</p><ul class="lang-col" aria-label="'+PP.t.lang+'">'+items+'</ul></div>';
 var btn=w.querySelector('.lang-btn'),pop=w.querySelector('.lang-pop');
 function open(o,focus){btn.setAttribute('aria-expanded',o?'true':'false');pop.hidden=!o;w.classList.toggle('open',o);
  if(o&&focus){var a=pop.querySelector('a[aria-current]')||pop.querySelector('a');if(a)a.focus()}}
 btn.addEventListener('click',function(){open(pop.hidden,true)});
 document.addEventListener('click',function(e){if(!pop.hidden&&!w.contains(e.target))open(false)});
 w.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&!pop.hidden){open(false);btn.focus();return}
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!pop.hidden){var L=[].slice.call(pop.querySelectorAll('a')),k=L.indexOf(document.activeElement);
   if(L.length){e.preventDefault();L[(k+(e.key==='ArrowDown'?1:-1)+L.length)%L.length].focus()}}});
 w.addEventListener('focusout',function(e){if(!pop.hidden&&e.relatedTarget&&!w.contains(e.relatedTarget))open(false)});
 pop.querySelectorAll('a').forEach(function(l){l.addEventListener('click',function(e){if(l.hasAttribute('aria-current')){e.preventDefault();open(false);btn.focus();return}try{localStorage.setItem('pp-lang',l.getAttribute('data-l'))}catch(x){}})});
 var sw=nav.querySelector('.theme-sw');if(sw)nav.insertBefore(w,sw);else nav.appendChild(w);
};


/* Site search (PP.search): one box that finds pages, specialties, tools, companies, glossary terms, courses and calculators.
   Built from the data already bundled on every page (PP_DATA and PP_DATA_<LANG>), so it works offline and in all 5 languages.
   Open with the magnifier in the nav, "/" or Ctrl/Cmd+K. A hit inside a page links to <page>#find=<name>; PP.seek scrolls to it. */
PP.ST=PP.pick({
 en:{n1:'1 result',btn:'Search',ph:'Search tools, companies, terms…',close:'Close',none:'Nothing found. Try another word, an abbreviation or a company name.',hint:'↑ ↓ to move · Enter to open · Esc to close',idle:'Type at least 2 letters.',n:'{n} results',g:{page:'Pages',spec:'Specialties',tool:'Tools',co:'Companies',term:'Glossary',course:'Learning roadmap',calc:'Calculators',book:'Book'}},
 ar:{n1:'نتيجة واحدة',btn:'بحث',ph:'ابحث عن أداة أو شركة أو مصطلح…',close:'إغلاق',none:'لا توجد نتائج. جرّب كلمة أخرى أو اختصارًا أو اسم شركة.',hint:'↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق',idle:'اكتب حرفين على الأقل.',n:'{n} نتيجة',g:{page:'الصفحات',spec:'التخصصات',tool:'الأدوات',co:'الشركات',term:'المسرد',course:'خارطة التعلّم',calc:'الحاسبات',book:'الكتاب'}},
 fr:{n1:'1 résultat',btn:'Rechercher',ph:'Outils, entreprises, termes…',close:'Fermer',none:'Aucun résultat. Essayez un autre mot, une abréviation ou un nom d’entreprise.',hint:'↑ ↓ pour naviguer · Entrée pour ouvrir · Échap pour fermer',idle:'Tapez au moins 2 lettres.',n:'{n} résultats',g:{page:'Pages',spec:'Spécialités',tool:'Outils',co:'Entreprises',term:'Glossaire',course:'Feuille de route',calc:'Calculateurs',book:'Livre'}},
 de:{n1:'1 Treffer',btn:'Suche',ph:'Tools, Unternehmen, Begriffe…',close:'Schließen',none:'Nichts gefunden. Versuche ein anderes Wort, eine Abkürzung oder einen Firmennamen.',hint:'↑ ↓ zum Wählen · Enter zum Öffnen · Esc zum Schließen',idle:'Mindestens 2 Buchstaben eingeben.',n:'{n} Treffer',g:{page:'Seiten',spec:'Fachgebiete',tool:'Tools',co:'Unternehmen',term:'Glossar',course:'Lernpfad',calc:'Rechner',book:'Buch'}},
 es:{n1:'1 resultado',btn:'Buscar',ph:'Herramientas, empresas, términos…',close:'Cerrar',none:'Sin resultados. Prueba otra palabra, una abreviatura o el nombre de una empresa.',hint:'↑ ↓ para moverte · Intro para abrir · Esc para cerrar',idle:'Escribe al menos 2 letras.',n:'{n} resultados',g:{page:'Páginas',spec:'Especialidades',tool:'Herramientas',co:'Empresas',term:'Glosario',course:'Ruta de aprendizaje',calc:'Calculadoras',book:'Libro'}}
});
/* fold case and accents so "reservoir" finds "Réservoir"; Arabic diacritics and tatweel are dropped */
PP.fold=function(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ًͯ-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()};
PP.searchIndex=function(){
 if(PP._six)return PP._six;
 var L=PP.lang_,tr=L!=='en'&&window['PP_DATA_'+L.toUpperCase()]||{},en=window.PP_DATA||{};
 function D(p){return tr[p]||en[p]||null}
 var base=document.documentElement.getAttribute('data-root')||'',pre=base+(L==='en'?'':L+'/'),out=[],seen={};
 function add(g,t,sub,body,href){if(!t)return;var k=g+'|'+t;if(seen[k])return;seen[k]=1;out.push({g:g,t:String(t),s:sub?String(sub):'',h:href,ft:PP.fold(t),fs:PP.fold(sub),fb:PP.fold(body)})}
 function find(p,n){return pre+p+'#find='+encodeURIComponent(n)}
 /* pages: read from the nav, already in this page's language */
 document.querySelectorAll('nav.top .links a:not(.close-up)').forEach(function(a){   /* the close-up pages are listed below, with keywords */
  add('page',a.textContent.trim(),'','',a.href)});
 /* Sheet 11.1 (flashcards) has no menu item, so it is listed here */
 add('page',PP.pick({en:'Glossary flashcards',fr:'Fiches de révision du glossaire',de:'Lernkarten zum Glossar',es:'Tarjetas del glosario',ar:'البطاقات التعليمية للمسرد'}),
  PP.pick({en:'Study with flashcards',fr:'Réviser avec les fiches',de:'Mit Lernkarten üben',es:'Estudiar con tarjetas',ar:'ادرس بالبطاقات التعليمية'}),'flashcards spaced repetition',pre+'flashcards.html');
 /* Sheet 06.1 (the two seas) has no menu item */
 add('page',PP.pick({en:'The North Sea and the Barents Sea',fr:'La mer du Nord et la mer de Barents',de:'Nordsee und Barentssee',es:'El mar del Norte y el mar de Barents',ar:'بحر الشمال وبحر بارنتس'}),
  PP.pick({en:'Formation, tectonic maps, fields',fr:'Formation, cartes tectoniques, gisements',de:'Entstehung, tektonische Karten, Felder',es:'Formación, mapas tectónicos, yacimientos',ar:'النشأة والخرائط التكتونية والحقول'}),
  'geology rift graben Norway UK Russia Troll Ekofisk Johan Sverdrup Shtokman Snøhvit future fields',pre+'north-sea-and-barents.html');
 /* Sheet 06.2 (Mauritania) has no menu item */
 add('page',PP.pick({en:'Mauritania’s reservoirs',fr:'Les réservoirs de Mauritanie',de:'Mauretaniens Lagerstätten',es:'Los yacimientos de Mauritania',ar:'مكامن موريتانيا'}),
  PP.pick({en:'Geology, the Chinguetti story, gas fields, calculator',fr:'Géologie, l’histoire de Chinguetti, champs de gaz, calculateur',de:'Geologie, die Geschichte von Chinguetti, Gasfelder, Rechner',es:'Geología, la historia de Chinguetti, campos de gas, calculadora',ar:'الجيولوجيا وقصة شنقيط وحقول الغاز وحاسبة'}),
  'Mauritania Chinguetti Tortue GTA BirAllah Banda Tiof Taoudeni Nouakchott volume in place STOIIP GIIP',pre+'mauritania-reservoirs.html');
 /* Sheet 09.1 (the CO2 scenes) is in English only and has no menu item */
 if(L==='en')add('page','CO2 injection and the risks of oil','Three interactive scenes','EOR CCS carbon storage spill flare methane earthquakes groundwater',pre+'co2-and-oil.html');
 /* Sheet 03A (the code) is in English only and has no menu item */
 if(L==='en')add('page','The code behind Kerogenix','Every language and library, explained','programming web development HTML CSS JavaScript TypeScript Python React Three.js NumPy pandas coding',pre+'code.html');
 var sp=D('data/specialties.json'),spName={};
 ((sp&&sp.specialties)||[]).forEach(function(s){spName[s.id]=s.name;add('spec',s.name,s.summary,(s.what_you_do||[]).join(' '),pre+'specialties/'+s.id+'.html')});
 var to=D('data/tools.json');
 ((to&&to.tools)||[]).forEach(function(t){add('tool',t.name,[t.vendor,t.category].filter(Boolean).join(' · '),[t.what_it_does,t.licence,t.licence_name,(t.specialties||[]).map(function(x){return spName[x]||x}).join(' ')].join(' '),find('tools.html',t.name))});
 var co=D('data/companies.json');
 ((co&&co.companies)||[]).forEach(function(c){add('co',c.name,[c.type,c.hq].filter(Boolean).join(' · '),[(c.former_names||[]).join(' '),(c.main_regions||[]).join(' '),c.notable_recent].join(' '),find('leaders.html',c.name))});
 var gl=D('data/glossary.json');
 ((gl&&gl.terms)||[]).forEach(function(t){add('term',t.term,t.abbr||'',t.def,find('glossary.html',t.term))});
 var rm=D('data/roadmap.json');
 (function walk(o){if(!o||typeof o!=='object')return;if(Array.isArray(o)){o.forEach(walk);return}
  if(o.title&&o.url){add('course',o.title,[o.provider,o.cost].filter(Boolean).join(' · '),o.why,find('roadmap.html',o.title));return}
  if(o.name&&o.url&&o.what){add('course',o.name,o.cost||'',o.what,find('roadmap.html',o.name));return}
  for(var k in o)walk(o[k])})(rm);
 var ca=D('data/calculators.json');
 if(ca&&ca.calcs)Object.keys(ca.calcs).forEach(function(id){var c=ca.calcs[id];add('calc',c.name,(ca.groups||{})[c.group]||'',[c.what,c.formula,c.where,Object.keys(c.in||{}).map(function(k){return c.in[k]}).join(' ')].join(' '),pre+'calculators.html#'+id)});
 /* the geology book's chapters: French and Arabic pages open their own edition (/fr/book/, /ar/book/), the others the English one;
    titles come from data/book.json and data/<lang>/book.json, written by book-source/scripts/site_search_data.py */
 var bk=D('data/book.json'),bkDir=(L==='fr'||L==='ar')?pre+'book/':base+'book/';
 ((bk&&bk.chapters)||[]).forEach(function(c){var nn=(c.num<10?'0':'')+c.num;add('book',nn+' · '+c.title,c.part,c.deck,bkDir+'ch'+nn+'.html')});
 /* PetroBowl practice (Sheet 13B): not in the nav, so it is listed here; its title comes from data/<lang>/petrobowl.json */
 var pb=D('data/petrobowl.json');
 if(pb&&pb.page)add('page',pb.page.title,pb.page.summary,'PetroBowl SPE quiz buzzer toss-up',pre+'petrobowl.html');
 /* Mock exam (Sheet 13C): not in the nav either */
 add('page',PP.pick({en:'Mock exam',fr:'Examen blanc',de:'Probeklausur',es:'Examen de práctica',ar:'امتحان تجريبي'}),
  PP.pick({en:'Definitions, short answers and calculations with a clock',fr:'Définitions, réponses courtes et calculs chronométrés',de:'Definitionen, Kurzantworten und Rechenaufgaben mit Uhr',es:'Definiciones, respuestas cortas y cálculos con reloj',ar:'تعريفات وإجابات قصيرة ومسائل حسابية مع مؤقت'}),'exam test quiz practice',pre+'exam.html');
 return PP._six=out;
};
PP.searchRun=function(q){
 var words=PP.fold(q).trim().split(/\s+/).filter(Boolean);if(!words.length)return[];
 var full=words.join(' '),res=[];
 PP.searchIndex().forEach(function(e){
  var sc=0;
  for(var i=0;i<words.length;i++){var w=words[i];
   if(e.ft.indexOf(w)<0&&e.fs.indexOf(w)<0&&e.fb.indexOf(w)<0)return}
  if(e.ft===full)sc=100;else if(e.ft.indexOf(full)===0)sc=80;else if(new RegExp('(^|[^a-z0-9])'+full.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(e.ft))sc=65;else if(e.ft.indexOf(full)>-1)sc=55;
  else if(e.fs.indexOf(full)>-1)sc=40;else{sc=10;words.forEach(function(w){if(e.ft.indexOf(w)>-1)sc+=12;else if(e.fs.indexOf(w)>-1)sc+=6})}
  if(e.g==='page'||e.g==='spec')sc+=6;
  res.push({e:e,s:sc})});
 return res.sort(function(a,b){return b.s-a.s||a.e.t.length-b.e.t.length}).map(function(r){return r.e});
};
PP.search=function(){
 var nav=document.querySelector('nav.top');if(!nav||nav.querySelector('.srch-btn'))return;
 var T=PP.ST,root=document.documentElement;
 var btn=document.createElement('button');btn.type='button';btn.className='srch-btn';btn.setAttribute('aria-haspopup','dialog');
 btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="2"/><path d="M10.5 7v7M7 10.5h7" stroke="currentColor" stroke-width=".9" opacity=".55"/></svg><span class="vh">'+T.btn+'</span><kbd aria-hidden="true">/</kbd>';
 btn.setAttribute('aria-label',T.btn);
 var at=nav.querySelector('.lang-sw')||nav.querySelector('.theme-sw');if(at)nav.insertBefore(btn,at);else nav.appendChild(btn);
 var box=document.createElement('div');box.className='srch';box.hidden=true;
 box.innerHTML='<div class="srch-bg" data-x></div><div class="srch-pan" role="dialog" aria-modal="true" aria-label="'+T.btn+'">'+
  '<div class="srch-top"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="2"/></svg>'+
  '<input type="search" class="srch-q" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="srch-list" aria-autocomplete="list" aria-label="'+T.btn+'" placeholder="'+PP.esc(T.ph)+'">'+
  '<button type="button" class="srch-x" data-x aria-label="'+T.close+'">Esc</button></div>'+
  '<div class="srch-body"><ul class="srch-list" id="srch-list" role="listbox" aria-label="'+T.btn+'"></ul><p class="srch-msg mono" role="status" aria-live="polite"></p></div>'+
  '<p class="srch-foot mono"><span class="srch-blk" aria-hidden="true"></span>'+T.hint+'</p></div>';
 document.body.appendChild(box);
 var q=box.querySelector('.srch-q'),list=box.querySelector('.srch-list'),msg=box.querySelector('.srch-msg'),cur=-1,hits=[],last=null;
 function sel(i){var o=list.querySelectorAll('[role=option]');if(!o.length){cur=-1;q.removeAttribute('aria-activedescendant');return}
  cur=(i+o.length)%o.length;o.forEach(function(n,j){n.setAttribute('aria-selected',j===cur?'true':'false')});
  q.setAttribute('aria-activedescendant',o[cur].id);o[cur].scrollIntoView({block:'nearest'})}
 function mark(t,words){var s=PP.esc(t);if(!words.length)return s;
  var f=PP.fold(t);if(f.length!==t.length)return s;/* only highlight when folding kept positions */
  var spans=[];words.forEach(function(w){var k=f.indexOf(w);if(k>-1)spans.push([k,k+w.length])});
  spans.sort(function(a,b){return a[0]-b[0]});var o='',p=0;
  spans.forEach(function(r){if(r[0]<p)return;o+=PP.esc(t.slice(p,r[0]))+'<mark>'+PP.esc(t.slice(r[0],r[1]))+'</mark>';p=r[1]});
  return o+PP.esc(t.slice(p))}
 function render(){
  var v=q.value.trim(),words=PP.fold(v).split(/\s+/).filter(Boolean);
  if(PP.fold(v).replace(/\s/g,'').length<2){list.innerHTML='';hits=[];msg.textContent=T.idle;sel(-1);return}
  hits=PP.searchRun(v);
  var by={},order=[];hits.forEach(function(e){if(!by[e.g]){by[e.g]=[];order.push(e.g)}if(by[e.g].length<7)by[e.g].push(e)});
  var n=0;
  list.innerHTML=order.map(function(g){return '<li role="presentation" class="srch-g"><span class="mono">'+PP.esc(T.g[g])+'</span><span class="srch-gn mono">'+hits.filter(function(e){return e.g===g}).length+'</span></li>'+
   by[g].map(function(e){return '<li role="option" id="srch-o'+(n++)+'" aria-selected="false" data-h="'+PP.esc(e.h)+'"><a href="'+PP.esc(e.h)+'" tabindex="-1"><b>'+mark(e.t,words)+'</b>'+(e.s?'<span>'+mark(e.s,words)+'</span>':'')+'</a></li>'}).join('')}).join('');
  msg.textContent=hits.length===1?T.n1:hits.length?T.n.replace('{n}',hits.length):T.none;
  sel(0)}
 function open(){if(!box.hidden)return;last=document.activeElement;box.hidden=false;root.classList.add('srch-on');btn.setAttribute('aria-expanded','true');q.focus();q.select();render()}
 function close(){if(box.hidden)return;box.hidden=true;root.classList.remove('srch-on');btn.setAttribute('aria-expanded','false');(last&&last.focus?last:btn).focus()}
 function go(h){if(!h)return;var u=new URL(h,location.href);close();
  if(u.pathname===location.pathname&&u.hash){location.hash=u.hash;PP.seek();}else location.href=u.href}
 PP.searchOpen=open;
 btn.addEventListener('click',open);
 box.addEventListener('click',function(e){if(e.target.closest('[data-x]')){close();return}
  var o=e.target.closest('[role=option]');if(o&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();go(o.getAttribute('data-h'))}});
 q.addEventListener('input',render);
 box.addEventListener('keydown',function(e){
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel(cur+(e.key==='ArrowDown'?1:-1));return}
  if(e.key==='Enter'&&e.target===q){var o=list.querySelectorAll('[role=option]')[cur];if(o){e.preventDefault();go(o.getAttribute('data-h'))}return}
  if(e.key==='Tab'){var f=[q,box.querySelector('.srch-x')],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
 document.addEventListener('keydown',function(e){
  var t=e.target,typing=t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable);
  if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){e.preventDefault();box.hidden?open():close();return}
  if(e.key==='/'&&!typing&&box.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();open()}});
};
/* PP.seek: on arrival with #find=<name>, wait for the page to render its list, then scroll to the row whose text starts with <name> and flash it. */
PP.seek=function(){
 var m=/^#find=(.+)$/.exec(location.hash);if(!m)return;
 var name;try{name=decodeURIComponent(m[1])}catch(x){return}
 var want=PP.fold(name).trim(),main=document.getElementById('main')||document.body,tries=0,redo=2;
 function hit(){
  var w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,null),n,best=null;
  while((n=w.nextNode())){var tx=PP.fold(n.nodeValue).trim();if(!tx||tx.indexOf(want)!==0)continue;
   var el=n.parentNode;if(!el||!(el.getClientRects().length||el.closest('.fd'))||el.closest('[aria-hidden=true],svg'))continue;
   /* table rows and glossary entries win over logo chips and passing mentions */
   var row=el.closest('tr,.gl-t,dt'),li=!row&&el.closest('li,article'),rank=row?(tx===want?3:2):li?(tx===want?2:0):(tx===want?1:0);row=row||li||el;
   if(!best||rank>best.r)best={el:row,r:rank};if(rank===3)break}
  return best}
 function tryIt(){
  var b=hit(),el=b&&(b.r>=2||tries>=10)?b.el:null;/* give the page's table ~1.6 s to render before settling for a lesser match */
  if(el){if(PP.unfold)PP.unfold(el);el.scrollIntoView({block:'center'});el.removeAttribute('data-pp-hit');void el.offsetWidth;el.setAttribute('data-pp-hit','');setTimeout(function(){el.removeAttribute('data-pp-hit')},2600);
   /* some pages draw their tables twice; follow the row if it was replaced */
   if(redo-->0)setTimeout(function(){if(!document.contains(el)){tries=10;tryIt()}},700);return}
  if(++tries<25)setTimeout(tryIt,160)}
 tryIt()};
window.addEventListener('hashchange',function(){if(/^#find=/.test(location.hash))PP.seek()});

/* The numbered sheets, in order. The homepage list (ol.sheets) in every language must match it,
   and every title block reads "NN of" this many. Add a new sheet here and on the 5 homepages,
   then run `python3 tools/check-sheets.py --fix` to update the written totals. */
PP.SHEETS=['what-is.html','specialties/index.html','tools.html','opportunities.html','leaders.html','countries.html',
 'future.html','influence.html','sustainability.html','ai.html','glossary.html','roadmap.html','quiz.html','calculators.html'];
/* Title blocks read "Sheet | 01 of 14", "Planche | 01 sur 14", "اللوحة | 01 من 14"...:
   keep the sheet number and the word, set the total from PP.SHEETS. */
PP.sheetTotal=function(){
 var n=PP.SHEETS.length,lbl=/^(Sheet|Planche|Blatt|Lámina|اللوحة)$/,re=/^((?:\d\d|NN)(?:\.\d+)?\s+(?:of|sur|von|de|من)\s+)\d+$/;
 document.querySelectorAll('.tb span+b').forEach(function(b){
  var t=b.textContent.trim(),m=re.exec(t);
  if(m&&lbl.test(b.previousElementSibling.textContent.trim())&&t!==m[1]+n)b.textContent=m[1]+n;
 });
};
/* Visitor counts: Vercel Web Analytics, no cookies, and only on the live addresses (not previews or local copies) */
PP.count=function(){
 if(!/^(www\.)?kerogenix\.site$/.test(location.hostname))return;
 var s=document.createElement('script');s.defer=true;s.src='/_vercel/insights/script.js';document.head.appendChild(s);
};
/* My progress and offline use: assets/js/reader.js, also used by the geology book */
PP.reader=function(){
 var s=document.createElement('script');s.src=(root.getAttribute('data-root')||'')+'assets/js/reader.js';document.head.appendChild(s);
};
function init(){PP.count();PP.reader();PP.theme();PP.lang();PP.search();PP.nav();PP.stackLabels();PP.board();PP.credit();PP.thanks();PP.seek();PP.sheetTotal()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* PP.logos(el, items, logoMap, opts): render a floating logo field.
   items: [{name, url, kind:'major'|'noc'|'service'|'tool', label}] ; logoMap: data/logos.json section (name/id -> {src}).
   Uses the real logo file when logoMap has one, else a drafted name mark. */
PP.logos=function(el,items,logoMap,opts){
  if(!el)return;opts=opts||{};var root=document.documentElement.getAttribute('data-root')||'';logoMap=logoMap||{};
  el.classList.add('logo-field');
  var tk=0;
  el.innerHTML=items.map(function(it,i){
    var key=it.key||it.name,m=logoMap[key],href=PP.url(it.url),d=((i*0.37)%3).toFixed(2);
    var mark='<i class="sq" aria-hidden="true"></i><span>'+PP.esc(it.name)+'</span>';
    var src=m&&m.src?(/^https:\/\//.test(m.src)?m.src:root+m.src):'';
    var inner;
    if(it.kind==='tool'){
      var w=String(it.name).replace(/[^A-Za-z0-9 ]/g,' ').trim().split(/\s+/),mono=(w.length>1?w[0][0]+w[1][0]:w[0].slice(0,2)).toUpperCase();
      var hue=Math.round((tk++*137.508+215)%360);
      inner='<span class="ic'+(src?'':' tint')+'" style="--h:'+hue+'" data-m="'+PP.esc(mono)+'">'+(src?'<img src="'+PP.esc(src)+'" alt="" loading="eager" decoding="async" referrerpolicy="no-referrer" data-fallback="1">':'<b>'+PP.esc(mono)+'</b>')+'</span><span>'+PP.esc(it.name)+'</span>';
    } else inner=src?'<img src="'+PP.esc(src)+'" alt="'+PP.esc(it.name)+' logo" loading="eager" decoding="async" referrerpolicy="no-referrer" data-fallback="'+PP.esc(it.name)+'"><span class="lg-n">'+PP.esc(it.name)+'</span>':mark;
    var lab=it.label?' <small>'+PP.esc(it.label)+'</small>':'';
    return (href?'<a class="lg" href="'+PP.esc(href)+'" target="_blank" rel="noopener"':'<span class="lg"')+' data-k="'+PP.esc(it.kind||'')+'" style="--d:-'+d+'s">'+inner+lab+(href?'</a>':'</span>');
  }).join('');
  el.querySelectorAll('img[data-fallback]').forEach(function(img){img.addEventListener('error',function(){var ic=img.parentNode;if(ic&&ic.classList.contains('ic')){ic.classList.add('tint');var b=document.createElement('b');b.textContent=ic.getAttribute('data-m');img.replaceWith(b);return}var sp=document.createElement('i');sp.className='sq';sp.setAttribute('aria-hidden','true');img.replaceWith(sp);});});
};

/* PP.escalator(el, rows): turn a logo field into an "escalator" of moving rows.
   Tiles run right to left along row 1; when one leaves on the left it comes back in on the right of row 2, and so on.
   After the last row it returns to the first. Pauses on hover, keyboard focus, or when off screen. Reduced motion keeps the static wall. */
PP.escalator=function(el,rows,speed){
  if(!el||el.classList.contains('esc'))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  speed=speed||38;var GAP=14;
  var src=[].slice.call(el.querySelectorAll('.lg'));if(!src.length)return;
  el.classList.add('esc');el.innerHTML='';
  var rowEls=[];for(var r=0;r<rows;r++){var d=document.createElement('div');d.className='esc-row';el.appendChild(d);rowEls.push(d)}
  var items=[],L=0,W=0,s0=0,last=0,paused=false,visible=true;
  function mk(node,hidden){var n=node.cloneNode(true);if(hidden){n.setAttribute('aria-hidden','true');n.setAttribute('tabindex','-1')}return n}
  function build(){
    items.forEach(function(it){it.a.remove();it.b.remove()});items=[];W=el.clientWidth;
    var set=0;L=0;
    while(set<1||L<rows*W+600){src.forEach(function(t){var a=mk(t,set>0),b=mk(t,true);rowEls[0].appendChild(a);rowEls[0].appendChild(b);items.push({a:a,b:b,w:0,r:0,rb:0})});set++;
      measure();if(set>6)break}
    // fix up fallback-image errors on clones
    el.querySelectorAll('img[data-fallback]').forEach(function(img){img.addEventListener('error',function(){var ic=img.parentNode;if(ic&&ic.classList&&ic.classList.contains('ic')){ic.classList.add('tint');var b=document.createElement('b');b.textContent=ic.getAttribute('data-m');img.replaceWith(b);return}var sp=document.createElement('i');sp.className='sq';img.replaceWith(sp)})});
    place();
  }
  function measure(){L=0;items.forEach(function(it){it.w=Math.max(it.a.offsetWidth,it.b.offsetWidth);L+=it.w+GAP;it.off=L})}
  var mt;function remeasure(){clearTimeout(mt);mt=setTimeout(function(){measure();place()},60)}
  function put(n,row,x,show){if(!show){n.style.visibility='hidden';return}
    if(n.parentNode!==rowEls[row])rowEls[row].appendChild(n);n.style.visibility='';n.style.transform='translate3d('+x.toFixed(1)+'px,0,0)'}
  function place(){
    for(var i=0;i<items.length;i++){var it=items[i];var s=((it.off+s0)%L+L)%L;var r=Math.floor(s/W),x=W-(s-r*W);
      put(it.a,Math.min(r,rows-1),x,r<rows);
      var rp=r-1,xp=x-W;put(it.b,Math.max(0,Math.min(rp,rows-1)),xp,rp>=0&&rp<rows&&xp>-it.w)}
  }
  function frame(t){var dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!paused&&visible){s0+=speed*dt;place()}requestAnimationFrame(frame)}
  el.addEventListener('mouseenter',function(){paused=true});el.addEventListener('mouseleave',function(){paused=false});
  el.addEventListener('focusin',function(){paused=true});el.addEventListener('focusout',function(){paused=false});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){visible=es[0].isIntersecting}).observe(el);
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(el.clientWidth!==W)build()},200)});
  build();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(build);
  requestAnimationFrame(frame);
};
