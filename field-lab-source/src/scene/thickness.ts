// Thickness and fault-trace layers (G4.5b, VB-5, VB-10): pure builders, no React, so they can be tested without a renderer.
// Every builder returns an object that owns its GPU resources and frees them with dispose() (G4.5-0 layer lifecycle).
// Thickness values are drawn exactly as stored: nothing is clipped, floored or filled, and negative values keep their own colour.
import * as THREE from 'three'
import { cropToBlock, exaggerate, type FaultTrace, type ThicknessGrid } from '../data/scene'

/** Sequential scale for positive thickness: dark to light, five stops (viridis, perceptually even). Domain 0 to the data maximum. */
export const SCALE_STOPS = ['#440154', '#3b528b', '#21908d', '#5dc863', '#fde725'] as const
/** Negative thickness (Base above Top): a colour that is not part of the scale, so it can never be read as a small positive value. */
export const NEGATIVE_COLOUR = '#ff2d8a'
const LUT_N = 256

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const stopBytes = SCALE_STOPS.map(hex)
/** sRGB bytes of the scale at t in [0, 1], t being a fraction of the data maximum (the data never lies outside it). */
export function scaleBytes(t: number): [number, number, number] {
  const k = t * (SCALE_STOPS.length - 1), i = Math.min(Math.floor(k), SCALE_STOPS.length - 2), f = k - i
  const a = stopBytes[i], b = stopBytes[i + 1]
  return [Math.round(a[0] + (b[0] - a[0]) * f), Math.round(a[1] + (b[1] - a[1]) * f), Math.round(a[2] + (b[2] - a[2]) * f)]
}
export const negativeBytes = (): [number, number, number] => hex(NEGATIVE_COLOUR)
/** The scale as a CSS gradient, for the legend (same stops as the 3D colours). */
export const scaleGradientCss = (): string => `linear-gradient(to right, ${SCALE_STOPS.join(', ')})`
/** The 256-entry look-up table the shader samples (sRGB RGBA bytes). */
export function scaleLut(): Uint8Array {
  const d = new Uint8Array(LUT_N * 4)
  for (let i = 0; i < LUT_N; i++) { const [r, g, b] = scaleBytes(i / (LUT_N - 1)); d.set([r, g, b, 255], i * 4) }
  return d
}

export interface Layer { dispose(): void }
export interface ThicknessLayer extends Layer { geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial; texture: THREE.DataTexture; triangles: number }

/**
 * Mesh of the thickness grid on Top Hugin at the grid's own 12.5 m spacing (only quads with four nodes), cropped to the block.
 * Each vertex carries its TVT; the fragment shader picks the negative colour where the interpolated TVT is below zero and the
 * scale colour otherwise, so the zero crossing is drawn where it lies between the nodes.
 */
export function buildThicknessLayer(g: ThicknessGrid, ve: number): ThicknessLayer {
  const vert = new Int32Array(g.rows * g.cols).fill(-1)
  let n = 0
  for (let i = 0; i < vert.length; i++) if (!Number.isNaN(g.tvt[i])) vert[i] = n++
  const pos = new Float32Array(n * 3), tvt = new Float32Array(n)
  for (let i = 0; i < vert.length; i++) {
    const v = vert[i]; if (v < 0) continue
    pos[v * 3] = g.x[i]; pos[v * 3 + 1] = exaggerate(-g.top[i], ve); pos[v * 3 + 2] = g.z[i]; tvt[v] = g.tvt[i]
  }
  const idx: number[] = []
  for (let r = 0; r < g.rows - 1; r++) for (let c = 0; c < g.cols - 1; c++) {
    const a = vert[r * g.cols + c], b = vert[r * g.cols + c + 1], d = vert[(r + 1) * g.cols + c], e = vert[(r + 1) * g.cols + c + 1]
    if (a >= 0 && b >= 0 && d >= 0 && e >= 0) idx.push(a, d, b, b, d, e)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geometry.setAttribute('tvt', new THREE.BufferAttribute(tvt, 1))
  const index = cropToBlock(pos, Uint32Array.from(idx))
  geometry.setIndex(new THREE.BufferAttribute(index, 1))

  const texture = new THREE.DataTexture(scaleLut(), LUT_N, 1)
  texture.colorSpace = THREE.SRGBColorSpace; texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true
  const uniforms = { uLut: { value: texture }, uMax: { value: g.max }, uNeg: { value: new THREE.Color(NEGATIVE_COLOUR) } }
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tvt;\nvarying float vTvt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTvt = tvt;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uLut;\nuniform float uMax;\nuniform vec3 uNeg;\nvarying float vTvt;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vTvt < 0.0 ? uNeg : texture2D(uLut, vec2(vTvt / uMax, 0.5)).rgb;')
  }
  material.customProgramCacheKey = () => 'fl-thickness'
  return {
    geometry, material, texture, triangles: index.length / 3,
    dispose() { geometry.dispose(); material.dispose(); texture.dispose() },
  }
}

export interface FaultLayer extends Layer { geometry: THREE.BufferGeometry; material: THREE.LineBasicMaterial; owner: Uint16Array; traces: FaultTrace[] }

/** Presentation lift of Top Hugin traces so they are not hidden in the drawn surface (metres, before exaggeration is applied to depth). */
export const TRACE_LIFT_M = 3

/** Line segments for every polyline of every trace; owner[k] is the trace index of segment k (for hover and select). */
export function buildFaultLayer(traces: FaultTrace[], ve: number, colour: string, lift = 0): FaultLayer {
  const p: number[] = [], owner: number[] = []
  traces.forEach((t, ti) => t.segments.forEach((seg) => {
    for (let i = 1; i < seg.length; i++) {
      const a = seg[i - 1], b = seg[i]
      p.push(a[0], exaggerate(a[1], ve) + lift, a[2], b[0], exaggerate(b[1], ve) + lift, b[2]); owner.push(ti)
    }
  }))
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  const material = new THREE.LineBasicMaterial({ color: colour, toneMapped: false })
  return { geometry, material, owner: Uint16Array.from(owner), traces, dispose() { geometry.dispose(); material.dispose() } }
}
