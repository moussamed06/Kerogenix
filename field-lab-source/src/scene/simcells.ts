// Simulated cell layer (G4.5d, VD-12, VD-13): Equinor's Eclipse model output drawn as the faces of its corner-point cells. Pure builders, no React, so they can be tested
// without a renderer; every builder returns an object that owns its GPU resources and frees them with dispose() (G4.5-0 layer lifecycle).
//
// What is drawn: for each loaded cell its six quad faces, except a face shared with another loaded cell whose four corners are the same within 1 mm (an internal
// face). A face across a fault (corners differ) is kept. Nothing fills a gap between cells (a pinch-out stays open) and nothing is drawn for an inactive cell.
// Each vertex carries the colour of its cell's value on one fixed scale per property. Switching the report step rewrites the colours in place; it never replaces the buffers.
import * as THREE from 'three'
import { SIM_SCALE_STOPS } from '../data/meta'
import { exaggerate } from '../data/scene'
import type { SimGeometry, SimMeta, SimProp } from '../data/access'

export { SIM_SCALE_STOPS }

/** Distance (m) within which two corners are the same point. */
export const MATCH_TOL_M = 0.001

/** Quad faces by Eclipse corner index, in cyclic order. Corners 0-3 are the top face (i-j-, i+j-, i-j+, i+j+), 4-7 the bottom face in the same order. */
export const FACES = {
  iMinus: [0, 2, 6, 4], iPlus: [1, 3, 7, 5], jMinus: [0, 1, 5, 4], jPlus: [2, 3, 7, 6], top: [0, 1, 3, 2], bottom: [4, 5, 7, 6],
} as const
/** The neighbour a face is shared with, and which of its faces it meets. Vertex n of one face is vertex n of the other. */
const SHARED: [keyof typeof FACES, [number, number, number], keyof typeof FACES][] = [
  ['iMinus', [-1, 0, 0], 'iPlus'], ['iPlus', [1, 0, 0], 'iMinus'], ['jMinus', [0, -1, 0], 'jPlus'], ['jPlus', [0, 1, 0], 'jMinus'], ['top', [0, 0, -1], 'bottom'], ['bottom', [0, 0, 1], 'top'],
]
const FACE_LIST = Object.values(FACES)

export interface Faces { cell: Uint32Array; face: Uint8Array; count: number }

/** A slice through the grid: every cell with this 1-based index along I (0), J (1) or K (2). */
export type SimAxis = 0 | 1 | 2
export interface SimSlice { axis: SimAxis; index: number }
type Cells = Pick<SimGeometry, 'cells' | 'corners' | 'ijk'>

/** Cell number by index (0: no cell), so a neighbour is one array read. */
function cellTable(g: Pick<SimGeometry, 'cells' | 'ijk'>): { at: (i: number, j: number, k: number) => number } {
  let ni = 0, nj = 0, nk = 0
  for (let c = 0; c < g.cells; c++) { ni = Math.max(ni, g.ijk[c * 3]); nj = Math.max(nj, g.ijk[c * 3 + 1]); nk = Math.max(nk, g.ijk[c * 3 + 2]) }
  const t = new Int32Array((ni + 2) * (nj + 2) * (nk + 2)), id = (i: number, j: number, k: number) => (i * (nj + 2) + j) * (nk + 2) + k
  for (let c = 0; c < g.cells; c++) t[id(g.ijk[c * 3], g.ijk[c * 3 + 1], g.ijk[c * 3 + 2])] = c + 1
  return { at: (i, j, k) => (i > ni + 1 || j > nj + 1 || k > nk + 1 ? -1 : t[id(i, j, k)] - 1) }
}
/**
 * The faces to draw. A slice draws every face of its cells and nothing else; null draws the cells' outside faces (internal matching faces left out).
 * A face is internal when the neighbouring cell is loaded and its facing face has the same four corners within MATCH_TOL_M.
 */
export function selectFaces(g: Cells, slice: SimSlice | null = null): Faces {
  const table = slice ? null : cellTable(g), cell = new Uint32Array(g.cells * 6), face = new Uint8Array(g.cells * 6)
  let n = 0
  for (let c = 0; c < g.cells; c++) {
    if (slice && g.ijk[c * 3 + slice.axis] !== slice.index) continue
    for (let f = 0; f < 6; f++) {
      if (table) {
        const [name, d, other] = SHARED[f], m = table.at(g.ijk[c * 3] + d[0], g.ijk[c * 3 + 1] + d[1], g.ijk[c * 3 + 2] + d[2])
        if (m >= 0) {
          const a = FACES[name], b = FACES[other]
          let same = true
          for (let v = 0; v < 4 && same; v++) for (let ax = 0; ax < 3; ax++) if (Math.abs(g.corners[(c * 8 + a[v]) * 3 + ax] - g.corners[(m * 8 + b[v]) * 3 + ax]) > MATCH_TOL_M) { same = false; break }
          if (same) continue
        }
      }
      cell[n] = c; face[n++] = f
    }
  }
  return { cell: cell.slice(0, n), face: face.slice(0, n), count: n }
}

