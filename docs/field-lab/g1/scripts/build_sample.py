"""G1: build the validated Volve sample (F-12 producer, F-4 injector) with provenance envelopes.
Usage: python3 -I build_sample.py <raw_dir> <edm_survey_dir> <out_dir>
"""
import sys, json, math, hashlib, re
from pathlib import Path
import numpy as np
import pandas as pd

RAW, SURV, OUT = map(Path, sys.argv[1:4])
OUT.mkdir(parents=True, exist_ok=True)
RKB = 54.9            # m above MSL, from picks (MD 146.0 at seabed, TVDSS -91.1) and EDM (water depth 91.0 m)
CONV = -0.948         # deg, grid convergence from EDM CD_SITE/CD_WELL
WELLHEAD = {"F-12": (435050.21, 6478566.22), "F-4": (435049.83, 6478560.82)}  # EDM, ft->m, ED50/UTM31N
ATTR = ("Contains data from the Volve field data set, made available by Equinor and the former Volve "
        "licence partners (ExxonMobil E&P Norway AS, Bayerngas Norge AS) under the Equinor Open Data Licence.")
LIC = {"name": "Equinor Open Data Licence (Volve)", "url": "https://www.equinor.com/energy/volve-data-sharing",
       "attribution": ATTR}
CRS = {"horizontal": "ED50 / UTM zone 31N (EPSG:23031)", "vertical": "TVDSS, metres below MSL, positive down",
       "status": "documented (horizon header ST_ED50_UTM31N_P23031; regulator wellbore page: ED50, UTM 31)"}


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def envelope(name, data_class, source_files, units, notes, records):
    return {"id": name, "data_class": data_class, "licence": LIC, "crs": CRS,
            "sources": [{"path": str(Path(f).relative_to(RAW)), "sha256": sha(f)} for f in source_files],
            "units": units, "notes": notes, "records": records}


def dump(obj, fn):
    (OUT / fn).write_text(json.dumps(obj, separators=(",", ":"), ensure_ascii=False))


prod_x = RAW / "Production_data/Volve production data.xlsx"
picks_f = RAW / "Geophysical_Interpretations/Wells/Well_picks_Volve_v1.dat"
perf_f = RAW / "Geophysical_Interpretations/Wells/Well_perforations_Volve.dat"
edm_f = next(RAW.rglob("*.edm.zip"))
top_f = next(RAW.rglob("Horizons_DEPTH/Official_Horizons/Hugin_Fm_Top*.dat"))

# 1. Monthly production (as published, Monthly sheet; units row is in the file)
m = pd.read_excel(prod_x, sheet_name="Monthly Production Data", skiprows=[1]).dropna(subset=["Year"])
for c in ["On Stream", "Oil", "Gas", "Water", "WI"]:
    m[c] = pd.to_numeric(m[c], errors="coerce")
prod = {}
for well, code in (("F-12", 5599), ("F-4", 5693)):
    w = m[m.NPDCode == code].sort_values(["Year", "Month"])
    prod[well] = [{"month": f"{int(r.Year)}-{int(r.Month):02d}", "on_stream_h": None if pd.isna(r["On Stream"]) else round(r["On Stream"], 2),
                   "oil_sm3": None if pd.isna(r.Oil) else round(r.Oil, 2), "gas_sm3": None if pd.isna(r.Gas) else round(r.Gas, 1),
                   "water_sm3": None if pd.isna(r.Water) else round(r.Water, 2), "wi_sm3": None if pd.isna(r.WI) else round(r.WI, 2)}
                  for _, r in w.iterrows()]
dump(envelope("production_monthly", "measured (operator-reported allocated volumes)", [prod_x],
              {"on_stream_h": "h", "oil_sm3": "Sm3", "gas_sm3": "Sm3", "water_sm3": "Sm3", "wi_sm3": "Sm3",
               "status": "documented (units row in Monthly sheet)"},
              ["NPD wellbore codes: F-12 = 5599, F-4 = 5693.", "Gross wellbore volumes; not saleable volumes."],
              prod), "production_monthly.json")

