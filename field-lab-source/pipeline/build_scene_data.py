"""Build data/scene.json for the Field Lab prototype (G3) from the G1 validated sample and the EMODnet crop.
Usage (from field-lab-source/): python3 -I pipeline/build_scene_data.py ../docs/field-lab/g1/sample pipeline/raw/emodnet_mean.tif data/scene.json (then npm run manifest)
Scene frame (ADR in docs/field-lab/g2/G2-gate-report.md, section 2): origin = F template centre
E 435049.98, N 6478563.52 (ED50 / UTM 31N, EPSG:23031), y = 0 at MSL; x = east, y = up, z = south.
"""
import sys, json, hashlib
from pathlib import Path
import numpy as np
from PIL import Image
import pyproj

SAMPLE, TIF, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
E0, N0 = 435049.98, 6478563.52
sx = lambda e: round(e - E0, 2)
sz = lambda n: round(-(n - N0), 2)
sy = lambda tvdss: round(-tvdss, 2)
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
load = lambda f: json.loads((SAMPLE / f).read_text())
EQ = {"licence": "Equinor Open Data Licence (Volve)", "attribution": "Equinor and the former Volve licence partners",
      "url": "https://www.equinor.com/energy/volve-data-sharing"}

# well F-12
sv = load("surveys.json"); st = sv["records"]["F-12"]["stations"]
well = {"id": "well_F-12", "name": "15/9-F-12", "class": "reconstructed",
        "method": "minimum-curvature stations from EDM definitive survey (ACTUAL), grid convergence applied (G2)",
        "inputs": [{"dataset": "surveys.json", "sha256": sha(SAMPLE / "surveys.json")}], **EQ,
        "points": [[sx(s[4]), sy(s[3]), sz(s[5]), s[0]] for s in st],  # x, y, z, md_rkb
        "point_columns": ["x", "y", "z", "md_rkb_m"]}
pk = [p for p in load("well_picks.json")["records"] if p["well"] == "NO 15/9-F-12" and p["easting"]]
picks = {"id": "picks_F-12", "class": "interpreted", **EQ,
         "inputs": [{"dataset": "well_picks.json", "sha256": sha(SAMPLE / "well_picks.json")}],
         "picks": [{"surface": p["surface"], "md_rkb_m": p["md_rkb_m"], "qlf": p["qlf"],
                    "x": sx(p["easting"]), "y": sy(p["tvdss_m"]), "z": sz(p["northing"]),
                    "easting": p["easting"], "northing": p["northing"], "tvdss_m": p["tvdss_m"]} for p in pk]}

# Top Hugin grid (IL/XL lattice, decimated in G1)
sf = load("top_hugin_surface.json")["records"]; pts = np.array(sf["points"], dtype=float); step = sf["decimation"]
il = np.unique(pts[:, 0]); xl = np.unique(pts[:, 1])
ii = {v: k for k, v in enumerate(il)}; jj = {v: k for k, v in enumerate(xl)}
grid = [[None] * len(xl) for _ in il]
for p in pts:
    grid[ii[p[0]]][jj[p[1]]] = [sx(p[2]), sy(p[4]), sz(p[3])]
surface = {"id": "top_hugin", "name": "Top Hugin Fm (depth)", "class": "interpreted", **EQ,
           "display": f"cropped around F-12/F-4 +/-900 m; every {step}nd inline/xline (disclosed)",
           "inputs": [{"dataset": "top_hugin_surface.json", "sha256": sha(SAMPLE / "top_hugin_surface.json")}],
           "rows": len(il), "cols": len(xl), "nodes": grid}

# EMODnet bathymetry: WGS84 cell centres -> ED50 / UTM 31N via EPSG:1133 (as named T1133 in the horizon header)
im = Image.open(TIF); z = np.array(im, dtype=float)
mt = im.tag_v2[34264]; dx, x0, dy, y0 = mt[0], mt[3], mt[5], mt[7]
h, w = z.shape
lon = x0 + (np.arange(w) + 0.5) * dx; lat = y0 + (np.arange(h) + 0.5) * dy
LON, LAT = np.meshgrid(lon, lat)
from pyproj.transformer import TransformerGroup
t = next(x for x in TransformerGroup("EPSG:4326", "EPSG:23031", always_xy=True).transformers
         if "ED50 to WGS 84 (1) " in x.description)
E, N = t.transform(LON, LAT)
bathy = {"id": "seabed", "name": "Seabed (EMODnet Bathymetry DTM, mean depth)", "class": "measured",
         "display_class": "reconstructed (regridded to scene frame; 1/16 arc-minute cells, about 115 m)",
         "licence": "CC BY 4.0", "attribution": "EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM)",
         "url": "https://emodnet.ec.europa.eu/en/bathymetry", "datum_transform": t.description,
         "inputs": [{"dataset": "emodnet__mean crop Lat 58.40-58.49 Long 1.80-1.98", "sha256": sha(TIF)}],
         "rows": h, "cols": w,
         "nodes": [[[sx(E[r, c]), round(float(z[r, c]), 2), sz(N[r, c])] for c in range(w)] for r in range(h)]}
d = np.hypot(E - E0, N - N0); r, c = np.unravel_index(d.argmin(), d.shape)
bathy["check"] = {"template_cell_depth_m": round(float(z[r, c]), 2), "regulator_water_depth_m": 91.0,
                  "cell_centre_distance_m": round(float(d[r, c]), 1)}

scene = {"version": 1, "scene_date": "2014-06-30",
         "frame": {"crs": "EPSG:23031", "origin_e": E0, "origin_n": N0, "axes": "x=east, y=up (0 = MSL), z=south", "units": "m"},
         "facilities": {"water_depth_m": 91.0, "water_depth_source": "Sodir FactMaps wellbore layer (NLOD 2.0)", "rkb_m": 54.9},
         "well": well, "picks": picks, "surface": surface, "seabed": bathy}
OUT.write_text(json.dumps(scene, separators=(",", ":")))
print("wrote", OUT, OUT.stat().st_size, "bytes; seabed check", bathy["check"], "; surface", len(il), "x", len(xl))
