# Digital (HTML) edition. Executed inside scripts/build.py, sharing its parsed source (CH, BOOK, REG ...).
# Produces dist/html/: index.html, ch01.html ... ch23.html, assets/ (css, js, fonts, search index).
# With --lang=fr or --lang=ar: dist/html-<lang>/ with the same pages; it shares the English edition's css, fonts and PDF
# (served from /book/) and carries its own book.js (interface text), search index and, for Arabic, book-rtl.css.
import posixpath
U = UI[LANG]

BRAND_SVG = KMARK(18)
ICON_SEARCH = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1.5a5.5 5.5 0 1 0 3.4 9.8l3.1 3.2 1.1-1.1-3.2-3.1A5.5 5.5 0 0 0 7 1.5Zm0 1.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"/></svg>'
ICON_MENU = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 3.5h12V5H2zM2 7.25h12v1.5H2zM2 11h12v1.5H2z"/></svg>'
ICON_DOWN = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7.25 2h1.5v7.1l2.7-2.7 1.06 1.06L8 12 3.5 7.46 4.56 6.4l2.7 2.7z"/><path fill="currentColor" d="M3 13h10v1.5H3z"/></svg>'

def english_term(g):
    """English term of a translated glossary entry ("angl. X" in French, "en. X · fr. Y" in Arabic), for ids shared by all editions."""
    m = re.search(r"(?:angl\.|en\.)\s*(.*?)(?:\s+·\s+fr\..*)?$", g.select_one("span.fr").get_text(" ", strip=True)) if g.select_one("span.fr") else None
    return m.group(1) if m else g.dt.get_text()

def index_letter(term):
    """Letter a glossary term is filed under: French ignores accents; Arabic ignores the article and folds alef forms.
    Terms that start with a digit or a Latin abbreviation in the Arabic glossary are filed under A–Z."""
    import unicodedata
    t = term.strip()
    if LANG == "ar":
        if t[:1] and re.match(r"[\u0600-\u06FF]", t[:1]):
            if t.startswith("ال") and len(t) > 2: t = t[2:]
            return {"أ": "ا", "إ": "ا", "آ": "ا"}.get(t[0], t[0])
        return "A–Z" if re.match(r"[A-Za-z]", t[:1]) else ""
    c = unicodedata.normalize("NFD", t)[:1].upper()
    return c if re.fullmatch(r"[A-Z]", c) else ""

def localized_js():
    js = (THEMES / "web.js").read_text(encoding="utf-8")
    for a, b in JS.get(LANG, []):
        assert js.count(a) == 1, f"web.js string not found once, update scripts/i18n.py: {a[:60]}"
        js = js.replace(a, b)
    return js