# 2. Well picks (fixed layout parsed by column header positions)
def parse_picks(path, wells):
    out, hdr = [], None
    for line in path.read_text(errors="replace").splitlines():
        if line.strip().startswith("Well name"):
            hdr = line
            continue
        if not hdr or not line.startswith("  NO "):
            continue
        name = line[2:27].strip()
        if name not in wells:
            continue
        cols = ["MD", "TVD", "TVDSS", "TWT", "Dip", "Azi", "Easting", "Northing", "Intrp"]
        pos = [hdr.index(c) for c in cols] + [len(hdr) + 10]
        get = lambda i: line[pos[i]:pos[i + 1]].strip() if pos[i] < len(line) else ""
        num = lambda s: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s) else None
        out.append({"well": name, "surface": line[27:68].strip(), "obs": int(line[68:74].strip() or 1),
                    # NB: for PICKS, "tvd_rkb_m" is genuinely RKB-referenced (TVDSS + 54.9 m; e.g. Utsira 882.82 - 827.92 = 54.9)
                    "qlf": line[74:78].strip() or None, "md_rkb_m": num(get(0)), "tvd_rkb_m": num(get(1)),
                    "tvdss_m": None if num(get(2)) is None else -num(get(2)), "twt_ms": num(get(3)),
                    "easting": num(get(6)), "northing": num(get(7))})
    return out

picks = parse_picks(picks_f, {"NO 15/9-F-12", "NO 15/9-F-4"})
dump(envelope("well_picks", "interpreted (formation tops)", [picks_f],
              {"md_rkb_m": "m", "tvdss_m": "m below MSL (positive down; file stores negative)", "twt_ms": "ms",
               "status": "inferred (header gives column names only; metres confirmed by survey tie to 5 cm)"},
              ["RKB = 54.9 m above MSL.", "Qlf ER = eroded pick."], picks), "well_picks.json")

# 3. Perforations
hdr_line = perf_f.read_text(errors="replace").splitlines()[0]
starts = [m.start() for m in re.finditer(r"(?<!\S)\S", hdr_line) if hdr_line[m.start()-1:m.start()] in ("", " ") and (m.start() == 0 or hdr_line[m.start()-2:m.start()] == "  ")]
specs = list(zip(starts, starts[1:] + [len(hdr_line) + 200]))
names = [hdr_line[a:b].strip() for a, b in specs]
pf = pd.read_fwf(perf_f, colspecs=specs, names=names, skiprows=1, dtype=str)
pf = pf[pf["Well name"].isin(["NO 15/9-F-12", "NO 15/9-F-4"])]
perfs, flags = [], []
for _, r in pf.iterrows():
    top, base = float(r["Top MD"]), pd.to_numeric(r["Base MD"], errors="coerce")
    _ = 0  #, pd.to_numeric(r["Base MD"], errors="coerce")
    rec = {"well": r["Well name"], "interval": int(r["Perf obs#"]), "top_md_rkb_m": top,
           "base_md_rkb_m": None if pd.isna(base) else float(base), "type": r["Perf type"], "date": None if pd.isna(r["Perf date"]) else r["Perf date"], "qc": "ok"}
    if rec["base_md_rkb_m"] is None or rec["base_md_rkb_m"] <= top:
        rec["qc"] = "defect: base depth missing or invalid in source; interval length unknown"
        flags.append(rec)
    perfs.append(rec)
dump(envelope("perforations", "measured (completion record)", [perf_f], {"md": "m RKB", "status": "inferred"},
              ["Perforation dates are blank for F-12 and F-4 in the source."], perfs), "perforations.json")

