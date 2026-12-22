import sys, re, math
sys.argv_=sys.argv
exec(open(sys.argv[3]).read().split("hb,B=load")[0])  # reuse load()
hb,B=load(sys.argv[1]); ht,T=load(sys.argv[2])
import numpy as np
def idx(P):
    ks=list(P.keys()); xy=np.array([P[k][:2] for k in ks]); z=np.array([P[k][2] for k in ks]); return xy,z
txy,tz=idx(T); bxy,bz=idx(B)
def near(xy,z,e,n):
    d=np.hypot(xy[:,0]-e,xy[:,1]-n); i=d.argmin(); return z[i],d[i]
# picks
hdr=None; rows=[]
for line in open(sys.argv[4],errors='replace').read().splitlines():
    if line.strip().startswith("Well name"): hdr=line; continue
    if not hdr or not line.startswith("  NO "): continue
    cols=["MD","TVD","TVDSS","TWT","Dip","Azi","Easting","Northing","Intrp"]; pos=[hdr.index(c) for c in cols]+[len(hdr)+10]
    g=lambda i: line[pos[i]:pos[i+1]].strip() if pos[i]<len(line) else ""
    num=lambda s: float(s) if re.fullmatch(r"-?\d+(\.\d+)?",s) else None
    surf=line[27:68].strip()
    if surf in("Hugin Fm. VOLVE Top","Hugin Fm. VOLVE Base"):
        rows.append((line[2:27].strip(),surf,line[74:78].strip(),num(g(2)),num(g(6)),num(g(7))))
print("Hugin picks",len(rows))
res={}
for w,s,q,tvdss,e,n in rows:
    if tvdss is None or e is None: print("no pos",w,s,q); continue
    z,d=(near(txy,tz,e,n) if s.endswith("Top") else near(bxy,bz,e,n))
    key='T' if s.endswith('Top') else 'B'
    res.setdefault(w,{})[key]=(abs(tvdss),z,d,q)
    print(f"{w:16s} {key} q={q or '-':3s} pick {abs(tvdss):8.1f} grid {z:8.1f} diff {z-abs(tvdss):7.1f} nodedist {d:5.1f}")
# negatives location
O=(435049.98,6478563.52)
neg=[(T[k][0],T[k][1]) for k in T.keys()&B.keys() if B[k][2]-T[k][2]<0]
negd=np.array([math.dist(p,O) for p in neg])
inblk=sum(abs(x-O[0])<=1200 and abs(y-O[1])<=1200 for x,y in neg)
allin=sum(abs(T[k][0]-O[0])<=1200 and abs(T[k][1]-O[1])<=1200 for k in T.keys()&B.keys())
print("neg nodes",len(neg),"dist to origin min %.0f med %.0f"%(negd.min(),np.median(negd)),"inside 2.4km block",inblk,"of",allin,"common nodes in block")
th=[B[k][2]-T[k][2] for k in T.keys()&B.keys() if abs(T[k][0]-O[0])<=1200 and abs(T[k][1]-O[1])<=1200]
print("block thickness min %.1f med %.1f max %.1f"%(min(th),np.median(th),max(th)))