/** Sequential scale: sRGB bytes of the simulated scale at t in [0, 1]. */
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const stopBytes = SIM_SCALE_STOPS.map(hex)
export function simScaleBytes(t: number): [number, number, number] {
  const u = Math.min(1, Math.max(0, t)), k = u * (SIM_SCALE_STOPS.length - 1), i = Math.min(Math.floor(k), SIM_SCALE_STOPS.length - 2), f = k - i
  const a = stopBytes[i], b = stopBytes[i + 1]
  return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), Math.round(a[2] + (b[2] - a[2]) * f)]
}
/** The scale as a CSS gradient, for the legend (same stops as the 3D colours). */
export const simGradientCss = (): string => `linear-gradient(to right, ${SIM_SCALE_STOPS.join(', ')})`

/**
 * One fixed colour scale per property, the same for every report step and every part. A value outside it is drawn in the end colour and counted in the legend.
 * Pressure: 250 to 450 bar holds more than 99.9% of all cell values (the full run is 68 to 704 bar, from a few cells). Gas: 0 to 0.5 (the highest value is 0.524).
 */
export interface SimRange { min: number; max: number; /** Rounding allowance: a value past an end by no more than this is not counted as outside. */ tol: number }
export const SIM_RANGES: Record<SimProp, SimRange> = { PRESSURE: { min: 250, max: 450, tol: 0 }, SWAT: { min: 0, max: 1, tol: 0.001 }, SGAS: { min: 0, max: 0.5, tol: 0.001 } }
/** Lowest and highest value, and how many cells lie outside the colour scale. */
export function simStats(values: ArrayLike<number>, r: SimRange): { min: number; max: number; below: number; above: number } {
  let min = Infinity, max = -Infinity, below = 0, above = 0
  for (let i = 0; i < values.length; i++) { const v = values[i]; if (v < min) min = v; if (v > max) max = v; if (v < r.min - r.tol) below++; else if (v > r.max + r.tol) above++ }
  return { min, max, below, above }
}

/** The indices present along an axis, each with its cell count, in order. */
export function sliceList(g: Pick<SimGeometry, 'cells' | 'ijk'>, axis: SimAxis): { index: number; cells: number }[] {
  const n = new Uint32Array(256)
  for (let c = 0; c < g.cells; c++) n[g.ijk[c * 3 + axis]]++
  return [...n].flatMap((cells, index) => (cells ? [{ index, cells }] : []))
}
/** The slice to show for a request: the index asked for if it has cells, else the one with the most cells (the lowest on a tie). */
export function resolveSlice(g: Pick<SimGeometry, 'cells' | 'ijk'>, want: { axis: SimAxis; index: number | null }): SimSlice {
  const l = sliceList(g, want.axis), hit = l.find((x) => x.index === want.index) ?? l.reduce((a, b) => (b.cells > a.cells ? b : a))
  return { axis: want.axis, index: hit.index }
}

export interface Layer { dispose(): void }
export interface SimLayer extends Layer {
  geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial; triangles: number; faces: number
  /** Writes the colours of an array of values (one per cell of the geometry) into the colour attribute in place. */
  setValues(values: ArrayLike<number>, range: { min: number; max: number }): void
}

/** Face shade: top faces keep the scale colour, side faces are up to 11% and bottom faces 22% darker, so the shape reads. Disclosed in the legend. */
export const shadeOf = (ny: number) => 0.78 + 0.22 * (ny * 0.5 + 0.5)

