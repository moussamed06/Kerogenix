# G1: Volve data validation

The raw Volve extract is **not** in this repository. It lives in the public data repository **moussamed06/kerogenix-data**, at `volve/raw.zip`. Equinor attribution and licence terms are in that repository's README.

| | |
|---|---|
| Download | https://github.com/moussamed06/kerogenix-data/raw/main/volve/raw.zip |
| Size | 102,124,737 bytes |
| SHA-256 | `808fe228dd28c4b174a11c103016712e0f2944631ab9e26373d1923a5f9c5ba0` |

**Reproduce G1 and G2**

1. Download `raw.zip` into a folder of its own, outside this repository.
2. Verify it: `echo "808fe228dd28c4b174a11c103016712e0f2944631ab9e26373d1923a5f9c5ba0  raw.zip" | sha256sum -c`.
3. Unzip it into `raw/`, keeping the zip's folder structure.
4. Run the scripts in `scripts/` (and in `../g2/scripts/`) with `python3 -I`, passing the paths as arguments. Each script states its usage in its docstring.

Contents of this folder:
- `G1-gate-report.md`: the gate report.
- `sample/`: the validated sample, 545 KB.
- `sha256-manifest.txt`: per-file checksums for the raw files.
- `licence-snapshot.md`: the licence snapshot.
