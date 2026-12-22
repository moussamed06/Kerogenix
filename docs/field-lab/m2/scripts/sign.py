"""Reads the first 1 KB of every listed file (the G4.5a rule: no file is saved) and writes type and signature.
Usage: python3 -I sign.py <list.csv> <out.csv> [seconds]   Run again to go on where it stopped."""
import csv, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
API = "https://dbc-c66c08c2-7446.cloud.databricks.com/api/2.0/fs/files"
src, out, limit = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 80
rows = list(csv.DictReader(open(src))); done = {r["path"]: r for r in csv.DictReader(open(out))} if os.path.exists(out) else {}
t0 = time.time()
def kind(h):
    t = h.decode("latin-1")
    for k, ok in (("empty", not h), ("PDF", h[:4] == b"%PDF"), ("ZIP", h[:4] == b"PK\x03\x04"), ("OLE", h[:4] == b"\xd0\xcf\x11\xe0"), ("WITSML drillReport", "<witsml:drillReport" in t), ("XML", "<?xml" in t[:200]), ("HTML", re.search(r"<html|<!doctype html", t, re.I))):
        if ok: return k
    return "text" if all(c >= 32 or c in (9, 10, 13) for c in h) else "binary"
def one(r):
    if time.time() - t0 > limit: return None
    for t in range(4):
        try:
            h = b"" if int(r["size_bytes"]) == 0 else urllib.request.urlopen(urllib.request.Request(API + urllib.parse.quote(r["path"]), headers={"Range": "bytes=0-1023"}), timeout=30).read(1024)
            return dict(path=r["path"], size_bytes=r["size_bytes"], type=kind(h), signature=h[:24].hex())
        except Exception as e:
            if t == 3: return dict(path=r["path"], size_bytes=r["size_bytes"], type="read failed: " + type(e).__name__, signature="")
            time.sleep(2 ** t)
with ThreadPoolExecutor(32) as ex: new = [x for x in ex.map(one, [r for r in rows if r["path"] not in done]) if x]
for x in new: done[x["path"]] = x
with open(out, "w", newline="") as f:
    w = csv.DictWriter(f, ["path", "size_bytes", "type", "signature"]); w.writeheader(); w.writerows(done[r["path"]] for r in rows if r["path"] in done)
print(f"{len(done)} of {len(rows)} read, {time.time() - t0:.0f} s")
