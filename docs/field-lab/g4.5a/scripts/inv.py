# G4.5a steps 2-7, headers only. Reads byte ranges through the Databricks Files API; keeps raw bytes in memory only
# and writes derived metadata. No Volve file is saved, except the licence/terms text (step 7 exception).
import csv, json, os, re, struct, sys, time, urllib.parse, urllib.request, io, collections
from concurrent.futures import ThreadPoolExecutor

API = "https://dbc-c66c08c2-7446.cloud.databricks.com/api/2.0/fs/files"
OUT = sys.argv[1]; LIST = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
BYTES = collections.Counter()

def get(path, a=0, b=None, tries=4):
    rng = f"bytes={a}-" + ("" if b is None else str(b))
    for t in range(tries):
        try:
            req = urllib.request.Request(API + urllib.parse.quote(path), headers={"Range": rng})
            d = urllib.request.urlopen(req, timeout=120).read()
            BYTES["read"] += len(d); return d
        except Exception as e:
            if t == tries - 1: raise
            time.sleep(2 ** t)

def rows(f): return list(csv.DictReader(open(f)))
eclipse = rows(f"{LIST}/list_Reservoir_Model-Eclipse_model.csv")
logs8 = rows(f"{LIST}/list_Well_logs.csv")
logs9 = rows(f"{LIST}/list_Well_logs_pr_WELL.csv")
k8 = {(os.path.basename(r["path"]), r["size_bytes"]) for r in logs8}
only9 = [r for r in logs9 if (os.path.basename(r["path"]), r["size_bytes"]) not in k8]
targets = eclipse + logs8 + only9

def detect(h, ext):
    if h[:4] == b"%PDF": return "PDF"
    if h[:4] == b"PK\x03\x04": return "ZIP"
    if len(h) >= 12 and struct.unpack(">i", h[:4])[0] == 16 and re.fullmatch(rb"[A-Z0-9_ ]{8}", h[4:12]): return "ECLIPSE_UNFORMATTED"
    if len(h) >= 80 and h[4:9] == b"V1.00" and h[9:15] == b"RECORD": return "DLIS"
    txt = h.decode("latin-1")
    for line in txt.splitlines():
        s = line.strip()
        if not s or s.startswith("#"): continue
        if s.upper().startswith("~V"): return "LAS"
        break
    if re.search(r"^\s*'[A-Z0-9_ ]{8}'", txt, re.M): return "ECLIPSE_FORMATTED"
    if re.search(r"^\s*RUNSPEC", txt[:4000], re.M): return "ECLIPSE_DECK"
    if ext == ".dlis": return "dlis?"
    if ext == ".lis": return "LIS?"
    return "other"

WELL = re.compile(r"15[_/]9-F-\s?\d+\s?[A-Z]?(?![a-z])")
def sig(r):
    p = r["path"]; ext = os.path.splitext(p)[1].lower()
    try: h = get(p, 0, 1023) if int(r["size_bytes"]) > 0 else b""
    except Exception as e: return dict(r, signature="", detected_type="unknown", well_name_guess="", notes=f"unknown: read failed {e}")
    m = WELL.search(p.replace(" ", " "))
    pr = "".join(c if 32 <= ord(c) < 127 else "." for c in h.decode("latin-1"))[:120]
    return dict(path=p, size_bytes=r["size_bytes"], modified=r["modified_ms"], extension=ext,
                signature=h[:64].hex() + " | " + pr, detected_type=detect(h, ext),
                well_name_guess=m.group(0).replace("/", "_") if m else "", notes="folder 9 only" if r in only9 else "")

with ThreadPoolExecutor(24) as ex: inv = list(ex.map(sig, targets))
print("signatures", len(inv), BYTES["read"], flush=True)

# ---- LAS headers (step 5)
def las(r):
    p = r["path"]; buf = b""; a = 0
    while b"\n~A" not in buf and not buf.startswith(b"~A") and a < 1 << 20 and a < int(r["size_bytes"]):
        buf += get(p, a, a + 65535); a += 65536
    txt = buf.decode("latin-1").split("\n~A")[0]
    sec = None; out = {"V": {}, "W": {}, "C": [], "P": {}}
    for line in txt.splitlines():
        s = line.strip()
        if not s or s.startswith("#"): continue
        if s.startswith("~"): sec = s[1:2].upper(); continue
        m = re.match(r"([^.]*)\.(\S*)\s*(.*?)\s*:\s*(.*)$", s)
        if not m or sec not in out: continue
        mn, unit, val, desc = (x.strip() for x in m.groups())
        if sec == "C": out["C"].append((mn, unit, desc))
        else: out[sec][mn.upper()] = (val, unit, desc)
    return p, out
