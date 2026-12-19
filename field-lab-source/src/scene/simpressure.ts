// Simulated pressure layer (G4.5d, VD-12, VD-13): Equinor's Eclipse model output drawn as the faces of its corner-point cells. Pure builders, no React, so they can be tested
// without a renderer; every builder returns an object that owns its GPU resources and frees them with dispose() (G4.5-0 layer lifecycle).
//
// What is drawn: for each cell in the file its six quad faces, except a face shared with another cell of the file whose four corners are the same within 1 mm (an internal
// face). A face across a fault (corners differ) is kept. Nothing fills a gap between cells (a pinch-out stays open) and nothing is drawn for a cell that is not in the file.
// Each vertex carries the colour of its cell's pressure on one fixed scale. Switching the report step rewrites the colours in place; it never replaces the buffers.
import * as THREE from 'three'
import { SIM_SCALE_STOPS } from '../data/meta'
import { exaggerate } from '../data/scene'
import type { SimGeometry, SimPilotMeta } from '../data/access'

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
const key = (i: number, j: number, k: number) => (i * 256 + j) * 256 + k

export interface Faces { cell: Uint32Array; face: Uint8Array; count: number }

/**
 * The faces to draw. `onlyK` (1-based) draws every face of that layer's cells and nothing else; null draws the cells' outside faces (internal matching faces left out).
 * A face is internal when the neighbouring cell is in the file and its facing face has the same four corners within MATCH_TOL_M.
 */
