#!/usr/bin/env python3
"""Renumber figures and tables so that numbers follow reading order (placement order, which is
also first-mention order) in every chapter, and update every reference in the whole book.
Deterministic and logged. Usage: 03_renumber_reading_order.py <project_root>"""
import re, sys
from pathlib import Path
root = Path(sys.argv[1])
files = sorted((root / "content/chapters").glob("ch*.html"))
texts = {f: f.read_text(encoding="utf-8") for f in files}
SVG = re.compile(r"<svg\b.*?</svg>", re.S)

def placement(text, kind):
    t = SVG.sub("", text)
    t = t[t.find("chapter-body"):]
    pat = r'<span class="no">Fig\. (\d+)\.(\d+)</span>' if kind == "fig" else r'<span class="no">Table (\d+)\.(\d+)</span>'
    return [(int(a), int(b)) for a, b in re.findall(pat, t)]

maps = {"fig": {}, "tab": {}}
for f, t in texts.items():
    for kind in ("fig", "tab"):
        order = placement(t, kind)
        if not order: continue
        nums = [b for a, b in order]
        if nums == sorted(nums): continue
        ch = order[0][0]
        for new, (a, b) in enumerate(order, start=min(nums)):
            if b != new:
                maps[kind][f"{a}.{b}"] = f"{a}.{new}"

log = []
for kind, m in maps.items():
    for a, b in m.items():
        log.append(f"{'Figure' if kind == 'fig' else 'Table'} {a} -> {b}")

def remap_numbers(seg, m):
    return re.sub(r"\b(\d+\.\d+)\b", lambda x: "" + m[x.group(1)] + "" if x.group(1) in m else x.group(0), seg)

LIST = r"(?:\d+\.\d+)(?:\s*(?:,|and|or|–|-|to)\s*\d+\.\d+)*"
FIG_RX = re.compile(r"\b(Figures?|Figs?\.?)(\s+)(" + LIST + r")")
TAB_RX = re.compile(r"\b(Tables?)(\s+)(" + LIST + r")")
count = 0
for f, t in texts.items():
    svgs = []
    t2 = SVG.sub(lambda x: (svgs.append(x.group(0)), f"{len(svgs)-1}")[1], t)
    def fig(x):
        global count
        new = remap_numbers(x.group(3), maps["fig"])
        if new != x.group(3): count += 1
        return x.group(1) + x.group(2) + new
    def tab(x):
        global count
        new = remap_numbers(x.group(3), maps["tab"])
        if new != x.group(3): count += 1
        return x.group(1) + x.group(2) + new
    t2 = FIG_RX.sub(fig, t2)
    t2 = TAB_RX.sub(tab, t2)
    t2 = t2.replace("", "").replace("", "")
    t2 = re.sub("(\\d+)", lambda x: svgs[int(x.group(1))], t2)
    if t2 != t:
        f.write_text(t2, encoding="utf-8")

cl = root / "reports/cleanup-changelog.md"
cl.write_text(cl.read_text(encoding="utf-8") + "\n\n## Figure and table numbers set to reading order (scripts/03_renumber_reading_order.py)\n\n"
              + "\n".join(f"- {x}" for x in log) + f"\n\n{count} labels and references updated across the book.\n", encoding="utf-8")
print("\n".join(log)); print("references updated:", count)