lasf = [r for r in inv if r["detected_type"] == "LAS"]
with ThreadPoolExecutor(16) as ex: lasres = list(ex.map(las, lasf))
print("las", len(lasres), BYTES["read"], flush=True)

W = csv.writer(open(f"{OUT}/las_headers.csv", "w", newline=""))
W.writerow(["path", "well", "uwi", "start", "stop", "step", "null", "depth_unit", "curve_mnemonic", "curve_unit", "curve_description", "las_version", "wrap", "depth_ref_params"])
fam = {"gamma": r"^GR", "density": r"^(RHOB|DEN)", "neutron": r"^(NPHI|NEU)", "resistivity": r"^(RT|RD|RDEP|LLD|RES)", "interpreted": r"^(PHIT|PHIF|PHIE|SW|SWT|KLOGH|PERM|VSH|BVW)$"}
cov = collections.defaultdict(lambda: {"files": 0, **{k: set() for k in fam}, "ref": False, "min": None, "max": None, "unit": set()})
g = lambda d, k: d.get(k, ("", "", ""))[0]
for p, o in lasres:
    w = o["W"]; refs = ";".join(f"{k}={o['P'][k][0]}{o['P'][k][1]}" for k in ("EKB", "KB", "EDF", "EGL", "APD", "DREF", "PDAT") if k in o["P"])
    well = g(w, "WELL") or (WELL.search(p).group(0) if WELL.search(p) else "unknown")
    unit = w.get("STRT", ("", "", ""))[1]
    for mn, cu, cd in o["C"] or [("", "", "")]:
        W.writerow([p, g(w, "WELL"), g(w, "UWI"), g(w, "STRT"), g(w, "STOP"), g(w, "STEP"), g(w, "NULL"), unit, mn, cu, cd, g(o["V"], "VERS"), g(o["V"], "WRAP"), refs])
    key = re.sub(r"\s+", " ", well.replace("/", "_")).strip(); c = cov[key]; c["files"] += 1; c["unit"].add(unit)
    c["ref"] |= bool(refs)
    for mn, _, _ in o["C"]:
        for k, rx in fam.items():
            if re.match(rx, mn.upper()): c[k].add(mn)
    for v in (g(w, "STRT"), g(w, "STOP")):
        try: x = float(v); c["min"] = x if c["min"] is None else min(c["min"], x); c["max"] = x if c["max"] is None else max(c["max"], x)
        except ValueError: pass
W = csv.writer(open(f"{OUT}/log_coverage.csv", "w", newline=""))
W.writerow(["well", "files", *[f"has_{k} (matched)" for k in fam], "depth_reference_found", "min_depth", "max_depth", "depth_unit"])
for k in sorted(cov):
    c = cov[k]; W.writerow([k, c["files"], *["|".join(sorted(c[f])) for f in fam], c["ref"], c["min"], c["max"], "|".join(sorted(c["unit"]))])

