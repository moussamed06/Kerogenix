# G2 gate report: petroleum engineering and coordinate verification

**Date:** 16 Dec 2026. **Inputs:** the G1 extract (`raw.zip`, SHA-256 `808fe228…`) and the regulator's development-wellbore layer for Volve (Sodir FactMaps layer 205, 22 wellbores, queried in EPSG:23031 under NLOD 2.0).

**Verdict: PASS on every technical criterion.** One criterion is still open, and it is yours: **name the petroleum-engineering reviewer** (assumption A14).

**Milestone 1 wells.** These are the seven wellbores in the production file:
- **Producers:** F-1 C, F-11 B, F-12, F-14, F-15 D.
- **Injectors:** F-4, F-5.

F-15 C was checked as well, but it is not in the Milestone 1 scene.

## 1. Criteria

| Criterion | Tolerance | Result | Status |
|---|---|---|---|
| EPSG documented with evidence; wellheads match the regulator | 25 m | **EPSG:23031** (ED50 / UTM 31N). The largest EDM-to-regulator wellhead difference is **0.14 m**. | **Pass** |
| Computed TVD at total depth matches the source | 1 m TVD, 5 m lateral | Minimum curvature reproduces the EDM TVD and position at total depth to **under 1 mm** on all 8 wellbores. Total depth MD matches the regulator **exactly** on all 8 (MD RKB = EDM MD + 54.9 m). | **Pass** |
| Top Hugin picks on the depth surface | ±10 m, or explained | **All 11 unflagged picks: −0.66 to +3.51 m.** Fault-flagged (`FP`) or not-reached (`NR`) picks miss by up to −51 m (section 3). | **Pass with explanation** |
| Fault approach in an ADR | — | ADR-001: traces on Top Hugin, no velocity model; 66 faults, 1,146 points | **Pass** |
| Unit and conversion table; VRR decision | — | Section 4. VRR is shown as a **surface-volume ratio**; reservoir voidage is deferred. | **Pass, pending your sign-off** |
| Single data-class registry | — | `registry.json`: 18 datasets, 7 objects | **Pass** |
| Petroleum-engineering reviewer | — | **Open.** You name the reviewer (A14). | **Open** |

## 2. Coordinates and scene frame

- **CRS:** ED50 / UTM zone 31N, **EPSG:23031**. Three sources agree:
  - the horizon file header (`ST_ED50_UTM31N_P23031`);
  - the regulator (`wlbGeodeticDatum = ED50`, zone 31);
  - an EDM-to-regulator wellhead match within 0.14 m.
  - Closes A6.
- **Scene origin:** the F template centre, which EDM records as "Centre of template set til slot 8": **E 435,049.98 m, N 6,478,563.52 m, Z 0 = MSL**.
- **Axes:** three.js right-handed frame: x = east, y = up, z = south (north = −z), in metres. Depths are negative y. All wellheads fall within 4 m of the origin.
- **Grid convergence:** −0.948° (EDM). Survey azimuths are true north and are rotated to grid before placement. Without the rotation, positions at reservoir depth are 5–11 m off.
- **Vertical datums:**
  - **Scene depth uses TVDSS** (metres below MSL); it is immune to the RKB question below.
  - **MD labels** read "MD RKB (Equinor datum, 54.9 m above MSL)".
  - **Seabed is −91.0 m at the template**, the same on all 22 regulator wellbores. This corrects the 80 m in Phase 0.
- **Discrepancy, logged and not acted on.** The regulator gives KB 54.0 m for the 2007–08 wells (F-12, F-14, F-4, F-5, F-7) and 54.9 m for later ones. Equinor's picks and EDM use 54.9 m throughout, and the regulator's total-depth MDs match the 54.9 m datum on every well. So 54.9 m is the consistent datum for Equinor's MDs; the regulator's 54.0 is a separate record.

## 3. Surface and well consistency

| Well | Top Hugin picks (obs: misfit to surface, m) |
|---|---|
| F-12 | 1: −0.39 |
| F-14 | 1: −0.29 · 2, 3 `NR`: −41.9 · 4 `FP`: −32.0 |
| F-4 | 1: +0.20 |
| F-5 | 1: −0.41 |
| F-15 D | 1: +3.51 |
| F-11 B | 1: −0.66 · 3: +2.37 · 7: +3.22 · `FP` 2, 4, 5, 6: −3.47 to +10.67 |
| F-1 C | `FP` only: obs 1 +10.02, obs 3 −51.19 |
| F-15 C (not in Milestone 1) | 1: −0.12 |

**Explanation.** An `FP` pick is a top taken where a fault cuts it. An `NR` pick is a top the well did not reach as a true penetration, so the pick is projected. Neither is expected to sit on a smooth mapped surface. The F-1 C picks lie 25–32 m from a mapped fault trace. Every pick lands on its own trajectory within 0.016 m TVD and 0.10 m XY.

