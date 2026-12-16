"""G2: coordinate + trajectory + surface verification for the Milestone 1 wells.
Usage: python3 -I g2_verify.py <edm.xml> <regulator.json> <picks.dat> <top_hugin_depth.dat> <outdir>
"""
import sys, json, math, re, datetime as dt
import xml.etree.ElementTree as ET
import numpy as np

edm, regf, picksf, topf, out = sys.argv[1:6]
FT = 0.3048
# milestone-1 wells: label -> (EDM wellbore name, picks name, regulator name)
WELLS = {
    "F-1 C": ("F-1 C", "NO 15/9-F-1 C", "15/9-F-1 C"),
    "F-11 B": ("15/9-F-11 B", "NO 15/9-F-11 B", "15/9-F-11 B"),
    "F-12": ("F-12", "NO 15/9-F-12", "15/9-F-12"),
    "F-14": ("F-14", "NO 15/9-F-14", "15/9-F-14"),
    "F-15 D": ("F-15D", "NO 15/9-F-15 D", "15/9-F-15 D"),
    "F-4": ("F-4", "NO 15/9-F-4", "15/9-F-4"),
    "F-5": ("F-5", "NO 15/9-F-5", "15/9-F-5"),
    "F-15 C": ("F-15C", "NO 15/9-F-15 C", "15/9-F-15 C"),  # not in production file; checked for completeness
}
want = {v[0] for v in WELLS.values()}

# ---- EDM
wb, wells, hdr, st = {}, {}, {}, {}
for _, el in ET.iterparse(edm, events=("end",)):
    a = el.attrib
    if el.tag == "CD_WELLBORE":
        wb[a["wellbore_id"]] = (a.get("wellbore_name"), a["well_id"])
    elif el.tag == "CD_WELL":
        wells[a["well_id"]] = dict(e=float(a["geo_offset_east"]) * FT, n=float(a["geo_offset_north"]) * FT,
                                   conv=float(a.get("convergence", "nan")), name=a.get("well_legal_name"))
    elif el.tag == "CD_DEFINITIVE_SURVEY_HEADER" and a.get("phase") == "ACTUAL":
        hdr[(a["def_survey_header_id"], a["wellbore_id"])] = True
    elif el.tag == "CD_DEFINITIVE_SURVEY_STATION":
        st.setdefault((a["def_survey_header_id"], a["wellbore_id"]), []).append(
            [float(a["md"]) * FT, float(a["inclination"]), float(a["azimuth"]), float(a["tvd"]) * FT,
             float(a.get("offset_east", "nan")) * FT, float(a.get("offset_north", "nan")) * FT])
    el.clear()
surveys = {}
for k in hdr:
    name, wid = wb.get(k[1], (None, None))
    if name in want:
        surveys[name] = (wid, sorted(st.get(k, [])))

# ---- regulator
reg = {f["attributes"]["wlbWellboreName"]: f for f in json.load(open(regf))["features"]}
ms = lambda v: None if v is None else dt.datetime.fromtimestamp(v / 1000, dt.UTC).date().isoformat()

# ---- picks (Hugin top/base) by fixed layout
picks = {}
hdrline = None
for line in open(picksf, errors="replace"):
    if line.strip().startswith("Well name"):
        hdrline = line; continue
    if hdrline and line.startswith("  NO "):
        nm, surf = line[2:27].strip(), line[27:68].strip()
        if surf in ("Hugin Fm. VOLVE Top", "Hugin Fm. VOLVE Base"):
            cols = ["MD", "TVD", "TVDSS", "TWT", "Dip", "Azi", "Easting", "Northing", "Intrp"]
            pos = [hdrline.index(c) for c in cols] + [len(hdrline) + 10]
            g = lambda i: line[pos[i]:pos[i + 1]].strip()
            f = lambda s: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s) else None
            picks.setdefault(nm, {}).setdefault(surf, []).append(dict(obs=int(line[68:74].strip() or 1), md=f(g(0)), tvdss=-f(g(2)) if f(g(2)) is not None else None,
                                                  e=f(g(6)), n=f(g(7)), qlf=line[74:78].strip() or None))

# ---- surface
S = np.array([[float(x) for x in l.split(",")] for l in open(topf, errors="replace")
              if re.match(r"^\d+(\.\d+)?,", l) and l.count(",") == 4])

def surf_at(e, n, k=4):
    d = np.hypot(S[:, 2] - e, S[:, 3] - n); i = np.argsort(d)[:k]
    if d[i[0]] > 30: return None, float(d[i[0]])
    w = 1 / np.maximum(d[i], 1e-3); return float((S[i, 4] * w).sum() / w.sum()), float(d[i[0]])