export function buildSimLayer(g: SimGeometry, ve: number, slice: SimSlice | null): SimLayer {
  const f = selectFaces(g, slice), nv = f.count * 6
  const pos = new Float32Array(nv * 3), shade = new Float32Array(f.count)
  const P = [0, 0, 0, 0].map(() => [0, 0, 0]), ctr = [0, 0, 0]
  for (let q = 0; q < f.count; q++) {
    const c = f.cell[q], idx = FACE_LIST[f.face[q]]
    ctr[0] = ctr[1] = ctr[2] = 0
    for (let v = 0; v < 8; v++) { ctr[0] += g.corners[(c * 8 + v) * 3] / 8; ctr[1] += exaggerate(g.corners[(c * 8 + v) * 3 + 1], ve) / 8; ctr[2] += g.corners[(c * 8 + v) * 3 + 2] / 8 }
    for (let v = 0; v < 4; v++) { const o = (c * 8 + idx[v]) * 3; P[v][0] = g.corners[o]; P[v][1] = exaggerate(g.corners[o + 1], ve); P[v][2] = g.corners[o + 2] }
    // outward normal of the quad (two diagonals) and its side relative to the cell centre; wind the triangles so the front side faces out
    const d1 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]], d2 = [P[3][0] - P[1][0], P[3][1] - P[1][1], P[3][2] - P[1][2]]
    let nx = d1[1] * d2[2] - d1[2] * d2[1], ny = d1[2] * d2[0] - d1[0] * d2[2], nz = d1[0] * d2[1] - d1[1] * d2[0]
    const mx = (P[0][0] + P[1][0] + P[2][0] + P[3][0]) / 4 - ctr[0], my = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4 - ctr[1], mz = (P[0][2] + P[1][2] + P[2][2] + P[3][2]) / 4 - ctr[2]
    const flip = nx * mx + ny * my + nz * mz < 0
    const order = flip ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3]
    if (flip) { nx = -nx; ny = -ny; nz = -nz }
    const len = Math.hypot(nx, ny, nz) || 1
    shade[q] = shadeOf(ny / len)
    for (let v = 0; v < 6; v++) { const p = P[order[v]], o = (q * 6 + v) * 3; pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2] }
  }
  const colour = new Float32Array(nv * 3)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const attr = new THREE.BufferAttribute(colour, 3)
  geometry.setAttribute('color', attr)
  if (nv) geometry.computeBoundingSphere()
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  const lut = new Float32Array(256 * 3), tmp = new THREE.Color()
  for (let i = 0; i < 256; i++) { const [r, gg, b] = simScaleBytes(i / 255); tmp.setRGB(r / 255, gg / 255, b / 255, THREE.SRGBColorSpace); lut[i * 3] = tmp.r; lut[i * 3 + 1] = tmp.g; lut[i * 3 + 2] = tmp.b }
  return {
    geometry, material, triangles: f.count * 2, faces: f.count,
    setValues(values, range) {
      const span = range.max - range.min || 1
      for (let q = 0; q < f.count; q++) {
        const t = (values[f.cell[q]] - range.min) / span, i = Math.round(Math.min(1, Math.max(0, t)) * 255), s = shade[q]
        for (let v = 0; v < 6; v++) { const o = (q * 6 + v) * 3; colour[o] = lut[i * 3] * s; colour[o + 1] = lut[i * 3 + 1] * s; colour[o + 2] = lut[i * 3 + 2] * s }
      }
      attr.needsUpdate = true
    },
    dispose() { geometry.dispose(); material.dispose() },
  }
}

export const WELL_DOT_COLOUR = '#d4d8de'
export interface WellCentres { name: string; wellbore: string; centres: [number, number, number][] }
/** Centres of the completion cells of each well that are loaded (unexaggerated scene metres), in the order listed. A listed cell that is not loaded is left out. */
export function wellCentres(meta: Pick<SimMeta, 'wells'>, g: Cells): WellCentres[] {
  const table = cellTable(g)
  return Object.entries(meta.wells).map(([name, w]) => ({ name, wellbore: w.wellbore, centres: w.completion_cells.flatMap(([i, j, k]) => {
    const c = table.at(i, j, k)
    if (c < 0) return []
    const s: [number, number, number] = [0, 0, 0]
    for (let v = 0; v < 8; v++) for (let ax = 0; ax < 3; ax++) s[ax] += g.corners[(c * 8 + v) * 3 + ax] / 8
    return [s]
  }) }))
}
export interface WellLayer extends Layer { geometry: THREE.BufferGeometry; material: THREE.PointsMaterial; points: number }
/** One dot at the centre of each completion cell, one draw call for all wells. No line joins them: the deck gives the cells, not the well path. Drawn over the cells (depth test off). */
export function buildWellLayer(wells: WellCentres[], ve: number): WellLayer {
  const p = wells.flatMap((w) => w.centres.flatMap((c) => [c[0], exaggerate(c[1], ve), c[2]]))
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  const material = new THREE.PointsMaterial({ color: WELL_DOT_COLOUR, size: 3, sizeAttenuation: false, toneMapped: false, depthTest: false, transparent: true })
  return { geometry, material, points: p.length / 3, dispose() { geometry.dispose(); material.dispose() } }
}
/** Where a well's label is anchored: the shallowest of its completion cell centres. */
export function wellAnchor(w: WellCentres): [number, number, number] | null {
  let best: [number, number, number] | null = null
  for (const c of w.centres) if (!best || c[1] > best[1]) best = c
  return best
}
export const wellLabel = (w: Pick<WellCentres, 'name' | 'wellbore'>) => `${w.name} (${w.wellbore})`
