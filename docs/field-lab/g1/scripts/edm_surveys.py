"""G1: list EDM wellbores + definitive survey headers; dump stations for chosen wellbores.
Usage: python3 -I edm_surveys.py <edm.xml> <outdir> <wellbore_name>...
EDM stores lengths in international feet (verified: water_depth 298.556430445 ft = 91.000 m).
"""
import sys, json, csv
import xml.etree.ElementTree as ET

src, outdir, wanted = sys.argv[1], sys.argv[2], set(sys.argv[3:])
FT = 0.3048
wb, hdr, wells, stations = {}, {}, {}, {}
for ev, el in ET.iterparse(src, events=("end",)):
    t = el.tag
    a = el.attrib
    if t == "CD_WELLBORE":
        wb[a["wellbore_id"]] = dict(name=a.get("wellbore_name"), legal=a.get("well_legal_name"),
                                    well_id=a.get("well_id"), parent=a.get("parent_wellbore_id"))
    elif t == "CD_WELL":
        wells[a["well_id"]] = dict(name=a.get("well_legal_name"), lat=a.get("geo_latitude"),
                                   lon=a.get("geo_longitude"), e_ft=a.get("geo_offset_east"),
                                   n_ft=a.get("geo_offset_north"), wd_ft=a.get("water_depth"))
    elif t == "CD_DEFINITIVE_SURVEY_HEADER":
        hdr[a["def_survey_header_id"], a["wellbore_id"]] = dict(phase=a.get("phase"), name=a.get("name"),
                                                                 wellbore_id=a["wellbore_id"], bh_md=a.get("bh_md"))
    elif t == "CD_DEFINITIVE_SURVEY_STATION":
        stations.setdefault((a["def_survey_header_id"], a["wellbore_id"]), []).append(
            (float(a["md"]), float(a["inclination"]), float(a["azimuth"]), float(a["tvd"]),
             float(a.get("offset_east", "nan")), float(a.get("offset_north", "nan"))))
    el.clear()

print("WELLBORES:", len(wb))
for k, h in sorted(hdr.items(), key=lambda kv: wb.get(kv[1]["wellbore_id"], {}).get("name") or ""):
    n = wb.get(h["wellbore_id"], {}).get("name")
    print(f"  {n:20s} phase={h['phase']:8s} name={h['name']:20s} stations={len(stations.get(k, []))}")
for wid, w in wells.items():
    if w["name"] and any(x in w["name"] for x in ("F-12", "F-4", "F-11")):
        print("WELL", w["name"], "E m", round(float(w["e_ft"]) * FT, 2), "N m", round(float(w["n_ft"]) * FT, 2),
              "WD m", round(float(w["wd_ft"]) * FT, 3), "lat", w["lat"], "lon", w["lon"])

for k, h in hdr.items():
    n = wb.get(h["wellbore_id"], {}).get("name")
    if n in wanted and h["phase"] == "ACTUAL":
        rows = sorted(stations.get(k, []))
        fn = f"{outdir}/survey_{n.replace('/', '_').replace(' ', '')}.csv"
        with open(fn, "w", newline="") as f:
            w = csv.writer(f)
            # EDM TVD is referenced to mean sea level (= TVDSS), NOT RKB; column was formerly mis-named tvd_rkb_m
            w.writerow(["md_m", "inc_deg", "azi_deg", "tvd_msl_m", "offset_east_m", "offset_north_m"])
            for r in rows:
                w.writerow([round(r[0] * FT, 3), round(r[1], 4), round(r[2], 4), round(r[3] * FT, 3),
                            round(r[4] * FT, 3), round(r[5] * FT, 3)])
        print("WROTE", fn, len(rows), "stations; last", [round(x * FT, 2) if i in (0, 3, 4, 5) else round(x, 2) for i, x in enumerate(rows[-1])])
