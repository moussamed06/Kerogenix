"""M2b: casing strings of the seven wells, for the casing drawings.

Run from field-lab-source:
  python3 -I pipeline/build_casing.py <folder of the daily drilling reports, XML> ../docs/field-lab/m2/inventory/casing_edm_actual_scenario.csv data/casing.json
Pipe lists: the casing_liner_tubing entries of the daily reports (WITSML), joints of one size joined up. Checks: the "last casing" depth of the
daily reports, and the shoe in the well database (EDM, ACTUAL scenario; its depths count from sea level, so 54.9 m is added).
Cement tops and the two strings without a pipe list: pipeline/casing_reports.json, read by hand from the final well reports, each with its document.
"""
import collections
import csv
import hashlib
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

HERE, NS, RKB, TOL = Path(__file__).resolve().parent, "{http://www.witsml.org/schemas/1series}", 54.9, 1.0
# well -> the bores it is made of, in drilling order, with the hole sizes that belong to it (a side-track shares its upper part with the older bore)
BORES = {"F-12": [("F-12", None)], "F-14": [("F-14", None)], "F-11 B": [("F-11", {36, 26}), ("F-11 T2", {26, 17.5}), ("F-11 B", None)],
         "F-15 D": [("F-15", {36, 26}), ("F-15 D", None)], "F-1 C": [("F-1", {36, 26}), ("F-1 C", None)], "F-4": [("F-4", None)], "F-5": [("F-5", None)]}
HOLE = {30: 36.0, 20: 26.0, 14: 17.5, 13.375: 17.5, 9.625: 12.25, 7: 8.5}
NAME = {30: '30"', 20: '20"', 14: '14"', 13.375: '13 3/8"', 10.75: '10 3/4"', 9.625: '9 5/8"', 7: '7"'}
SEABED_TOP = 141  # strings that end above the seabed wellhead are the pipes up to the platform


def reports(folder):
    out, sha = collections.defaultdict(list), hashlib.sha256()
    for f in sorted(Path(folder).glob("*.xml")):
        b = f.read_bytes(); r = ET.fromstring(b).find(NS + "drillReport"); bore = r.findtext(NS + "nameWellbore").removeprefix("NO 15/9-")
        out[bore].append((r.findtext(NS + "dTimEnd")[:10], f.stem, r)); sha.update(b)
    for v in out.values():
        v.sort(key=lambda x: x[0])
    return out, sha.hexdigest()


def num(e, tag):
    t = e.findtext(NS + tag); v = float(t) if t not in (None, "") else None
    return None if v is None or v <= -999 else v


def pieces(r):
    out = []
    for e in r.iter(NS + "casing_liner_tubing"):
        p = {"od_in": num(e, "od"), "id_in": num(e, "id"), "lb_ft": num(e, "weight"), "grade": e.findtext(NS + "grade"), "thread": e.findtext(NS + "connection"),
             "top": num(e, "mdTop"), "base": num(e, "mdBottom"), "liner": e.findtext(NS + "type") == "l"}
        if None not in (p["od_in"], p["top"], p["base"]):
            out.append(p)
    return out


def segments(ps):
    """Joints of one outside diameter joined into one segment; its data are those of the pipe that makes up most of its length."""
    out = []
    for od in sorted({p["od_in"] for p in ps}, reverse=True):
        q = []  # a report can hold two tallies of one string (F-11, 30"): keep the finer one, drop pieces that lie on kept ones
        for p in sorted((p for p in ps if p["od_in"] == od), key=lambda p: p["base"] - p["top"]):
            on = sum(max(0, min(p["base"], k["base"]) - max(p["top"], k["top"])) for k in q)
            if on < 0.5 * (p["base"] - p["top"]):
                q.append(p)
        q.sort(key=lambda p: p["top"])
        gap = max([b["top"] - a["base"] for a, b in zip(q, q[1:])] or [0])
        assert gap < 0.5, (od, gap)
        kinds = collections.Counter()
        for p in q:
            kinds[(p["id_in"], p["lb_ft"], p["grade"], p["thread"])] += p["base"] - p["top"]
        i, w, g, t = kinds.most_common(1)[0][0]
        out.append({"od_in": od, "top": round(q[0]["top"], 1), "base": round(q[-1]["base"], 1), "id_in": i, "lb_ft": w, "grade": g, "thread": t})
    return out


