"""G1: profile the Volve production workbook (read-only)."""
import sys
import pandas as pd

path = sys.argv[1]
xl = pd.ExcelFile(path)
print("SHEETS:", xl.sheet_names)
for sh in xl.sheet_names:
    raw = pd.read_excel(path, sheet_name=sh, header=None, nrows=4)
    print(f"\n=== {sh}: first 4 raw rows ===")
    print(raw.to_string(max_colwidth=22))
    df = pd.read_excel(path, sheet_name=sh)
    print(f"\n--- {sh}: {df.shape[0]} rows x {df.shape[1]} cols ---")
    for c in df.columns:
        s = df[c]
        info = f"{str(c):28s} {str(s.dtype):16s} nulls={s.isna().sum():6d}"
        if pd.api.types.is_numeric_dtype(s):
            info += f" min={s.min()} max={s.max()}"
        elif pd.api.types.is_datetime64_any_dtype(s):
            info += f" {s.min()} -> {s.max()}"
        else:
            u = s.dropna().unique()
            info += f" distinct={len(u)} e.g. {list(u[:6])}"
        print(info)
