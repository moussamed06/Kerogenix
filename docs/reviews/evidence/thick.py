import sys, statistics as st
def load(p):
    hdr=[];pts={}
    for ln in open(p,errors='replace'):
        t=ln.replace(",", " ").split()
        if len(t)<5 or t[0].startswith(('#','=')) or not all(s.lstrip('-').replace('.','',1).isdigit() for s in t[:5]):
            if len(hdr)<40: hdr.append(ln.rstrip())
            continue
        il,xl,x,y,z=map(float,t[:5]); pts[(int(il),int(xl))]=(x,y,z)
    return hdr,pts
hb,B=load(sys.argv[1]); ht,T=load(sys.argv[2])
print("header lines sample:",[h for h in ht if h.strip() not in('#','=')][:12])
for n,P in(("Top",T),("Base",B)):
    ils=sorted({k[0] for k in P}); xls=sorted({k[1] for k in P}); zs=[v[2] for v in P.values()]
    d_il={b-a for a,b in zip(ils,ils[1:])}; d_xl={b-a for a,b in zip(xls,xls[1:])}
    print(n,"nodes",len(P),"IL",ils[0],ils[-1],"step",sorted(d_il)[:3],"XL",xls[0],xls[-1],"step",sorted(d_xl)[:3],"Z",min(zs),max(zs),"full grid?",len(ils)*len(xls))
common=T.keys()&B.keys(); print("common nodes",len(common),"top only",len(T.keys()-B.keys()),"base only",len(B.keys()-T.keys()))
xyd=[max(abs(T[k][0]-B[k][0]),abs(T[k][1]-B[k][1])) for k in common]; print("max XY mismatch same IL/XL",max(xyd))
th=[B[k][2]-T[k][2] for k in common]
print("thickness(Base-Top) min %.2f p5 %.2f med %.2f p95 %.2f max %.2f"%(min(th),sorted(th)[len(th)//20],st.median(th),sorted(th)[19*len(th)//20],max(th)))
print("negative",sum(t<0 for t in th),"zero",sum(t==0 for t in th),"<1m",sum(0<=t<1 for t in th))
# node spacing in metres
import math
k=next(iter(common)); il,xl=k
for dk in((1,0),(0,1),(2,0),(0,2),(4,0),(0,4)):
    k2=(il+dk[0],xl+dk[1])
    if k2 in T: print("spacing",dk,round(math.dist(T[k][:2],T[k2][:2]),2))
xs=[v[0] for v in T.values()];ys=[v[1] for v in T.values()]
print("Top extent X",min(xs),max(xs),"Y",min(ys),max(ys))
# z sign convention
print("sample top",list(T.items())[:2])
