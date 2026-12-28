"""Makes one web page that shows a simulation model in 3D and works offline.
Usage: python view3d.py <page.html>                      an empty viewer; open your own files in it
       python view3d.py <page.html> <case> [options]     a page with the model inside, to share
Options: --name TEXT  --note TEXT (source and licence, shown on the page)  --steps 12  --props SWAT,SGAS,PRESSURE
<case> is the path without extension. Values inside a shared page are rounded to about 4 digits to keep it small.  (pip install numpy resfo)"""
import argparse, base64, gzip, html, io, json, pathlib, re, sys
here = pathlib.Path(__file__).parent; sys.path.insert(0, str(here))
INIT = "PORV,DEPTH,PORO,PERMX,PERMZ,NTG,FIPNUM,SATNUM"; WELL = [a + b for a in "FW" for b in "OPR OPRH WPR WPRH GPR GPRH WIR WIRH GIR GIRH OPT OPTH WPT WPTH GPT GPTH WIT WITH GIT GITH WCT WCTH GOR GORH BHP PR".split()]
def short(v, bits=11):
    import numpy as np
    v = np.asarray(v, "f4"); m, e = np.frexp(v); return np.ldexp(np.round(m * 2**bits) / 2**bits, e).astype("f4")
def page(data="", note="", local=None):
    """The whole page as text: the interface, the reader, the Python workbench and, if given, a model."""
    import workbench
    safe = lambda s: s.replace("</", "<\\/"); src = lambda n: (here / n).read_text()
    parts = {"/*NOTE*/": html.escape(note), "/*ECL*/": src("ecl.js"), "<!--DATA-->": data, "/*LOCAL*/null": safe(json.dumps(local)), "/*WORKBENCH*/": src("workbench.py"), "/*TOOLS*/{}": safe(json.dumps(workbench.TOOLS)), "/*PANEL*/": src("panel.js")}
    return re.sub("|".join(map(re.escape, parts)), lambda m: parts[m[0]], src("view3d.html"))
def main():
    a = argparse.ArgumentParser(); a.add_argument("page"); a.add_argument("case", nargs="?"); a.add_argument("--name"); a.add_argument("--note", default="")
    a.add_argument("--steps", type=int, default=12); a.add_argument("--props", default="SWAT,SGAS,PRESSURE"); a = a.parse_args(); files = {}
    if a.case:
        import numpy as np, resfo
        read = lambda e: [(k.strip(), v) for k, v in resfo.read(f"{a.case}.{e}")]; there = lambda e: pathlib.Path(f"{a.case}.{e}").exists()
        g = read("EGRID"); end = [k for k, _ in g].index("ENDGRID"); files["EGRID"] = [(k, v) for k, v in g[:end + 1] if k in ("FILEHEAD", "MAPAXES", "GRIDUNIT", "GRIDHEAD", "COORD", "ZCORN", "ACTNUM", "ENDGRID")]
        files["INIT"] = [(k, v if v.dtype.kind == "i" or k == "INTEHEAD" else short(v)) for k, v in read("INIT") if k == "INTEHEAD" or k in INIT.split(",")]
        if there("UNRST"):
            u = read("UNRST"); at = [i for i, (k, _) in enumerate(u) if k == "SEQNUM"] + [len(u)]; n = len(at) - 1; files["UNRST"] = []
            for s in sorted({round(q) for q in np.linspace(0, n - 1, min(n, a.steps))}):
                for k, v in u[at[s]:at[s + 1]]:
                    if k in a.props.split(","): files["UNRST"].append((k, short(v)))
                    elif k in ("SEQNUM", "INTEHEAD", "DOUBHEAD", "IWEL", "ZWEL", "ICON"): files["UNRST"].append((k, v))
        if there("SMSPEC") and there("UNSMRY"):
            s = dict(read("SMSPEC")); names = "WGNAMES" if "WGNAMES" in s else "NAMES"; keep = [i for i, k in enumerate(s["KEYWORDS"]) if k.decode().strip() in ["TIME"] + WELL]
            P = np.array([v for k, v in read("UNSMRY") if k == "PARAMS"]); P = P[np.unique(np.linspace(0, len(P) - 1, min(len(P), 1000)).round().astype(int))]; keep = [i for i in keep if P[:, i].any() or s["KEYWORDS"][i].decode().strip() in ("WOPT", "FOPT", "FWPT", "FWIT")]   # a missing total must not look like zero
            files["SMSPEC"] = [(k, s[k][keep]) for k in ("KEYWORDS", names, "UNITS")]; files["UNSMRY"] = [("PARAMS", short(p[keep])) for p in P]
    data = ""; name = a.name or (pathlib.Path(a.case).name if a.case else "")
    for e, kw in files.items():
        b = io.BytesIO(); resfo.write(b, [(k.ljust(8), v) for k, v in kw]); z = base64.b64encode(gzip.compress(b.getvalue(), 9, mtime=0)).decode(); data += f'<script type="text/plain" data-file="model.{e}" data-name="{html.escape(name)}">{z}</script>\n'
    t = page(data, a.note)
    pathlib.Path(a.page).write_text(t); print(a.page, round(len(t) / 1e6, 2), "MB")
if __name__ == "__main__": main()
