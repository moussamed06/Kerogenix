# G4.5a VA-9: internal consistency of the inventory outputs. Usage: python3 -I check.py <docs/field-lab/g4.5a>
import csv, sys, os, collections
d = sys.argv[1]; ok = True
lst = {}
for f in ("list_Reservoir_Model-Eclipse_model.csv", "list_Well_logs.csv", "list_Well_logs_pr_WELL.csv"):
    for r in csv.DictReader(open(f"{d}/{f}")): lst[r["path"]] = int(r["size_bytes"])
inv = list(csv.DictReader(open(f"{d}/inventory.csv")))
for r in inv:
    if lst.get(r["path"]) != int(r["size_bytes"]): ok = False; print("size mismatch", r["path"])
e8 = [p for p in lst if "/Reservoir_Model-Eclipse_model/" in p or "/Well_logs/" in p]
missing = set(e8) - {r["path"] for r in inv}
if missing: ok = False; print("not signed:", len(missing))
s = collections.Counter(); b = collections.Counter()
for r in inv: k = (r["path"].split("/volve/")[1].split("/")[0], r["detected_type"]); s[k] += 1; b[k] += int(r["size_bytes"])
for r in csv.DictReader(open(f"{d}/summary_by_type.csv")):
    k = (r["folder"], r["detected_type"])
    if s[k] != int(r["files"]) or b[k] != int(r["bytes"]): ok = False; print("summary mismatch", k)
las = {r["path"] for r in inv if r["detected_type"] == "LAS"}
hdr = {r["path"] for r in csv.DictReader(open(f"{d}/las_headers.csv"))}
if las != hdr: ok = False; print("LAS without headers:", len(las - hdr))
print("signed", len(inv), "of", len(e8), "(+ folder-9-only)", "| summary rows", len(s), "| LAS", len(las), "|", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
