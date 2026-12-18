import json,sys,urllib.request,urllib.parse,csv,collections
H="https://dbc-c66c08c2-7446.cloud.databricks.com/api/2.0/fs/directories"
def ls(p):
    tok=None
    while True:
        u=H+urllib.parse.quote(p)+("?page_token="+urllib.parse.quote(tok) if tok else "")
        d=json.load(urllib.request.urlopen(u,timeout=60))
        yield from d.get("contents",[])
        tok=d.get("next_page_token")
        if not tok: break
root=sys.argv[1]; out=sys.argv[2]
files=[]
def walk(p):
    for e in ls(p):
        if e["is_directory"]: walk(e["path"])
        else: files.append((e["path"],e.get("file_size",0),e.get("last_modified")))
for e in ls(root):
    if e["is_directory"]: walk(e["path"])
    else: files.append((e["path"],e.get("file_size",0),e.get("last_modified")))
with open(out,"w",newline="") as f:
    w=csv.writer(f); w.writerow(["path","size_bytes","modified_ms"]); w.writerows(files)
agg=collections.defaultdict(lambda:[0,0])
for p,s,_ in files:
    top=p[len(root):].strip("/").split("/")[0]; agg[top][0]+=1; agg[top][1]+=s
for k,(n,b) in sorted(agg.items()): print(f"{n:7d} {b/1e9:9.3f} GB  {k}")
print("total",len(files),sum(s for _,s,_ in files)/1e9,"GB")