def min_curv(s):
    """Minimum curvature from MD/inc/azi (true north). Start at first station's stored TVD and offsets."""
    md, inc, az = (np.radians(np.array(c)) if j else np.array(c) for j, c in enumerate(zip(*[(r[0], r[1], r[2]) for r in s])))
    tvd, e, n = [s[0][3]], [s[0][4]], [s[0][5]]
    for i in range(1, len(s)):
        dmd = md[i] - md[i - 1]
        cosb = math.cos(inc[i] - inc[i - 1]) - math.sin(inc[i - 1]) * math.sin(inc[i]) * (1 - math.cos(az[i] - az[i - 1]))
        b = math.acos(max(-1, min(1, cosb)))
        rf = 1 if b < 1e-9 else 2 / b * math.tan(b / 2)
        n.append(n[-1] + dmd / 2 * (math.sin(inc[i - 1]) * math.cos(az[i - 1]) + math.sin(inc[i]) * math.cos(az[i])) * rf)
        e.append(e[-1] + dmd / 2 * (math.sin(inc[i - 1]) * math.sin(az[i - 1]) + math.sin(inc[i]) * math.sin(az[i])) * rf)
        tvd.append(tvd[-1] + dmd / 2 * (math.cos(inc[i - 1]) + math.cos(inc[i])) * rf)
    return np.array(tvd), np.array(e), np.array(n)

RKB_PICKS = 54.9
results = []
for label, (en, pn, rn) in WELLS.items():
    r = {"well": label}
    wid, s = surveys[en]
    W = wells[wid]; R = reg[rn]["attributes"]; g = reg[rn]["geometry"]
    r.update(npdid=R["wlbNpdidWellbore"], purpose=R["wlbPurpose"], content=R["wlbContent"],
             entry=ms(R["wlbEntryDate"]), completed=ms(R["wlbCompletionDate"]),
             plugged=ms(R.get("wlbPluggedAbandonDate") or R.get("wlbPluggedDate")),
             reg_kb=R["wlbKellyBushElevation"], reg_wd=R["wlbWaterDepth"], datum=R["wlbGeodeticDatum"],
             reg_tvd_rkb=R.get("wlbFinalVerticalDepth"), reg_td_md=R.get("wlbTotalDepth"))
    r["wellhead_edm"] = [round(W["e"], 2), round(W["n"], 2)]
    r["wellhead_reg"] = [R["wlbEwUtm"], R["wlbNsUtm"]]
    r["wellhead_diff_m"] = round(math.hypot(W["e"] - R["wlbEwUtm"], W["n"] - R["wlbNsUtm"]), 2)
    tvd, e, n = min_curv(s)
    last = s[-1]
    r["stations"] = len(s)
    r["td_md_rkb"] = round(last[0] + RKB_PICKS, 1)
    r["td_tvd_diff_m"] = round(tvd[-1] - last[3], 3)
    r["td_lateral_diff_m"] = round(math.hypot(e[-1] - last[4], n[-1] - last[5]), 3)
    c, sn = math.cos(math.radians(W["conv"])), math.sin(math.radians(W["conv"]))
    gx = W["e"] + e * c - n * sn; gy = W["n"] + e * sn + n * c
    r["convergence_deg"] = round(W["conv"], 4)
    md_rkb = np.array([x[0] for x in s]) + RKB_PICKS
    ties = {}
    for surf, plist in picks.get(pn, {}).items():
      for p in plist:
        if p["md"] is None or p["md"] > md_rkb[-1]: continue
        t = float(np.interp(p["md"], md_rkb, tvd)); x = float(np.interp(p["md"], md_rkb, gx)); y = float(np.interp(p["md"], md_rkb, gy))
        tie = {"pick_tvdss": p["tvdss"], "traj_tvdss": round(t, 2), "tvd_diff": round(t - p["tvdss"], 3),
               "xy_diff": round(math.hypot(x - p["e"], y - p["n"]), 3) if p["e"] else None, "qlf": p["qlf"]}
        if surf.endswith("Top"):
            z, dist = surf_at(x, y)
            tie["surface_tvdss"] = None if z is None else round(z, 2)
            tie["surface_misfit"] = None if z is None else round(z - p["tvdss"], 2)
            tie["nearest_node_m"] = round(dist, 1)
        ties.setdefault(surf.replace("Hugin Fm. VOLVE ", "hugin_").lower(), []).append({"obs": p["obs"], **tie})
    r["picks"] = ties
    results.append(r)

json.dump(results, open(f"{out}/g2_wells.json", "w"), indent=1)
for r in results:
  for ht in r["picks"].get("hugin_top", []):
    print(f"{r['well']:7s} {r['npdid']} {r['purpose'][:5]} done={r['completed']} P&A={r['plugged']} KBreg={r['reg_kb']} "
          f"WH dE/N={r['wellhead_diff_m']:5.2f}m  TD: dTVD={r['td_tvd_diff_m']:+.3f} dLat={r['td_lateral_diff_m']:.3f} "
          f"| HuginTop obs{ht['obs']} {ht['qlf']} pick→traj dTVD={ht.get('tvd_diff')} dXY={ht.get('xy_diff')} surf misfit={ht.get('surface_misfit')} "
          f"| regTD md={r['reg_td_md']} our={r['td_md_rkb']} regTVD={r['reg_tvd_rkb']}")
