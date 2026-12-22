# ADR-001: Fault representation in Milestone 1

**Status:** proposed at G2 (16 Dec 2026). Becomes accepted when the owner approves G2.

## Context

The official Volve fault sticks (`Volve_Official_Faults.dat`) are in two-way time (TWT): 1,767 sticks across 66 named faults. The depth horizons are depth-converted, but the velocity model used for that conversion is not in our extract. The plan offered three options:

- (a) Show fault traces on the depth horizon.
- (b) Depth-convert using checkshots.
- (c) Use RMS fault surfaces.

## Decision

Use **(a)**: fault traces on Top Hugin, built without any velocity model.

1. Intersect each TWT fault stick with the Top Hugin **TWT** horizon. Both come from the same seismic interpretation (ST10010), so the crossing is a pure time-domain operation.
2. Take the crossing XY and read depth from the Top Hugin **depth** horizon at that XY. These are nodes from the operator's own depth conversion; we invent no velocity.
3. Draw the traces as lines draped on the surface. Show no fault planes below or above the horizon.

## Evidence

- All 66 faults produce traces: 1,146 points, 37 KB of JSON.
- The fault-flagged (`FP`) Top Hugin picks on F-1 C lie 25–32 m from a trace, which is consistent with a fault cutting the top at that location.
- The `FP` picks on F-11 B lie 57–155 m from the nearest mapped trace. Not every fault the interpreter saw in the well is mapped seismically, which is expected for sub-seismic faults. The lab must not imply that the mapped set is complete.

## Consequences

- **Data class.** Sticks and horizons are *interpreted*. The intersection is *reconstructed*, with the method shown in the inspector.
- **Label.** "Interpreted fault traces at Top Hugin (Equinor interpretation), intersected by Kerogenix in two-way time. Not all faults are mapped."
- **Rejected options.**
  - (b) needs checkshot or VSP downloads and a velocity choice, which is new physics for little teaching gain in Milestone 1.
  - (c) is unverified, and RMS exports are outside the allow-list.
- **Revisit** if a later milestone needs fault planes in depth.
