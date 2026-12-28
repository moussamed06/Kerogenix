# Reservoir grid viewer

Opens Eclipse, Intersect and OPM Flow models in a browser. Files stay on the computer.

```
pip install numpy resfo
python view3d.py viewer.html                                     # an empty viewer: open your own files in it
python view3d.py norne.html NORNE_ATW2013 --name "Norne field"   # a page with the model inside, to share
```

Inside a shared page, values are rounded to about 4 digits and only some dates and properties are kept (`--steps`, `--props`). For exact values open the original files.

| File | Job |
|---|---|
| `ecl.js` | Reads the files, builds the geometry; no interface code |
| `view3d.html` | The interface |
| `view3d.py` | Joins them, and the model if there is one, into one page |
| `check.py`, `check.mjs` | Compare the reader with XTGeo and resfo: `python check.py CASE && node check.mjs CASE` (needs `xtgeo`) |

Several runs: open one, then choose **Add a folder** and pick the folder that holds the runs, one subfolder each.
Test models: [opm-data](https://github.com/OPM/opm-data) (Norne, ODbL) and [xtgeo-testdata](https://github.com/equinor/xtgeo-testdata). Neither is copied here.