def main(folder, edm_csv, out):
    rep, sha = reports(folder); hand = json.loads((HERE / "casing_reports.json").read_text()); ex = {e["well"]: e for e in hand["extra_strings"]}
    edm = collections.defaultdict(list)
    for r in csv.DictReader(open(edm_csv)):
        edm[r["well"]].append((float(r["size_in"]), round(float(r["shoe_md_m"]) + RKB, 1)))
    wells = []
    for well, bores in BORES.items():
        strings, holes, last, tubing_seen = [], [], set(), False
        for bore, sizes in bores:
            days = collections.defaultdict(list)
            for day, stem, r in rep[bore]:
                s = r.find(NS + "statusInfo"); dia, md = (num(s, "diaHole"), num(s, "md")) if s is not None else (None, None)
                if s is not None and num(s, "mdCsgLast") is not None:
                    last.add(num(s, "mdCsgLast"))
                if dia and md and (sizes is None or dia in sizes):
                    holes.append((day, dia, md))
                ps = pieces(r)
                if ps:
                    days[(day, stem)] += ps
            for (day, stem), ps in sorted(days.items()):
                od = max(p["od_in"] for p in ps); low = min(p["od_in"] for p in ps); base = max(p["base"] for p in ps); top = min(p["top"] for p in ps)
                hole = HOLE.get(low)
                if sizes is not None and hole not in sizes:
                    continue  # belongs to the older bore only
                if base < SEABED_TOP or (od == 7 and top < 100):
                    continue  # pipe between seabed and platform, or the production tubing (next step of Milestone 2)
                known = next((s for s in strings if s["segments"][-1]["od_in"] == low), None)
                if known:  # one string reported on two days: join the parts
                    known["_p"] += ps; known["segments"] = segments(known["_p"]); continue
                strings.append({"kind": "conductor" if od == 30 else "liner" if top > SEABED_TOP + 100 else "casing", "date": day, "bore": bore, "hole_in": hole,
                                "segments": segments(ps), "source": "pipe list", "reports": [stem], "_p": ps})
        if well in ex:
            e = ex[well]
            strings.append({"kind": e["kind"], "date": e["date"], "bore": well, "hole_in": e.get("hole"), "segments": [
                {**s, "id_in": None, "lb_ft": None, "grade": None, "thread": None} for s in e["segments"]], "source": "report text", "reports": e["daily"], "about": e["about"], "note": e["note"]})
        strings.sort(key=lambda s: s["date"])
        for s in strings:
            s.pop("_p", None); low = s["segments"][-1]; od, shoe = low["od_in"], low["base"]
            s["name"] = " x ".join(NAME[g["od_in"]] for g in s["segments"] if not (od == 30 and g is not low))
            if s["kind"] == "tie-back":
                continue
            s["check"] = {"daily_last_casing": min((d for d in last if abs(d - shoe) <= TOL), key=lambda d: abs(d - shoe), default=None),
                          "well_database": min((d for z, d in edm[well] if abs(d - shoe) <= TOL), key=lambda d: abs(d - shoe), default=None)}
            # the hole as drilled when the string went in: the deepest depth reported in this size up to that day
            deep = [md for day, dia, md in holes if dia == s["hole_in"] and day <= s["date"]]
            s["hole_base"] = max(deep) if deep and max(deep) >= shoe - 1 else None
            c = hand["cement"].get(well, {}).get(f"{od:g}")
            if c:
                s["cement"] = {"top": c["top"], "basis": c["basis"], "document": hand["documents"][c["doc"]], **{k: c[k] for k in ("page", "note") if k in c}}
            n = hand["notes"].get(well, {}).get(f"{od:g}")
            if n:
                s["note"] = n
        # every shoe of the well database must be found, except the one it files as a separate string (upper part of F-14's 10 3/4 x 9 5/8)
        found = {g["base"] for s in strings for g in s["segments"]}
        missing = [d for _, d in edm[well] if not any(abs(d - f) <= TOL for f in found)]
        assert not missing, (well, missing)
        wells.append({"id": well, "strings": strings})
    doc = {"version": 1, "datum": "metres along the well from the drill floor, 54.9 m above sea level", "basis": hand["basis"],
           "sources": {"daily_reports_sha256": sha, "daily_reports": sum(len(v) for v in rep.values()), "well_database": Path(edm_csv).name}, "wells": wells}
    Path(out).write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
    for w in wells:
        print(w["id"])
        for s in w["strings"]:
            print("  ", s["date"], s["kind"], s["name"], [(g["od_in"], g["top"], g["base"]) for g in s["segments"]], "hole", s["hole_in"], s.get("hole_base"), s.get("check"), (s.get("cement") or {}).get("top"))


if __name__ == "__main__":
    main(*sys.argv[1:4])