# ---- Eclipse (step 6)
EP = {os.path.basename(r["path"]).upper(): r for r in eclipse}
def text(name): return get(EP[name.upper()]["path"]).decode("latin-1")
deck = {}
for name in ("VOLVE_2016.DATA",):
    t = text(name); body = re.sub(r"--.*", "", t)
    kw = lambda k: re.search(rf"^\s*{k}\b(.*?)/", body, re.M | re.S)
    inc = re.findall(r"^\s*(?:INCLUDE|GDFILE|IMPORT|RESTART)\s*\n\s*'?([^'\n/]*(?:/[^'\n]*)?)'?\s*/", body, re.M)
    inc = [i.strip().strip("'") for i in inc]
    deck[name] = {
        "units": [u for u in ("METRIC", "FIELD", "LAB") if re.search(rf"^\s*{u}\s*$", body, re.M)],
        "DIMENS": kw("DIMENS").group(1).split() if kw("DIMENS") else "unknown",
        "START": " ".join(kw("START").group(1).split()) if kw("START") else "unknown",
        "phases": [p for p in ("OIL", "WATER", "GAS", "DISGAS", "VAPOIL") if re.search(rf"^\s*{p}\s*$", body, re.M)],
        "keywords_present": {k: bool(re.search(rf"^\s*{k}\b", body, re.M)) for k in ("MAPAXES", "MAPUNITS", "GRIDUNIT", "COORD", "ZCORN", "ACTNUM")},
        "includes": [{"path": i, "exists_in_folder": os.path.basename(i.replace("\\", "/")).upper() in EP} for i in inc],
    }
    sch = [i for i in inc if i.upper().endswith(".SCH")]
    allsch = body + "".join(re.sub(r"--.*", "", text(os.path.basename(s.replace("\\", "/")))) for s in sch if os.path.basename(s.replace("\\", "/")).upper() in EP)
    dates = re.findall(r"^\s*(\d{1,2})\s+'?([A-Z]{3})'?\s+(\d{4})", "\n".join(m for m in re.findall(r"DATES(.*?)\n\s*/", allsch, re.S)), re.M)
    ctrl = collections.Counter(); modes = collections.defaultdict(collections.Counter)
    for k in ("WCONHIST", "WCONINJH", "WCONPROD", "WCONINJE"):
        for blk in re.findall(rf"^\s*{k}\b(.*?)\n\s*/", allsch, re.M | re.S):
            for ln in blk.strip().splitlines():
                f = ln.split()
                if len(f) >= 3 and ln.strip() != "/":
                    ctrl[k] += 1; modes[f[0].strip("'")][f"{k}:{f[2].strip(chr(39))}" if k in ("WCONHIST", "WCONPROD") else f"{k}:{f[1].strip(chr(39))}"] += 1
    ws = set()
    for blk in re.findall(r"^\s*WELSPECS\b(.*?)\n\s*/", allsch, re.M | re.S):
        ws |= {ln.split()[0].strip("'") for ln in blk.strip().splitlines() if ln.split() and ln.strip() != "/"}
    deck[name].update(schedule_files_read=sch, dates_entries=len(dates), first_date=" ".join(dates[0]) if dates else None,
                      last_date=" ".join(dates[-1]) if dates else None, welspecs_wells=sorted(ws), control_counts=dict(ctrl),
                      most_common_mode_per_well={w: m.most_common(1)[0][0] for w, m in sorted(modes.items())})
    m = re.search(r"^\s*MAPAXES\b(.*?)/", body, re.M | re.S); deck[name]["MAPAXES"] = m.group(1).split() if m else None
deck["note"] = "VOLVE_2016_EXPAND.DATA (233 MB) not parsed: an expanded copy of the deck; headers-only rule."
json.dump(deck, open(f"{OUT}/deck_audit.json", "w"), indent=1)
print("deck", BYTES["read"], flush=True)

SZ = {"INTE": 4, "REAL": 4, "LOGI": 4, "DOUB": 8, "CHAR": 8}
def headers(r, limit=200):
    p, size = r["path"], int(r["size_bytes"]); pos = 0; hs = []
    cache = {"a": -1, "d": b""}
    def rd(a, n):
        if not (cache["a"] <= a and a + n <= cache["a"] + len(cache["d"])):
            cache["a"], cache["d"] = a, get(p, a, min(size - 1, a + 65535))
        return cache["d"][a - cache["a"]: a - cache["a"] + n]
    vals = {}
    while pos < size and len(hs) < limit:
        h = rd(pos, 24)
        if len(h) < 24 or struct.unpack(">i", h[:4])[0] != 16: hs.append(("unknown: bad record marker", pos, "")); break
        kw, n, ty = h[4:12].decode("latin-1").strip(), struct.unpack(">i", h[12:16])[0], h[16:20].decode("latin-1")
        hs.append((kw, n, ty)); pos += 24
        es = SZ.get(ty, int(ty[1:]) if ty.startswith("C0") else 0); per = 105 if ty == "CHAR" or ty.startswith("C0") else 1000
        if kw in ("GRIDHEAD", "INTEHEAD", "SEQNUM", "STARTDAT", "DIMENS") and kw not in vals and ty == "INTE":
            d = rd(pos + 4, min(n, 100) * 4); vals[kw] = list(struct.unpack(f">{len(d)//4}i", d))
        left = n
        while left > 0 and es:
            k = min(per, left); pos += 8 + k * es; left -= k
    return {"file": os.path.basename(p), "size_bytes": size, "headers_read": len(hs), "first_headers": hs, "values": vals}
