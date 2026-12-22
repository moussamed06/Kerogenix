"""Casing and liner strings linked to the ACTUAL scenario of each well in the EDM (CD_SCENARIO -> CD_CASE -> CD_ASSEMBLY).
Usage: python3 -I casing_edm.py <Volve F.edm.xml> <out.csv>   EDM lengths are international feet; depths are written as stored, in metres."""
import csv, sys, xml.etree.ElementTree as ET
from collections import defaultdict
FT = 0.3048
WELLS = {"F-1 C": "F-1 C", "F-4": "F-4", "F-5": "F-5", "15/9-F-11 B": "F-11 B", "F-12": "F-12", "F-14": "F-14", "F-15D": "F-15 D"}
T = defaultdict(list)
for _, e in ET.iterparse(sys.argv[1], events=("end",)):
    if e.tag in ("CD_WELLBORE", "CD_SCENARIO", "CD_CASE", "CD_ASSEMBLY"): T[e.tag].append(dict(e.attrib))
    e.clear()
key = lambda r, k: (r.get("well_id"), r.get("wellbore_id"), r.get(k))
bore = {(w["well_id"], w["wellbore_id"]): WELLS[w["wellbore_name"]] for w in T["CD_WELLBORE"] if w.get("wellbore_name") in WELLS}
asm = {key(a, "assembly_id"): a for a in T["CD_ASSEMBLY"]}
rows, seen = [], defaultdict(list)
for s in T["CD_SCENARIO"]:
    b = bore.get((s.get("well_id"), s.get("wellbore_id")))
    if not b or s.get("phase") != "ACTUAL": continue
    seen[b].append(s["scenario_id"])
    for i in {c.get("assembly_id") for c in T["CD_CASE"] if key(c, "scenario_id") == key(s, "scenario_id")}:
        a = asm.get((s["well_id"], s["wellbore_id"], i))
        if a and a.get("string_type") in ("Casing", "Liner", "Conductor", "Tubing", "Tieback"):
            m = lambda k: round(float(a[k]) * FT, 1) if a.get(k) else ""
            rows.append([b, s["scenario_id"], a["string_type"], a["assembly_name"].strip(), a.get("assembly_size", ""), a.get("hole_size", ""), m("md_assembly_top"), m("md_assembly_base"), m("md_toc"), a.get("phase", "")])
rows.sort(key=lambda r: (r[0], r[7]))
with open(sys.argv[2], "w", newline="") as f:
    w = csv.writer(f); w.writerow("well,scenario_id,type,name,size_in,hole_in,top_md_m,shoe_md_m,cement_top_md_m,record_phase".split(",")); w.writerows(rows)
print({k: len(v) for k, v in seen.items()}); [print(*r, sep=" | ") for r in rows]
