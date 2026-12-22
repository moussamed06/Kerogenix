"""Builds download-list-proposed.csv from the two listings. Run from docs/field-lab/m2/inventory."""
import csv, re
# the seven Field Lab wells and the parent bores that hold their upper casing; other side-tracks and wells are left out
BORES = {"F_12", "F_14", "F_4", "F_5", "F_1", "F_1_C", "F_11", "F_11_T2", "F_11_B", "F_15", "F_15_D"}
bore = lambda p: re.search(r"/15_9_(.+?)_\d{4}_\d\d_\d\d\.xml$", p)
rd = lambda f: list(csv.DictReader(open(f)))
tech, logs = rd("list_Well_technical_data.csv"), rd("../../g4.5a/list_Well_logs.csv")
out = []
for r in tech:
    m = bore(r["path"])
    if m and m[1] in BORES: out.append((r["path"], int(r["size_bytes"]), "daily drilling report: casing and hole size by date, operations"))
    if re.search(r"/Well Summary F-(1|4|5|11|12|14|15)( .*)?\.pdf$", r["path"]): out.append((r["path"], int(r["size_bytes"]), "well summary (one page set per well)"))
REP = {  # folder in 14.DIV. REPORTS -> files
 "15_9-F-1": ["FWR_DRILLING_NO 15_9-F-1 F-1 A and F-1 B.pdf"], "15_9-F-1 C": ["DRILLING_REPORT_1.PDF", "COMPLETION_REPORT_1.PDF", "COMPLETION_REPORT_2.PDF"],
 "15_9-F-11": ["FWR_DRILLING_NO 15_9-F-11_15_9-F-11 T2_15_9-F-11 A_15_9-F-11 B_SIGNED.pdf"], "15_9-F-11 B": ["COMPLETION_REPORT_1.PDF", "COMPLETION_REPORT_2.PDF", "COMPLETION_REPORT_3.PDF"],
 "15_9-F-12": ["DRILLING_REPORT_1.PDF", "COMPLETION_LOG_MD_PLOT_2.PDF"], "15_9-F-14": ["FWR_Drilling_F14.pdf", "FWR_Completion_F14.pdf"],
 "15_9-F-15": ["COMPLETION_REPORT_1.PDF", "15-9-f-15_nr_002_EOWR_combined.pdf"], "15_9-F-15 C": ["COMPLETION_REPORT_1.PDF"], "15_9-F-15 D": ["15-9-F-15 D_EOWR_Logging mudlogging direction drilling_BH.pdf", "FWR_Completion_NO 15-9-F-15 D.pdf", "COMPLETION_REPORT_1.PDF", "COMPLETION_REPORT_2.PDF"],
 "15_9-F-4": ["COMPLETION_REPORT_1.PDF", "FWR_completion.pdf", "15-9-f-4_nr_003_MWD_DD_EOWR.pdf"], "15_9-F-5": ["15_9_F_5_FWR_Drilling.doc", "15_9_F_5_FWR_Completion.doc", "COMPLETION_REPORT_1.PDF"]}
by = {tuple(r["path"].split("14.DIV. REPORTS/")[1].split("/", 1)): r for r in logs if "14.DIV. REPORTS/" in r["path"]}
for d, fs in REP.items():
    for f in fs: r = by[(d, f)]; out.append((r["path"], int(r["size_bytes"]), "well report for " + d.replace("15_9-", "15/9-")))
with open("download-list-proposed.csv", "w", newline="") as f: w = csv.writer(f); w.writerow(["path", "size_bytes", "reason"]); w.writerows(out)
for n, f in (("daily", lambda p: "XML Version" in p), ("summary", lambda p: "/Well Summary" in p), ("report", lambda p: "14.DIV. REPORTS" in p), ("all", lambda p: True)):
    v = [x for x in out if f(x[0])]; print(n, len(v), sum(x[1] for x in v))
