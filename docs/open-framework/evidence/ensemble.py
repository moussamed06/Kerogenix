"""Uncertainty run: N waterflood cases with OPM Flow, one process per case, synthetic inputs.
Usage: python ensemble.py <work folder> <N>   (pip install opm opm-simulators resfo numpy; 2026.10, GPL, used as a tool)"""
import os, sys, re, json, time, pathlib, math
os.environ["OMP_NUM_THREADS"]="1"
import numpy as np
from concurrent.futures import ProcessPoolExecutor
import multiprocessing as mp
SRC=(pathlib.Path(__file__).resolve().parents[3]/"engineering-source/reference/make_opm.py").read_text()
work=pathlib.Path(sys.argv[1]); N=int(sys.argv[2]); T0=time.time(); LIMIT=60
def template():
    a=SRC.index("NX = NY"); b=SRC.index("out = {")
    ns={"math":math,"np":np}; exec(SRC[a:b],ns)
    d=ns["deck"]("BHP 5* 200")
    return re.sub(r"TSTEP\n 899\*2 /","RPTRST\n BASIC=2 /\nTSTEP\n 59*30 /",d).replace("TSTEP\n 2 /","TSTEP\n 30 /"), ns["perm"]
def case(i):
    if time.time()-T0>LIMIT: return i,None,"not started: time limit"
    import resfo
    from opm.simulators import BlackOilSimulator
    d,perm=template(); r=np.random.default_rng(1000+i)
    mult=float(np.exp(r.normal(0,.5))); por=float(np.clip(r.normal(.22,.025),.12,.32))
    d=d.replace(' '.join(f'{p:.6f}' for p in perm),' '.join(f'{p*mult:.6f}' for p in perm)).replace("400*0.22",f"400*{por:.4f}")
    w=work/f"c{i:03d}"; w.mkdir(parents=True,exist_ok=True); (w/"OPM.DATA").write_text(d)
    fd=os.open(w/"log",os.O_WRONLY|os.O_CREAT|os.O_TRUNC); os.dup2(fd,1); os.dup2(fd,2)
    t=time.time(); rc=BlackOilSimulator(str(w/"OPM.DATA"),args=["--threads-per-process=1"]).run()
    dt=time.time()-t
    kw=[k.decode().strip() for k in dict((k.strip(),v) for k,v in resfo.read(str(w/"OPM.SMSPEC")))["KEYWORDS"]]
    P=[v for k,v in resfo.read(str(w/"OPM.UNSMRY")) if k.strip()=="PARAMS"][-1]
    return i,dict(id=i,days=float(P[0]),fopt=float(P[kw.index("FOPT")]),mult=mult,por=por,sec=dt,rc=rc),None
if __name__=="__main__":
    with ProcessPoolExecutor(4,mp_context=mp.get_context("spawn"),max_tasks_per_child=1) as ex: R=list(ex.map(case,range(N)))
    ok=[r for _,r,e in R if r and abs(r["days"]-1800)<1]
    q=np.array([r["fopt"] for r in ok])
    print("asked",N,"finished",len(ok),"wall s",round(time.time()-T0,1),"median solver s",round(float(np.median([r["sec"] for r in ok])),2))
    print("5-year oil Sm3 low/mid/high (10/50/90 percentiles)",np.percentile(q,[10,50,90]).round(0),"rc",{r["rc"] for r in ok})
    print([e for _,_,e in R if e][:2]); (work/"r.json").write_text(json.dumps(ok))
