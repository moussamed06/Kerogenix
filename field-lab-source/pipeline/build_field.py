"""G5: the seven Milestone 1 wells (paths, Hugin picks, perforations, dates), their monthly history, and one decline scenario.

Run from field-lab-source:
  python3 -I pipeline/build_field.py <Volve F.edm.xml> <folder holding Geophysical_Interpretations/> <Volve production data.xlsx> data/field.json
Paths: EDM definitive surveys (phase ACTUAL), rotated to grid by the convergence, as verified at G2 (under 1 mm at total depth).
Production: daily rows of the production file summed by month. Pressures and choke: mean over the days with more than 0 hours on stream and a value above 0.
"""
import datetime as dt
import hashlib
import json
import math
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from wellpath import minimum_curvature, rotate_to_grid  # noqa: E402

FT, RKB, E0, N0 = 0.3048, 54.9, 435049.98, 6478563.52
G2 = HERE.parents[1] / "docs/field-lab/g2/g2_wells.json"
# id, EDM wellbore, picks and perforation name, production-file name, role on the scene date
WELLS = [("F-12", "F-12", "NO 15/9-F-12", "NO 15/9-F-12 H", "producer"), ("F-14", "F-14", "NO 15/9-F-14", "NO 15/9-F-14 H", "producer"),
         ("F-11 B", "15/9-F-11 B", "NO 15/9-F-11 B", "NO 15/9-F-11 H", "producer"), ("F-15 D", "F-15D", "NO 15/9-F-15 D", "NO 15/9-F-15 D", "producer"),
         ("F-1 C", "F-1 C", "NO 15/9-F-1 C", "NO 15/9-F-1 C", "producer"), ("F-4", "F-4", "NO 15/9-F-4", "NO 15/9-F-4 AH", "injector"),
         ("F-5", "F-5", "NO 15/9-F-5", "NO 15/9-F-5 AH", "injector")]
# Regulator, gross production by year ("Production, sum wellbores", FactPages, read at G1): oil MSm3, gas GSm3
REGULATOR = {2008: (1.765895, 0.226019), 2009: (2.715076, 0.380346), 2010: (1.690170, 0.243985), 2011: (0.847966, 0.130320), 2012: (0.574210, 0.090208),
             2013: (0.558012, 0.087589), 2014: (0.743108, 0.112472), 2015: (0.861748, 0.128425), 2016: (0.313369, 0.050127)}
FIT_WELL, FIT_FROM, FIT_TO, SCENARIO_MONTHS = "F-14", "2012-10", "2016-06", 36  # F-14: the longest steady decline among the five producers
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()


def read_paths(edm: Path):
    """ACTUAL definitive survey of each wanted wellbore: [x, y, z, md_rkb] in the scene frame, and the largest gap between our path and EDM's own."""
    want = {w[1]: w[0] for w in WELLS}
    bores, wells, heads, st = {}, {}, set(), defaultdict(list)
    for _, el in ET.iterparse(edm, events=("end",)):
        a = el.attrib
        if el.tag == "CD_WELLBORE":
            bores[a["wellbore_id"]] = (a.get("wellbore_name"), a["well_id"])
        elif el.tag == "CD_WELL":
            wells[a["well_id"]] = (float(a["geo_offset_east"]) * FT, float(a["geo_offset_north"]) * FT, float(a.get("convergence", "nan")))
        elif el.tag == "CD_DEFINITIVE_SURVEY_HEADER" and a.get("phase") == "ACTUAL":
            heads.add((a["def_survey_header_id"], a["wellbore_id"]))
        elif el.tag == "CD_DEFINITIVE_SURVEY_STATION":
            st[(a["def_survey_header_id"], a["wellbore_id"])].append([float(a["md"]) * FT, float(a["inclination"]), float(a["azimuth"]), float(a["tvd"]) * FT,
                                                                     float(a.get("offset_east", "nan")) * FT, float(a.get("offset_north", "nan")) * FT])
        el.clear()
    out = {}
    for k in heads:
        name, wid = bores.get(k[1], (None, None))
        if name not in want:
            continue
        s = sorted(st[k]); e_wh, n_wh, conv = wells[wid]
        tvd, n, e = minimum_curvature([r[0] for r in s], [r[1] for r in s], [r[2] for r in s], tvd0=s[0][3], north0=s[0][5], east0=s[0][4])
        gap = max(max(abs(tvd[i] - r[3]), math.hypot(e[i] - r[4], n[i] - r[5])) for i, r in enumerate(s))
        ge, gn = rotate_to_grid(e, n, conv)
        assert want[name] not in out, f"two ACTUAL surveys for {name}"
        pts = [[round(float(e_wh + ge[i] - E0), 2), round(-float(tvd[i]), 2), round(-float(n_wh + gn[i] - N0), 2), round(r[0] + RKB, 2)] for i, r in enumerate(s)]
        keep = [pts[0]] + [q for p, q in zip(pts, pts[1:]) if q[3] > p[3]]  # stations in strictly increasing MD
        out[want[name]] = {"points": keep, "largest_gap_to_edm_m": round(gap, 4)}
    assert set(out) == {w[0] for w in WELLS}, set(want.values()) - set(out)
    return out


