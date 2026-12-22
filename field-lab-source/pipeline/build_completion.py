"""M2c: tubing, valves, packers, gauges, perforations and plugs of the seven wells, for the completion drawings.

Run from field-lab-source:
  python3 -I pipeline/build_completion.py <folder of the daily drilling reports, XML> data/field.json data/completion.json
The facts are read by hand into pipeline/completion_reports.json. This script finds each daily entry again in its report file (it stops if the
words or the depths are not there), takes the date of the work from that entry, and notes which other records give the same interval:
the perforation file (through data/field.json) and the final well reports.
"""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

HERE, NS = Path(__file__).resolve().parent, "{http://www.witsml.org/schemas/1series}"


def main(folder, field, out):
    hand, folder = json.loads((HERE / "completion_reports.json").read_text()), Path(folder)
    file_shots = {w["id"]: [(p["top_md_rkb_m"], p["base_md_rkb_m"]) for p in w["perforations"]] for w in json.loads(Path(field).read_text())["wells"]}
    docs, wells, used = hand["documents"], [], set()

    def entries(well, day):
        stem = f"15_9_{well.replace('-', '_').replace(' ', '_')}_{day}"; used.add(stem)
        r = ET.parse(folder / f"{stem}.xml").getroot().find(NS + "drillReport")
        return stem, [(a.findtext(NS + "dTimStart")[:10], a.findtext(NS + "comments") or "") for a in r.iter(NS + "activity")], " ".join(e.text or "" for e in r.iter() if e.text)

    def find(well, day, words):
        stem, acts, text = entries(well, day)
        hit = [d for d, c in acts if words in " ".join(c.split())]
        assert hit or words in " ".join(text.split()), (well, day, words)
        return stem, hit[0] if hit else max(d for d, _ in acts)  # words of the day's summary: the day reported on

    def shot(well, top, base, day, words=None):
        if words:
            return find(well, day, words)
        stem, acts, _ = entries(well, day)
        n = lambda v: re.compile(rf"(?<![\d.,]){v:g}".replace(".", "[.,]") + r"(?:[.,]0)?(?![\d])")
        hit = [d for d, c in acts if n(top).search(c) and n(base).search(c) and re.search(r"(?i)perforated|posi?tioned gun|position guns|top shot", c)]
        assert hit, (well, day, top, base)
        return stem, hit[-1]

    for well, h in hand["wells"].items():
        def source(p, basis, owner):
            s = {"basis": basis}
            assert basis in hand["basis"], basis
            if "daily" in p:
                s["report"], _ = find(well, *p["daily"])
            else:
                o = p if "doc" in p else owner
                s["document"] = docs[o["doc"]]
                if "page" in o:
                    s["page"] = o["page"]
            return s
        t = h["tubing"]
        tubing = {"od_in": 7, **{k: t[k] for k in ("id_in", "lb_ft", "grade", "end")}, "about": bool(t.get("about")), "landed": find(well, *t["landed"])[1], **source(t, t["basis"], t)}
        parts = []
        for p in h["parts"]:
            parts.append({"kind": p["kind"], "top": p["top"], "base": p["base"], **{k: True for k in ("about", "between") if p.get(k)},
                          **source(p, p.get("basis", h.get("parts_basis", t["basis"])), t), **({"note": p["note"]} if "note" in p else {})})
        rows = [(*s, *h["shots_daily"], None) if len(s) == 2 else (*s, *([None] * (5 - len(s)))) for s in h["shots"]] + [tuple(s) for s in h.get("later_shots", [])]
        shots, rep = [], h.get("shots_report")
        for top, base, day, words, note in rows:
            stem, date = shot(well, top, base, day, words); recs = ["daily report (one span)" if well == "F-12" and day == h["shots_daily"][0] else "daily report"]
            if (top, base) in file_shots[well]:
                recs.append("perforation file")
            if rep and rep.get("from", "") <= date <= rep.get("to", "9"):
                recs.append("final well report")
            shots.append({"top": top, "base": base, "date": date, "report": stem, "records": recs, **({"note": note} if note else {})})
        shots.sort(key=lambda s: (s["top"], s["date"]))
        barriers = []
        for b in h["barriers"]:
            stem, date = find(well, *b["daily"]); top, base = b.get("top", b.get("md")), b.get("base", b.get("md"))
            barriers.append({"kind": b["kind"], "top": top, "base": base, "date": date, "report": stem})
        missing = [p for p in file_shots[well] if p[1] is not None and p not in [(s["top"], s["base"]) for s in shots]]
        assert not missing, (well, missing)
        notes = h["notes"] + ([h["shots_note"]] if "shots_note" in h else [])
        wells.append({"id": well, "tubing": tubing, "parts": sorted(parts, key=lambda p: p["top"]), "shots": shots, "barriers": barriers, "notes": notes})
    doc = {"version": 1, "datum": "metres along the well from the drill floor, 54.9 m above sea level", "basis": hand["basis"], "wells": wells}
    Path(out).write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
    for w in wells:
        print(w["id"], "tubing to", w["tubing"]["end"], w["tubing"]["landed"], "|", len(w["shots"]), "shots,", round(sum(s["base"] - s["top"] for s in w["shots"]), 1), "m |", w["barriers"] and [(b["top"], b["date"]) for b in w["barriers"]])
        for s in w["shots"]:
            print("   ", s["top"], s["base"], s["date"], s["records"])
    print(len(used), "daily reports used")


if __name__ == "__main__":
    main(*sys.argv[1:4])