def build_html():
    if LANG == "en":
        out = DIST / "html"
        if out.exists(): shutil.rmtree(out)
        (out / "assets" / "fonts").mkdir(parents=True)
        for f in (THEMES / "fonts").iterdir(): shutil.copy(f, out / "assets" / "fonts" / f.name)
        (out / "assets" / "licences").mkdir()
        for f in (THEMES / "licences").iterdir(): shutil.copy(f, out / "assets" / "licences" / f.name)
        (out / "assets" / "book.css").write_text((THEMES / "fonts.css").read_text() + "\n" + (THEMES / "web.css").read_text(), encoding="utf-8")
        shutil.copy(THEMES / "web.js", out / "assets" / "book.js")
        pdf = DIST / "pdf" / PDF_NAME
        has_pdf = pdf.exists()
        if has_pdf: shutil.copy(pdf, out / PDF_NAME)
        pdf_href, css_href = PDF_NAME, "assets/book.css"
    else:
        # translated edition: css, fonts and the (English) PDF come from the English edition at /book/
        out = DIST / f"html-{LANG}"
        if out.exists(): shutil.rmtree(out)
        (out / "assets").mkdir(parents=True)
        (out / "assets" / "book.js").write_text(localized_js(), encoding="utf-8")
        if LANG == "ar":
            shutil.copy(THEMES / "web-rtl.css", out / "assets" / "book-rtl.css")
        has_pdf = (ROOT.parent / "book" / PDF_NAME).exists() or (DIST / "pdf" / PDF_NAME).exists()
        pdf_href, css_href = "../../book/" + PDF_NAME, "../../book/assets/book.css"
    here = next(path for code, path, _, _ in EDITIONS if code == LANG)

    def alternates(page):
        return "".join(f'\n<link rel="alternate" hreflang="{code}" href="{SITE}/{path}{page}">' for code, path, _, _ in EDITIONS) \
            + f'\n<link rel="alternate" hreflang="x-default" href="{SITE}/book/{page}">'

    def langs(page):
        items = []
        for code, path, short, name in EDITIONS:
            href = posixpath.relpath(path + page, here)
            cur = ' aria-current="true"' if code == LANG else ""
            items.append(f'<a href="{href}" hreflang="{code}" lang="{code}" title="{name}"{cur}>{short}</a>')
        return f'<nav class="langs" aria-label="{esc(U["langs_aria"])}">{"".join(items)}</nav>'

    def href_for(tid, cur):
        n = REG[tid]
        if tid.startswith("ch") and re.fullmatch(r"ch\d\d", tid):
            return f"ch{two(n)}.html"
        return f"#{tid}" if n == cur else f"ch{two(n)}.html#{tid}"

    title = BOOK["title"]
    def chap_title(n): return CH[n]["meta"]["title"]

    def head(page_title, desc, extra="", page="index.html"):
        if LANG == "ar":
            extra += ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
                      '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Noto+Naskh+Arabic:wght@400;500;600&display=swap" rel="stylesheet">'
                      '<link rel="stylesheet" href="assets/book-rtl.css">')
        extra += alternates(page)
        dir_ = ' dir="rtl"' if LANG == "ar" else ""
        return f"""<!DOCTYPE html><html lang="{LANG}"{dir_} data-root=""><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(page_title)}</title>
<meta name="description" content="{esc(desc)}"><meta name="theme-color" content="#040404">
<link rel="icon" href="data:image/svg+xml,{html.escape(BRAND_SVG.replace(chr(10),' ').replace('#', '%23'), quote=True)}">
<link rel="stylesheet" href="{css_href}">{extra}</head>"""

    def nav(active="", page="index.html"):
        links = [("index.html#contents", U["contents"], "contents"), ("ch01.html", U["start"], "read"),
                 ("ch22.html", U["exercises"], "ex"), ("ch23.html", U["glossary"], "gl")]
        ls = "".join(f'<a href="{h}"{" aria-current=\"page\"" if k == active else ""}>{t}</a>' for h, t, k in links)
        pdfb = f'<a class="btn sm hide-s" href="{pdf_href}" download>{ICON_DOWN}{U["pdf"]}</a>' if has_pdf else ""
        return f"""<a class="skip" href="#main">{U["skip"]}</a>
<header class="nav"><div class="in">
<a class="brand" href="index.html">{BRAND_SVG}<span>{esc(title)}</span></a>
<nav class="links" aria-label="{U["nav_aria"]}">{ls}</nav>
<div class="act">{langs(page)}<a class="btn sm hide-s kx-home" href="{U["kx_url"]}">{U["kx_home"]}</a><button class="btn sm" type="button" data-open-search aria-label="{U["search_aria"]}">{ICON_SEARCH}<span class="hide-s">{U["search"]}</span> <span class="kbd">⌘K</span></button>{pdfb}
<button class="btn sm menu-btn" type="button" data-open-drawer aria-label="{U["menu_aria"]}">{ICON_MENU}</button></div></div></header>"""

    def drawer(cur=None):
        rows = []
        for part in BOOK["parts"]:
            rows.append(f'<h2>{esc(part["label"])}</h2><ol class="plain" style="list-style:none;padding:0">')
            for n in part["chapters"]:
                cc = ' aria-current="page" style="color:#f3f3f3"' if n == cur else ""
                rows.append(f'<li><a href="ch{two(n)}.html"{cc} style="text-decoration:none;display:block;padding:6px 0;color:#909090">'
                            f'<b style="font:500 12px var(--mono);color:#ff5600;margin-right:10px">{two(n)}</b>{esc(chap_title(n))}</a></li>')
            rows.append("</ol>")
        return f"""<div class="drawer" id="drawer" hidden><div class="sheet" role="dialog" aria-label="{U["menu_aria"]}">
<button class="btn sm close" type="button" aria-label="{U["close"]}">{U["close"]}</button><h2 style="margin-top:6px"><a href="index.html" style="color:inherit;text-decoration:none">{U["contents"]}</a></h2>
{''.join(rows)}</div></div>"""

    SEARCH = f"""<div class="search" id="search" hidden><div class="box" role="dialog" aria-label="{U["search_aria"]}">
<div class="bar">{ICON_SEARCH}<input id="q" type="search" placeholder="{U["search_ph"]}" autocomplete="off" aria-label="{U["search_q"]}"><span class="kbd">Esc</span></div>
<div class="res" id="res" aria-live="polite"></div></div></div><div class="lightbox" id="light" hidden></div>"""

    def ending(ribbon_href, ribbon_text):
        pdfl = f'<a href="{pdf_href}" download>{U["pdf_edition"]}</a>' if has_pdf else ""
        return f"""<a class="ribbon" href="{ribbon_href}">{esc(ribbon_text)}</a>
<footer class="foot"><div class="in">{EMBLEM_SVG.replace('class="mark"', 'class="mark"')}
<nav aria-label="{U["footer_aria"]}"><a href="index.html#contents">{U["contents"]}</a><a href="index.html#conventions">{U["howto"]}</a><a href="ch21.html">{U["cases"]}</a><a href="ch22.html">{U["exercises"]}</a><a href="ch23.html">{U["glossary"]}</a>{pdfl}</nav>
<div class="legal"><span>{esc(title)} · {esc(BOOK['edition'])} · {esc(BOOK['date'])}</span><span>{esc(BOOK['author_role'])}: {esc(BOOK['author'])}</span></div></div></footer>
{SEARCH}<script src="assets/book.js" defer></script></body></html>"""

    index_entries = []

    # ------------------------------------------------ chapter pages
    for n in sorted(CH):
        ch = CH[n]; c = ch["meta"]
        s = BeautifulSoup(str(ch["soup"]), "html.parser")
        linkify(s, n, href_for)
        art = s.find("article")
        # glossary chapter: ids, chapter links, filter
        if n == 23:
            seen = set()
            for g in art.select("dl.glossary .gl"):
                gid = "g-" + slug(g.dt.get_text() if LANG == "en" else english_term(g))
                while gid in seen: gid += "-2"
                seen.add(gid); g["id"] = gid
                gr = g.select_one(".gref")
                if gr:
                    nums = re.findall(r"\d+", gr.get_text())
                    gr.clear(); gr.append(BeautifulSoup(U["gref"] + ", ".join(f'<a href="ch{int(x):02d}.html">{x}</a>' for x in nums), "html.parser"))
                index_entries.append({"u": f"ch23.html#{gid}", "w": U["w_glossary"], "t": g.dt.get_text(" ", strip=True),
                                      "x": g.dd.get_text(" ", strip=True), "k": "g"})
            gl = art.select_one("dl.glossary")
            if LANG == "en":
                letters = sorted({re.sub(r"[^A-Za-z]", "", g.dt.get_text())[:1].upper() for g in art.select("dl.glossary .gl")} - {""})
                first = {}
                for g in gl.select(".gl"):
                    L = re.sub(r"[^A-Za-z]", "", g.dt.get_text())[:1].upper()
                    if L and L not in first: first[L] = g["id"]
            else:
                # the translated glossaries are already sorted in their own alphabet: list letters in reading order
                letters, first = [], {}
                for g in gl.select(".gl"):
                    L = index_letter(g.dt.get_text())
                    if L and L not in first: first[L] = g["id"]; letters.append(L)
            tools = BeautifulSoup(f'<div class="gfilter"><input id="gfilter" type="search" placeholder="{U["gfilter_ph"]}" aria-label="{U["gfilter_aria"]}">'
                                  f'<span class="count" id="gcount">{U["terms"].format(n=len(gl.select(".gl")))}</span></div>'
                                  f'<div class="letters">' + "".join(f'<a href="#{first[L]}">{L}</a>' for L in letters if L in first) + "</div>", "html.parser")
            gl.insert_before(tools)
        op = opener_parts(n, {"soup": s})
        # section list: link items to sections
        toc_html = ""
        if op["toc"]:
            t = BeautifulSoup(op["toc"], "html.parser")
            for li in t.select("li"):
                b = li.find("b"); num = b.get_text(strip=True) if b else ""
                if f"s{num}" in REG:
                    inner = li.decode_contents(); li.clear()
                    li.append(BeautifulSoup(f'<a href="#s{num}">{inner}</a>', "html.parser"))
            toc_html = str(t)
        body = art.select_one("div.chapter-body").decode_contents()
        label = (f"Chapter {two(n)}" if LANG == "en" else c["label"]) if n <= 21 else chapter_label(n)
        stage = ""
        if op["fig"]:
            stage = (f'<div class="stage" id="{ch.get("opener_fig_id","")}"><div class="plate">{op["fig"]}</div>'
                     f'<div class="tagpos">{op["tag"]}</div></div>{op["cap"]}')
        hero = f"""<header class="hero opener" id="ch{two(n)}"><span class="bignum" aria-hidden="true">{two(n)}</span>
<span class="label hot"><b>{esc(label)}</b> · {esc(c['part'].split(' · ')[0])}</span>
<h1>{esc(c['title'])}</h1>{f'<p class="deck">{c["deck"]}</p>' if c.get('deck') else ''}{stage}{op['intro']}{toc_html}</header>"""
        # rail
        rail = [f'<nav class="rail" aria-label="{U["rail_aria"]}"><span class="marker" aria-hidden="true"></span>',
                f'<p class="rk">{esc(label)}</p><ol>', f'<li><a href="#ch{two(n)}" data-sec="ch{two(n)}"><span class="n">{two(n)}</span>{U["opening"]}</a></li>']
        for sct in ch["sections"]:
            if sct["level"] != 2: continue
            nn = f'<span class="n">{esc(sct["n"])}</span>' if sct["n"] else ""
            rail.append(f'<li><a href="#{sct["id"]}" data-sec="{sct["id"]}">{nn}{esc(sct["t"])}</a></li>')
        rail.append("</ol>")
        if has_pdf:
            rail.append(f'<div class="pdf"><a class="btn sm" href="{pdf_href}" download>{ICON_DOWN}{U["pdf_edition"]}</a></div>')
        rail.append("</nav>")
        prev_n, next_n = n - 1 if n > 1 else None, n + 1 if n < 23 else None
        pager = f'<nav class="pager" aria-label="{U["pager_aria"]}">'
        if prev_n: pager += f'<a class="prev" href="ch{two(prev_n)}.html"><small>{U["prev"].format(nn=two(prev_n))}</small><span>{esc(chap_title(prev_n))}</span></a>'
        if next_n: pager += f'<a class="next" href="ch{two(next_n)}.html"><small>{U["next"].format(nn=two(next_n))}</small><span>{esc(chap_title(next_n))}</span></a>'
        pager += "</nav>"
        links = (f'<link rel="prev" href="ch{two(prev_n)}.html">' if prev_n else "") + (f'<link rel="next" href="ch{two(next_n)}.html">' if next_n else "")
        rib = (f"ch{two(next_n)}.html", U["rib_next"].format(nn=two(next_n), t=chap_title(next_n))) if next_n else ("index.html#contents", U["rib_back"])
        page = (head(f"{two(n)} · {c['title']} — {title}", plain(c.get("deck") or c["title"]), links, f"ch{two(n)}.html")
                + f'<body class="chapter-page ch{n}">' + nav("ex" if n == 22 else "gl" if n == 23 else "read", f"ch{two(n)}.html") + drawer(n)
                + f'<div class="layout">{"".join(rail)}<main id="main" class="chapter-main"><article class="chapter ch{n}">{hero}'
                + f'<div class="chapter-body">{body}</div></article>{pager}</main></div>' + ending(*rib))
        (out / f"ch{two(n)}.html").write_text(restore_svg(page), encoding="utf-8")

        # search entries: opener + each h2 section + figures + tables
        wlab = U["w_ch"].format(n=n, t=c['title'])
        index_entries.append({"u": f"ch{two(n)}.html", "w": wlab, "t": c["title"], "x": plain((c.get("deck") or "") + " " + op["intro"]), "k": "c"})
        bsoup = BeautifulSoup(body, "html.parser")
        cur = None; buf = []
        def flush():
            if cur is not None:
                txt = plain(" ".join(buf)).replace("", " ")
                txt = re.sub(r"SVG\d+", "", txt)
                index_entries.append({"u": f"ch{two(n)}.html#{cur[0]}", "w": wlab, "t": cur[1], "x": txt[:9000], "k": "s"})
        for el in bsoup.children:
            if isinstance(el, Tag) and el.name == "h2":
                flush(); cur = (el.get("id"), el.get_text(" ", strip=True)); buf = []
            elif isinstance(el, Tag) and n != 23:
                buf.append(str(el))
        flush()
        for f in bsoup.select("figure[id]"):
            index_entries.append({"u": f"ch{two(n)}.html#{f['id']}", "w": wlab + U["w_fig"], "t": plain(str(f.select_one('.no'))) + " " + plain(str(f.select_one('.lead') or '')),
                                  "x": plain(str(f.figcaption)), "k": "f"})
        for t in bsoup.select("div.tbl[id]"):
            cap = t.select_one("p.tcap")
            index_entries.append({"u": f"ch{two(n)}.html#{t['id']}", "w": wlab + U["w_tab"], "t": plain(str(cap))[:140] if cap else t["id"],
                                  "x": plain(str(t))[:3000], "k": "t"})

    (out / "assets" / "search-index.js").write_text("window.BOOK_INDEX=" + json.dumps(index_entries, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")

    # ------------------------------------------------ landing page
    def index_rows(part):
        rows = []
        for n in part["chapters"]:
            c = CH[n]["meta"]
            secs = "".join(f'<li><a href="ch{two(n)}.html#{x["id"]}"><b>{esc(x["n"])}</b>{esc(x["t"])}</a></li>'
                           for x in CH[n]["sections"] if x["level"] == 2 and x["n"])
            rows.append(f"""<details><summary><span class="num">{two(n)}</span><span>{esc(c['title'])}</span><a class="go btn sm" href="ch{two(n)}.html">{U["read"]}</a></summary>
<div class="inner"><p>{c.get('deck','')} <a class="xref" href="ch{two(n)}.html">{U["open_ch"].format(n=n)}</a></p>{f'<ol>{secs}</ol>' if secs else ''}</div></details>""")
        return "".join(rows)
    c1 = CH[1]
    op1 = opener_parts(1, {"soup": BeautifulSoup(str(c1["soup"]), "html.parser")})
    lo1 = BeautifulSoup(op1["intro"], "html.parser").select("div.lo li")[:4]
    mini = "".join(f'<a href="ch{two(n)}.html"{" class=on" if n == 1 else ""}><b>{two(n)}</b>{esc(chap_title(n))}</a>' for n in range(1, 24))
    keyrows = lambda key: "".join(f"<tr><td>{esc(a)}</td><td>{esc(b)}</td></tr>" for a, b in key)
    K = KEYS[LANG]
    cases_html = "\n".join(f'<div class="c"><small>{a}</small><b>{b}</b><p>{t}</p><a class="xref" href="ch21.html">{U["k_link"]}</a></div>' for a, b, t in U["k_cases"])
    r_items = [f'<div><small>{a}</small>{t}</div>' for a, t in U["o_r"]]
    r_html = "".join(r_items[:2]) + "\n" + "".join(r_items[2:])
    pdf_btn = f'<a class="btn lg" href="{pdf_href}" download>{ICON_DOWN}{U["l_pdf_btn"]}</a>' if has_pdf else ""
    landing = head(U["l_title"].format(title=title), U["l_desc"].format(subtitle=BOOK['subtitle'], title=title)) + f"""
<body class="landing">{nav("contents")}{drawer()}<main id="main">
<section class="wrap open"><div class="kx-kick">{KMARK(14)}<span>{U["l_kick"]}</span></div><span class="chip">{esc(U["l_chip"].format(edition=BOOK['edition'], date=BOOK['date']))}</span>
<h1>{esc(title)}</h1>
<p class="lead">{U["l_lead"]}</p>
<div class="acts"><a class="btn primary lg" href="ch01.html">{U["start"]}</a>{pdf_btn}<button class="btn lg" type="button" data-open-search>{ICON_SEARCH}{U["search_aria"]}</button></div>
<div class="kx-author"><img class="ph" src="{IMG('author.jpg')}" alt="{U["portrait"].format(a=esc(BOOK['author']))}" width="64" height="80"><div><b>{esc(BOOK['author'])}</b><span>{esc(BOOK['author_role'])} · {esc(BOOK.get('affiliation',''))}</span></div><img class="uni" src="{IMG('uni-nouakchott.jpg')}" alt="{U["uni"]}" width="56" height="58"></div>
<div class="invite" aria-hidden="true"><span class="hand">{U["l_hand"]}</span>
<svg viewBox="0 0 150 70"><path d="M8 6 C 40 2, 92 6, 118 26 C 132 37, 136 50, 131 62" fill="none" stroke="#ff5600" stroke-width="2" stroke-linecap="round"/>
<path d="M122 54 L131 63 L139 53" fill="none" stroke="#ff5600" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
</section>
<div class="wrap"><div class="bigstage"><div class="app">
<div class="col mini"><div class="tb"><span class="tab on">{U["contents"]}</span></div>{mini}</div>
<div class="col doc"><div class="tb"><span class="tab on">{U["l_ch1"]}</span><span class="tab">{U["l_figs"]}</span><span class="tab">{U["l_eqs"]}</span><span class="tab">{U["exercises"]}</span></div>
<div class="plate">{op1['fig']}</div><h3>{esc(chap_title(1))}</h3><p>{CH[1]['meta']['deck']}</p>{op1['cap'].replace('class="cap"', 'class="cap" style="margin:0"')}</div>
<div class="col"><div class="tb"><span class="tab on">{U["l_this"]}</span></div>
<div class="stat">{U["s_ch"]}<b>21 + 2</b></div><div class="stat">{U["s_fig"]}<b>{STATS['figures']}</b></div><div class="stat">{U["s_tab"]}<b>{STATS['tables']}</b></div>
<div class="stat">{U["s_eq"]}<b>{STATS['equations']}</b></div><div class="stat">{U["s_we"]}<b>{STATS['worked']}</b></div><div class="stat">{U["s_gl"]}<b>{STATS['glossary']}</b></div>
<ol class="lo-mini">{''.join(f'<li>{x.decode_contents()}</li>' for x in lo1)}</ol></div>
</div></div></div>

<section class="wrap sec-l" id="contents"><span class="label hot"><b>{U["contents"]}</b></span>
<h2>{U["c_h2"]}</h2>
<p class="support">{U["c_support"]}</p>
<div class="partlabel"><span class="label">{esc(BOOK['parts'][0]['label'])}</span></div><div class="index">{index_rows(BOOK['parts'][0])}</div>
<div class="partlabel"><span class="label">{esc(BOOK['parts'][1]['label'])}</span></div><div class="index">{index_rows(BOOK['parts'][1])}</div>
</section>

<section class="wrap sec-l"><span class="label">{U["n_label"]}</span>
<h2>{U["n_h2"]}</h2>
<p class="support">{U["n_support"]}</p>
<div class="numbers"><div><b>{STATS['figures']}</b><span>{U["n_fig"]}</span></div><div><b>{STATS['tables']}</b><span>{U["n_tab"]}</span></div>
<div><b>{STATS['equations']}</b><span>{U["n_eq"]}</span></div><div><b>{STATS['worked']}</b><span>{U["n_we"]}</span></div>
<div><b>{STATS['cases']}</b><span>{U["n_case"]}</span></div><div><b>{STATS['glossary']}</b><span>{U["n_gl"]}</span></div></div>
</section>

<section class="wrap sec-l"><span class="label">{U["k_label"]}</span>
<h2>{U["k_h2"]}</h2>
<p class="support">{U["k_support"]}</p>
<div class="cases">
{cases_html}
</div></section>

<section class="wrap sec-l" id="conventions"><span class="label">{U["h_label"]}</span>
<h2>{U["h_h2"]}</h2>
<p class="support">{U["h_support"]}</p>
<div class="keys"><div class="k"><h3>{U["h_ev"]}</h3><table>{keyrows(K["evidence"])}</table></div>
<div class="k"><h3>{U["h_src"]}</h3><table>{keyrows(K["source"])}</table></div>
<div class="k"><h3>{U["h_prov"]}</h3><table>{keyrows(K["prov"])}</table></div></div>
<div class="offer"><div class="l"><small>{U["o_small"]}</small><h3>{U["o_h3"]}</h3>
<div class="acts" style="display:flex;gap:10px;flex-wrap:wrap">{'<a class="btn" href="' + pdf_href + '" download>' + U["o_pdf"] + '</a>' if has_pdf else ''}<a class="btn" href="ch22.html">{U["o_ex"]}</a></div></div>
<div class="r">{r_html}</div></div>
</section>
</main>""" + ending("ch01.html", U["l_rib"])
    (out / "index.html").write_text(restore_svg(landing), encoding="utf-8")
    sz = sum(f.stat().st_size for f in out.rglob("*") if f.is_file())
    print(f"HTML: {out} · {len(list(out.glob('*.html')))} pages · {sz/1e6:.1f} MB · {len(index_entries)} search entries")

build_html()