**Display rule.** Draw every pick, with its qualifier (`FP`, `NR`, `ER`) in the inspector. Never move a pick onto the surface.

## 4. Units and conversions

| Quantity | Unit | Basis | Evidence |
|---|---|---|---|
| Oil, gas, water, water injection | Sm³ | Documented (monthly) / inferred (daily) | Monthly units row; daily sums equal the monthly figures exactly |
| On-stream time | h | Documented | Monthly units row; 25-hour days fall on the autumn daylight-saving change |
| Downhole pressure, wellhead pressure | bar | Inferred, consistent | First F-12 downhole pressure is 318 vs the PDO's initial 340 bar at 3,060 m TVDSS (gauge sits higher) |
| Downhole and wellhead temperature | °C | Inferred, consistent | Downhole maxima 106.7–108.5 vs the PDO's reservoir temperature of 110 °C |
| Choke | % | Documented | `AVG_CHOKE_UOM` |
| Lengths (EDM) | international foot → m (×0.3048) | Verified | 298.556430445 ft = 91.000 m water depth |
| Depth reference | TVDSS (m below MSL, positive down) | Verified | Picks, EDM and surfaces tie to the centimetre |
| **Water cut** | fraction | Qw ÷ (Qo + Qw), surface volumes | Formula shown on screen |
| **GOR** | Sm³/Sm³ | Qg ÷ Qo | File median 151 (1st–99th percentile 134–179) vs PDO 111–157 and test values 112 / 159; consistent |
| **Injection/withdrawal** | — | Qwi ÷ (Qo + Qw), **surface volumes** | Label: "surface-volume ratio, not reservoir voidage" |

**VRR decision (closes A10).** True voidage replacement needs Bo, Bw, Bg and Rs over time. The PDO gives:
- **Bo** only as a range (1.33–1.45 m³/Sm³) and as two test values (1.39 and 1.50 at bubble point), described as "most likely two systems";
- **no** Bw or Bg.

So reservoir VRR is **deferred**, and Milestone 1 shows the surface ratio with the label above.

The PDO's reservoir facts may be quoted as recorded ranges, with a page reference:
- depth 2,750–3,120 m TVDSS;
- 340 bar at 3,060 m; 110 °C;
- porosity 21%, net-to-gross 93%, water saturation 20%, permeability about 1 D.

## 5. Timeline and scene date

- **Default scene date: 30 Jun 2014 is confirmed** (A15, pending reviewer).
  - In June 2014 all seven Milestone 1 wells were on stream about 700 of 720 hours. Injection was 202,241 Sm³ (F-4) and 170,548 Sm³ (F-5).
  - All seven were completed by then: F-1 C on 18 Mar 2014 was the last.
  - F-15 C was plugged on 8 Nov 2013, so it is not shown on that date.
- **Well existence dates** come from the regulator: entry date, completion date and plug-and-abandon (P&A) date for each wellbore (`g2_wells.json`). All seven Milestone 1 wells were plugged and abandoned 11–20 Oct 2016.
- **A5 closed.** F-7, F-9 and F-9 A are regulator "production / water" wellbores with no rows in the production file. They are excluded from Milestone 1.

## 6. G1 follow-ups closed here

- **Regulator IDs confirmed:** 5599 F-12, 7289 F-15 D, 5693 F-4, 5769 F-5, **7080 F-11 B**, 5794 F-15 C.
- **2009 oil gap.** F-15 C was completed on 15 Feb 2009 and produced oil until its 2013 plugging. It has no rows in the production file. This matches the 2009 shortfall's gas-oil ratio of 142 and makes it the probable cause. It is still unproven at month level.

## 7. Artefacts

All under `docs/field-lab/g2/`. Raw Volve files are not committed.

- `g2_wells.json`: per-well verification (wellhead, total depth, picks, dates).
- `registry.json`: data-class registry.
- `fault_traces_top_hugin.json`: fault traces.
- `ADR-001-fault-representation.md`.
- `scripts/`: `g2_verify.py`, `fault_traces.py`, `misfit_probe.py`.
- `regulator_volve_dev_wellbores.json`: regulator layer snapshot, NLOD.

## 8. Before G3

1. **You name the reviewer** (A14). The reviewer reads this report, sections 2–4, and the registry.
2. You approve the VRR label and the 30 Jun 2014 default.
3. **G3 needs these, still open:**
   - A11: rig and vessel proportions, cited or labelled illustrative.
   - A12: the oil transfer arrangement.
   - A13: reference hardware.
   - A17: the Vercel preview.
   - Bathymetry fetch (EMODnet): its host is not yet on this session's network allow-list. Expect an approval prompt at G3.
