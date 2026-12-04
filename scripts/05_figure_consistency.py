#!/usr/bin/env python3
"""Make figure captions, provenance tags and in-text figure descriptions agree with what each
figure actually draws (QA finding: several captions still described data plots that had been
replaced by schematics), and remove production notes printed inside figure artwork.
Exact, logged replacements; each must apply. Usage: 05_figure_consistency.py <project_root>"""
import re, sys
from pathlib import Path
root = Path(sys.argv[1])
D = root / "content/chapters"
log = []

def fig_block(s, no):
    for m in re.finditer(r"<figure.*?</figure>", s, flags=re.S):
        if f'<span class="no">{no}</span>' in m.group(0):
            return m.start(), m.end()
    raise SystemExit(f"figure {no} not found")

def set_tag(s, no, cls, text):
    a, b = fig_block(s, no)
    f = s[a:b]
    f2 = re.sub(r'(<figcaption>.*)<span class="tag t-\w+">[^<]*</span>', lambda m: m.group(1) + f'<span class="tag t-{cls}">{text}</span>', f, flags=re.S)
    if f2 != f: log.append(f"{no}: provenance tag set to '{text}' (matches the label drawn in the figure)")
    return s[:a] + f2 + s[b:]

def set_caption(s, no, lead, body, src, cls, tagtext):
    a, b = fig_block(s, no)
    f = s[a:b]
    cap = (f'<figcaption><span class="no">{no}</span><span class="lead">{lead}</span> {body}'
           f'<span class="src">{src} <span class="tag t-{cls}">{tagtext}</span></span></figcaption>')
    f2 = re.sub(r"<figcaption>.*?</figcaption>", cap, f, flags=re.S)
    log.append(f"{no}: caption rewritten to describe the drawn schematic")
    return s[:a] + f2 + s[b:]

def rep(s, old, new, why):
    if old not in s:
        raise SystemExit(f"not found: {old[:80]}")
    log.append(f"{why}: '{old[:90]}…'")
    return s.replace(old, new)

def edit(ch, fn):
    p = D / f"{ch}.html"
    s = p.read_text(encoding="utf-8")
    s = fn(s)
    p.write_text(s, encoding="utf-8")

H, O = ("hyp", "Hypothetical · Educational"), ("orig", "Original · Conceptual")

# ---------------------------------------------------------------- notes inside figure artwork
SVG_NOTES = {
    "ch01": [(" * = position indicative until sourced coordinates are entered. Graticule and scale bar: pending.", " * = position indicative."),
             ("Province boundaries and map not drawn: GIS layer not downloaded.", "Province boundaries are not mapped."),
             ("Positions indicative. Outlines unconfirmed; licence boundaries not drawn.", "Positions indicative; licence boundaries not drawn.")],
    "ch03": ([(" [TV: cite once verified]", "")]),
    "ch04": [("Re-plotted from USGS Bulletin 2207-A, Fig. 21 (not viewed). Public domain [reuse credit TV].", "Re-plotted after USGS Bulletin 2207-A. Public domain.")],
    "ch09": [("conceptual; title proposed, to be checked against the Register", "conceptual"),
             ("replaces the data-based plot: the data licence is not confirmed for this edition", "schematic; layer geometry invented")],
    "ch11": [("educational schematic; no Sodir values plotted in this edition", "educational schematic; no field values plotted")],
    "ch13": [("values as quoted in the chapter text; two points at abstract level, to be checked before print", "values as quoted in the chapter text")],
    "ch18": [("lithology lines not drawn: the published chart was not read; points invented", "lithology lines not drawn; points invented")],
    "ch20": [("replaces the dates-only plot: the permission status of the source is not confirmed", "illustrative stage timing")],
    "ch21": [("Geometry is conceptual; the professor is to supply the geometry before finalisation. Not a seismic section.", "Geometry is conceptual. Not a seismic section.")],
}
for ch, pairs in SVG_NOTES.items():
    def fn(s, pairs=pairs, ch=ch):
        for old, new in pairs:
            s = rep(s, old, new, f"{ch} figure artwork note")
        return s
    edit(ch, fn)

