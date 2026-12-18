"""G4.5b burial history at F-12: a SCENARIO, not Volve data.

Decompaction (backstripping without isostasy) of the F-12 column, using:
- present-day tops (TVDSS) from the G1 picks (docs/field-lab/g1/sample/well_picks.json);
- deposition intervals chosen inside the published stage ranges (docs/field-lab/g4.5b/sources-and-decisions.md);
- Sclater & Christie (1980) porosity-depth constants, phi = phi0 * exp(-c z).
Assumptions (all shown on screen): no erosion (although the Draupne pick is flagged ER), hiatuses where units are absent,
paleo-water depth and sea level ignored, no isostatic correction (this is burial below the sea floor, not tectonic subsidence).
Usage (from field-lab-source/): python3 -I pipeline/build_burial.py ../docs/field-lab/g1/sample/well_picks.json data/burial_f12.json
"""
import sys, json, math, hashlib
from pathlib import Path

LITH = {  # phi0, c (1/km): Sclater & Christie 1980, JGR 85(B7), 3711-3739
    "shale": (0.63, 0.51), "sandstone": (0.49, 0.27), "shaly sand": (0.56, 0.39), "chalk": (0.70, 0.71)}
# unit: (top pick, base pick, lithology, deposition start Ma, end Ma). Ages: inside published stage ranges; boundaries are assumptions.
UNITS = [
    ("Nordland Gp (above Utsira)", "NORDLAND GP. Top", "Utsira Fm. Top", "shale", 3.0, 0.0),
    ("Utsira Fm", "Utsira Fm. Top", "HORDALAND GP. Top", "sandstone", 11.63, 3.0),
    ("Hordaland Gp (incl. unpicked Paleocene shales)", "HORDALAND GP. Top", "Ty Fm. Top", "shale", 59.0, 15.98),
    ("Ty Fm", "Ty Fm. Top", "SHETLAND GP. Top", "sandstone", 63.0, 59.0),
    ("Ekofisk and Tor (chalk)", "Ekofisk Fm. Top", "Hod Fm. Top", "chalk", 72.2, 63.0),
    ("Hod Fm", "Hod Fm. Top", "Heather Fm. Top", "chalk", 93.9, 72.2),
    ("Heather Fm", "Heather Fm. Top", "Hugin Fm. VOLVE Top", "shale", 158.0, 149.2),
    ("Hugin Fm", "Hugin Fm. VOLVE Top", "Hugin Fm. VOLVE Base", "sandstone", 168.2, 158.0),
    ("Sleipner Fm", "Sleipner Fm. Top", "Skagerrak Fm. Top", "shaly sand", 170.9, 168.2),
]

def solid(z1, z2, lith):
    """Solid (grain) thickness of a layer between depths z1 < z2 (m)."""
    p0, c = LITH[lith]; c /= 1000.0
    return (z2 - z1) - p0 / c * (math.exp(-c * z1) - math.exp(-c * z2))

def place(top, s, lith):
    """Base depth of a layer with solid thickness s whose top is at `top` (Newton iteration)."""
    z = top + s
    for _ in range(60):
        f = solid(top, z, lith) - s
        p0, c = LITH[lith]; df = 1 - p0 * math.exp(-c / 1000.0 * z)
        z -= f / df
    return z

def build(picks):
    seabed = picks["Seabed"]
    layers = []
    for name, t, b, lith, a0, a1 in UNITS:
        zt, zb = picks[t] - seabed, picks[b] - seabed   # below sea floor
        layers.append(dict(name=name, lith=lith, start_ma=a0, end_ma=a1, present_top=zt, present_base=zb, solid=solid(zt, zb, lith)))
    times = sorted({0.0, *[u["end_ma"] for u in layers], *[u["start_ma"] for u in layers]})
    out = []
    for T in times:
        alive = [u for u in layers if u["start_ma"] >= T or u["end_ma"] < T <= u["start_ma"]]
        col, top = [], 0.0
        for u in sorted(alive, key=lambda u: u["end_ma"]):   # youngest first (top down)
            if u["end_ma"] < T:   # partly deposited at T: linear in solid thickness (assumption)
                frac = (u["start_ma"] - T) / (u["start_ma"] - u["end_ma"]); s = u["solid"] * frac
            else:
                s = u["solid"]
            if s <= 0: continue
            base = place(top, s, u["lith"]); col.append(dict(name=u["name"], top_m=round(top, 1), base_m=round(base, 1))); top = base
        out.append(dict(age_ma=T, column=col))
    return layers, out

if __name__ == "__main__":
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    recs = json.loads(src.read_text())["records"]
    picks = {p["surface"]: p["tvdss_m"] for p in recs if p["well"] == "NO 15/9-F-12"}
    layers, steps = build(picks)
    doc = {"id": "burial_f12", "class": "computed", "kind": "scenario", "banner": "Scenario: not Volve data",
           "well": "NO 15/9-F-12", "method": "decompaction (backstripping without isostasy), Sclater & Christie 1980 constants",
           "assumptions": ["no erosion modelled (the Draupne pick at F-12 is flagged ER: some erosion is likely)",
                           "unit boundary ages are chosen inside the published stage ranges",
                           "hiatus where units are absent (e.g. Cromer Knoll Gp)",
                           "paleo-water depth, sea level and isostasy ignored: depths are below the sea floor of the time",
                           "partly deposited units grow linearly in solid thickness"],
           "inputs": [{"dataset": src.name, "sha256": hashlib.sha256(src.read_bytes()).hexdigest()}],
           "sources": ["Sclater J.G., Christie P.A.F. (1980) J. Geophys. Res. 85(B7) 3711-3739, doi:10.1029/JB085iB07p03711 (constants checked against secondary reproductions: pyBacktrack lithology table, TNO 2017 salt-tectonics report; the original paper was not read)",
                       "NW European Stratigraphic Lexicon (NPD bulletins); ICS chart v2024-12 (Cohen et al. 2013, updated)"],
           "layers": [{k: (round(v, 2) if isinstance(v, float) else v) for k, v in u.items()} for u in layers], "steps": steps}
    dst.write_text(json.dumps(doc, indent=1))
    hugin = [(s["age_ma"], next((c["top_m"] for c in s["column"] if c["name"] == "Hugin Fm"), None)) for s in steps]
    print("Top Hugin depth below sea floor by age:", hugin)