binf = [r for r in eclipse if os.path.splitext(r["path"])[1].upper() in (".GRID", ".INIT", ".SMSPEC", ".UNSMRY", ".UNRST", ".RFT", ".RSSPEC", ".INSPEC")]
with ThreadPoolExecutor(8) as ex: bh = list(ex.map(headers, binf))
# report steps from RSSPEC (small restart index), read fully
rs = [r for r in eclipse if r["path"].upper().endswith(".RSSPEC")]
if rs:
    d = get(rs[0]["path"]); pos = 0; recs = []
    while pos < len(d):
        kw, n, ty = d[pos+4:pos+12].decode("latin-1").strip(), struct.unpack(">i", d[pos+12:pos+16])[0], d[pos+16:pos+20].decode("latin-1"); pos += 24
        es = SZ.get(ty, int(ty[1:]) if ty.startswith("C0") else 0); per = 105 if ty == "CHAR" or ty.startswith("C0") else 1000
        data = b""; left = n
        while left > 0 and es:
            k = min(per, left); data += d[pos+4:pos+4+k*es]; pos += 8 + k*es; left -= k
        if kw == "ITIME" and ty == "INTE": recs.append(list(struct.unpack(f">{n}i", data))[:6])
    bh.append({"file": os.path.basename(rs[0]["path"]), "ITIME_first6_per_step": recs, "report_steps": len(recs)})
json.dump(bh, open(f"{OUT}/binary_headers.json", "w"), indent=1)
print("binary", BYTES["read"], flush=True)

# ---- inventory files, readmes, licence (steps 5, 7)
os.makedirs(f"{OUT}/index_files", exist_ok=True)
import openpyxl
for r in [x for x in inv if re.search(r"(inventory|index|readme)", os.path.basename(x["path"]), re.I)]:
    d = get(r["path"]); nm = r["path"].split("/volve/")[1].replace("/", "__")
    if r["path"].lower().endswith(".xlsx"):
        wb = openpyxl.load_workbook(io.BytesIO(d), read_only=True, data_only=True)
        with open(f"{OUT}/index_files/{nm}.csv", "w", newline="") as f:
            w = csv.writer(f)
            for ws in wb.worksheets:
                w.writerow([f"# sheet: {ws.title}"]); [w.writerow(["" if v is None else v for v in row]) for row in ws.iter_rows(values_only=True)]
    else: open(f"{OUT}/index_files/{nm}", "wb").write(d)
os.makedirs(f"{OUT}/licence", exist_ok=True)
lp = "/Volumes/equinor_asa_volve_data_village/public/volve/HRS and Terms and conditions for license to data - Volve.pdf"
open(f"{OUT}/licence/HRS_and_Terms_Volve.pdf", "wb").write(get(lp))

W = csv.DictWriter(open(f"{OUT}/inventory.csv", "w", newline=""), fieldnames=["path", "size_bytes", "modified", "extension", "signature", "detected_type", "well_name_guess", "notes"])
W.writeheader(); W.writerows(inv)
s = collections.Counter(); b = collections.Counter()
for r in inv:
    top = r["path"].split("/volve/")[1].split("/")[0]; s[(top, r["detected_type"])] += 1; b[(top, r["detected_type"])] += int(r["size_bytes"])
W = csv.writer(open(f"{OUT}/summary_by_type.csv", "w", newline="")); W.writerow(["folder", "detected_type", "files", "bytes"])
for k in sorted(s): W.writerow([*k, s[k], b[k]])
json.dump({"bytes_read_total": BYTES["read"], "files_signed": len(inv), "las_parsed": len(lasres), "folder9_only_files": len(only9)}, open(f"{OUT}/run_stats.json", "w"), indent=1)
print("done", BYTES["read"], flush=True)