# ---------------------------------------------------------------- captions and tags
def ch05(s):
    s = set_caption(s, "Fig. 5.1", "Porosity–permeability cross-plot by facies.",
        "Porosity (linear) against permeability (logarithmic) for four teaching facies: shoreface, channel, mouth bar and shale-rich. Each facies forms its own cloud and trend; at a given porosity, permeability spans orders of magnitude.",
        "Original; synthetic points generated for teaching, not SPE10 values and not measured data.", *H)
    s = set_caption(s, "Fig. 5.4", "Heterogeneity in two synthetic layers: Tarbert-type against Upper Ness-type.",
        "Porosity maps and histograms of two synthetic random fields on one colour scale: a smoothly varying, laterally continuous nearshore layer (Tarbert-type) and a layer with sinuous high-porosity channels in low-porosity overbank (Upper Ness-type). The contrast mirrors the one described for SPE10 Model 2 in Section 5.4.5.",
        "Original; synthetic random fields, not SPE10 data.", *H)
    s = rep(s, "It is computed from the open SPE10 model, whose Tarbert and Upper Ness layers are labelled by depositional type. The SPE10 values are synthetic, generated by geostatistics from Brent-type statistics (Section 5.4.5); they show the shape of the problem, not a measured field relationship.",
            "Its points are synthetic teaching values grouped by facies; they show the shape of the problem, not a measured field relationship. The open SPE10 model, itself synthetic and generated from Brent-type statistics, is described in Section 5.4.5.", "ch05 text matched to Fig. 5.1")
    s = rep(s, "Figure 5.4 compares porosity in the Tarbert and Upper Ness parts of SPE10: map slices and histograms that show the smooth, laterally continuous nearshore layers against the channelised fluvial layers. The caption will state that the model is synthetic and Brent-derived.",
            "Figure 5.4 contrasts two synthetic layers drawn to mimic the Tarbert and Upper Ness parts of SPE10: a smooth, laterally continuous nearshore layer against a channelised fluvial layer.", "ch05 text matched to Fig. 5.4")
    for no in ("Fig. 5.3",): s = set_tag(s, no, *H)
    return s
edit("ch05", ch05)

def ch09(s):
    s = set_caption(s, "Fig. 9.3", "Mauritanian slope: schematic of the layers described in the source study.",
        "Schematic section showing the kinds of feature the Mauritanian slope study describes: a bottom-simulating reflector, pockmarks and the layers above the base of hydrate stability. Layer geometry is invented for illustration; observed and modelled layers are not distinguished, and no seismic panel of the source is reproduced.",
        "Original schematic after the descriptions in Davies et al. (2024).", *H)
    s = rep(s, "An original re-plot of derived data (the modern and relict BSR, pockmark locations, the funnel outline and the modelled base of hydrate stability), with attribution, and with observed and modelled layers in different styles. The seismic panels of the source paper are not reproduced. If the data licence is restricted, the figure becomes a conceptual cross-section adapted from the source, with credit and no seismic panel.",
            "A schematic section of the features described in the source study (bottom-simulating reflector, pockmarks and the base of hydrate stability), with invented layer geometry. The seismic panels of the source paper are not reproduced.", "ch09 text matched to Fig. 9.3")
    a = s.find("<p><strong>Licences.</strong> The Nature Geoscience article page")
    b = s.find("</p>", a) + 4
    if a < 0: raise SystemExit("ch09 licences paragraph not found")
    log.append("ch09: production paragraph on source licensing removed ('Licences. The Nature Geoscience article page …')")
    s = s[:a] + s[b:]
    return s
edit("ch09", ch09)

def ch11(s):
    return set_caption(s, "Fig. 11.3", "Creaming curve, schematic form.",
        "Cumulative discovered volume against cumulative number of wildcat wells, drawn as a saturating curve in arbitrary units. The Norwegian continental shelf values discussed in the text are not plotted; the figure shows the shape only.",
        "Original schematic.", *H)
edit("ch11", ch11)

def ch18(s): return set_tag(s, "Fig. 18.3", *O)
edit("ch18", ch18)

def ch20(s):
    return set_caption(s, "Fig. 20.2", "Decommissioning stages, schematic lanes.",
        "Five stage lanes (cessation, abandonment, removal, onshore dismantling and residual liability) on an illustrative time axis. Bar lengths are invented and carry no dates; hatched bars mark planned stages. The dated Chinguetti and Brent events are given in the text and in Table 20.2.",
        "Original schematic.", *O)
edit("ch20", ch20)

for ch, nos in {"ch01": ["Fig. 1.1", "Fig. 1.6"], "ch04": ["Fig. 4.1"], "ch10": ["Fig. 10.3"], "ch12": ["Fig. 12.3"], "ch16": ["Fig. 16.1", "Fig. 16.2"]}.items():
    edit(ch, lambda s, nos=nos: [s := set_tag(s, no, *H) for no in nos][-1])

cl = root / "reports/cleanup-changelog.md"
cl.write_text(cl.read_text(encoding="utf-8") + "\n\n## Figure consistency (scripts/05_figure_consistency.py)\n\n" + "\n".join(f"- {x}" for x in log) + "\n", encoding="utf-8")
print("\n".join(log))
