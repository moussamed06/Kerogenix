"""G4.5b plate position: paleolatitude of the Volve F template, computed offline (never shipped or run in CI).

Model: Merdith et al. 2021, Earth-Science Reviews, doi:10.1016/j.earscirev.2020.103477; model files from
Zenodo doi:10.5281/zenodo.13635864, v1.2.4, CC BY 4.0. This model uses a purely palaeomagnetic reference frame
(Tetley 2018, per the model README), so longitude is not constrained; only latitude is shown.
Run by Claude (the coordinating session) on 2026-12-18 with pygplates 1.1.0; output in docs/field-lab/g4.5b/paleolat-run.txt.
Usage: unzip the Zenodo archive, cd into it, then: python3 -I path/to/paleolat.py
"""
import hashlib
import pygplates

ROT = "Rotations/1000_0_rotfile_Merdith_etal.rot"
POLY = "StaticPolygons/shapes_static_polygons_Merdith_etal.gpml"
LAT, LON = 58.44, 1.89  # F template, WGS84 (rounded)

for f in (ROT, POLY):
    print("sha256", hashlib.sha256(open(f, "rb").read()).hexdigest(), f)
rot = pygplates.RotationModel(ROT)
pt = pygplates.PointOnSphere(LAT, LON)
pid = None
for feat in pygplates.FeatureCollection(POLY):
    g = feat.get_geometry()
    if hasattr(g, "is_point_in_polygon") and g.is_point_in_polygon(pt):
        pid = feat.get_reconstruction_plate_id()
        print("plate id", pid, feat.get_name())
for t in (0, 66, 100, 150, 165):
    lat, lon = (rot.get_rotation(t, pid) * pt).to_lat_lon()
    print(t, "Ma", round(lat, 2), "N (longitude", round(lon, 2), "not used)")
