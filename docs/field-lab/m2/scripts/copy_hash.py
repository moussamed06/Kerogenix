# M2a step after approval: copy the approved files from the Volve share into the owner's volume, inside Databricks.
# Hash while copying (read 1), re-read the copy (read 2). Notebook source for a serverless job; writes hashes.csv.
import csv, hashlib, os
from concurrent.futures import ThreadPoolExecutor
SRC, V = "/Volumes/equinor_asa_volve_data_village/public/volve/", "/Volumes/workspace/default/kerogenix_m2/"
def one(r):
    rel = r["path"].split("/public/volve/", 1)[1]; dst = V + "raw/" + rel; os.makedirs(os.path.dirname(dst), exist_ok=True)
    h1, h2, n = hashlib.sha256(), hashlib.sha256(), 0
    with open(SRC + rel, "rb") as f, open(dst, "wb") as g:
        while b := f.read(8 << 20): h1.update(b); g.write(b); n += len(b)
    with open(dst, "rb") as g:
        while b := g.read(8 << 20): h2.update(b)
    return [rel, r["size_bytes"], n, h1.hexdigest(), h2.hexdigest(), h1.hexdigest() == h2.hexdigest() and str(n) == r["size_bytes"]]
rows = list(csv.DictReader(open(V + "download-list-proposed.csv")))
with ThreadPoolExecutor(16) as ex: res = list(ex.map(one, rows))
with open(V + "hashes.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["path", "size_listed", "size_copied", "sha256_read1", "sha256_copy_read2", "ok"]); w.writerows(res)
msg = f"{sum(x[-1] for x in res)} of {len(rows)} ok, {sum(x[2] for x in res)} bytes"
print(msg); dbutils.notebook.exit(msg)
