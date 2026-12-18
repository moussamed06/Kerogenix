import sys,struct,re,urllib.request,urllib.parse,datetime,json
sys.argv=['x']; 
API="https://dbc-c66c08c2-7446.cloud.databricks.com/api/2.0/fs/files"
D="/Volumes/equinor_asa_volve_data_village/public/volve/Reservoir_Model-Eclipse_model/Volve_sim_model_PPA-Eclipse Res Model/"
def get(p,a=0,b=None):
    r=urllib.request.Request(API+urllib.parse.quote(D+p),headers={"Range":f"bytes={a}-{'' if b is None else b}"}); return urllib.request.urlopen(r,timeout=120).read()
d=get("VOLVE_2016.GRID",0,2047); pos=0; out={}
for _ in range(4):
    kw=d[pos+4:pos+12].decode().strip(); n=struct.unpack(">i",d[pos+12:pos+16])[0]; ty=d[pos+16:pos+20].decode(); pos+=24
    es={"INTE":4,"REAL":4,"CHAR":8}[ty]; raw=d[pos+4:pos+4+n*es]; pos+=8+n*es
    out[kw]=list(struct.unpack(f">{n}{'i' if ty=='INTE' else 'f'}",raw)) if ty!="CHAR" else [raw[i:i+8].decode().strip() for i in range(0,len(raw),8)]
print(out)
M={m:i+1 for i,m in enumerate("JAN FEB MAR APR MAY JUN JUL JLY AUG SEP OCT NOV DEC".split())}
M={"JAN":1,"FEB":2,"MAR":3,"APR":4,"MAY":5,"JUN":6,"JUL":7,"JLY":7,"AUG":8,"SEP":9,"OCT":10,"NOV":11,"DEC":12}
ds=[];per={}
for f in ["VOLVE_2016.DATA","MOD2013_VOLVE_HM_NTRANS_BASE-SHUT-DEF-F11-BHP-F12-3.SCH","MOD2010_VOLVE_AMAP2012_WELLS_IOR_N_UPPERHUGIN_L-F15D.SCH","MOD2013_VOLVE_NW-OPTIONS-SHUT-PF1C_H.SCH","SCH_010916_10DAYS.SCH"]:
    t=re.sub(r"--.*","",get(f).decode("latin-1"))
    x=[datetime.date(int(y),M[m.upper()],int(dd)) for blk in re.findall(r"DATES(.*?)\n\s*/",t,re.S) for dd,m,y in re.findall(r"^\s*(\d{1,2})\s+'?([A-Za-z]{3})'?\s+(\d{4})",blk,re.M)]
    per[f]=[len(x),str(min(x)) if x else None,str(max(x)) if x else None]; ds+=x
print(json.dumps(per,indent=0)); print(len(ds),min(ds),max(ds))
