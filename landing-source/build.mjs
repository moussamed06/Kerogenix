/* Writes the landing journey into the five home pages. node landing-source/build.mjs
   Only <main>, the footer, and the landing page's own scripts, styles and fonts are touched; head tags and menu stay. */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import TEXT from './text.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..');
const img=(a,c='fr')=>`<img class="${c}" ${a} alt="">`,L=(n,x='')=>img(`data-l="${n}"${x}`),S=(n,x='')=>img(`data-s="${n}"${x}`,'sp');
for(const [lang,t] of Object.entries(TEXT)){const en=lang==='en',file=path.join(root,en?'':lang,'index.html'),up=en?'':'../';let h=fs.readFileSync(file,'utf8');
 const nav=h.match(/<ul class="links"[^>]*>([\s\S]*?)<\/ul>/)[1].replace(/ class="home-l"| aria-current="page"/g,''),logo=h.match(/<svg class="logo"[\s\S]*?<\/svg>/)[0],num=x=>lang==='ar'?x.replace(/(\d+[⅜⅝]?″)/g,'\u2066$1\u2069'):x;
 const say=(id,x,href)=>`   <article class="say" id="${id}">\n    <h2>${x[0]}</h2>\n    <p>${num(x[1])}</p>${href?`\n    <a class="more" href="${href}">${x[2]}</a>`:''}\n   </article>\n`;
 const li=(names,urls)=>names.map((n,i)=>`<li><a href="${urls[i]}"${/^\.\.\//.test(urls[i])?' hreflang="en"':''}>${n}</a></li>`).join('');
 const G=['geoscience','reservoir','drilling','completions','production','midstream','hse'],M=t.marks,mk=[['trip','t1',M[0]],['t2','t2',`30″ 80 ${t.m}`],['t3','t3',`20″ 600 ${t.m}`],['t4','t4',`13⅜″ 1800 ${t.m}`],['t5','t5',`9⅝″ 2900 ${t.m}`],['t6','t6',t.liner],['t7','t7',M[1]],['t8','t8',M[2]],['t9','t9',M[3]],['t10','t10',M[4]]];
 const main=`<main id="main">
<section class="trip" id="trip" aria-label="${t.aria}">
 <div class="stage" id="stage">
  <div class="art" aria-hidden="true">
   <div class="sc" id="s1">
    ${L('s1-sky')}<p class="word" id="word">Kerogenix</p>${L('s1-mid')}<canvas class="sp" id="rigA"></canvas>
   </div>
   <div class="sc" id="floor0">${S('deck')}<i id="pit"></i></div>
   <div class="sc" id="s2">
    <div class="col" id="rock">${['s2-soil','s3-water','s4-shale','s5-deep','s7-rock','s6-base'].map(n=>L(n)).join('')}</div>
    ${L('s2-near')}${L('s4-near')}${L('s7-near')}
    ${S('fossil')}
    <div class="col" id="logc"></div>
    <div class="col" id="well"></div>
    <div class="col" id="tool">${S('pipe').repeat(3)}${S('bit26')}</div>
    <div class="col" id="shots"></div><div class="col" id="lin"></div><div class="col" id="jets"></div>
   </div>
   <div class="sc" id="floor">${S('bore')}${S('table')}<canvas class="sp" id="rigB"></canvas></div>
   ${img('id="near1" data-l="s1-near"')}
  </div>
  <article class="say" id="t1">
   <h1><span class="vh">Kerogenix. </span>${t.t1}</h1>
   <div class="go"><button class="act" type="button" id="start">${t.start}</button><a href="quiz.html">${t.quiz1}</a></div>
  </article>
  <div class="col" id="words">
${say('t2',t.t2,'what-is.html')}${say('t3',t.t3,'specialties/index.html')}${say('t4',t.t4,'tools.html')}${say('t5',t.t5,'opportunities.html')}${say('t7',t.t7)}${say('t6',t.t6,'leaders.html')}  </div>
  <div class="sc" id="s8">
   ${L('pore-oil')}
   <article class="say" id="t8">
    <div class="mid"><h2>${t.t8[0]}</h2>
    <p>${t.t8[1]}</p></div>
    <ol class="grains">
${t.g.map((x,i)=>`     <li><a href="specialties/${G[i]}.html"><img data-s="g${i+1}" alt=""><span><b>${x[0]}</b> <small>${x[1]}</small></span></a></li>`).join('\n')}
    </ol>
   </article>
   ${L('pore-near')}
  </div>
  ${img('id="throat" data-s="throat" aria-hidden="true"','sp')}
  <div class="art" aria-hidden="true">
   <div class="sc" id="s9">
    ${L('n-sky',' data-n')}${[1,2,3,4,5,6].map(i=>`<i class="ring" style="--r:var(--r${i})"></i>`).join('')}${img('data-s="globe" data-n','sp globe')}<i id="dot"></i>${L('s1-mid',' data-k="n-mid" data-n')}${S('rig-mast',' data-n')}${S('rig-base',' data-n')}${S('bop',' data-n')}${L('s1-near',' data-k="n-near" data-n')}
   </div>
   <div class="sc" id="ride"><div class="col" id="tb"><i id="line"></i>${L('tube-end')}</div></div>
  </div>
  <article class="say" id="t9">
   <h2>${t.t9[0]}</h2>
   <p>${t.t9[1]}</p>
   <ul class="far">${li(t.t9[2],['countries.html','future.html','influence.html','sustainability.html','ai.html'])}</ul>
  </article>
  <article class="say" id="t10">
   <h2>${t.t10[0]}</h2>
   <div class="go"><a class="act" href="quiz.html">${t.t10[1]}</a></div>
   <ul class="far">${li(t.t10[2],['roadmap.html','glossary.html','exam.html','calculators.html',up+'field-lab/index.html','book.html'])}</ul>
  </article>
  <nav class="gauge" id="gauge" aria-label="${t.depth}">
   <ol>
${mk.map(([a,b,c])=>`    <li><a href="#${a}" data-go="${b}"><span>${lang==='ar'?num(c):c}</span></a></li>`).join('\n')}
   </ol><i id="mark"></i>
  </nav>
  <div class="ctl" id="ctl"><output class="m" id="depth" aria-live="off">0 ${t.m}</output><button type="button" id="auto" aria-pressed="false" data-on="${t.stop}" data-off="${t.auto}">${t.auto}</button><button type="button" id="spd" data-word="${t.speed}" aria-label="${t.speed} 1×" title="${t.speed}">1×</button><button type="button" id="snd" data-src="${up}assets/audio/journey.mp3" aria-pressed="false" aria-label="${t.music}" title="${t.music}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/><path class="off" d="M3 3l18 18"/></svg></button></div>
 </div>
</section>

<section class="after"><div class="wrap">
 <div class="part"><h2>${t.co[0]}</h2><p>${t.co[1]}</p><div id="co-field" class="ff" role="list" aria-label="${t.co[2]}"></div></div>
 <div class="part"><h2>${t.tl[0]}</h2><p>${t.tl[1]}</p><div id="tl-field" class="ff" role="list" aria-label="${t.tl[2]}"></div></div>
 <div class="film" id="promo">
  <div><h2>${t.film[0]}</h2><p>${t.film[1]}</p><a href="${up}assets/video/kerogenix-promo.mp4" download>${t.film[2]}</a></div>
  <video controls playsinline muted loop preload="metadata" poster="${up}assets/video/kerogenix-promo-poster.jpg" aria-label="${t.film[3]}"><source src="${up}assets/video/kerogenix-promo.mp4" type="video/mp4"></video>
 </div>
</div></section>
</main>

<footer class="site foot" id="index"><div class="wrap">
 ${logo}
 <p>${t.foot}</p>
 <nav aria-label="${t.nav}"><ul>${nav.trim()}<li><a href="sources.html">${t.src}</a></li></ul></nav>
</div></footer>`;
 /* French: no line break inside a number or before ? and : */
 const page=lang==='fr'?main.replace(/(\d) (\d{3})/g,'$1\u00a0$2').replace(/([a-zé]) ([?:])/g,'$1\u00a0$2'):main;
 const a=h.indexOf('<main id="main"'),b=h.indexOf('</footer>',a);if(a<0||b<0)throw Error(file);h=h.slice(0,a)+page+h.slice(b+9);
 if(!h.includes('css/trip.css'))h=h.replace(/(<link rel="stylesheet" href="([^"]*)css\/home\.css">)/,'$1\n<link rel="stylesheet" href="$2css/trip.css">');
 h=h.replace(/<script src="([^"]*)js\/home\.js" defer><\/script>/,'<script src="$1js/fields.js" defer></script>\n<script src="$1js/trip.js" defer></script>');
 h=h.replace(/(?:<script src="[^"]*js\/rig3d\.js" defer><\/script>\n)?<script src="([^"]*)js\/trip\.js" defer><\/script>/,'<script src="$1js/rig3d.js" defer></script>\n<script src="$1js/trip.js" defer></script>');
 h=h.replace(/family=Inter:wght@[\d;]+/,'family=Inter:wght@400;500;600;700;800').replace(/IBM\+Plex\+Sans\+Arabic:wght@[\d;]+/,'IBM+Plex+Sans+Arabic:wght@300;400;500;600;700');
 fs.writeFileSync(file,h);console.log(lang,(h.length/1024).toFixed(0)+' KB')}