def read_picks(path: Path):
    """Top and Base Hugin picks, every observation, with its qualifier."""
    want, out, hdr = {w[2]: w[0] for w in WELLS}, defaultdict(list), None
    for line in path.read_text(errors="replace").splitlines():
        if line.strip().startswith("Well name"):
            hdr = line
        elif hdr and line.startswith("  NO ") and line[2:27].strip() in want and line[27:68].strip() in ("Hugin Fm. VOLVE Top", "Hugin Fm. VOLVE Base"):
            pos = [hdr.index(c) for c in ("MD", "TVD", "TVDSS", "TWT", "Dip", "Azi", "Easting", "Northing", "Intrp")] + [len(hdr) + 10]
            num = lambda i: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s := line[pos[i]:pos[i + 1]].strip()) else None
            md, ss, e, n = num(0), num(2), num(6), num(7)
            if None in (md, ss, e, n):
                continue
            out[want[line[2:27].strip()]].append({"surface": "top" if line[27:68].strip().endswith("Top") else "base", "obs": int(line[68:74].strip() or 1), "qlf": line[74:78].strip() or None,
                                                  "md_rkb_m": md, "x": round(e - E0, 2), "y": round(ss, 2), "z": round(-(n - N0), 2)})
    return out


def read_tops(path: Path):
    """Every formation top and base of the seven wells, in file order, as reported. Seabed is left out: it is not a formation."""
    want, out, hdr = {w[2]: w[0] for w in WELLS}, defaultdict(list), None
    for line in path.read_text(errors="replace").splitlines():
        if line.strip().startswith("Well name"):
            hdr = line
        elif hdr and line.startswith("  NO ") and line[2:27].strip() in want and (name := line[27:68].strip()) != "Seabed":
            num = lambda a, b: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s := line[hdr.index(a):hdr.index(b)].strip()) else None
            md, ss = num("MD", "TVD"), num("TVDSS", "TWT")
            assert md is not None and ss is not None, line
            out[want[line[2:27].strip()]].append({"name": name, "obs": int(line[68:74].strip() or 1), "qlf": line[74:78].strip() or None, "md_rkb_m": md, "tvdss_m": round(-ss, 2)})
    return out


def read_perforations(path: Path):
    want, out = {w[2]: w[0] for w in WELLS}, defaultdict(list)
    lines = path.read_text(errors="replace").splitlines(); h = lines[0]
    a = {c: h.index(c) for c in ("Well name", "Top formation", "Perf obs#", "Compl obs#", "Top MD", "Base MD", "Top TVD")}
    for ln in lines[1:]:
        w = ln[a["Well name"]:a["Top formation"]].strip()
        if w not in want:
            continue
        num = lambda s: float(s) if re.fullmatch(r"\d+(\.\d+)?", s.strip()) else None
        top, base = num(ln[a["Top MD"]:a["Base MD"]]), num(ln[a["Base MD"]:a["Top TVD"]])
        out[want[w]].append({"top_md_rkb_m": top, "base_md_rkb_m": base if base and base > top else None})
    return out


def read_production(xlsx: Path):
    import openpyxl  # MIT
    it = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)["Daily Production Data"].iter_rows(values_only=True)
    c = {h: i for i, h in enumerate(next(it))}
    by = {w[3]: w[0] for w in WELLS}
    acc = defaultdict(lambda: defaultdict(lambda: defaultdict(list)))
    for r in it:
        if r[c["DATEPRD"]] is None or r[c["WELL_BORE_CODE"]] not in by:
            continue
        m = acc[by[r[c["WELL_BORE_CODE"]]]][r[c["DATEPRD"]].strftime("%Y-%m")]
        v = lambda k: None if r[c[k]] in (None, "") else float(r[c[k]])
        hours = v("ON_STREAM_HRS")
        for k, col in (("on_h", "ON_STREAM_HRS"), ("oil", "BORE_OIL_VOL"), ("gas", "BORE_GAS_VOL"), ("water", "BORE_WAT_VOL"), ("wi", "BORE_WI_VOL")):
            if v(col) is not None:
                m[k].append(v(col))
        for k, col in (("bhp", "AVG_DOWNHOLE_PRESSURE"), ("whp", "AVG_WHP_P"), ("choke", "AVG_CHOKE_SIZE_P")):
            if hours and hours > 0 and v(col):
                m[k].append(v(col))
    return acc


