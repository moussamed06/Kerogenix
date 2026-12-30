#!/usr/bin/env python3
"""Writes the landing page in five languages: index.html, fr/, de/, es/, ar/.
The menu, the rows of companies and software, the video and the footer are taken from drill.html (the scroll-drilled well) of the
same language, so both pages always carry the same links. The story's words are below.
Run from the site root: python3 landing-source/time/build.py && python3 tools/seo.py"""
import html, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = "https://www.kerogenix.site/"
SPEC = ["geoscience", "reservoir", "drilling", "completions", "production", "midstream", "hse"]
WORLD = ["countries.html", "future.html", "influence.html", "sustainability.html", "ai.html"]

C = {
"en": dict(
  title="Every drop of oil was once alive", desc="A free guide for petroleum engineering students. Scroll through 150 million years, from living plankton to the well, and find your place in the job.",
  aria="150 million years, from living plankton to the well",
  h=["Every drop of oil was once alive.", "It begins with plankton.", "It died, sank and was buried.", "Heat broke it into oil.", "It rose until rock stopped it.", "Now it needs an engineer.", "Seven engineers share one well. Which are you?", "One well, and the world around it.", "150 million years led here. Your turn."],
  p=["Learn petroleum engineering, free. Scroll through the 150 million years that made the job possible.",
     "About 150 million years ago, the young North Sea was full of life too small to see. This is a radiolarian: one cell, living inside a skeleton of glass.",
     "Dead plankton settled in still, airless mud. Layer after layer pressed the mud into rock, and what was left of the life in it became kerogen. Our name comes from that word.",
     "A few kilometres down, at around 100 °C, kerogen slowly cracks into smaller molecules. This one is octane. Engineers use software to work out when and where it happened.",
     "Oil is lighter than water, so it climbs from pore to pore. Under a dome of tight rock, it has nowhere left to go.",
     "Someone has to find that trap, drill to it and bring the oil up safely. Internships, graduate programmes and scholarships are the way in.",
     "Choose a drop, or <a href=\"specialties/index.html\">see all the specialties</a>.",
     "The ten countries that produce the most oil glow orange. Follow the barrel from here."],
  start="Start the clock", more=["Start with the basics", "Read the geology book", "Browse the tools", "Open a real field in 3D"],
  rig=["Find opportunities", "Meet the leaders", "Drill the well yourself"],
  journey="Oil journey", eng="Engineering", ticks=["The sea", "Plankton", "Burial", "Heat", "The trap", "The rig", "Seven specialties", "The world", "Your turn"], tl="Moments in the story",
  flat=["Static version", "Animated version"], play="Play the story", stop="Pause the story", when=dict(many="{n} million years ago", one="1 million years ago", now="Today")),
"fr": dict(
  title="Chaque goutte de pétrole a été vivante", desc="Un guide gratuit pour les étudiants en ingénierie pétrolière. Parcourez 150 millions d’années, du plancton vivant jusqu’au puits, et trouvez votre place dans ce métier.",
  aria="150 millions d’années, du plancton vivant jusqu’au puits",
  h=["Chaque goutte de pétrole a été vivante.", "Tout commence par le plancton.", "Il est mort, a coulé et a été enfoui.", "La chaleur l’a changé en pétrole.", "Il est monté jusqu’à ce qu’une roche l’arrête.", "Il lui faut maintenant un ingénieur.", "Sept ingénieurs, un seul puits. Lequel êtes-vous ?", "Un puits, et le monde autour.", "150 millions d’années pour en arriver là. À vous."],
  p=["Apprenez l’ingénierie pétrolière gratuitement. Faites défiler les 150 millions d’années qui ont rendu ce métier possible.",
     "Il y a environ 150 millions d’années, la jeune mer du Nord grouillait d’une vie trop petite pour être vue. Voici un radiolaire : une seule cellule, dans un squelette de verre.",
     "Le plancton mort s’est déposé dans une boue calme et sans oxygène. Couche après couche, la boue est devenue roche, et ce qui restait de cette vie est devenu du kérogène. Notre nom vient de ce mot.",
     "À quelques kilomètres de profondeur, vers 100 °C, le kérogène se brise lentement en molécules plus petites. Celle-ci est l’octane. Les ingénieurs calculent avec des logiciels où et quand cela s’est produit.",
     "Le pétrole est plus léger que l’eau : il monte de pore en pore. Sous un dôme de roche étanche, il ne peut plus aller nulle part.",
     "Il faut trouver ce piège, forer jusqu’à lui et remonter le pétrole en toute sécurité. Stages, programmes jeunes diplômés et bourses ouvrent la porte.",
     "Choisissez une goutte, ou <a href=\"specialties/index.html\">voyez toutes les spécialités</a>.",
     "Les dix pays qui produisent le plus de pétrole brillent en orange. Suivez le baril à partir d’ici."],
  start="Lancer l’horloge", more=["Commencer par les bases", "Lire le livre de géologie", "Parcourir les outils", "Ouvrir un vrai gisement en 3D"],
  rig=["Trouver des opportunités", "Découvrir les acteurs majeurs", "Forer le puits vous-même"],
  journey="Le voyage du pétrole", eng="Ingénierie", ticks=["La mer", "Le plancton", "L’enfouissement", "La chaleur", "Le piège", "L’appareil de forage", "Sept spécialités", "Le monde", "À vous"], tl="Les moments de l’histoire",
  flat=["Version statique", "Version animée"], play="Lancer l’histoire", stop="Mettre l’histoire en pause", when=dict(many="Il y a {n} millions d’années", one="Il y a 1 million d’années", now="Aujourd’hui")),
"de": dict(
  title="Jeder Tropfen Öl war einmal lebendig", desc="Ein kostenloser Leitfaden für Studierende der Erdöl- und Erdgastechnik. Scroll durch 150 Millionen Jahre, vom lebenden Plankton bis zur Bohrung, und finde deinen Platz im Beruf.",
  aria="150 Millionen Jahre, vom lebenden Plankton bis zur Bohrung",
  h=["Jeder Tropfen Öl war einmal lebendig.", "Am Anfang steht Plankton.", "Es starb, sank und wurde begraben.", "Hitze machte Öl daraus.", "Es stieg, bis Gestein es aufhielt.", "Jetzt braucht es jemanden wie dich.", "Sieben Fachleute, eine Bohrung. Wer bist du?", "Eine Bohrung und die Welt um sie herum.", "150 Millionen Jahre bis hierher. Jetzt du."],
  p=["Lerne Erdöl- und Erdgastechnik, kostenlos. Scroll durch die 150 Millionen Jahre, die diesen Beruf möglich gemacht haben.",
     "Vor etwa 150 Millionen Jahren war die junge Nordsee voller Leben, zu klein für das Auge. Das hier ist ein Strahlentierchen: eine einzige Zelle in einem Skelett aus Glas.",
     "Totes Plankton sank in stillen Schlamm ohne Sauerstoff. Schicht um Schicht presste ihn zu Gestein, und aus den Resten des Lebens wurde Kerogen. Von diesem Wort kommt unser Name.",
     "Einige Kilometer tief, bei rund 100 °C, zerfällt Kerogen langsam in kleinere Moleküle. Dieses hier ist Oktan. Wann und wo das geschah, berechnet man mit Software.",
     "Öl ist leichter als Wasser, also steigt es von Pore zu Pore. Unter einer Kuppel aus dichtem Gestein geht es nicht mehr weiter.",
     "Jemand muss diese Falle finden, sie anbohren und das Öl sicher fördern. Praktika, Traineeprogramme und Stipendien sind der Weg hinein.",
     "Wähle einen Tropfen oder <a href=\"specialties/index.html\">sieh dir alle Fachgebiete an</a>.",
     "Die zehn Länder mit der größten Ölförderung leuchten orange. Folge dem Barrel von hier aus."],
  start="Zeitreise starten", more=["Mit den Grundlagen beginnen", "Das Geologiebuch lesen", "Werkzeuge durchsuchen", "Ein echtes Ölfeld in 3D öffnen"],
  rig=["Chancen finden", "Branchenführer kennenlernen", "Selbst bohren"],
  journey="Die Reise des Öls", eng="Engineering", ticks=["Das Meer", "Plankton", "Begraben", "Hitze", "Die Falle", "Der Bohrturm", "Sieben Fachgebiete", "Die Welt", "Jetzt du"], tl="Stationen der Geschichte",
  flat=["Statische Version", "Animierte Version"], play="Geschichte abspielen", stop="Geschichte anhalten", when=dict(many="Vor {n} Millionen Jahren", one="Vor 1 Million Jahren", now="Heute")),
"es": dict(
  title="Cada gota de petróleo estuvo viva", desc="Una guía gratuita para estudiantes de ingeniería de petróleos. Recorre 150 millones de años, del plancton vivo hasta el pozo, y encuentra tu lugar en el oficio.",
  aria="150 millones de años, del plancton vivo hasta el pozo",
  h=["Cada gota de petróleo estuvo viva.", "Todo empieza con el plancton.", "Murió, se hundió y quedó enterrado.", "El calor lo convirtió en petróleo.", "Subió hasta que la roca lo detuvo.", "Ahora hace falta alguien como tú.", "Siete especialistas, un solo pozo. ¿Cuál eres tú?", "Un pozo, y el mundo a su alrededor.", "150 millones de años para llegar aquí. Te toca."],
  p=["Aprende ingeniería de petróleos gratis. Recorre los 150 millones de años que hicieron posible este oficio.",
     "Hace unos 150 millones de años, el joven mar del Norte estaba lleno de vida demasiado pequeña para verla. Esto es un radiolario: una sola célula, dentro de un esqueleto de vidrio.",
     "El plancton muerto se posó en un barro quieto y sin oxígeno. Capa tras capa, el barro se hizo roca, y lo que quedaba de esa vida se convirtió en kerógeno. De esa palabra viene nuestro nombre.",
     "A unos kilómetros de profundidad, a unos 100 °C, el kerógeno se rompe poco a poco en moléculas más pequeñas. Esta es el octano. Con software se calcula cuándo y dónde ocurrió.",
     "El petróleo es más ligero que el agua, así que sube de poro en poro. Bajo un domo de roca sellante, ya no puede ir a ningún lado.",
     "Alguien tiene que encontrar esa trampa, perforar hasta ella y sacar el petróleo con seguridad. Las prácticas, los programas para graduados y las becas son la puerta de entrada.",
     "Elige una gota o <a href=\"specialties/index.html\">mira todas las especialidades</a>.",
     "Los diez países que más petróleo producen brillan en naranja. Sigue el barril desde aquí."],
  start="Poner en marcha el reloj", more=["Empezar por lo básico", "Leer el libro de geología", "Explorar las herramientas", "Abrir un campo real en 3D"],
  rig=["Buscar oportunidades", "Conocer a los líderes", "Perfora tú el pozo"],
  journey="El viaje del petróleo", eng="Ingeniería", ticks=["El mar", "El plancton", "El entierro", "El calor", "La trampa", "La torre", "Siete especialidades", "El mundo", "Te toca"], tl="Momentos de la historia",
  flat=["Versión estática", "Versión animada"], play="Reproducir la historia", stop="Pausar la historia", when=dict(many="Hace {n} millones de años", one="Hace 1 millón de años", now="Hoy")),
"ar": dict(
  title="كل قطرة نفط كانت يومًا حيّة", desc="دليل مجاني لطلاب هندسة البترول. مرّر عبر 150 مليون سنة، من العوالق الحية إلى البئر، واعثر على مكانك في هذه المهنة.",
  aria="150 مليون سنة، من العوالق الحية إلى البئر",
  h=["كل قطرة نفط كانت يومًا حيّة.", "البداية من العوالق.", "ماتت وغرقت ودُفنت.", "حوّلتها الحرارة إلى نفط.", "صعد النفط حتى أوقفه الصخر.", "والآن يحتاج إلى مهندس.", "سبعة مهندسين وبئر واحدة. أيّهم أنت؟", "بئر واحدة، والعالم من حولها.", "150 مليون سنة أوصلتنا إلى هنا. حان دورك."],
  p=["تعلّم هندسة البترول مجانًا. مرّر عبر 150 مليون سنة جعلت هذه المهنة ممكنة.",
     "قبل نحو 150 مليون سنة، كان بحر الشمال الفتيّ مليئًا بحياة أصغر من أن تُرى. هذا كائن من الشعاعيات: خلية واحدة تعيش داخل هيكل من زجاج.",
     "استقرت العوالق الميتة في طين ساكن بلا أكسجين. وطبقةً بعد طبقة صار الطين صخرًا، وتحوّل ما بقي من تلك الحياة إلى كيروجين. ومن هذه الكلمة جاء اسمنا.",
     "على عمق بضعة كيلومترات، وعند نحو 100 درجة مئوية، يتكسّر الكيروجين ببطء إلى جزيئات أصغر. هذا الجزيء هو الأوكتان. ويستعين المهندسون بالبرمجيات لمعرفة متى وأين حدث ذلك.",
     "النفط أخف من الماء، فيصعد من مسام إلى أخرى. وتحت قبة من الصخر الكتيم لا يبقى له طريق.",
     "لا بد من أن يجد أحدهم هذه المصيدة ويحفر إليها ويُخرج النفط بأمان. التدريب وبرامج الخريجين والمنح هي باب الدخول.",
     "اختر قطرة، أو <a href=\"specialties/index.html\">اطّلع على كل التخصصات</a>.",
     "الدول العشر الأكثر إنتاجًا للنفط تتوهج بالبرتقالي. تتبّع البرميل من هنا."],
  start="ابدأ الرحلة", more=["ابدأ بالأساسيات", "اقرأ كتاب الجيولوجيا", "تصفّح الأدوات", "افتح حقلًا حقيقيًا ثلاثي الأبعاد"],
  rig=["ابحث عن الفرص", "تعرّف على الشركات الرائدة", "احفر البئر بنفسك"],
  journey="رحلة النفط", eng="الهندسة", ticks=["البحر", "العوالق", "الدفن", "الحرارة", "المصيدة", "الحفّارة", "سبعة تخصصات", "العالم", "دورك"], tl="لحظات القصة",
  flat=["نسخة ثابتة", "نسخة متحركة"], play="شغّل القصة", stop="أوقف القصة مؤقتًا", when=dict(many="قبل {n} مليون سنة", few="قبل {n} ملايين سنة", two="قبل مليوني سنة", one="قبل مليون سنة", now="اليوم")),
}


