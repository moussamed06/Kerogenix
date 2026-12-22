// Cut-away block (owner, G4 quality pass): the field shown as a 2.4 × 2.4 km section, like a model on a table.
// Every face is cut through real data: the sea level, the EMODnet seabed and the Equinor Top Hugin horizon,
// sampled along the block edges. Rock colour and grain are illustrative only; no formation boundary is drawn on
// the faces, because those are known only where the well crosses them.
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { BLOCK, exaggerate, gridSampler, type Grid } from '../data/scene'
import type { Labelled } from '../data/meta'

export const CLIP_PLANES = [
  new THREE.Plane(new THREE.Vector3(1, 0, 0), -BLOCK.x0),
  new THREE.Plane(new THREE.Vector3(-1, 0, 0), BLOCK.x1),
  new THREE.Plane(new THREE.Vector3(0, 0, 1), -BLOCK.z0),
  new THREE.Plane(new THREE.Vector3(0, 0, -1), BLOCK.z1),
]

export const BLOCK_CENTRE = new THREE.Vector3((BLOCK.x0 + BLOCK.x1) / 2, 0, (BLOCK.z0 + BLOCK.z1) / 2)
export const BLOCK_W = BLOCK.x1 - BLOCK.x0
export const BLOCK_D = BLOCK.z1 - BLOCK.z0

const STEP = 20 // metres between samples along each edge

/** Edge sample points, walked anticlockwise seen from above, each with its outward normal. */
function edgePoints(): { x: number; z: number; n: [number, number] }[][] {
  const sides: { from: [number, number]; to: [number, number]; n: [number, number] }[] = [
    { from: [BLOCK.x0, BLOCK.z1], to: [BLOCK.x1, BLOCK.z1], n: [0, 1] },   // south face (+z)
    { from: [BLOCK.x1, BLOCK.z1], to: [BLOCK.x1, BLOCK.z0], n: [1, 0] },   // east face
    { from: [BLOCK.x1, BLOCK.z0], to: [BLOCK.x0, BLOCK.z0], n: [0, -1] },  // north face
    { from: [BLOCK.x0, BLOCK.z0], to: [BLOCK.x0, BLOCK.z1], n: [-1, 0] },  // west face
  ]
  return sides.map(({ from, to, n }) => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]), k = Math.ceil(len / STEP)
    return Array.from({ length: k + 1 }, (_, i) => ({ x: from[0] + ((to[0] - from[0]) * i) / k, z: from[1] + ((to[1] - from[1]) * i) / k, n }))
  })
}

/** Grain texture for the rock faces (visual only). Deterministic, so screenshots compare. */
function grainTexture(): THREE.DataTexture {
  const n = 128, d = new Uint8Array(n * n * 4)
  let s = 12345; const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff)
  for (let i = 0; i < n * n; i++) { const v = 228 + Math.floor(rnd() * 27); d.set([v, v, v, 255], i * 4) }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10)
  t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t
}

export interface BlockColours { rockTop: string; rockDeep: string; below: string; hugin: string; water: string; base: string }

