#!/usr/bin/env python3
"""Editorial normalisation of the Chapter 22 'Additional exercises' block: replaces internal
exercise codes with book numbering and script variable names with typeset symbols.
Runs on content/chapters/ch22.html after 01_migrate_legacy.py. Logs to the cleanup change log."""
import re, sys
from pathlib import Path
root = Path(sys.argv[1])
f = root / "content/chapters/ch22.html"
s = f.read_text(encoding="utf-8")
head, sep, tail = s.partition('<h2 class="sec" id="ex-additional">')
assert sep, "additional-exercise heading not found"
log = []

# 1. headings: internal code -> 22.A<n>; "Ch. N <codes>: title" -> "Chapter N · Title"
n = 0
def h3(m):
    global n
    n += 1
    chap, title = m.group(2), m.group(3)
    title = title.strip()
    title = title[0].upper() + title[1:]
    log.append(f"{m.group(1)} -> 22.A{n}")
    return f'<h3 class="sub"><span class="n">22.A{n}</span>Chapter {chap} · {title}</h3>'
tail = re.sub(r'<h3 class="sub"><span class="n">(E22-\d{3}-\d{2})</span>Ch\. (\d+)[^:<]*:\s*(.*?)</h3>', h3, tail)

# 2. level/type/provenance line
def prov(m):
    t = m.group(1)
    t = t.replace("Input provenance: HYPOTHETICAL·EDUCATIONAL", "Input data: hypothetical, for teaching")
    t = re.sub(r"Input provenance: DATA·REAL", "Input data: published values", t)
    t = t.replace("Input provenance:", "Input data:")
    t = t.replace(" + ", " and ")
    return f"<p class=\"exmeta\">{t}</p>"
tail = re.sub(r"<p>(Level: .*?)</p>", prov, tail)

# 3. drop empty and internal-status paragraphs inside the block
tail = re.sub(r"<p>\s*</p>\n?", "", tail)
tail = re.sub(r"<p>[^<]*(?:scope:|unconfirmed|unverified \(Ch\.|Ch\. \d+ D\d+)[^<]*</p>\n?", "", tail)

# 4. symbols in answer-row labels and values
SYM = [
    (r"sigma1'/sigma3'", "σ′₁/σ′₃"), (r"sigma_n'", "σ′ₙ"), (r"tau/σ′ₙ", "τ/σ′ₙ"), (r"\btau\b", "τ"),
    (r"limit ratio \(sqrt\(mu2\+1\)\+mu\)\^2", "limit ratio (√(μ² + 1) + μ)²"),
    (r"optimal dip \(deg\)", "optimal dip"), (r"(\d) deg\b", r"\1°"), (r"fault at 60 deg", "fault at 60°"),
    (r"\bPcrit\b", "P<sub>crit</sub>"), (r"margin dPp", "margin ΔP<sub>p</sub>"), (r"C=0", "C = 0"),
    (r"\(1=yes\)", "(1 = yes)"), (r"Shmin", "S<sub>hmin</sub>"),
    (r"\(rho_w-rho_h\)g = \(dp/dx\)/\(dz/dx\)", "(ρ<sub>w</sub> − ρ<sub>h</sub>)g = (dp/dx)/(dz/dx)"),
    (r"delta rho", "Δρ"), (r"kg/m3", "kg m⁻³"), (r"kPa/m", "kPa m⁻¹"),
    (r"\(1e6 Sm3\)", "(10⁶ Sm³)"), (r"\(1e9 Sm3\)", "(10⁹ Sm³)"), (r"\(1e10 std m3\)", "(10¹⁰ Sm³)"),
    (r"4\.2e8 / 1\.2e8", "4.2 × 10⁸ / 1.2 × 10⁸"), (r"n=2e5", "n = 2 × 10⁵"),
    (r"sigma_ln", "σ<sub>ln</sub>"), (r"At what sigma", "At what σ"),
    (r"-4\.4718e-06 %", "−4.47 × 10⁻⁶ %"), (r"(?<=>)-(?=\d)", "−"), (r"\(−?(?=\d)", "("),
    (r"\bMt/yr\b", "Mt yr⁻¹"), (r"\bSw\b", "S<sub>w</sub>"), (r"\bBo\b", "B<sub>o</sub>"), (r"\bBg\b", "B<sub>g</sub>"),
    (r"Pp hydrostatic", "Hydrostatic P<sub>p</sub>"), (r"\bproduct of 'low' inputs", "Product of the low inputs"),
]
for a, b in SYM:
    tail, k = re.subn(a, b, tail)
    if k:
        log.append(f"symbol: {a} -> {b} ({k})")

# capitalise list-item labels
tail = re.sub(r"(<li>)([a-z])", lambda m: m.group(1) + m.group(2).upper(), tail)
# answer rows: tag the label for styling
tail = re.sub(r"<li>([^<]*?):\s*<span class=\"ans\">", r'<li><span class="k2">\1</span> <span class="ans">', tail)

s = head + sep + tail
# capitalise first letter of answer spans that lost a prefix
s = re.sub(r'(<span class="ans">)([a-z])', lambda m: m.group(1) + m.group(2).upper(), s)
f.write_text(s, encoding="utf-8")
cl = root / "reports/cleanup-changelog.md"
cl.write_text(cl.read_text(encoding="utf-8") + "\n\n## Chapter 22 additional exercises (scripts/02_editorial_ch22.py)\n\n" +
              "\n".join(f"- {x}" for x in log) + "\n", encoding="utf-8")
print(f"renumbered {n} additional exercises; {len(log)} edits")
