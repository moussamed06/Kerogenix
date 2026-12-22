# G1 gate report: Volve data acquisition and validation

**Date:** 16 Dec 2026. **Input:** `raw.zip`, 102,124,737 bytes, SHA-256 `808fe228…9c5ba0`; 36 files, 138.9 MB unzipped. The archive had no unsafe paths and no symlinks.

**Verdict: CONDITIONAL PASS.** Eight of ten criteria pass. Two need your decision:
- The 2008–2009 yearly deviations cannot be fully proven without the regulator's monthly data.
- The full licence text could not be captured.

Fallbacks for both are proposed below. The G2 coordinate work is largely de-risked: the datum, depth reference and north reference are all settled with evidence.

## 1. Criteria

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Yearly oil and gas within ±1% of the regulator, or each deviation explained | **Needs review** | 2010–2016 pass. 2011–2013 and 2015 oil and gas match to ±0.001%. Exceptions: 2008 gas, 2009 oil and gas, 2014 gas (within tolerance but explained anyway). See section 2. |
| 2 | Total oil within ±0.5% | **Pass** | 10.037 vs 10.070 MSm³, **−0.32%** |
| 3 | Wellbore mapping table | **Pass (one reconstructed attribution)** | Section 3 |
| 4 | Units confirmed or marked "inferred" | **Pass** | Section 4 |
| 5 | Inventory with SHA-256 | **Pass** | `sha256-manifest.txt` (36 files), plus a hash per source file inside each sample file |
| 6 | Validated sample under 1 MB | **Pass** | 545 KB, 5 files. Section 5. |
| 7 | Pipeline tests | **Pass** | 12 of 12 (`scripts/test_g1.py`) |
| 8 | Licence snapshot | **Partial** | `licence-snapshot.md`. The grant text is captured; the licence body loads dynamically and was not captured. |
| 9 | Data classes assigned | **Pass** | Every sample file has a `data_class` field: measured, interpreted, or reconstructed |
| 10 | Fallback decision for each failure | **Pass** | Section 6 |

## 2. Reconciliation against regulator gross "Production, sum wellbores"

The daily and monthly sheets agree with each other exactly: 0 of 526 well-months differ.

| Year | Oil Δ% | Gas Δ% | Status |
|---|---|---|---|
| 2008 | −0.09 | **+13.72** | Gas fails |
| 2009 | **−1.13** | **−1.15** | Oil and gas fail |
| 2010 | −0.02 | −0.02 | ok |
| 2011 | 0.000 | 0.000 | ok |
| 2012 | −0.001 | +0.001 | ok |
| 2013 | 0.000 | −0.001 | ok |
| 2014 | 0.000 | −0.61 | ok, explained below |
| 2015 | 0.000 | −0.001 | ok |
| 2016 | 0.000 | −0.12 | ok |
| **Total** | **−0.32** | **+1.79** | Oil total passes |

**Explanations.** These rest on evidence but are not proven: the regulator's monthly table was blocked by anti-bot protection, so I could not confirm them month by month.

- **2008 gas, +13.7%.** The file's own gas-oil ratio is smooth through 2008, at 142–154 Sm³/Sm³ month by month. That continues without a break into 2009, where the file and the regulator agree on a ratio of about 140. The regulator's 2008 figures imply 128. So the file is internally consistent, and the 2008 gap comes from how the regulator booked gas in the start-up year, not from the wells.
  - Likely cause: start-up gas reported differently (for example flared or fuel gas). **Unconfirmed.**
- **2009 oil −1.13%, gas −1.15%.** The missing volumes are 30,684 Sm³ of oil and 4.36 MSm³ of gas. Their ratio, 142, matches the field's gas-oil ratio exactly. That is the signature of a producing wellbore that is in the regulator's sum but missing from the file, not a units or allocation error.
  - The regulator lists **F-15 C** as a production wellbore; it has no rows in the file. EDM holds a real F-15 C survey. F-15 C is the most likely candidate. **Unconfirmed.**
- **2014 gas, −0.61%.** Oil matches exactly, so this is a gas-only booking difference. It is within tolerance.

## 3. Wellbore mapping

Regulator IDs confirmed on the regulator's wellbore pages: **5351 = F-14** and **7078 = F-11**. 7405 = F-1 C was confirmed earlier. The other IDs are taken from the file and not yet independently confirmed.

| File name (NPD code) | File `WELL_BORE_CODE` | Regulator role | Mapping | Class |
|---|---|---|---|---|
| F-1 C (7405) | NO 15/9-F-1 C | Production | Direct | measured |
| F-11 (7078) | NO 15/9-F-11 H | 7078 is the **observation** wellbore, plugged 12 May 2013 | **Production belongs to sidetrack F-11 B**: F-11 B was perforated 11–20 Jul 2013 (perforations file), and the file's first oil on this code is 24 Jul 2013 | **reconstructed attribution** |
| F-12 (5599) | NO 15/9-F-12 H | Production | Direct (ID not yet confirmed) | measured |
| F-14 (5351) | NO 15/9-F-14 H | Production | Direct | measured |
| F-15 D (7289) | NO 15/9-F-15 D | Production | Direct (ID not yet confirmed) | measured |
| F-4 (5693) | NO 15/9-F-4 AH | Injection | Direct; injection only, no oil | measured |
| F-5 (5769) | NO 15/9-F-5 AH | Injection | Also produced 41,161 Sm³ oil, 20 Apr–26 Aug 2016 (144 rows). The regulator's 2016 total matches to 0.000%, so the regulator counts this oil. | measured; flagged as an unusual role change |
| — | — | F-7, F-9, F-9 A (water content), F-15 C, F-11 B | Not in the file: F-11 B under the F-11 label, F-15 C missing | — |

