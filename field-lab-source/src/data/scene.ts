// Scene data: types, frame conversion and pure geometry helpers (unit-tested).
// Frame (G2 report, section 2): origin = F template centre, ED50 / UTM 31N (EPSG:23031);
// x = east, y = up (0 = mean sea level), z = south; metres.

export const FRAME = { originE: 435049.98, originN: 6478563.52 } as const
export const SEABED_REF_Y = -91.0 // regulator water depth at the F template (Sodir, NLOD)

export type XYZ = [number, number, number]

export interface Pick {
  surface: string; md_rkb_m: number; qlf: string | null
  x: number; y: number; z: number; easting: number; northing: number; tvdss_m: number
}
export interface Grid { rows: number; cols: number; nodes: (XYZ | null)[][] }
export interface SceneData {
  version: number
  scene_date: string
  frame: { crs: string; origin_e: number; origin_n: number }
  facilities: { water_depth_m: number; rkb_m: number }
  well: { name: string; points: [number, number, number, number][] }
  picks: { picks: Pick[] }
  surface: Grid & { name: string; display: string }
  seabed: Grid & { name: string; check: Record<string, number> }
}

/** Decoded thickness export (G4.5b). Arrays are row-major rows x cols; NaN marks a cell with no node. Values are never clipped. */
export interface ThicknessGrid {
  rows: number; cols: number; il0: number; xl0: number
  /** Scene x and z of each node (affine fit in the export meta); y is -top (TVDSS positive down). */
  x: Float32Array; z: Float32Array
  /** Top and Base Hugin depth (m, TVDSS positive down) and TVT = Base - Top (m, negative where Base lies above Top). */
  top: Float32Array; base: Float32Array; tvt: Float32Array
  nodes: number; negative: number; min: number; max: number
}

/** One fault trace on a horizon: scene points [x, y = -TVDSS, z], one or more polylines. */
export interface FaultTrace { fault: string; method: string; segments: XYZ[][] }

/** ED50 / UTM 31N easting, northing and TVDSS (m, positive down) to scene x, y, z. */
export function toScene(easting: number, northing: number, tvdss: number): XYZ {
  return [easting - FRAME.originE, -tvdss, -(northing - FRAME.originN)]
}

/** Vertical exaggeration below the seabed reference only, so the rig and sea stay true scale. */
export function exaggerate(y: number, ve: number): number {
  return y >= SEABED_REF_Y ? y : SEABED_REF_Y + (y - SEABED_REF_Y) * ve
}

/** Point on a well polyline at a measured depth (linear between stations). */
export function pointAtMd(points: [number, number, number, number][], md: number): XYZ {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    if (b[3] >= md) {
      const t = (md - a[3]) / (b[3] - a[3])
      return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]
    }
  }
  const l = points[points.length - 1]
  return [l[0], l[1], l[2]]
}

/** Positions under a list of measured depths, from the well points of the scene (x, y = -TVDSS, z, md_rkb_m): linear in MD between the stations, the same
 *  stations and the same rule as the log pipeline (pipeline/build_logs.py path_at). NaN where the MD is NaN or outside the first to last station: no position, so nothing is drawn.
 *  tvdss is metres below MSL, positive down (-y). Exact at a station. Stations must be in strictly increasing MD. */
export interface PathPositions { tvdss: Float64Array; x: Float64Array; z: Float64Array }
export function interpolatePath(points: ArrayLike<ArrayLike<number>>, md: ArrayLike<number>): PathPositions {
  const n = md.length, out: PathPositions = { tvdss: new Float64Array(n).fill(NaN), x: new Float64Array(n).fill(NaN), z: new Float64Array(n).fill(NaN) }
  const m = points.length
  if (m < 2) return out
  const first = points[0][3], last = points[m - 1][3]
  let k = 1 // index of the station at or above md; depths are usually sorted, so keep it between calls and search again only when they go backwards
  for (let i = 0; i < n; i++) {
    const d = md[i]
    if (!(d >= first && d <= last)) continue // NaN fails both comparisons
    if (points[k][3] < d || points[k - 1][3] > d) { // binary search for the first station with md >= d (at least index 1)
      let lo = 1, hi = m - 1
      while (lo < hi) { const mid = (lo + hi) >> 1; if (points[mid][3] >= d) hi = mid; else lo = mid + 1 }
      k = lo
    }
    const a = points[k - 1], b = points[k], span = b[3] - a[3], t = span > 0 ? (d - a[3]) / span : 0
    out.x[i] = a[0] + t * (b[0] - a[0]); out.tvdss[i] = -(a[1] + t * (b[1] - a[1])); out.z[i] = a[2] + t * (b[2] - a[2])
  }
  return out
}