def decline(months, rate):
    """Arps q = qi / (1 + b Di t)^(1/b) (exponential at b = 0), least squares on ln q; b from 0 to 1 in steps of 0.05."""
    import numpy as np
    i = [k for k, m in enumerate(months) if FIT_FROM <= m <= FIT_TO and rate[k] and rate[k] > 0]
    t = np.array([k - i[0] for k in i], float); y = np.log([rate[k] for k in i]); best = None
    for b in np.round(np.arange(0, 1.0001, 0.05), 2):
        for d in np.geomspace(0.001, 0.2, 400):
            f = -d * t if b == 0 else -np.log1p(b * d * t) / b
            c = (y - f).mean(); s = float(((y - f - c) ** 2).sum())
            if best is None or s < best[0]: best = (s, float(b), float(d), float(np.exp(c)))
    s, b, d, qi = best
    q = lambda k: qi * math.exp(-d * k) if b == 0 else qi / (1 + b * d * k) ** (1 / b)
    first, last = i[0], i[-1]; n = last - first + 1 + SCENARIO_MONTHS
    y0, m0 = map(int, months[first].split("-"))
    label = lambda k: f"{y0 + (m0 - 1 + k) // 12}-{(m0 - 1 + k) % 12 + 1:02d}"
    return {"well": FIT_WELL, "fit_from": months[first], "fit_to": months[last], "months_fitted": len(i), "qi_sm3_d": round(qi, 1), "di_per_month": round(d, 5), "b": b,
            "rms_ln": round(math.sqrt(s / len(i)), 3), "months": [label(k) for k in range(n)], "rate_sm3_d": [round(q(k), 1) for k in range(n)], "forecast_from": label(last - first + 1)}


def main(edm, geo, xlsx, out):
    geo = Path(geo) / "Geophysical_Interpretations/Wells"
    tops = read_tops(geo / "Well_picks_Volve_v1.dat")
    paths, picks, perfs, prod = read_paths(Path(edm)), read_picks(geo / "Well_picks_Volve_v1.dat"), read_perforations(geo / "Well_perforations_Volve.dat"), read_production(Path(xlsx))
    reg = {w["well"]: w for w in json.loads(G2.read_text())}
    months = [f"{y}-{m:02d}" for y in range(2007, 2017) for m in range(1, 13) if (y, m) >= (2007, 9)]
    seen = {m for w in prod.values() for m in w}; assert seen <= set(months), seen - set(months)
    wells, history = [], {}
    for wid, _, _, pf, role in WELLS:
        r = reg[wid]
        wells.append({"id": wid, "name": f"15/9-{wid}", "npdid": r["npdid"], "production_file": pf, "role": role, "entry": r["entry"], "completed": r["completed"], "plugged": r["plugged"],
                      "td_md_rkb_m": r["td_md_rkb"], **paths[wid], "picks": picks[wid], "tops": tops[wid], "perforations": perfs[wid]})
        h = {}
        for k, nd in (("on_h", 1), ("oil", 1), ("gas", 0), ("water", 1), ("wi", 1)):
            h[k] = [round(sum(v), nd) if (v := prod[wid].get(m, {}).get(k)) else None for m in months]
        for k in ("bhp", "whp", "choke"):
            h[k] = [round(sum(v) / len(v), 1) if (v := prod[wid].get(m, {}).get(k)) else None for m in months]
        history[wid] = {k: v for k, v in h.items() if any(x is not None for x in v)}
    days = [(dt.date(int(m[:4]) + (m[5:] == "12"), int(m[5:]) % 12 + 1, 1) - dt.date(int(m[:4]), int(m[5:]), 1)).days for m in months]
    year = lambda y, k: sum(h[k][i] or 0 for h in history.values() if k in h for i, m in enumerate(months) if m.startswith(str(y)))
    rec = [{"year": y, "oil_file_sm3": round(year(y, "oil"), 1), "oil_regulator_sm3": round(o * 1e6), "gas_file_sm3": round(year(y, "gas")), "gas_regulator_sm3": round(g * 1e9)} for y, (o, g) in REGULATOR.items()]
    f12 = [q / d if q else None for q, d in zip(history[FIT_WELL]["oil"], days)]
    doc = {"version": 1, "frame": {"origin_e": E0, "origin_n": N0, "rkb_m": RKB}, "wells": wells, "months": months, "days": days, "history": history, "regulator_by_year": rec, "scenario": decline(months, f12),
           "inputs": [{"file": Path(p).name, "sha256": sha(p)} for p in (edm, geo / "Well_picks_Volve_v1.dat", geo / "Well_perforations_Volve.dat", xlsx)]}
    Path(out).write_text(json.dumps(doc, separators=(",", ":"), ensure_ascii=False) + "\n")
    print(Path(out).stat().st_size, "bytes")
    for w in wells: print(w["id"], len(w["points"]), "stations, gap", w["largest_gap_to_edm_m"], "td", w["points"][-1], len(w["picks"]), "picks", len(w["perforations"]), "perforations", list(history[w["id"]]))
    for r in rec: print(r["year"], round((r["oil_file_sm3"] / r["oil_regulator_sm3"] - 1) * 100, 3), round((r["gas_file_sm3"] / r["gas_regulator_sm3"] - 1) * 100, 3))
    s = doc["scenario"]; print({k: v for k, v in s.items() if not isinstance(v, list)}, s["rate_sm3_d"][0], s["rate_sm3_d"][-1]); print([round(x) if x else x for x in f12])


if __name__ == "__main__":
    main(*sys.argv[1:5])