**Data checks**
- No duplicate well-days.
- No oil or gas before 12 Feb 2008 or after 21 Sep 2016; injection starts 23 Apr 2008.
- 20 rows show more than 24 on-stream hours. All fall on the autumn daylight-saving change (25-hour days), so they are valid.
- 4 negative daily water values, the largest −457.84 Sm³ (F-12, 13 Aug 2012). These are probably allocation corrections; they are kept as is.

## 4. Units and reference systems

| Item | Value | Status |
|---|---|---|
| Monthly volumes and hours | Sm³, hours | **Documented** (units row in the sheet) |
| Daily volumes | Sm³ | **Inferred** (no units row; sums equal the monthly sheet exactly) |
| Daily pressures and temperatures | bar, °C | **Inferred** (no units in the file; ranges are plausible) |
| Choke | % | **Documented** (`AVG_CHOKE_UOM`) |
| Horizontal CRS | **ED50 / UTM 31N, EPSG:23031** | **Documented** (horizon header `ST_ED50_UTM31N_P23031`; regulator wellbore page: ED50, zone 31). This settles the datum the Phase 1 plan flagged as unknown. |
| EDM internal lengths | International foot | **Inferred and verified**: 298.556430445 ft = 91.000 m water depth; the converted wellheads match the regulator and the picks to within 2 m |
| EDM depth reference | **MSL**, not RKB. EDM MD + 54.9 m = MD RKB; EDM TVD = TVDSS. | **Verified**: reproduces the picks to ≤0.05 m |
| EDM north reference | **True north**; rotate by grid convergence −0.948° to reach UTM grid | **Verified**: without the rotation the error is 5–11 m; with it, ≤0.05 m |
| Horizon Z | m TVDSS, positive down | **Inferred** (format file has no unit). The surface ties to the Top Hugin picks within −0.34 m and +0.08 m. |
| RKB elevation | 54.9 m above MSL | Derived from the picks; matches the regulator's F-11 kelly bushing (54.9 m) |

**Flag for G2.** The Phase 0 report gives an 80 m water depth (field level). The regulator and EDM give **91.0 m** at the F template. The scene should use 91 m at the template.

## 5. Validated sample

Location: `sample/`, 545,168 bytes. Every file carries its data class, licence, attribution, CRS, units and status, and a source path with SHA-256.

| File | Content | Class | Size |
|---|---|---|---|
| production_monthly.json | F-12 and F-4 monthly oil, gas, water, water injection, hours | measured | 25 KB |
| well_picks.json | All picks for F-12 and F-4 (MD, TVDSS, TWT, XY) | interpreted | 6 KB |
| perforations.json | 7 intervals; **F-4 interval #2 flagged** (base depth missing in the source) | measured | 2 KB |
| surveys.json | Actual surveys for F-12 (211 stations) and F-4 (86 stations), converted to MD RKB, TVDSS and grid XY | measured | 17 KB |
| top_hugin_surface.json | 12,384 points (crop around the wells ±900 m, every 2nd line), with well ties | interpreted | 495 KB |

## 6. Fallback decisions (for your approval)

1. **Yearly deviations.** Keep the operator file as is; never adjust it to match the regulator.
   - Field-level charts show the regulator's yearly totals, labelled NLOD.
   - Per-well views show the operator's allocated volumes, labelled as such.
   - A note explains the 2008 gas and 2009 differences.
   - If you want proof rather than a strong inference: either you download the regulator's monthly field production CSV in a browser (the anti-bot check blocked me), or I retry at G2.
2. **F-11 label.** Display it as "F-11 B" with a reconstructed-attribution badge and the evidence above.
3. **F-5 oil in 2016.** Show it as recorded, with a note.
4. **F-4 perforation #2.** Draw it as a top-depth marker only, never a guessed interval.
5. **Licence body.** Before G5 release, save the full licence text verbatim, with a hash.
6. **Unconfirmed IDs.** Confirm 5599, 7289, 5693 and 5769 on the regulator's pages at the start of G2. This is cheap; the page scrape works.

## 7. Not done, by design

- No seismic, logs, OpenWorks, Eclipse, RMS or WITSML were downloaded.
- No raw data is in the repository.
- The Databricks Assistant's figures were superseded by this independent run. Its gas results (+13.7% for 2008, +1.8% total) are reproduced; its oil reconciliation was missing and is now done.
- G2 has not started.

**Artefacts.** All files are under `docs/field-lab/g1/` (sample in `sample/`; raw data is not committed):
- `scripts/`: profile, reconcile, deviation, edm_surveys, build_sample, xcheck_survey, test_g1
- `sha256-manifest.txt`, `reconcile.txt`, `deviation.txt`, `licence-snapshot.md`, `sample/`
