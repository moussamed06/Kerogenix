#!/usr/bin/env python3
"""Audit the shared content source against the legacy edition: structure counts and
residual editorial-status markers. Usage: audit_source.py <legacy.html> <project_root> [--hits]"""
import re, sys, html, json, collections
from pathlib import Path
legacy = Path(sys.argv[1]).read_text(encoding="utf-8")
root = Path(sys.argv[2])
show_hits = "--hits" in sys.argv

def counts(s):
    nb = re.sub(r"<svg\b.*?</svg>", "", s, flags=re.S)
    return collections.OrderedDict(
        svg=len(re.findall(r"<svg\b", s)),
        figure=len(re.findall(r"<figure\b", nb)),
        eq=len(re.findall(r"\$\$", nb)) // 2,
        table=len(re.findall(r"<table\b", nb)),
        h2=len(re.findall(r'<h2 class="sec"', nb)),
        h3=len(re.findall(r'<h3 class="sub"', nb)),
        worked=len(re.findall(r'class="panel we', nb)),
        definitions=len(re.findall(r'class="panel def', nb)),
        questions=len(re.findall(r'<ol class="qs2"', nb)),
        ans=len(re.findall(r'class="ans"', nb)),
    )
leg_body = legacy[legacy.find('id="ch01"') - 30:]
new = "".join((root / "content/chapters" / f"ch{n:02d}.html").read_text(encoding="utf-8") for n in range(1, 24))
a, b = counts(leg_body), counts(new)
print(f"{'item':14}{'legacy':>8}{'source':>8}")
for k in a:
    flag = "" if a[k] == b[k] else "  <-- differs"
    print(f"{k:14}{a[k]:8}{b[k]:8}{flag}")

MARKERS = {
    "status labels": r"Waiting for Review|Pending Review|Awaiting (?:Academic )?Review|not reviewed|not approved for publication|v0\.\d|PLANNED|PENDING|Production record|production record|strip before publication",
    "verify tags": r"VERIFY|\[TV\]|\bTV\b(?!D)|\[NV\]|\[gap\]|\[SOURCE\]|\[Source\]",
    "process refs": r"[Pp]rofessor|dossier|\bthis run\b|next file|research phase|\bDRAWN\b|\bv5\b",
    "register refs": r"\b[Rr]egister(?:ed)? (?:Fig|number|lists|change|entry|OI-D|IDs|basis)|research register|the Register\b",
    "placeholders": r"fr\. missing|Placeholder|placeholder|TODO|TBD|\?\?\?|lorem",
    "access notes": r"not opened|abstract only|\bFT\\?\*?\b|\bMD; |\bAB\b(?!C)",
    "dangling refs": r"Section (?:1\.7|2\.9|4\.8A|5\.14|7\.6|8\.11|8\.12)\b(?!\.\d)|Part 5B|\b5B\b|Ch\. 5A|Chapter 5A",
}
txt = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<svg\b.*?</svg>|\$\$.*?\$\$", " ", new, flags=re.S)))
txt = re.sub(r"\s+", " ", txt)
tot = 0
for k, p in MARKERS.items():
    ms = list(re.finditer(p, txt))
    tot += len(ms)
    print(f"\n[{k}] {len(ms)}")
    if show_hits:
        for m in ms[:400]:
            print("   ·", txt[max(0, m.start() - 110):m.end() + 90])
print("\nTOTAL residual hits:", tot)