/** Triangle mesh arrays for a regular grid with holes: only quads with four nodes are drawn. */
export function gridMesh(g: Grid, ve: number): { positions: Float32Array; indices: Uint32Array; ys: Float32Array } {
  const n = g.rows * g.cols
  const positions = new Float32Array(n * 3)
  const ys = new Float32Array(n)
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const p = g.nodes[r][c], k = r * g.cols + c
    if (p) { positions[k * 3] = p[0]; positions[k * 3 + 1] = exaggerate(p[1], ve); positions[k * 3 + 2] = p[2]; ys[k] = p[1] }
  }
  const idx: number[] = []
  for (let r = 0; r < g.rows - 1; r++) for (let c = 0; c < g.cols - 1; c++) {
    const a = r * g.cols + c, b = a + 1, d = a + g.cols, e = d + 1
    if (g.nodes[r][c] && g.nodes[r][c + 1] && g.nodes[r + 1][c] && g.nodes[r + 1][c + 1]) idx.push(a, d, b, b, d, e)
  }
  return { positions, indices: Uint32Array.from(idx), ys }
}

/**
 * Bilinear height sampler for a regular (possibly rotated) grid with holes. Returns null where any of
 * the four surrounding nodes is missing, so nothing is drawn outside the data.
 */
export function gridSampler(g: Grid): (x: number, z: number) => number | null {
  // Affine map (row, col) -> (x, z) from far-apart valid nodes (node positions are rounded to 1 cm, so short
  // baselines would let the error grow across the grid): the longest valid row and column through one node.
  let best = -1, o: [number, number] = [0, 0], ar: [number, number] = [0, 0], ac: [number, number] = [0, 0]
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    if (!g.nodes[r][c]) continue
    let rr = -1; for (let k = g.rows - 1; k >= 0; k--) if (k !== r && g.nodes[k][c]) { if (Math.abs(k - r) > Math.abs(rr - r) || rr < 0) rr = k }
    let cc = -1; for (let k = g.cols - 1; k >= 0; k--) if (k !== c && g.nodes[r][k]) { if (Math.abs(k - c) > Math.abs(cc - c) || cc < 0) cc = k }
    if (rr < 0 || cc < 0) continue
    const score = Math.abs(rr - r) * Math.abs(cc - c)
    if (score > best) { best = score; o = [r, c]; ar = [rr, c]; ac = [r, cc] }
  }
  if (best < 0) return () => null
  const n0 = g.nodes[o[0]][o[1]]!, nr = g.nodes[ar[0]][ar[1]]!, nc = g.nodes[ac[0]][ac[1]]!
  const sr = ar[0] - o[0], sc = ac[1] - o[1]
  const a = (nr[0] - n0[0]) / sr, b = (nc[0] - n0[0]) / sc, c = (nr[2] - n0[2]) / sr, d = (nc[2] - n0[2]) / sc // [x;z] = n0 + [a b; c d][dr; dc]
  const det = a * d - b * c
  return (x, z) => {
    const dx = x - n0[0], dz = z - n0[2]
    const r = o[0] + (d * dx - b * dz) / det, cc = o[1] + (-c * dx + a * dz) / det
    const r0 = Math.floor(r), c0 = Math.floor(cc)
    if (r0 < 0 || c0 < 0 || r0 + 1 >= g.rows || c0 + 1 >= g.cols) return null
    const p00 = g.nodes[r0][c0], p01 = g.nodes[r0][c0 + 1], p10 = g.nodes[r0 + 1][c0], p11 = g.nodes[r0 + 1][c0 + 1]
    if (!p00 || !p01 || !p10 || !p11) return null
    const u = r - r0, v = cc - c0
    return (1 - u) * ((1 - v) * p00[1] + v * p01[1]) + u * ((1 - v) * p10[1] + v * p11[1])
  }
}

/**
 * Cut-away block (owner, G4 quality pass): an axis-aligned 2.4 × 2.4 km square around the F template that
 * the Top Hugin grid covers completely, so every face is cut through real data. Bottom 3.3 km below sea.
 */
export const BLOCK = { x0: -1150, x1: 1250, z0: -900, z1: 1500, bottom: -3300 } as const

/** Keep only triangles whose footprint meets the block, so clipping trims edge cells instead of discarding a 10 km mesh. */
export function cropToBlock(positions: Float32Array, indices: Uint32Array, b: { x0: number; x1: number; z0: number; z1: number } = BLOCK): Uint32Array {
  const keep: number[] = []
  for (let t = 0; t < indices.length; t += 3) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
    for (let k = 0; k < 3; k++) { const i = indices[t + k] * 3; x0 = Math.min(x0, positions[i]); x1 = Math.max(x1, positions[i]); z0 = Math.min(z0, positions[i + 2]); z1 = Math.max(z1, positions[i + 2]) }
    if (x1 >= b.x0 && x0 <= b.x1 && z1 >= b.z0 && z0 <= b.z1) keep.push(indices[t], indices[t + 1], indices[t + 2])
  }
  return Uint32Array.from(keep)
}
