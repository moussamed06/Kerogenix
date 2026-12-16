"""G1: reconcile yearly oil/gas vs regulator gross 'Production, sum wellbores'."""
import sys
import pandas as pd

path = sys.argv[1]
REG = {  # year: (oil MSm3, gas GSm3) - regulator factpages, gross
    2008: (1.765895, 0.226019), 2009: (2.715076, 0.380346), 2010: (1.690170, 0.243985),
    2011: (0.847966, 0.130320), 2012: (0.574210, 0.090208), 2013: (0.558012, 0.087589),
    2014: (0.743108, 0.112472), 2015: (0.861748, 0.128425), 2016: (0.313369, 0.050127),
}
d = pd.read_excel(path, sheet_name="Daily Production Data")
m = pd.read_excel(path, sheet_name="Monthly Production Data", skiprows=[1])
m = m.dropna(subset=["Year"])
for c in ["On Stream", "Oil", "Gas", "Water", "WI"]:
    m[c] = pd.to_numeric(m[c], errors="coerce")
m["Year"] = m["Year"].astype(int)
d["Year"] = d["DATEPRD"].dt.year

dy = d.groupby("Year")[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum()
my = m.groupby("Year")[["Oil", "Gas"]].sum()

def table(name, oil, gas):
    print(f"\n### {name}")
    print("| Year | Oil file MSm3 | Oil reg | Δ% | Gas file GSm3 | Gas reg | Δ% |")
    print("|---|---|---|---|---|---|---|")
    to = tg = ro = rg = 0
    for y in sorted(set(oil.index) | set(REG)):
        o = oil.get(y, 0) / 1e6; g = gas.get(y, 0) / 1e9
        r = REG.get(y, (0, 0))
        to += o; tg += g; ro += r[0]; rg += r[1]
        po = f"{(o/r[0]-1)*100:+.3f}" if r[0] else "n/a"
        pg = f"{(g/r[1]-1)*100:+.3f}" if r[1] else "n/a"
        print(f"| {y} | {o:.6f} | {r[0]:.6f} | {po} | {g:.6f} | {r[1]:.6f} | {pg} |")
    print(f"| Total | {to:.6f} | {ro:.6f} | {(to/ro-1)*100:+.3f} | {tg:.6f} | {rg:.6f} | {(tg/rg-1)*100:+.3f} |")

table("Daily sheet (all rows)", dy["BORE_OIL_VOL"], dy["BORE_GAS_VOL"])
table("Monthly sheet", my["Oil"], my["Gas"])

print("\n### Wellbores (daily)")
g = d.groupby(["NPD_WELL_BORE_NAME", "NPD_WELL_BORE_CODE", "WELL_BORE_CODE"])
w = g.agg(first=("DATEPRD", "min"), last=("DATEPRD", "max"), rows=("DATEPRD", "size"),
          oil=("BORE_OIL_VOL", "sum"), gas=("BORE_GAS_VOL", "sum"),
          wat=("BORE_WAT_VOL", "sum"), wi=("BORE_WI_VOL", "sum"))
w["first_oil"] = d[d.BORE_OIL_VOL > 0].groupby("NPD_WELL_BORE_NAME")["DATEPRD"].min().reindex(w.index.get_level_values(0)).values
w["last_oil"] = d[d.BORE_OIL_VOL > 0].groupby("NPD_WELL_BORE_NAME")["DATEPRD"].max().reindex(w.index.get_level_values(0)).values
print(w.to_string())
print("\nFLOW_KIND x WELL_TYPE per well:")
print(pd.crosstab(d.NPD_WELL_BORE_NAME, [d.FLOW_KIND, d.WELL_TYPE]).to_string())

print("\n### Monthly wellbores")
print(m.groupby(["Wellbore name", "NPDCode"]).agg(oil=("Oil", "sum"), gas=("Gas", "sum"), wi=("WI", "sum")).to_string())

print("\n### Checks (daily)")
print("ON_STREAM_HRS > 24:", (d.ON_STREAM_HRS > 24).sum(),
      d.loc[d.ON_STREAM_HRS > 24, ["DATEPRD", "NPD_WELL_BORE_NAME", "ON_STREAM_HRS"]].head(10).to_string())
print("Negative water rows:", (d.BORE_WAT_VOL < 0).sum())
print("Duplicate date+well:", d.duplicated(["DATEPRD", "NPD_WELL_BORE_CODE"]).sum())
pre = d[(d.DATEPRD < "2008-02-12") & ((d.BORE_OIL_VOL > 0) | (d.BORE_GAS_VOL > 0))]
print("Rows with oil/gas before 2008-02-12:", len(pre), pre.groupby("NPD_WELL_BORE_NAME")[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum().to_string())
post = d[(d.DATEPRD > "2016-09-21") & ((d.BORE_OIL_VOL > 0) | (d.BORE_GAS_VOL > 0))]
print("Rows with oil/gas after 2016-09-21:", len(post))
inj_oil = d[(d.FLOW_KIND == "injection") & (d.BORE_OIL_VOL > 0)]
print("Injection rows with oil>0:", len(inj_oil))
wi_prod = d[(d.FLOW_KIND == "production") & (d.BORE_WI_VOL > 0)]
print("Production rows with WI>0:", len(wi_prod))
gor = d[d.BORE_OIL_VOL > 0].eval("BORE_GAS_VOL/BORE_OIL_VOL")
print("Daily GOR Sm3/Sm3 quantiles:", gor.quantile([.01, .5, .99]).round(1).to_dict())
# monthly-vs-daily per well-month
dm = d.groupby([d.NPD_WELL_BORE_CODE, d.DATEPRD.dt.year, d.DATEPRD.dt.month])[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum()
dm.index.names = ["NPDCode", "Year", "Month"]
mm = m.set_index([m.NPDCode.astype(int), "Year", m.Month.astype(int)])[["Oil", "Gas"]]
j = mm.join(dm, how="outer").fillna(0)
j["oil_d"] = j.Oil - j.BORE_OIL_VOL; j["gas_d"] = j.Gas - j.BORE_GAS_VOL
print("Well-months where monthly vs daily oil differ >1%:", ((j.oil_d.abs() > 0.01 * j.Oil.abs().clip(lower=1))).sum(), "of", len(j))
print("Gas by year: monthly - daily (MSm3):", (j.groupby(level=1).gas_d.sum() / 1e6).round(3).to_dict())