def one(pattern, src, flags=re.S):
    m = re.search(pattern, src, flags)
    if not m:
        raise SystemExit("not found in drill.html: " + pattern)
    return m


def page(lang):
    d, c = ROOT / ("" if lang == "en" else lang), C[lang]
    src = (d / "drill.html").read_text(encoding="utf-8")
    up = "" if lang == "en" else "../"
    A = lambda s: html.escape(s, quote=True)
    menu = dict(re.findall(r'<a href="([^"]+)"[^>]*>([^<]+)</a>', one(r'<ul class="links".*?</ul>', src).group(0)))
    far = lambda art: re.findall(r"<li>(<a .*?</a>)</li>", one(rf'<article class="say" id="{art}">.*?</article>', src).group(0))
    names = re.findall(r"<b>(.*?)</b> <small>(.*?)</small>", one(r'<ol class="grains">.*?</ol>', src).group(0))
    quiz = one(r'<a class="act" href="quiz.html">(.*?)</a>', src).group(1)
    world, turn = far("t9"), far("t10")
    assert len(names) == 7 and len(world) == 5
    turn[-1:-1] = [f'<a href="journey/index.html">{menu.get("journey/index.html", c["journey"])}</a>', f'<a href="engineering/index.html">{menu.get("engineering/index.html", c["eng"])}</a>']
    li = lambda xs: "".join(f"<li>{x}</li>" for x in xs)
    lab = f'{up}field-lab/index.html"' + (' hreflang="en' if up else "") + '"'
    links = ["what-is.html\"", "book.html\"", "tools.html\"", lab]
    spd, snd = one(r'<button type="button" id="spd".*?</button>', src).group(0), one(r'<button type="button" id="snd".*?</button>', src).group(0)
    when = " ".join(f'data-{k}="{A(v)}"' for k, v in c["when"].items())
    say = []
    for i, h in enumerate(c["h"]):
        if i == 0:
            body = f'<h1><span class="vh">Kerogenix. </span>{h}</h1><div><p>{c["p"][0]}</p><div class="go"><button class="act" type="button" data-go="1">{c["start"]}</button><a href="quiz.html">{quiz}</a></div></div>'
        else:
            body = f"<h2>{h}</h2>" + (f"<p>{c['p'][i]}</p>" if i < len(c["p"]) else "")
            if i <= 4:
                body += f'<a class="more" href="{links[i - 1]}>{c["more"][i - 1]}</a>'
            elif i == 5:
                body += '<ul class="far">' + li(f'<a href="{u}">{t}</a>' for u, t in zip(["opportunities.html", "leaders.html", "drill.html"], c["rig"])) + "</ul>"
            elif i == 7:
                body += f'<ul class="far">{li(world)}</ul>'
            elif i == 8:
                body += f'<div class="go"><a class="act" href="quiz.html">{quiz}</a></div><ul class="far">{li(turn)}</ul>'
        say.append(f' <article class="say" id="s{i}">{body}</article>')
        if i == 6:
            say.append(' <ol id="seven">' + li(f'<a href="specialties/{s}.html"><b>{n}</b><small>{w}</small></a>' for s, (n, w) in zip(SPEC, names)) + "</ol>")
    ticks = "".join(f'<li><a href="#s{i}" data-go="{i}"><span>{t}</span></a></li>' for i, t in enumerate(c["ticks"]))
    story = f'''<section id="trip" aria-label="{A(c["aria"])}">
<div id="stage">
 <canvas id="gl" aria-hidden="true"></canvas>
 <button id="flat" type="button" hidden><span class="to-flat">{c["flat"][0]}</span><span class="to-live">{c["flat"][1]}</span></button>
{chr(10).join(say)}
 <div id="clock"><div id="ctl"><button id="auto" type="button" aria-pressed="false" aria-label="{A(c["play"])}" title="{A(c["play"])}" data-off="{A(c["play"])}" data-on="{A(c["stop"])}"><svg viewBox="0 0 18 18" aria-hidden="true"><path class="a" d="M4 1.5v15l12-7.5z"/><path class="b" d="M3 2h4v14H3zM11 2h4v14h-4z"/></svg></button>{spd}{snd}</div><div id="when" {when}>{c["when"]["many"].replace("{n}", "150")}</div><ol id="ticks" aria-label="{A(c["tl"])}">{ticks}<i id="bead" aria-hidden="true"></i></ol></div>
</div>
</section>
'''
    s = src
    a, b = s.index('<section class="trip"'), s.index('<section class="after">')
    s = s[:a] + story + "\n" + s[b:]
    s = re.sub(r"<title>.*?</title>", lambda m: f"<title>Kerogenix | {c['title']}</title>", s, count=1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + A(c["desc"]), s, count=1)
    s = re.sub(r'(hreflang="[^"]+" href="[^"]*?)drill\.html"', r'\1"', s)
    s = re.sub(r'<link rel="stylesheet" href="[^"]*home\.css">\n', "", s)
    s = s.replace("assets/css/trip.css", "assets/css/time.css").replace("assets/js/trip.js", "assets/js/time.js")
    s = re.sub(r'<script src="[^"]*rig3d\.js" defer></script>\n', "", s)
    s = s.replace('<body class="home">', '<body class="home time">')
    s = s.replace('class="home-l">', 'class="home-l" aria-current="page">', 1)
    # the static version is the default, set before the first paint; the animated one is remembered once chosen; the video then waits for a tap
    n = s.count("classList.add('rm')</script>"); assert n == 1
    s = s.replace("classList.add('rm')</script>", "classList.add('rm');var kx;try{kx=localStorage.getItem('kx-flat')}catch(e){}if(kx!=='0')document.documentElement.classList.add('flat')</script>")
    n = s.count("matchMedia('(pointer: coarse)').matches)return;"); assert n == 1
    s = s.replace("matchMedia('(pointer: coarse)').matches)return;", "matchMedia('(pointer: coarse)').matches||document.documentElement.classList.contains('flat'))return;")
    (d / "index.html").write_text(s, encoding="utf-8")


for lang in C:
    page(lang)
print("written:", ", ".join(C))
