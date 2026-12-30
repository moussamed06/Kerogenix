#!/usr/bin/env python3
"""Kerogenix search and sharing tags: one script keeps every page's head in line.

What it writes
  - In every served page, one block between <!-- seo:start --> and <!-- seo:end --> just before </head>:
    canonical link, Open Graph and Twitter card tags (from the page's own <title> and meta description),
    and JSON-LD structured data.
  - sitemap.xml (every served page in all 5 languages, plus the book) and robots.txt.

The block is rewritten from scratch on every run, so the script is safe to run again and again.
hreflang links are NOT written here; they live in their own lines in each head.

Usage
  python3 tools/seo.py           update pages, sitemap.xml and robots.txt
  python3 tools/seo.py --check   change nothing; exit 1 and list the files that are out of date

Run it after adding a page (copy _template.html, which already holds an empty block) and after rebuilding
the book (book-source/scripts/publish_site.sh runs it for you).
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.kerogenix.site"
LANGS = ["en", "fr", "de", "es", "ar"]

# Share cards (1200 x 630 PNG), one per page key and language, drawn by the Designer:
# assets/og/og-<key>-<lang>.png. A page's key is its file stem (tools.html -> tools); see share_key().
# Pages with no card of their own (a new page, flashcards, petrobowl) use "default". 404 pages get no card.
SHARE_DIR = "assets/og"
SHARE_W, SHARE_H = 1200, 630
SHARE_KEYS = {"default", "home", "what-is", "specialties", "tools", "opportunities", "leaders", "countries", "future", "influence", "sustainability", "ai", "glossary", "roadmap", "quiz", "calculators", "book"}
# Alt text for each card, written by the Designer. FR, DE, ES and AR await the Translator's native check.
SHARE_ALT = {
    "en": {
        "home": "Every drop of oil was once alive. The word Kerogenix written in glowing plankton in a deep green sea.",
        "default": "Scrolling drills the well. A free guide for petroleum engineering students. Engineering drawing of a well section with its casing strings. Kerogenix",
        "what-is": "What is petroleum engineering? Getting energy out of rock, safely. Engineering drawing of an oil trap under an anticline. Kerogenix",
        "specialties": "Seven specialties, one path from rock to market. Engineering drawing of the seven specialties as numbered steps. Kerogenix",
        "tools": "The software behind every decision. Know the names before you meet them. Engineering drawing of a software window showing a well log. Kerogenix",
        "opportunities": "Careers in petroleum engineering: a well path, not a ladder. Engineering drawing of a directional well path reaching a target. Kerogenix",
        "leaders": "Who runs the industry, and who hires you. Engineering drawing of onshore rigs and an offshore platform. Kerogenix",
        "countries": "Which countries lead, and by how much. Engineering drawing of a ranked bar chart of ten countries. Kerogenix",
        "future": "The future of oil and gas: three scenarios, one set of skills. Engineering drawing of three energy scenarios from today onward. Kerogenix",
        "influence": "Oil and gas shape more than energy, they shape power. Engineering drawing of oil tankers passing through a strait. Kerogenix",
        "sustainability": "Sustainability: cutting emissions with subsurface skills. Engineering drawing of CO₂ injected below a caprock. Kerogenix",
        "ai": "AI in petroleum engineering: a tool, not a replacement. Engineering drawing of a well log feeding a neural network. Kerogenix",
        "glossary": "Every term you will meet, A to Z. Plain words, standard meanings. Engineering drawing of a letter grid from A to Z. Kerogenix",
        "roadmap": "Learn any specialty for free, step by step. Foundations, core, advanced. Engineering drawing of three steps leading to a flag. Kerogenix",
        "quiz": "Which specialty fits you? Engineering drawing of a decision tree of questions. Kerogenix",
        "calculators": "Ten calculators for the numbers you use every week. Engineering drawing of the hydrostatic pressure formula and a pressure gauge. Kerogenix",
        "book": "Petroleum geology, the whole textbook, free. Engineering drawing of an open book with a rock column. Kerogenix",
    },
    "fr": {
        "home": "Chaque goutte de pétrole a été vivante. Le mot Kerogenix écrit en plancton lumineux dans une mer vert profond.",
        "default": "Faire défiler, c’est forer le puits. Un guide gratuit pour les étudiants en ingénierie pétrolière. Dessin technique : une coupe de puits avec ses tubages. Kerogenix",
        "what-is": "Qu’est-ce que l’ingénierie pétrolière ? Extraire l’énergie de la roche, en toute sécurité. Dessin technique : un piège pétrolier sous un anticlinal. Kerogenix",
        "specialties": "Sept spécialités, un seul chemin de la roche au marché. Dessin technique : les sept spécialités en étapes numérotées. Kerogenix",
        "tools": "Les logiciels derrière chaque décision. Connaissez leurs noms avant de les rencontrer. Dessin technique : une fenêtre de logiciel avec une diagraphie. Kerogenix",
        "opportunities": "Les carrières en ingénierie pétrolière : une trajectoire de puits, pas une échelle. Dessin technique : une trajectoire de puits dévié vers une cible. Kerogenix",
        "leaders": "Qui dirige l’industrie, et qui vous recrute. Dessin technique : des derricks à terre et une plateforme en mer. Kerogenix",
        "countries": "Quels pays sont en tête, et de combien. Dessin technique : un classement de dix pays en barres. Kerogenix",
        "future": "L’avenir du pétrole et du gaz : trois scénarios, un seul socle de compétences. Dessin technique : trois scénarios énergétiques à partir d’aujourd’hui. Kerogenix",
        "influence": "Le pétrole et le gaz façonnent plus que l’énergie, ils façonnent la puissance. Dessin technique : des pétroliers traversant un détroit. Kerogenix",
        "sustainability": "Durabilité : réduire les émissions grâce aux compétences du sous-sol. Dessin technique : du CO₂ injecté sous une roche couverture. Kerogenix",
        "ai": "L’IA en ingénierie pétrolière : un outil, pas un remplaçant. Dessin technique : une diagraphie qui alimente un réseau de neurones. Kerogenix",
        "glossary": "Tous les termes que vous rencontrerez, de A à Z. Des mots simples, des sens usuels. Dessin technique : une grille de lettres de A à Z. Kerogenix",
        "roadmap": "Apprenez n’importe quelle spécialité gratuitement, pas à pas. Bases, cœur de métier, approfondissement. Dessin technique : trois étapes jusqu’à un drapeau. Kerogenix",
        "quiz": "Quelle spécialité vous correspond ? Dessin technique : un arbre de décision de questions. Kerogenix",
        "calculators": "Dix calculateurs pour les chiffres que vous utilisez chaque semaine. Dessin technique : la formule de pression hydrostatique et un manomètre. Kerogenix",
        "book": "La géologie pétrolière, tout le manuel, gratuit. Dessin technique : un livre ouvert avec une colonne stratigraphique. Kerogenix",
    },
    "de": {
        "home": "Jeder Tropfen Öl war einmal lebendig. Das Wort Kerogenix aus leuchtendem Plankton in einem tiefgrünen Meer.",
        "default": "Beim Scrollen wird gebohrt. Ein kostenloser Leitfaden für Studierende der Erdöl- und Erdgastechnik. Technische Zeichnung: ein Bohrlochschnitt mit seinen Verrohrungen. Kerogenix",
        "what-is": "Was ist Erdöl- und Erdgastechnik? Energie sicher aus dem Gestein holen. Technische Zeichnung: eine Erdölfalle unter einer Antiklinale. Kerogenix",
        "specialties": "Sieben Fachgebiete, ein Weg vom Gestein zum Markt. Technische Zeichnung: die sieben Fachgebiete als nummerierte Schritte. Kerogenix",
        "tools": "Die Software hinter jeder Entscheidung. Lerne die Namen kennen, bevor du ihnen begegnest. Technische Zeichnung: ein Softwarefenster mit einem Bohrlochlog. Kerogenix",
        "opportunities": "Karrieren in der Erdöl- und Erdgastechnik: ein Bohrpfad, keine Leiter. Technische Zeichnung: ein abgelenkter Bohrpfad zu einem Ziel. Kerogenix",
        "leaders": "Wer die Branche lenkt und wer dich einstellt. Technische Zeichnung: Bohrtürme an Land und eine Offshore-Plattform. Kerogenix",
        "countries": "Welche Länder vorne liegen und mit welchem Abstand. Technische Zeichnung: ein Balkenranking von zehn Ländern. Kerogenix",
        "future": "Die Zukunft von Öl und Gas: drei Szenarien, ein Satz an Fähigkeiten. Technische Zeichnung: drei Energieszenarien ab heute. Kerogenix",
        "influence": "Öl und Gas prägen mehr als Energie, sie prägen Macht. Technische Zeichnung: Öltanker in einer Meerenge. Kerogenix",
        "sustainability": "Nachhaltigkeit: Emissionen senken mit Wissen aus dem Untergrund. Technische Zeichnung: CO₂, das unter ein Deckgestein verpresst wird. Kerogenix",
        "ai": "KI in der Erdöl- und Erdgastechnik: ein Werkzeug, kein Ersatz. Technische Zeichnung: ein Bohrlochlog als Eingabe eines neuronalen Netzes. Kerogenix",
        "glossary": "Alle Begriffe, die dir begegnen werden, von A bis Z. Einfache Worte, übliche Bedeutungen. Technische Zeichnung: ein Buchstabenraster von A bis Z. Kerogenix",
        "roadmap": "Lerne jedes Fachgebiet kostenlos, Schritt für Schritt. Grundlagen, Kern, Vertiefung. Technische Zeichnung: drei Schritte bis zu einer Flagge. Kerogenix",
        "quiz": "Welches Fachgebiet passt zu dir? Technische Zeichnung: ein Entscheidungsbaum aus Fragen. Kerogenix",
        "calculators": "Zehn Rechner für die Zahlen, die du jede Woche brauchst. Technische Zeichnung: die Formel für den hydrostatischen Druck und ein Manometer. Kerogenix",
        "book": "Erdölgeologie, das ganze Lehrbuch, kostenlos. Technische Zeichnung: ein offenes Buch mit einer Gesteinssäule. Kerogenix",
    },
    "es": {
        "home": "Cada gota de petróleo estuvo viva. La palabra Kerogenix escrita con plancton luminoso en un mar verde profundo.",
        "default": "Haz scroll y perfora el pozo. Una guía gratuita para estudiantes de ingeniería de petróleos. Dibujo técnico: una sección de pozo con sus tuberías de revestimiento. Kerogenix",
        "what-is": "¿Qué es la ingeniería de petróleos? Sacar energía de la roca, con seguridad. Dibujo técnico: una trampa de petróleo bajo un anticlinal. Kerogenix",
        "specialties": "Siete especialidades, un solo camino de la roca al mercado. Dibujo técnico: las siete especialidades como pasos numerados. Kerogenix",
        "tools": "El software detrás de cada decisión. Aprende los nombres antes de encontrártelos. Dibujo técnico: una ventana de software con un registro de pozo. Kerogenix",
        "opportunities": "Carreras en ingeniería de petróleos: una trayectoria de pozo, no una escalera. Dibujo técnico: una trayectoria de pozo direccional hacia un objetivo. Kerogenix",
        "leaders": "Quién dirige la industria y quién te contrata. Dibujo técnico: torres de perforación en tierra y una plataforma marina. Kerogenix",
        "countries": "Qué países lideran, y por cuánto. Dibujo técnico: una clasificación de diez países en barras. Kerogenix",
        "future": "El futuro del petróleo y el gas: tres escenarios, un mismo conjunto de habilidades. Dibujo técnico: tres escenarios energéticos a partir de hoy. Kerogenix",
        "influence": "El petróleo y el gas dan forma a más que la energía: dan forma al poder. Dibujo técnico: petroleros cruzando un estrecho. Kerogenix",
        "sustainability": "Sostenibilidad: reducir emisiones con habilidades del subsuelo. Dibujo técnico: CO₂ inyectado bajo una roca sello. Kerogenix",
        "ai": "La IA en la ingeniería de petróleos: una herramienta, no un reemplazo. Dibujo técnico: un registro de pozo que alimenta una red neuronal. Kerogenix",
        "glossary": "Todos los términos que encontrarás, de la A a la Z. Palabras sencillas, significados estándar. Dibujo técnico: una cuadrícula de letras de la A a la Z. Kerogenix",
        "roadmap": "Aprende cualquier especialidad gratis, paso a paso. Fundamentos, núcleo, avanzado. Dibujo técnico: tres pasos hasta una bandera. Kerogenix",
        "quiz": "¿Qué especialidad va contigo? Dibujo técnico: un árbol de decisión de preguntas. Kerogenix",
        "calculators": "Diez calculadoras para los números que usas cada semana. Dibujo técnico: la fórmula de presión hidrostática y un manómetro. Kerogenix",
        "book": "Geología del petróleo, el libro completo, gratis. Dibujo técnico: un libro abierto con una columna estratigráfica. Kerogenix",
    },
    "ar": {
        "home": "كل قطرة نفط كانت يومًا حيّة. كلمة Kerogenix مكتوبة بعوالق مضيئة في بحر أخضر عميق.",
        "default": "التمرير يحفر البئر. دليل مجاني لطلاب هندسة البترول. رسم هندسي: مقطع بئر مع أنابيب التغليف. Kerogenix",
        "what-is": "ما هي هندسة البترول؟ استخراج الطاقة من الصخور بأمان. رسم هندسي: مصيدة نفطية تحت طية محدبة. Kerogenix",
        "specialties": "سبعة تخصصات، مسار واحد من الصخر إلى السوق. رسم هندسي: التخصصات السبعة في خطوات مرقمة. Kerogenix",
        "tools": "البرمجيات وراء كل قرار. تعرّف على أسمائها قبل أن تلتقي بها. رسم هندسي: نافذة برنامج تعرض سجل بئر. Kerogenix",
        "opportunities": "المهن في هندسة البترول: مسار بئر لا سلّم. رسم هندسي: مسار بئر موجه نحو هدف. Kerogenix",
        "leaders": "من يدير الصناعة، ومن يوظفك. رسم هندسي: أبراج حفر برية ومنصة بحرية. Kerogenix",
        "countries": "أي الدول تتصدر، وبكم تتفوق. رسم هندسي: ترتيب عشر دول في أعمدة. Kerogenix",
        "future": "مستقبل النفط والغاز: ثلاثة سيناريوهات ومجموعة واحدة من المهارات. رسم هندسي: ثلاثة سيناريوهات للطاقة من اليوم فصاعدًا. Kerogenix",
        "influence": "النفط والغاز يشكّلان أكثر من الطاقة، إنهما يشكّلان النفوذ. رسم هندسي: ناقلات نفط تعبر مضيقًا. Kerogenix",
        "sustainability": "الاستدامة: خفض الانبعاثات بمهارات باطن الأرض. رسم هندسي: حقن ثاني أكسيد الكربون تحت الصخر الغطاء. Kerogenix",
        "ai": "الذكاء الاصطناعي في هندسة البترول: أداة لا بديل. رسم هندسي: سجل بئر يغذي شبكة عصبية. Kerogenix",
        "glossary": "كل مصطلح ستصادفه، من A إلى Z. كلمات بسيطة ومعانٍ معيارية. رسم هندسي: شبكة حروف من A إلى Z. Kerogenix",
        "roadmap": "تعلّم أي تخصص مجانًا، خطوة بخطوة. الأساسيات، ثم المحور، ثم المتقدم. رسم هندسي: ثلاث خطوات نحو راية. Kerogenix",
        "quiz": "أي تخصص يناسبك؟ رسم هندسي: شجرة قرارات من الأسئلة. Kerogenix",
        "calculators": "عشر حاسبات للأرقام التي تستخدمها كل أسبوع. رسم هندسي: معادلة الضغط الهيدروستاتيكي ومقياس ضغط. Kerogenix",
        "book": "جيولوجيا البترول، الكتاب كاملًا ومجانًا. رسم هندسي: كتاب مفتوح بجانبه عمود طبقي. Kerogenix",
    },
}
OG_LOCALE = {"en": "en_GB", "fr": "fr_FR", "de": "de_DE", "es": "es_ES", "ar": "ar_AR"}

START, END = "<!-- seo:start -->", "<!-- seo:end -->"
BLOCK_RE = re.compile(re.escape(START) + r".*?" + re.escape(END) + r"\n?", re.S)
ORG_ID = SITE + "/#organization"
BOOK_ID = SITE + "/book/index.html#book"
BOOK_TRANSLATIONS = ["fr", "ar"]  # built from book-source/content/i18n/<lang>/ into /<lang>/book/


def book_id(lang):
    return BOOK_ID if lang == "en" else f"{SITE}/{lang}/book/index.html#book"


def served_pages():
    """Every HTML page Vercel serves that belongs in search: the five language trees and the built book."""
    out = []
    for pre in ["", "fr/", "de/", "es/", "ar/"]:
        base = ROOT / pre if pre else ROOT
        out += sorted(base.glob("*.html"))
        out += sorted((base / "specialties").glob("*.html"))
    out += sorted((ROOT / "book").glob("*.html"))
    for code in BOOK_TRANSLATIONS:  # the French and Arabic editions of the book (book-source/content/i18n/)
        out += sorted((ROOT / code / "book").glob("*.html"))
    skip = {"_template.html", "404.html", "offline.html"}
    return [p for p in out if p.name not in skip]


def url_for(rel):
    """Absolute URL. Language homepages use the folder form (/, /fr/), as the existing hreflang links do."""
    if rel in ("index.html",) or re.fullmatch(r"(fr|de|es|ar)/index\.html", rel):
        return SITE + "/" + rel[: -len("index.html")]
    return SITE + "/" + rel


def lang_of(rel):
    first = rel.split("/")[0]
    return first if first in LANGS[1:] else "en"


def home_of(lang):
    return SITE + "/" + ("" if lang == "en" else lang + "/")


def text_of(src, pattern):
    # Read only the head, without HTML comments, so a comment that mentions <title> is never taken for it.
    head = re.sub(r"<!--.*?-->", "", src.split("</head>", 1)[0], flags=re.S)
    m = re.search(pattern, head, re.S | re.I)
    return html.unescape(m.group(1).strip()) if m else ""


def esc(s):
    return html.escape(s, quote=True)


def book_meta(lang="en"):
    src = "book-source/content/book.json" if lang == "en" else f"book-source/content/i18n/{lang}/book.json"
    try:
        return json.loads((ROOT / src).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def book_entity(b, lang="en"):
    """The textbook, with facts taken from book-source/content/book.json (or the translated edition's book.json) only."""
    e = {"@type": "Book", "@id": book_id(lang), "url": book_id(lang).split("#")[0],
         "name": b.get("title", "Petroleum Geology, Mineralogy and Petrography"),
         "inLanguage": b.get("language", "en"), "isAccessibleForFree": True,
         "image": SITE + "/assets/img/book-cover.jpg", "publisher": {"@id": ORG_ID}}
    if b.get("subtitle"):
        e["alternativeHeadline"] = b["subtitle"]
    if b.get("author"):
        e["author"] = {"@type": "Person", "name": b["author"]}
    if b.get("edition"):
        e["bookEdition"] = b["edition"]
    if lang != "en":
        e["translationOfWork"] = {"@id": BOOK_ID}
    return e


def is_book_page(rel):
    """A page of the built book: book/*.html, or fr/book/*.html and ar/book/*.html for the translations."""
    parts = rel.split("/")
    return parts[0] == "book" or (len(parts) == 3 and parts[0] in BOOK_TRANSLATIONS and parts[1] == "book")


def jsonld(rel, lang, url, title, desc, book):
    home = home_of(lang)
    site_id = home + "#website"
    graph = []
    name = rel.split("/")[-1]
    if url == home:
        graph.append({"@type": "WebSite", "@id": site_id, "url": home, "name": "Kerogenix",
                      "description": desc, "inLanguage": lang, "publisher": {"@id": ORG_ID}})
        graph.append({"@type": "EducationalOrganization", "@id": ORG_ID, "name": "Kerogenix",
                      "url": SITE + "/", "logo": SITE + "/logo.svg"})
        return graph
    page = {"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": title,
            "description": desc, "inLanguage": lang, "isPartOf": {"@id": site_id}}
    if is_book_page(rel):
        page["isPartOf"] = {"@id": site_id}
        if lang != "en":
            book = book_meta(lang)
        m = re.fullmatch(r"ch(\d+)\.html", name)
        if name == "index.html":
            page["mainEntity"] = {"@id": book_id(lang)}
            graph += [page, book_entity(book, lang)]
        elif m:
            n = int(m.group(1))
            ch = next((c for c in book.get("chapters", []) if c.get("num") == n), {})
            chapter = {"@type": "Chapter", "@id": url + "#chapter", "url": url, "position": n,
                       "name": ch.get("title") or title, "inLanguage": lang, "isPartOf": {"@id": book_id(lang)}}
            page["mainEntity"] = {"@id": chapter["@id"]}
            graph += [page, chapter]
        else:
            graph.append(page)
    elif name == "book.html":
        ed = lang if lang in BOOK_TRANSLATIONS else "en"  # de and es pages point to the English edition
        page["about"] = {"@id": book_id(ed)}
        graph += [page, book_entity(book if ed == "en" else book_meta(ed), ed)]
    else:
        graph.append(page)
    return graph


def share_key(rel):
    """Which card a page uses: specialties pages share one, the book page and chapters share one,
    the homepage has its own card ("home"), sources and drill.html use the default, every other page uses its own file stem if a card exists."""
    parts = rel.split("/")
    if parts[0] in LANGS[1:]:
        parts = parts[1:]
    if parts[0] == "specialties":
        return "specialties"
    if parts[0] == "book" or parts[-1] == "book.html":
        return "book"
    if parts == ["index.html"]:
        return "home"
    stem = parts[-1][: -len(".html")]
    return stem if stem in SHARE_KEYS and stem != "default" else "default"


def block_for(rel, src, book):
    lang = lang_of(rel)
    url = url_for(rel)
    title = text_of(src, r"<title>(.*?)</title>")
    desc = text_of(src, r'<meta\s+name="description"\s+content="(.*?)"\s*/?>')
    key = share_key(rel)
    img_lang = "en" if rel.startswith("book/") else lang  # English book pages; /fr/book/ and /ar/book/ get their language's card
    img = f"{SITE}/{SHARE_DIR}/og-{key}-{img_lang}.png"
    alt = SHARE_ALT[img_lang][key]
    og_type = "book" if rel.endswith("book.html") or (is_book_page(rel) and rel.endswith("/index.html")) else "website"
    data = {"@context": "https://schema.org", "@graph": jsonld(rel, lang, url, title, desc, book)}
    ld = json.dumps(data, ensure_ascii=False, indent=None, separators=(",", ":")).replace("</", "<\\/")
    lines = [
        START,
        f'<link rel="canonical" href="{esc(url)}">',
        f'<meta property="og:type" content="{og_type}">',
        '<meta property="og:site_name" content="Kerogenix">',
        f'<meta property="og:locale" content="{OG_LOCALE[lang]}">',
        f'<meta property="og:url" content="{esc(url)}">',
        f'<meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(desc)}">',
        f'<meta property="og:image" content="{esc(img)}">',
        f'<meta property="og:image:width" content="{SHARE_W}">',
        f'<meta property="og:image:height" content="{SHARE_H}">',
        '<meta property="og:image:type" content="image/png">',
        f'<meta property="og:image:alt" content="{esc(alt)}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{esc(title)}">',
        f'<meta name="twitter:description" content="{esc(desc)}">',
        f'<meta name="twitter:image" content="{esc(img)}">',
        f'<meta name="twitter:image:alt" content="{esc(alt)}">',
        f'<script type="application/ld+json">{ld}</script>',
        END,
    ]
    return "\n".join(lines) + "\n", title, desc


def with_block(src, block):
    if START in src:
        return BLOCK_RE.sub(lambda m: block, src, count=1)
    i = src.find("</head>")
    if i < 0:
        raise ValueError("no </head>")
    pre = src[:i]
    if not pre.endswith("\n"):
        pre += "\n"
    return pre + block + src[i:]


def sitemap(urls):
    body = "".join(f"  <url><loc>{esc(u)}</loc></url>\n" for u in urls)
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n")


ROBOTS = f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n"


def main():
    check = "--check" in sys.argv[1:]
    book = book_meta()
    stale, problems, urls = [], [], []
    for p in served_pages():
        rel = p.relative_to(ROOT).as_posix()
        src = p.read_text(encoding="utf-8")
        block, title, desc = block_for(rel, src, book)
        if not title or not desc:
            problems.append(f"{rel}: missing <title> or meta description")
        urls.append(url_for(rel))
        new = with_block(src, block)
        if new != src:
            stale.append(rel)
            if not check:
                p.write_text(new, encoding="utf-8")
    if (ROOT / "field-lab/index.html").exists():  # built by Vite from field-lab-source/, which holds its own head tags
        urls.append(SITE + "/field-lab/index.html")
    for lang in ("", "fr/", "de/", "es/", "ar/"):  # written by journey-source/scripts/site.mjs with their own head tags; stage.html is the 3D frame
        for p in sorted((ROOT / lang / "journey").glob("*.html")):
            if p.name != "stage.html":
                urls.append(f"{SITE}/{lang}journey/{p.name}")
        if (ROOT / lang / "engineering/index.html").exists():  # built by Vite from engineering-source/
            urls.append(f"{SITE}/{lang}engineering/index.html")
    for p in sorted((ROOT / "lessons").glob("*.html")):  # written by field-lab-source/scripts/lessons.py with their own head tags
        urls.append(f"{SITE}/lessons/{p.name}")
    for name, content in (("sitemap.xml", sitemap(urls)), ("robots.txt", ROBOTS)):
        f = ROOT / name
        if not f.exists() or f.read_text(encoding="utf-8") != content:
            stale.append(name)
            if not check:
                f.write_text(content, encoding="utf-8")
    for line in problems:
        print("warning:", line)
    if check:
        for rel in stale:
            print("out of date:", rel)
        print(f"{len(urls)} pages checked, {len(stale)} out of date")
        return 1 if stale else 0
    print(f"{len(urls)} pages in sitemap, {len(stale)} files updated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
