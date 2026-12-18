// Gamma ray along the F-12 well path (G4.5c): a vertex-coloured sleeve around the well tube, one mesh, one draw call. The position under each GR sample is
// interpolated in the browser from the scene's F-12 well points (data/scene.json, columns x, y = -TVDSS, z, md_rkb_m), linear in MD between the stations: the same
// stations and the same rule as the log pipeline, which exports no per-sample trajectory (only check points that the tests compare with this interpolation, within 0.02 m).
// It is placed with the same frame and vertical exaggeration as the well tube: x = scene x, y = exaggerate(-TVDSS), z = scene z. A null GR sample (the source
// file's constant padding below 3,509 m is nulled by the pipeline), or a sample outside the surveyed MD range (no position, NaN), ends a run: the sleeve has a gap,
// nothing is bridged. Samples are drawn about GR_STEP_M apart (a display choice, disclosed in the legend), but the first and last sample of every run is always kept.
import * as THREE from 'three'
import { exaggerate } from '../data/scene'
export { interpolatePath, type PathPositions } from '../data/scene'

export const GR_SCALE = { min: 0, max: 150 } as const
/** Sleeve radius (m): wider than the 4 m well tube so the colour is seen around it. Not to scale. */
export const GR_RADIUS_M = 6
export const GR_SIDES = 8
/** Distance along the hole (MD, m) between drawn samples. The logs are sampled every 0.1524 m. */
export const GR_STEP_M = 1
/** Colour scale for GR (a colour-blind-safe dark-blue to yellow ramp). */
export const GR_STOPS = ['#00204d', '#31446b', '#666970', '#958f78', '#c8b866', '#ffea46'] as const
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]
export const grGradientCss = (): string => `linear-gradient(to right, ${GR_STOPS.join(', ')})`
/** Colour (0-1 rgb) of a GR value; values outside 0-150 take the end colours. */
export function grColour(v: number): [number, number, number] {
  const t = Math.min(1, Math.max(0, (v - GR_SCALE.min) / (GR_SCALE.max - GR_SCALE.min))) * (GR_STOPS.length - 1)
  const i = Math.min(GR_STOPS.length - 2, Math.floor(t)), f = t - i, a = hex(GR_STOPS[i]), b = hex(GR_STOPS[i + 1])
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

export interface GrInput { depth: ArrayLike<number>; gr: ArrayLike<number>; tvdss: ArrayLike<number>; x: ArrayLike<number>; z: ArrayLike<number> }
/** Samples that can be drawn: the value and the position are all present. */
export const plottable = (g: GrInput, i: number) => Number.isFinite(g.gr[i]) && Number.isFinite(g.tvdss[i]) && Number.isFinite(g.x[i]) && Number.isFinite(g.z[i]) && Number.isFinite(g.depth[i])

/** Runs of drawable samples, thinned to about `step` m of MD between samples (run ends always kept). Exported for tests. */
export function grRuns(g: GrInput, step = GR_STEP_M): number[][] {
  const runs: number[][] = []
  let cur: number[] = [], lastKept = -Infinity
  const close = (lastIdx: number) => { if (cur.length && cur[cur.length - 1] !== lastIdx) cur.push(lastIdx); if (cur.length) runs.push(cur); cur = []; lastKept = -Infinity }
  let prev = -1
  for (let i = 0; i < g.gr.length; i++) {
    if (!plottable(g, i)) { if (prev >= 0) close(prev); prev = -1; continue }
    if (g.depth[i] - lastKept >= step || cur.length === 0) { cur.push(i); lastKept = g.depth[i] }
    prev = i
  }
  if (prev >= 0) close(prev)
  return runs
}

/** Owns its GPU resources and frees them with dispose() (the layer lifecycle of G4.5-0). */
export interface GrLayer {
  dispose(): void

  geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial
  runs: number[][]; vertices: number; triangles: number
}

/** Builds the sleeve for exaggeration `ve`. Rings are swept along each run with parallel transport, so the sleeve does not twist. */
export function buildGrLayer(g: GrInput, ve: number): GrLayer {
  const runs = grRuns(g), S = GR_SIDES
  const total = runs.reduce((n, r) => n + r.length, 0)
  const pos = new Float32Array(total * S * 3), col = new Float32Array(total * S * 3), idx: number[] = []
  const P = (i: number) => new THREE.Vector3(g.x[i], exaggerate(-g.tvdss[i], ve), g.z[i])
  const tan = new THREE.Vector3(), prevT = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), axis = new THREE.Vector3()
  let vtx = 0
  for (const r of runs) {
    const pts = r.map(P), base = vtx
    for (let k = 0; k < r.length; k++) {
      const a = pts[Math.max(0, k - 1)], c = pts[Math.min(r.length - 1, k + 1)]
      tan.subVectors(c, a); if (tan.lengthSq() < 1e-12) tan.set(0, -1, 0); tan.normalize()
      if (k === 0) { n.set(1, 0, 0); if (Math.abs(tan.x) > 0.9) n.set(0, 0, 1); n.addScaledVector(tan, -n.dot(tan)).normalize() }
      else { axis.crossVectors(prevT, tan); const s = axis.length(); if (s > 1e-9) { axis.divideScalar(s); n.applyAxisAngle(axis, Math.atan2(s, prevT.dot(tan))) } n.addScaledVector(tan, -n.dot(tan)).normalize() }
      b.crossVectors(tan, n); prevT.copy(tan)
      const rgb = grColour(g.gr[r[k]])
      for (let s = 0; s < S; s++) {
        const th = (s / S) * Math.PI * 2, cx = Math.cos(th) * GR_RADIUS_M, sy = Math.sin(th) * GR_RADIUS_M, o = (vtx + s) * 3
        pos[o] = pts[k].x + n.x * cx + b.x * sy; pos[o + 1] = pts[k].y + n.y * cx + b.y * sy; pos[o + 2] = pts[k].z + n.z * cx + b.z * sy
        col[o] = rgb[0]; col[o + 1] = rgb[1]; col[o + 2] = rgb[2]
      }
      vtx += S
    }
    for (let k = 0; k + 1 < r.length; k++) for (let s = 0; s < S; s++) {
      const a = base + k * S + s, a2 = base + k * S + ((s + 1) % S), c = a + S, c2 = a2 + S
      idx.push(a, c, a2, a2, c, c2)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geometry.setAttribute('color', new THREE.BufferAttribute(col, 3))
  geometry.setIndex(idx)
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide })
  return { geometry, material, runs, vertices: vtx, triangles: idx.length / 3, dispose() { geometry.dispose(); material.dispose() } }
}