export function Block({ seabed, surface, ve, colours, onSelect, detail = true, topLine = true }: { seabed: Labelled<Grid>; surface: Labelled<Grid>; ve: number; colours: BlockColours; onSelect: (id: string) => void; detail?: boolean; topLine?: boolean }) {
  const geo = useMemo(() => {
    const sea = gridSampler(seabed.value), top = gridSampler(surface.value)
    const bottom = exaggerate(BLOCK.bottom, ve)
    const rockTop = new THREE.Color(colours.rockTop), rockDeep = new THREE.Color(colours.rockDeep), below = new THREE.Color(colours.below)
    const rock = { p: [] as number[], n: [] as number[], c: [] as number[], uv: [] as number[], i: [] as number[] }
    const water = { p: [] as number[], n: [] as number[], i: [] as number[] }
    const line = { p: [] as number[], n: [] as number[], i: [] as number[] }
    const tmp = new THREE.Color()
    let along = 0
    for (const side of edgePoints()) {
      const base = rock.p.length / 3, wbase = water.p.length / 3, lbase = line.p.length / 3
      side.forEach((s, k) => {
        if (k > 0) along += STEP
        const ySea = sea(s.x, s.z) ?? -91, yTop = exaggerate(top(s.x, s.z) ?? BLOCK.bottom, ve)
        const o = 0.6 // push the line just outside the face so it is not hidden in it
        // rock column: seabed, Top Hugin (above colour), Top Hugin (below colour), bottom
        const ys = [ySea, yTop, yTop, bottom]
        ys.forEach((y, j) => {
          rock.p.push(s.x, y, s.z); rock.n.push(s.n[0], 0, s.n[1]); rock.uv.push(along / 600, -y / 600)
          if (j === 0) tmp.copy(rockTop); else if (j === 1) tmp.copy(rockDeep); else tmp.copy(below)
          rock.c.push(tmp.r, tmp.g, tmp.b, j < 2 ? 0.34 : 0.9) // 'X-ray' overburden, near-solid below Top Hugin
        })
        water.p.push(s.x, 0, s.z, s.x, ySea, s.z); water.n.push(s.n[0], 0, s.n[1], s.n[0], 0, s.n[1])
        line.p.push(s.x + s.n[0] * o, yTop + 5, s.z + s.n[1] * o, s.x + s.n[0] * o, yTop - 5, s.z + s.n[1] * o)
        line.n.push(s.n[0], 0, s.n[1], s.n[0], 0, s.n[1])
        if (k > 0) {
          const a = base + (k - 1) * 4, b = base + k * 4
          rock.i.push(a, a + 1, b, b, a + 1, b + 1, a + 2, a + 3, b + 2, b + 2, a + 3, b + 3)
          const wa = wbase + (k - 1) * 2, wb = wbase + k * 2
          water.i.push(wa, wa + 1, wb, wb, wa + 1, wb + 1)
          const la = lbase + (k - 1) * 2, lb = lbase + k * 2
          line.i.push(la, la + 1, lb, lb, la + 1, lb + 1)
        }
      })
    }
    const mk = (m: { p: number[]; n: number[]; i: number[]; c?: number[]; uv?: number[] }) => {
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.n, 3))
      if (m.c) g.setAttribute('color', new THREE.Float32BufferAttribute(m.c, 4))
      if (m.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(m.uv, 2))
      g.setIndex(m.i); return g
    }
    return { rock: mk(rock), water: mk(water), line: mk(line), bottom }
  }, [seabed, surface, ve, colours])
  // free the old buffers when exaggeration changes (G4.5-0; they leaked before) and on unmount
  useEffect(() => () => { geo.rock.dispose(); geo.water.dispose(); geo.line.dispose() }, [geo])
  const grain = useMemo(grainTexture, [])
  useEffect(() => () => grain.dispose(), [grain])
  const cx = BLOCK_CENTRE.x, cz = BLOCK_CENTRE.z
  return (
    <group>
      <mesh geometry={geo.rock} renderOrder={1} onClick={(e) => { e.stopPropagation(); onSelect('rock') }} receiveShadow>
        {detail ? <meshStandardMaterial vertexColors map={grain} roughness={0.95} metalness={0} side={THREE.DoubleSide} transparent depthWrite={false} />
          : <meshLambertMaterial vertexColors map={grain} side={THREE.FrontSide} transparent depthWrite={false} />}
      </mesh>
      {topLine && <mesh geometry={geo.line} onClick={(e) => { e.stopPropagation(); onSelect('surface') }}>
        <meshBasicMaterial color={colours.hugin} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>}
      <mesh geometry={geo.water} renderOrder={3} onClick={(e) => { e.stopPropagation(); onSelect('ocean') }}>
        <meshLambertMaterial color={colours.water} transparent opacity={0.42} depthWrite={false} side={detail ? THREE.DoubleSide : THREE.FrontSide} />
      </mesh>
      {/* block underside and the plinth it stands on (visual) */}
      <mesh position={[cx, geo.bottom - 0.5, cz]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[BLOCK_W, BLOCK_D]} /><meshStandardMaterial color={colours.below} />
      </mesh>
      <mesh position={[cx, geo.bottom - 45, cz]} receiveShadow>
        <boxGeometry args={[BLOCK_W + 240, 80, BLOCK_D + 240]} /><meshStandardMaterial color={colours.base} roughness={0.85} />
      </mesh>
    </group>
  )
}
