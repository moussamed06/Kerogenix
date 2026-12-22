"""Lists a folder of the Volve share through the Databricks Files API: names, sizes, dates. No file is opened.
Usage: python3 walk.py <folder> <out.csv> [seconds]   Folders not reached in time are printed, so a listing is never silently partial."""
import csv, json, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor, FIRST_COMPLETED, wait
H = "https://dbc-c66c08c2-7446.cloud.databricks.com/api/2.0/fs/directories"
root, out, limit = sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 90

def ls(p):
    items, tok = [], None
    while True:
        u = H + urllib.parse.quote(p) + ("?page_token=" + urllib.parse.quote(tok) if tok else "")
        for t in range(4):
            try: d = json.load(urllib.request.urlopen(u, timeout=30)); break
            except Exception:
                if t == 3: raise
                time.sleep(2 ** t)
        items += d.get("contents", []); tok = d.get("next_page_token")
        if not tok: return items

t0, files, dirs, open_, late = time.time(), [], 0, {}, []
with ThreadPoolExecutor(24) as ex:
    open_[ex.submit(ls, root)] = root
    while open_:
        for f in wait(open_, return_when=FIRST_COMPLETED).done:
            p = open_.pop(f); dirs += 1
            for e in f.result():
                if not e["is_directory"]: files.append((e["path"], e.get("file_size", 0), e.get("last_modified")))
                elif time.time() - t0 < limit: open_[ex.submit(ls, e["path"])] = e["path"]
                else: late.append(e["path"])
files.sort()
with open(out, "w", newline="") as f: w = csv.writer(f); w.writerow(["path", "size_bytes", "modified_ms"]); w.writerows(files)
print(f"{len(files)} files, {sum(s for _, s, _ in files) / 1e9:.3f} GB, {dirs} folders read, {len(late)} folders NOT read, {time.time() - t0:.0f} s"); print("\n".join(late[:20]))