export function selectFaces(g: Pick<SimGeometry, 'cells' | 'corners' | 'ijk'>, onlyK: number | null = null): Faces {
  const at = new Map<number, number>()
  for (let c = 0; c < g.cells; c++) at.set(key(g.ijk[c * 3], g.ijk[c * 3 + 1], g.ijk[c * 3 + 2]), c)
  const cell: number[] = [], face: number[] = []
  for (let c = 0; c < g.cells; c++) {
    if (onlyK !== null && g.ijk[c * 3 + 2] !== onlyK) continue
    SHARED.forEach(([name, d, other], f) => {
      if (onlyK === null) {
        const n = at.get(key(g.ijk[c * 3] + d[0], g.ijk[c * 3 + 1] + d[1], g.ijk[c * 3 + 2] + d[2]))
        if (n !== undefined) {
          const a = FACES[name], b = FACES[other]
          let same = true
          for (let v = 0; v < 4 && same; v++) for (let ax = 0; ax < 3; ax++) if (Math.abs(g.corners[(c * 8 + a[v]) * 3 + ax] - g.corners[(n * 8 + b[v]) * 3 + ax]) > MATCH_TOL_M) { same = false; break }
          if (same) return
        }
      }
      cell.push(c); face.push(f)
    })
  }
  return { cell: Uint32Array.from(cell), face: Uint8Array.from(face), count: cell.length }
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

/** One fixed range for every report step: the lowest minimum and highest maximum of the steps in the meta, rounded outward to 5 bar. */
export function simRange(meta: Pick<SimPilotMeta, 'files' | 'steps'>): { min: number; max: number } {
  const f = meta.steps.map((s) => meta.files[`pilot-pressure-${String(s.seq).padStart(3, '0')}`])
  return { min: Math.floor(Math.min(...f.map((x) => x.min!)) / 5) * 5, max: Math.ceil(Math.max(...f.map((x) => x.max!)) / 5) * 5 }
}

/** The K (1-based) with the most cells, the lowest one on a tie: the phone preset's default slice. */
export function kWithMostCells(g: Pick<SimGeometry, 'cells' | 'ijk'>): number {
  const n = new Map<number, number>()
  for (let c = 0; c < g.cells; c++) { const k = g.ijk[c * 3 + 2]; n.set(k, (n.get(k) ?? 0) + 1) }
  let best = 0, bestN = -1
  for (const [k, c] of [...n].sort((a, b) => a[0] - b[0])) if (c > bestN) { best = k; bestN = c }
  return best
}
/** The layers present in the file, each with its cell count. */
export function kLayers(g: Pick<SimGeometry, 'cells' | 'ijk'>): { k: number; cells: number }[] {
  const n = new Map<number, number>()
  for (let c = 0; c < g.cells; c++) { const k = g.ijk[c * 3 + 2]; n.set(k, (n.get(k) ?? 0) + 1) }
  return [...n].sort((a, b) => a[0] - b[0]).map(([k, cells]) => ({ k, cells }))
}

export interface Layer { dispose(): void }
export interface SimLayer extends Layer {
  geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial; triangles: number; faces: number
  /** Writes the colours of a pressure array (bar, one value per cell of the geometry) into the colour attribute in place. */
  setPressure(values: ArrayLike<number>, range: { min: number; max: number }): void
}

/** Face shade: top faces keep the scale colour, side faces are up to 11% and bottom faces 22% darker, so the shape reads. Disclosed in the legend. */
export const shadeOf = (ny: number) => 0.78 + 0.22 * (ny * 0.5 + 0.5)

export function buildSimLayer(g: SimGeometry, ve: number, onlyK: number | null): SimLayer {
  const f = selectFaces(g, onlyK), nv = f.count * 6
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
    setPressure(values, range) {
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

export const WELL_LINE_COLOUR = '#d4d8de'
export interface WellCentres { name: string; wellbore: string; centres: [number, number, number][][] }
/** Centres of a well's completion cells that are in the file (unexaggerated scene metres), from shallow to deep (K ascending). A listed cell that is not in the file is left out, and breaks the line there. */
export function wellCentres(meta: Pick<SimPilotMeta, 'wells'>, g: Pick<SimGeometry, 'cells' | 'corners' | 'ijk'>): WellCentres[] {
  const at = new Map<number, number>()
  for (let c = 0; c < g.cells; c++) at.set(key(g.ijk[c * 3], g.ijk[c * 3 + 1], g.ijk[c * 3 + 2]), c)
  return Object.entries(meta.wells).map(([name, w]) => {
    const runs: [number, number, number][][] = []; let cur: [number, number, number][] = [], last = -1
    for (const [i, j, k] of [...w.completion_cells].sort((a, b) => a[2] - b[2])) { // shallow to deep (K increases with depth), so the line follows the hole
      const c = at.get(key(i, j, k))
      if (c === undefined) { if (cur.length) runs.push(cur); cur = []; last = -1; continue }
      if (c === last) continue // the same cell listed twice in a row (two completions in one cell)
      last = c
      const s = [0, 0, 0]
      for (let v = 0; v < 8; v++) for (let ax = 0; ax < 3; ax++) s[ax] += g.corners[(c * 8 + v) * 3 + ax] / 8
      cur.push([s[0], s[1], s[2]])
    }
    if (cur.length) runs.push(cur)
    return { name, wellbore: w.wellbore, centres: runs }
  })
}
export interface WellLayer extends Layer { geometry: THREE.BufferGeometry; material: THREE.LineBasicMaterial; segments: number }
/** A thin line through each well's completion cell centres, one draw call for the three wells. Drawn over the cells (depth test off) so it is not hidden inside them. */
export function buildWellLayer(wells: WellCentres[], ve: number): WellLayer {
  const p: number[] = []
  for (const w of wells) for (const run of w.centres) for (let i = 1; i < run.length; i++) {
    const a = run[i - 1], b = run[i]
    p.push(a[0], exaggerate(a[1], ve), a[2], b[0], exaggerate(b[1], ve), b[2])
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  const material = new THREE.LineBasicMaterial({ color: WELL_LINE_COLOUR, toneMapped: false, depthTest: false, transparent: true })
  return { geometry, material, segments: p.length / 6, dispose() { geometry.dispose(); material.dispose() } }
}
/** Where a well's label is anchored: the shallowest of its completion cell centres. */
export function wellAnchor(w: WellCentres): [number, number, number] | null {
  let best: [number, number, number] | null = null
  for (const run of w.centres) for (const c of run) if (!best || c[1] > best[1]) best = c
  return best
}
export const wellLabel = (w: Pick<WellCentres, 'name' | 'wellbore'>) => `${w.name} (${w.wellbore})`
