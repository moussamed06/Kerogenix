import sys, pandas as pd
d = pd.read_excel(sys.argv[1], sheet_name="Daily Production Data")
p = d[d.FLOW_KIND == "production"]
mo = p.groupby(p.DATEPRD.dt.to_period("M"))[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum()
mo["GOR"] = (mo.BORE_GAS_VOL / mo.BORE_OIL_VOL).round(1)
print(mo.loc["2008-01":"2010-03"].to_string())
print(mo.loc["2014-01":"2014-12"].to_string())
w = p[p.DATEPRD.dt.year.isin([2008, 2009])].groupby([p.DATEPRD.dt.year, "NPD_WELL_BORE_NAME"])[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum()
print(w.to_string())
