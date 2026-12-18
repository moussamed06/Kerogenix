"""Extract Hugin Fm. VOLVE Top/Base picks (MD RKB, TVDSS, qualifier) for every wellbore in Well_picks_Volve_v1.dat.

Writes pipeline/hugin_picks_md.json, used only by build_logs.py to REPORT interval ties (VC-2 evidence, VC-8).
The G1 sample (docs/field-lab/g1/sample/well_picks.json) holds picks for F-12 and F-4 only; this file extends the tie
report to the other wellbores with the same source file. Nothing here is interpolated or computed.
Usage: python3 -I pipeline/extract_hugin_picks.py <VOLVE_RAW root holding Geophysical_Interpretations/>
"""
import hashlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SURF = ("Hugin Fm. VOLVE Top", "Hugin Fm. VOLVE Base")


def main(raw):
    p = Path(raw) / "Geophysical_Interpretations" / "Wells" / "Well_picks_Volve_v1.dat"
    hdr, recs = None, []
    for line in p.read_text(errors="replace").splitlines():
        if line.strip().startswith("Well name"):
            hdr = line
            continue
        if hdr and line.startswith("  NO "):
            nm, surf = line[2:27].strip(), line[27:68].strip()
            if surf not in SURF:
                continue
            col = lambda c, n: line[hdr.index(c):hdr.index(n)].strip()
            md, tvdss = col("MD", "TVD"), col("TVDSS", "TWT")
            fl = lambda s: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s) else None
            recs.append({"well": nm, "surface": surf, "obs": int(line[68:74].strip() or 1), "qlf": line[74:78].strip() or None,
                         "md_rkb_m": fl(md), "tvdss_m": None if fl(tvdss) is None else -fl(tvdss)})
    out = {"source": "Geophysical_Interpretations/Wells/Well_picks_Volve_v1.dat", "sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
           "note": "Hugin Fm. VOLVE Top/Base only; MD in metres RKB (Equinor datum 54.9 m above MSL). qlf: FP faulted pick, NR not reached, ER eroded; empty = unflagged.",
           "records": recs}
    (HERE / "hugin_picks_md.json").write_text(json.dumps(out, indent=1) + "\n")
    print("wrote", len(recs), "picks")


if __name__ == "__main__":
    main(sys.argv[1])
