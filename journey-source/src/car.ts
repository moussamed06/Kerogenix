// The car's body as one smooth surface built from cross-sections, in two halves so that the near one can open.
import * as THREE from 'three'

type P = [x: number, y: number]
const between = (k: P[], x: number) => { if (x <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (x <= k[i][0]) { const [a, b] = [k[i - 1], k[i]], t = (x - a[0]) / (b[0] - a[0]), s = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * (0.5 * t + 0.5 * s) } return k[k.length - 1][1] }
const TOP: P[] = [[-2.3, 0.86], [-2.18, 0.98], [-1.72, 1.03], [-1.0, 1.4], [-0.5, 1.47], [0.05, 1.46], [0.36, 1.39], [1.04, 1.0], [1.7, 0.93], [2.1, 0.83], [2.3, 0.68]]
const BELT: P[] = [[-2.3, 0.84], [-1.6, 0.96], [0, 0.93], [1.0, 0.91], [1.8, 0.85], [2.3, 0.64]], WIDTH: P[] = [[-2.3, 0.72], [-1.9, 0.83], [-0.8, 0.87], [0.8, 0.87], [1.7, 0.84], [2.12, 0.74], [2.3, 0.6]]
const WHEEL = 0.41
export function carBody(side: 1 | -1): Record<'paint' | 'glass' | 'trim' | 'lamp', THREE.BufferGeometry> {
  const xs: number[] = []; for (let i = 0; i <= 92; i++) xs.push(-2.3 + (4.6 * i) / 92); const R = 9
  const ring = (x: number, pull = 0): THREE.Vector3[] => {
    const w = between(WIDTH, x), top = between(TOP, x), belt = Math.min(between(BELT, x), top - 0.03), ends = Math.abs(x) > 2 ? (Math.abs(x) - 2) * 0.28 : 0; let sill = 0.24 + ends; let arch = 0
    for (const c of [-1.4, 1.4]) { const d = Math.abs(x - c); if (d < WHEEL) { arch = 0.34 + Math.sqrt(WHEEL * WHEEL - d * d); sill = Math.max(sill, arch) } }
    const k = Math.min(1, Math.max(0, (top - belt) / 0.45)), zs = w * 0.94 + (0.56 - w * 0.94) * k, mid = (sill + belt) / 2, lip = arch ? 0.02 : 0
    const p: [number, number][] = [[sill, w * 0.92 + lip], [sill + 0.03, w * 0.985 + lip], [mid, w + lip * 0.5], [Math.max(mid + 0.01, belt - 0.1), w * 0.99], [belt, w * 0.945], [belt + 0.015, w * 0.93], [top - 0.05 * k - 0.004, zs], [top - 0.012, zs * 0.86], [top, zs * 0.5], [top + 0.006, 0]]
    return p.map(([y, z]) => new THREE.Vector3(x + Math.sign(x) * pull, y + (0.55 - y) * pull * 1.4, side * z * (1 - pull)))
  }
  const rows = [ring(-2.3, 0.06), ...xs.map((x) => ring(x)), ring(2.3, 0.06)], pos: number[] = [], idx: number[][] = []; for (const r of rows) for (const v of r) pos.push(v.x, v.y, v.z)
  const out: Record<string, number[]> = { paint: [], glass: [], trim: [], lamp: [] }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < R; j++) {
    const a = i * (R + 1) + j, c = a + R + 1, x = (rows[i][0].x + rows[i + 1][0].x) / 2, top = between(TOP, x), k = top - between(BELT, x), f = side > 0 ? [a, c, a + 1, a + 1, c, c + 1] : [a, a + 1, c, a + 1, c + 1, c]; idx.push(f)
    const sideWin = j === 5 && k > 0.14 && x > -1.42 && x < 0.86, pillar = Math.abs(x + 0.36) < 0.035 || Math.abs(x + 1.16) < 0.03, screen = j >= 6 && ((x > 0.4 && x < 1.0) || (x > -1.66 && x < -1.06))
    out[(sideWin && !pillar) || screen ? 'glass' : sideWin && pillar ? 'trim' : j === 0 ? 'trim' : j === 3 && (x > 1.96 || x < -2.04) ? 'lamp' : 'paint'].push(...f)
  }
  // close the nose and the tail
  for (const [i, dir] of [[0, 1], [rows.length - 1, -1]]) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, n = pos.length / 3; pos.push(pos[a * 3], pos[a * 3 + 1], 0, pos[a * 3 + 3], pos[a * 3 + 4], 0); const f = dir * side > 0 ? [a, a + 1, n, a + 1, n + 1, n] : [a, n, a + 1, a + 1, n, n + 1]; out[j < 2 ? 'trim' : 'paint'].push(...f) }
  const whole = new THREE.BufferGeometry(); whole.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); whole.setIndex([...Object.values(out).flat()]); whole.computeVertexNormals()
  return Object.fromEntries(Object.entries(out).map(([k, l]) => { const g = whole.clone(); g.setIndex(l); return [k, g] })) as Record<'paint' | 'glass' | 'trim' | 'lamp', THREE.BufferGeometry>
}
