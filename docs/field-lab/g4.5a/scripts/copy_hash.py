# G4.5a step after approval (D1, D2): copy the approved files from the Volve share into the owner's volume,
# inside Databricks, hashing while copying (read 1) and re-reading the copy (read 2). Writes hashes.csv.
import csv, hashlib, os, shutil
SRC = "/Volumes/equinor_asa_volve_data_village/public/volve/"
DST = "/Volumes/workspace/default/kerogenix_g45a/raw/"
OUT = "/Volumes/workspace/default/kerogenix_g45a/hashes.csv"
rows = list(csv.DictReader(open("/Volumes/workspace/default/kerogenix_g45a/download-list-proposed.csv")))
res = []
for r in rows:
    rel = r["path"].split("/public/volve/", 1)[1]; dst = DST + rel
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    h1 = hashlib.sha256(); n = 0
    with open(SRC + rel, "rb") as f, open(dst, "wb") as g:
        while True:
            b = f.read(8 << 20)
            if not b: break
            h1.update(b); g.write(b); n += len(b)
    h2 = hashlib.sha256()
    with open(dst, "rb") as g:
        for b in iter(lambda: g.read(8 << 20), b""): h2.update(b)
    res.append([r["stage"], rel, r["size_bytes"], n, h1.hexdigest(), h2.hexdigest(), h1.hexdigest() == h2.hexdigest() and str(n) == r["size_bytes"]])
    print(rel, n, res[-1][-1], flush=True)
with open(OUT, "w", newline="") as f:
    w = csv.writer(f); w.writerow(["stage", "path", "size_listed", "size_copied", "sha256_read1", "sha256_copy_read2", "ok"]); w.writerows(res)
print("ALL OK" if all(x[-1] for x in res) else "MISMATCH", len(res))
