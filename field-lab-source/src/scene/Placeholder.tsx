// G4 load test only (?load=m1): un-styled geometry at Milestone 1 scale, so the budgets are tested
// before the full scene is built. Nothing here is Volve data and none of it is shown without ?load=m1.
// Scale (plan section 5): 8 Milestone 1 wells, a second horizon, fault traces, risers and flowlines,
// about 12 components. Architecture under test: one mesh per selectable object, fault traces merged.
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { exaggerate, type Grid, type SceneData } from '../data/scene'
import { GridSurface, useDisposable, type Palette } from './Objects'
import { labelled } from '../data/meta'

const N_WELLS = 8, N_FAULTS = 66, N_COMPONENTS = 12

function rng(seed: number) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) }

export function PlaceholderLoad({ data, ve, palette, wire = true }: { data: SceneData; ve: number; palette: Palette; wire?: boolean }) {
  const wells = useMemo(() => Array.from({ length: N_WELLS }, (_, i) => {
    const a = (i / N_WELLS) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
    const pts = data.well.points.map((p) => new THREE.Vector3(p[0] * c - p[2] * s, exaggerate(p[1], ve), p[0] * s + p[2] * c))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    return new THREE.TubeGeometry(curve, Math.min(600, pts.length * 3), 4, 10, false)
  }), [data, ve])
  useEffect(() => () => wells.forEach((g) => g.dispose()), [wells])

  const base = useMemo(() => labelled<Grid>('m1_load_placeholder', {
    rows: data.surface.rows, cols: data.surface.cols,
    nodes: data.surface.nodes.map((r) => r.map((n) => (n ? [n[0], n[1] - 120, n[2]] : null))),
  }), [data])

  const faults = useDisposable(useMemo(() => {
    const r = rng(7), seg: number[] = []
    for (let f = 0; f < N_FAULTS; f++) {
      let x = (r() - 0.5) * 3000, z = (r() - 0.5) * 3000
      const dx = (r() - 0.5) * 60, dz = (r() - 0.5) * 60
      for (let k = 0; k < 30; k++) {
        const y0 = exaggerate(-2950 - 40 * Math.sin(k / 4), ve), y1 = exaggerate(-2950 - 40 * Math.sin((k + 1) / 4), ve)
        seg.push(x, y0, z, x + dx, y1, z + dz); x += dx; z += dz
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); return g
  }, [ve]))

  const flowlines = useMemo(() => Array.from({ length: N_WELLS + 2 }, (_, i) => {
    const riser = i >= N_WELLS, a = (i / N_WELLS) * Math.PI * 2
    const pts = riser
      ? [new THREE.Vector3(-640 + i * 6, -91, -1490), new THREE.Vector3(-640 + i * 6, -40, -1495), new THREE.Vector3(-650, 0, -1500)]
      : [new THREE.Vector3(Math.cos(a) * 20, -91, Math.sin(a) * 20), new THREE.Vector3(-300, -91, -700 + i * 10), new THREE.Vector3(-640, -91, -1490)]
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 1.5, 8, false)
  }), [])
  useEffect(() => () => flowlines.forEach((g) => g.dispose()), [flowlines])

  return (
    <group name="placeholder-m1">
      {wells.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={palette.ink} /></mesh>)}
      <GridSurface grid={base} ve={ve} colorA={palette.steel} colorB={palette.steel} id="placeholder" onSelect={() => {}} wire={wire} /> {/* same tier rule as the real horizons */}
      <lineSegments geometry={faults}><lineBasicMaterial color={palette.orange} /></lineSegments>
      {flowlines.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={palette.steel} /></mesh>)}
      {Array.from({ length: N_COMPONENTS }, (_, i) => (
        <mesh key={i} position={[30 + (i % 4) * 12, -85, -20 + Math.floor(i / 4) * 12]}>
          <boxGeometry args={[8, 6, 8]} /><meshStandardMaterial color={palette.steel} />
        </mesh>
      ))}
    </group>
  )
}
