#!/usr/bin/env python3
"""Final structural tidy of the shared source: drop empty paragraphs and answer panels left empty
after the editorial cleanup. Logged. Usage: 04_final_tidy.py <project_root>"""
import re, sys
from pathlib import Path
root = Path(sys.argv[1]); log = []
for f in sorted((root / "content/chapters").glob("ch*.html")):
    s = f.read_text(encoding="utf-8")
    s2, a = re.subn(r'<div class="panel[^"]*"[^>]*>\s*<span class="lbl">[^<]*</span>\s*</div>', "", s)
    s2, b = re.subn(r"<p>\s*</p>\n?", "", s2)
    # underscore notation (S_w, B_o, L_C ...) -> typeset subscripts, in text only (not SVG, TeX or tags)
    parts = re.split(r"(<svg\b.*?</svg>|\$\$.*?\$\$|<[^>]+>)", s2, flags=re.S)
    k = 0
    for i, part in enumerate(parts):
        if i % 2 == 1 or not part: continue
        new, c = re.subn(r"(?<![\w/.:-])([A-Za-zφρσΔμτγκ]{1,4})_([A-Za-z0-9]+(?:,[A-Za-z0-9]+)*)(?![\w/])", r"\1<sub>\2</sub>", part)
        parts[i] = new; k += c
    s2 = "".join(parts)
    if a or b or k:
        log.append(f"{f.stem}: {a} empty panel(s), {b} empty paragraph(s) removed; {k} underscore subscripts typeset")
        f.write_text(s2, encoding="utf-8")
cl = root / "reports/cleanup-changelog.md"
cl.write_text(cl.read_text(encoding="utf-8") + "\n\n## Final tidy (scripts/04_final_tidy.py)\n\n" + "\n".join(f"- {x}" for x in log) + "\n", encoding="utf-8")
print("\n".join(log))
