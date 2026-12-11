#!/usr/bin/env python3
"""Keep the sheet count in step with the sheet list.

The numbered sheets are listed once in assets/js/petropath.js (PP.SHEETS). This script checks that
  1. the homepage list (<ol class="sheets">) in every language links the same sheets in the same order, and
  2. every title block on every page reads "NN of <total>" ("sur", "von", "de", "من" in the other languages)
     with <total> = the number of sheets.
Run `python3 tools/check-sheets.py` to check (exit code 1 on a mismatch),
or `python3 tools/check-sheets.py --fix` to rewrite wrong totals in the HTML.
The page also corrects the total in the browser (PP.sheetTotal), so a missed page still shows the right number."""
import pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
LANGS = ["", "fr", "de", "es", "ar"]
SKIP = ("book", "book-source", "docs", "marketing", "tools", ".git")

js = (root / "assets/js/petropath.js").read_text(encoding="utf-8")
m = re.search(r"PP\.SHEETS=\[(.*?)\];", js, re.S)
sheets = re.findall(r"'([^']+)'", m.group(1)) if m else []
total = len(sheets)
problems = []
if not total:
    problems.append("assets/js/petropath.js: PP.SHEETS not found")

for lang in LANGS:
    home = root / lang / "index.html"
    ol = re.search(r'<ol class="sheets">(.*?)</ol>', home.read_text(encoding="utf-8"), re.S)
    listed = re.findall(r'href="([^"]+)"', ol.group(1)) if ol else []
    if listed != sheets:
        problems.append(f"{home.relative_to(root)}: homepage list has {len(listed)} sheets, PP.SHEETS has {total}"
                        + ("" if len(listed) != total else " (different links or order)"))

TB = re.compile(r"(<span>(?:Sheet|Planche|Blatt|Lámina|اللوحة)</span><b>(?:\d\d|NN)(?:\.\d+)?\s+(?:of|sur|von|de|من)\s+)(\d+)(</b>)")
fix = "--fix" in sys.argv[1:]
fixed = 0
for page in sorted(root.rglob("*.html")):
    rel = page.relative_to(root)
    if rel.parts[0] in SKIP:
        continue
    html = page.read_text(encoding="utf-8")
    wrong = [mm for mm in TB.finditer(html) if int(mm.group(2)) != total]
    if not wrong:
        continue
    if fix:
        page.write_text(TB.sub(lambda mm: f"{mm.group(1)}{total}{mm.group(3)}", html), encoding="utf-8")
        fixed += 1
    else:
        problems.append(f"{rel}: title block says '{wrong[0].group(2)}', should be {total} ({len(wrong)} place(s))")

if fix:
    print(f"rewrote the sheet total to {total} in {fixed} page(s)")
for p in problems:
    print(p)
if problems:
    sys.exit(1)
if not fix:
    print(f"ok: {total} sheets, homepage lists and title blocks agree")
