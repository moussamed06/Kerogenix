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
SITE = "https://kerogenix.vercel.app"
LANGS = ["en", "fr", "de", "es", "ar"]

# Temporary share image (1200 x 630) until the Designer supplies real ones.
# To swap it: replace assets/img/share/kerogenix-share.png, or change these values and run the script.
SHARE_IMAGE = "assets/img/share/kerogenix-share.png"
SHARE_W, SHARE_H = 1200, 630
SHARE_ALT = {
    "en": "Kerogenix: a free guide for petroleum engineering students",
    "fr": "Kerogenix : un guide gratuit pour les étudiants en ingénierie pétrolière",
    "de": "Kerogenix: ein kostenloser Leitfaden für Studierende der Erdöl- und Erdgastechnik",
    "es": "Kerogenix: una guía gratuita para estudiantes de ingeniería de petróleos",
    "ar": "Kerogenix: دليل مجاني لطلاب هندسة البترول",
}
OG_LOCALE = {"en": "en_GB", "fr": "fr_FR", "de": "de_DE", "es": "es_ES", "ar": "ar_AR"}

START, END = "<!-- seo:start -->", "<!-- seo:end -->"
BLOCK_RE = re.compile(re.escape(START) + r".*?" + re.escape(END) + r"\n?", re.S)
ORG_ID = SITE + "/#organization"
BOOK_ID = SITE + "/book/index.html#book"


def served_pages():
    """Every HTML page Vercel serves that belongs in search: the five language trees and the built book."""
    out = []
    for pre in ["", "fr/", "de/", "es/", "ar/"]:
        base = ROOT / pre if pre else ROOT
        out += sorted(base.glob("*.html"))
        out += sorted((base / "specialties").glob("*.html"))
    out += sorted((ROOT / "book").glob("*.html"))
    skip = {"_template.html", "404.html"}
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


def book_meta():
    try:
        return json.loads((ROOT / "book-source/content/book.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def book_entity(b):
    """The textbook, with facts taken from book-source/content/book.json only."""
    e = {"@type": "Book", "@id": BOOK_ID, "url": SITE + "/book/index.html",
         "name": b.get("title", "Petroleum Geology, Mineralogy and Petrography"),
         "inLanguage": b.get("language", "en"), "isAccessibleForFree": True,
         "image": SITE + "/assets/img/book-cover.jpg", "publisher": {"@id": ORG_ID}}
    if b.get("subtitle"):
        e["alternativeHeadline"] = b["subtitle"]
    if b.get("author"):
        e["author"] = {"@type": "Person", "name": b["author"]}
    if b.get("edition"):
        e["bookEdition"] = b["edition"]
    return e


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
    if rel.startswith("book/"):
        page["isPartOf"] = {"@id": SITE + "/#website"}
        m = re.fullmatch(r"ch(\d+)\.html", name)
        if name == "index.html":
            page["mainEntity"] = {"@id": BOOK_ID}
            graph += [page, book_entity(book)]
        elif m:
            n = int(m.group(1))
            ch = next((c for c in book.get("chapters", []) if c.get("num") == n), {})
            chapter = {"@type": "Chapter", "@id": url + "#chapter", "url": url, "position": n,
                       "name": ch.get("title") or title, "inLanguage": "en", "isPartOf": {"@id": BOOK_ID}}
            page["mainEntity"] = {"@id": chapter["@id"]}
            graph += [page, chapter]
        else:
            graph.append(page)
    elif name == "book.html":
        page["about"] = {"@id": BOOK_ID}
        graph += [page, book_entity(book)]
    else:
        graph.append(page)
    return graph


def block_for(rel, src, book):
    lang = lang_of(rel)
    url = url_for(rel)
    title = text_of(src, r"<title>(.*?)</title>")
    desc = text_of(src, r'<meta\s+name="description"\s+content="(.*?)"\s*/?>')
    img = SITE + "/" + SHARE_IMAGE
    og_type = "book" if rel.endswith("book.html") or rel == "book/index.html" else "website"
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
        f'<meta property="og:image:alt" content="{esc(SHARE_ALT[lang])}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{esc(title)}">',
        f'<meta name="twitter:description" content="{esc(desc)}">',
        f'<meta name="twitter:image" content="{esc(img)}">',
        f'<meta name="twitter:image:alt" content="{esc(SHARE_ALT[lang])}">',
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
