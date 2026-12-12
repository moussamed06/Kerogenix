#!/usr/bin/env python3
"""Write the book's chapter list into the site's data folder, so the site search (PP.searchIndex) finds the book:
data/book.json (English) and data/<lang>/book.json for each translated edition (French, Arabic).
Source: content/book.json and content/i18n/<lang>/book.json. Run tools/build-data.py afterwards (publish_site.sh does both)."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE = ROOT.parent

def write(src, out):
    b = json.loads(src.read_text(encoding="utf-8"))
    data = {"title": b["title"],
            "chapters": [{"num": c["num"], "title": c["title"], "deck": c.get("deck", ""), "part": c.get("part", "")} for c in b["chapters"]]}
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("wrote", out.relative_to(SITE))

write(ROOT / "content" / "book.json", SITE / "data" / "book.json")
for d in sorted((ROOT / "content" / "i18n").iterdir()):
    if (d / "book.json").exists():
        write(d / "book.json", SITE / "data" / d.name / "book.json")