# 4. Surveys: EDM MD is MSL-referenced; offsets are true north -> rotate by convergence to grid
surveys = {}
c, s_ = math.cos(math.radians(CONV)), math.sin(math.radians(CONV))
for well in ("F-12", "F-4"):
    d = pd.read_csv(SURV / f"survey_{well}.csv")
    e0, n0 = WELLHEAD[well]
    pts = []
    for _, r in d.iterrows():
        de, dn = r.offset_east_m, r.offset_north_m
        pts.append([round(r.md_m + RKB, 2), round(r.inc_deg, 3), round(r.azi_deg, 3), round(r.tvd_msl_m, 2),
                    round(e0 + de * c - dn * s_, 2), round(n0 + de * s_ + dn * c, 2)])
    surveys[well] = {"columns": ["md_rkb_m", "inc_deg", "azi_true_deg", "tvdss_m", "easting", "northing"], "stations": pts}
dump(envelope("surveys", "measured (definitive directional survey, phase ACTUAL)", [edm_f],
              {"source_unit": "international foot (EDM internal; verified 298.556430445 ft = 91.000 m water depth)",
               "status": "inferred, verified against picks"},
              ["EDM MD/TVD are referenced to MSL; md_rkb_m = EDM MD + 54.9 m.",
               "Offsets rotated by grid convergence -0.948 deg; reproduce well picks to <= 0.05 m."], surveys),
     "surveys.json")

# 5. Top Hugin depth surface, cropped around F-12 / F-4 and decimated to <= 20k points
rows = []
for line in top_f.read_text(errors="replace").splitlines():
    p = line.split(",")
    if len(p) == 5 and re.fullmatch(r"-?\d+(\.\d+)?", p[0]):
        rows.append([float(x) for x in p])
g = np.array(rows)
ex = np.array([p["easting"] for p in picks if p["easting"]]); ny = np.array([p["northing"] for p in picks if p["northing"]])
pad = 900
box = (g[:, 2] > ex.min() - pad) & (g[:, 2] < ex.max() + pad) & (g[:, 3] > ny.min() - pad) & (g[:, 3] < ny.max() + pad)
crop = g[box]
step = 1
while len(crop[(crop[:, 0] % step == 0) & (crop[:, 1] % step == 0)]) > 20000:
    step += 1
dec = crop[(crop[:, 0] % step == 0) & (crop[:, 1] % step == 0)]
surface = {"columns": ["inline", "xline", "easting", "northing", "tvdss_m"], "decimation": step,
           "points": [[int(r[0]), int(r[1]), round(r[2], 1), round(r[3], 1), round(r[4], 2)] for r in dec]}
# tie check: nearest surface node to each Hugin top pick
ties = []
for p in picks:
    if p["surface"] == "Hugin Fm. VOLVE Top" and p["easting"]:
        d2 = (g[:, 2] - p["easting"]) ** 2 + (g[:, 3] - p["northing"]) ** 2
        i = int(d2.argmin())
        ties.append({"well": p["well"], "pick_tvdss": p["tvdss_m"], "surface_tvdss": round(float(g[i, 4]), 2),
                     "misfit_m": round(float(g[i, 4] - p["tvdss_m"]), 2), "node_dist_m": round(float(math.sqrt(d2[i])), 1)})
dump(envelope("top_hugin_surface", "interpreted (seismic horizon, depth-converted)", [top_f],
              {"tvdss_m": "m below MSL", "status": "inferred (format XML lists Z, no unit; values consistent with picks)"},
              ["Cropped to wells +/- 900 m; decimated every N-th inline/xline.", "Grid-node tie to Hugin top picks below."],
              {**surface, "well_ties": ties}), "top_hugin_surface.json")

total = sum(f.stat().st_size for f in OUT.glob("*.json"))
print("perforation flags:", flags)
print("surface: full", len(g), "crop", len(crop), "decimation", step, "points", len(dec))
print("ties:", ties)
print("perfs:", perfs)
for f in sorted(OUT.glob("*.json")):
    print(f.name, f.stat().st_size, sha(f))
print("TOTAL bytes", total)
