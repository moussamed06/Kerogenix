# Reservoir grid viewer, tools and Python

Opens Eclipse, Intersect and OPM Flow models in 3D, with engineering tools and a Python editor beside them. Files stay on the computer.
This will move to its own repository. Working name: Litholoom (not decided).

```
pip install numpy resfo
python view3d.py viewer.html                                     # an empty viewer: open your own files in it
python view3d.py norne.html NORNE_ATW2013 --name "Norne field"   # a page with the model inside, to share
```

## Two ways to run it

| | The page alone | `python app.py [CASE]` |
|---|---|---|
| Python runs | In the browser (Pyodide, loaded from cdn.jsdelivr.net on the first run) | On your computer |
| Needs | Internet for the first Python run; the 3D view works offline | `pip install numpy`, and `lasio scipy matplotlib` for some tools and examples |
| 3D, tools, editor | Yes | Yes |
| OPM Flow | No | Yes: `pip install opm opm-simulators`, or the `flow` program |
| XTGeo, NeqSim and other compiled packages | No | Yes, if installed. The XTGeo example is tested; the NeqSim example is not |

`app.py` answers only this computer and only with the secret token in the address it prints. Code typed in the editor can do anything you can do on that computer, so run only code you trust. A simulation writes to a new folder, never over your files. OPM Flow (GPL) is started as a separate program and is not part of this code.

Tools: net pay from logs, fluid properties, well rate, oil and gas in place, match with history, decline and forecast, water flood, value of the plan. "Show as Python" turns any form into code. In the editor, `show(values, "Name")` colours the model by your own numbers.

Inside a shared page, values are rounded to about 4 digits and only some dates and properties are kept (`--steps`, `--props`). For exact values open the original files.

| File | Job |
|---|---|
| `ecl.js` | Reads the files, builds the geometry; no interface code |
| `workbench.py` | The Python side: model reader, tools, running code. The same file runs in the browser and on the computer |
| `panel.js` | The Tools and Python panel |
| `app.py` | The version that runs on your computer |
| `view3d.html` | The 3D interface |
| `view3d.py` | Joins them, and the model if there is one, into one page |
| `tests/` | Checks the tools against scipy and a separate TypeScript version: `python -m unittest discover tests` |
| `check.py`, `check.mjs` | Compare the reader with XTGeo and resfo: `python check.py CASE && node check.mjs CASE` (needs `xtgeo`) |

Several runs: open one, then choose **Add a folder** and pick the folder that holds the runs, one subfolder each.
Test models: [opm-data](https://github.com/OPM/opm-data) (Norne, ODbL) and [xtgeo-testdata](https://github.com/equinor/xtgeo-testdata). Neither is copied here.
