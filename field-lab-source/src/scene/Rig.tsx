// Jack-up rig, GustoMSC CJ70-X150 class (Mærsk Inspirer), built from named parts that can be taken apart.
// Cited (catalog 'rig'): three legs about 70 m apart, legs over 200 m long, hull about 88.8 × 102.5 m,
// drill-floor reference 54.9 m above mean sea level. Every other shape, size and position is schematic:
// a generic jack-up arrangement, not the layout of this rig.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { MergeStatic } from './merge'

type V3 = [number, number, number]
export interface RigPart { id: string; name: string; what: string; cited?: boolean; offset: V3; anchor: V3 }

const HULL_C: [number, number] = [0, -45] // hull centre north of the wells; the cantilever reaches over the template
const SIDE = 70, R_IN = SIDE / Math.sqrt(3)
const LEGS: [number, number][] = [0, 1, 2].map((k) => {
  const a = (k * 2 * Math.PI) / 3 + Math.PI / 2
  return [HULL_C[0] + R_IN * Math.cos(a), HULL_C[1] - R_IN * Math.sin(a)]
})
const SEABED = -91, LEG_TOP = 115, HULL_BOT = 32, HULL_TOP = 44, RKB = 54.9

export const RIG_PARTS: RigPart[] = [
  { id: 'legs', name: 'Legs', cited: true, offset: [0, 0, 0], anchor: [LEGS[0][0], 100, LEGS[0][1]],
    what: 'Three open-truss legs stand on the seabed and carry the whole rig. Their spacing (about 70 m) and length (over 200 m) are cited; the truss pattern is schematic.' },
  { id: 'spudcans', name: 'Spudcans', offset: [0, -45, 0], anchor: [LEGS[1][0], SEABED, LEGS[1][1]],
    what: 'Wide feet at the bottom of each leg that spread the load into the seabed. Shape and size are schematic.' },
  { id: 'jacks', name: 'Jacking houses', offset: [0, 95, 0], anchor: [LEGS[2][0], 52, LEGS[2][1]],
    what: 'Where each leg passes through the hull. Rack-and-pinion jacks climb the legs to lift the hull clear of the waves. Schematic.' },
  { id: 'hull', name: 'Hull', cited: true, offset: [0, 40, 0], anchor: [HULL_C[0] + 44, 38, HULL_C[1]],
    what: 'The floating deck box that holds tanks, machinery and the process plant. Its plan size (about 88.8 × 102.5 m) is cited but not yet confirmed; its shape is schematic.' },
  { id: 'process', name: 'Process modules', offset: [0, 75, 0], anchor: [22, 58, -40],
    what: 'Volve oil was processed on the rig before storage. These boxes stand for that plant; their number, size and layout are schematic.' },
  { id: 'cantilever', name: 'Cantilever', offset: [0, 60, 70], anchor: [0, 51, 18],
    what: 'A beam that slides out over the side so the drill floor sits above the wells. Schematic.' },
  { id: 'floor', name: 'Drill floor', cited: true, offset: [0, 80, 70], anchor: [0, RKB, 0],
    what: 'Where pipe is made up and run into the well. Its height, 54.9 m above mean sea level, is the reference (RKB) for every Volve well depth. Its size is schematic.' },
  { id: 'derrick', name: 'Derrick', offset: [0, 120, 70], anchor: [0, 100, 0],
    what: 'The lattice tower that hoists drill pipe and casing. Height and lattice are schematic.' },
  { id: 'quarters', name: 'Living quarters', offset: [-45, 70, -35], anchor: [-22, 60, -80],
    what: 'Cabins, galley and the control room for the crew. Schematic.' },
  { id: 'helideck', name: 'Helideck', offset: [-55, 115, -75], anchor: [-22, 66, -96],
    what: 'Crew change and supplies come by helicopter. Schematic.' },
  { id: 'cranes', name: 'Cranes', offset: [0, 70, 0], anchor: [43, 70, -62],
    what: 'Pedestal cranes lift equipment from supply boats. Number, size and position are schematic.' },
  { id: 'flare', name: 'Flare boom', offset: [75, 55, 45], anchor: [95, 80, 25],
    what: 'Carries the flare well away from the deck, to burn gas safely in an emergency. Schematic; the flame carries no data.' },
  { id: 'boats', name: 'Lifeboats', offset: [-75, 40, -10], anchor: [-48, 47, -60],
    what: 'Enclosed lifeboats for evacuation. Schematic.' },
]

const UP = new THREE.Vector3(0, 1, 0)
/** Instanced cylinders between point pairs: one draw call for a whole lattice. */
function Members({ list, color, hl, cast = true }: { list: [V3, V3, number][]; color: string; hl: boolean; cast?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return
    const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Quaternion(), mat = new THREE.Matrix4()
    list.forEach(([p, s, r], i) => {
      a.set(...p); b.set(...s); d.subVectors(b, a); const len = d.length()
      q.setFromUnitVectors(UP, d.normalize())
      mat.compose(a.add(b).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r)); m.setMatrixAt(i, mat)
    })
    m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere()
  }, [list])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, list.length]} castShadow={cast}>
      <cylinderGeometry args={[1, 1, 1, 6, 1, true]} />
      <Mat color={color} hl={hl} metal />
    </instancedMesh>
  )
}

function Mat({ color, hl, metal = false, emissive }: { color: string; hl: boolean; metal?: boolean; emissive?: string }) {
  return <meshStandardMaterial color={color} roughness={metal ? 0.45 : 0.75} metalness={metal ? 0.55 : 0.05}
    emissive={emissive ?? (hl ? '#ff5600' : '#000000')} emissiveIntensity={emissive ? 2 : hl ? 0.45 : 0} side={THREE.DoubleSide} />
}

const Box = ({ s, p, c, hl, r }: { s: V3; p: V3; c: string; hl: boolean; r?: V3 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s} /><Mat color={c} hl={hl} /></mesh>
)

/** Triangular truss leg members (schematic pattern). */
function legTruss(cx: number, cz: number): [V3, V3, number][] {
  const w = 12, h = w * Math.sqrt(3) / 2, bay = 8
  const ch: [number, number][] = [[cx, cz - (2 / 3) * h], [cx - w / 2, cz + h / 3], [cx + w / 2, cz + h / 3]]
  const out: [V3, V3, number][] = ch.map(([x, z]) => [[x, SEABED + 4, z], [x, LEG_TOP, z], 1.0])
  for (let y = SEABED + 4, k = 0; y + bay <= LEG_TOP; y += bay, k++) {
    for (let f = 0; f < 3; f++) {
      const [x1, z1] = ch[f], [x2, z2] = ch[(f + 1) % 3]
      out.push([[x1, y, z1], [x2, y, z2], 0.35])
      out.push(k % 2 ? [[x1, y, z1], [x2, y + bay, z2], 0.3] : [[x2, y, z2], [x1, y + bay, z1], 0.3])
    }
  }
  return out
}

/** Square lattice tower between two heights, tapering (derrick, schematic). */
function tower(cx: number, cz: number, y0: number, y1: number, w0: number, w1: number, bay: number): [V3, V3, number][] {
  const out: [V3, V3, number][] = []
  const at = (y: number) => { const t = (y - y0) / (y1 - y0), w = (w0 + (w1 - w0) * t) / 2; return [[cx - w, cz - w], [cx + w, cz - w], [cx + w, cz + w], [cx - w, cz + w]] as [number, number][] }
  const b = at(y0), t = at(y1)
  for (let i = 0; i < 4; i++) out.push([[b[i][0], y0, b[i][1]], [t[i][0], y1, t[i][1]], 0.5])
  for (let y = y0; y + bay <= y1 + 0.01; y += bay) {
    const lo = at(y), hi = at(y + bay)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      out.push([[hi[i][0], y + bay, hi[i][1]], [hi[j][0], y + bay, hi[j][1]], 0.25])
      out.push([[lo[i][0], y, lo[i][1]], [hi[j][0], y + bay, hi[j][1]], 0.2])
    }
  }
  return out
}

/** Flare boom: a three-chord lattice from the deck edge out over the sea. */
function boom(a: V3, b: V3, w: number, n: number): [V3, V3, number][] {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), side = new THREE.Vector3().crossVectors(d, UP).normalize().multiplyScalar(w / 2)
  const upv = new THREE.Vector3().crossVectors(side, d).normalize().multiplyScalar(w * 0.8)
  const chords = [side.clone(), side.clone().negate(), upv.clone()]
  const P = (t: number, o: THREE.Vector3): V3 => [a[0] + d.x * t + o.x, a[1] + d.y * t + o.y, a[2] + d.z * t + o.z]
  const out: [V3, V3, number][] = chords.map((o) => [P(0, o), P(1, o), 0.5])
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    const o1 = chords[c], o2 = chords[(c + 1) % 3]
    out.push([P(i / n, o1), P((i + 1) / n, o2), 0.22]); out.push([P(i / n, o1), P(i / n, o2), 0.22])
  }
  return out
}

function hullShape(): THREE.Shape {
  // Plan view in (x, -z), so extruding along +y after rotation keeps north up. Chamfered bow, schematic.
  const W = 88.8 / 2, D = 102.5 / 2, ch = 22, s = new THREE.Shape()
  s.moveTo(-W, -D); s.lineTo(W, -D); s.lineTo(W, D - ch); s.lineTo(W - ch, D); s.lineTo(-W + ch, D); s.lineTo(-W, D - ch); s.closePath()
  for (const [x, z] of LEGS) { const h = new THREE.Path(); h.absarc(x - HULL_C[0], -(z - HULL_C[1]), 9, 0, Math.PI * 2, false); s.holes.push(h) }
  return s
}

function PartBody({ id, hl, still }: { id: string; hl: boolean; still: boolean }) {
  const legs = useMemo(() => LEGS.flatMap(([x, z]) => legTruss(x, z)), [])
  const derrick = useMemo(() => tower(0, 0, RKB + 1, RKB + 62, 13, 4, 6.2), [])
  const flareBoom = useMemo(() => boom([42, 46, -2], [96, 78, 26], 4, 10), [])
  const hull = useMemo(hullShape, [])
  const flame = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => { if (flame.current && !still) { const t = clock.elapsedTime; flame.current.scale.set(1 + 0.08 * Math.sin(t * 9), 1 + 0.18 * Math.sin(t * 6.3) + 0.08 * Math.sin(t * 17), 1 + 0.08 * Math.cos(t * 11)) } })
  const S = '#7d858d', W = '#e8e4da', O = '#ff5600', Y = '#e0b43a', G = '#53606b'
  switch (id) {
    case 'legs': return <Members list={legs} color={Y} hl={hl} />
    case 'spudcans': return <>{LEGS.map(([x, z], k) => (
      <mesh key={k} position={[x, SEABED + 2.5, z]} castShadow><cylinderGeometry args={[5, 10, 5, 12]} /><Mat color={G} hl={hl} metal /></mesh>))}</>
    case 'jacks': return <>{LEGS.map(([x, z], k) => <Box key={k} s={[18, 14, 18]} p={[x, HULL_TOP + 7, z]} c={S} hl={hl} />)}</>
    case 'hull': return (
      <mesh position={[HULL_C[0], HULL_BOT, HULL_C[1]]} rotation-x={-Math.PI / 2} castShadow receiveShadow>
        <extrudeGeometry args={[hull, { depth: HULL_TOP - HULL_BOT, bevelEnabled: false }]} /><Mat color={W} hl={hl} />
      </mesh>)
    case 'process': return <>
      <Box s={[26, 10, 22]} p={[22, HULL_TOP + 5, -40]} c={'#c9c6be'} hl={hl} />
      <Box s={[20, 8, 18]} p={[24, HULL_TOP + 4, -66]} c={'#b9c2c9'} hl={hl} />
      <Box s={[22, 6, 14]} p={[-20, HULL_TOP + 3, -30]} c={'#c9c6be'} hl={hl} />
      <Box s={[60, 1.6, 3]} p={[0, HULL_TOP + 9, -52]} c={O} hl={hl} />
      {[[30, -28], [16, -28]].map(([x, z], k) => (
        <mesh key={k} position={[x, HULL_TOP + 4, z]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[2.6, 2.6, 12, 14]} /><Mat color={W} hl={hl} metal /></mesh>))}
    </>
    case 'cantilever': return <>
      <Box s={[6, 9, 58]} p={[-12, RKB - 5.4, -8]} c={S} hl={hl} />
      <Box s={[6, 9, 58]} p={[12, RKB - 5.4, -8]} c={S} hl={hl} />
      <Box s={[30, 2, 20]} p={[0, RKB - 1.5, 4]} c={G} hl={hl} />
    </>
    case 'floor': return <>
      <Box s={[20, 1.2, 20]} p={[0, RKB - 0.6, 0]} c={O} hl={hl} />
      <Box s={[10, 5, 8]} p={[8, RKB + 2.5, 8]} c={W} hl={hl} />
    </>
    case 'derrick': return <>
      <Members list={derrick} color={W} hl={hl} />
      <Box s={[5, 4, 5]} p={[0, RKB + 64, 0]} c={O} hl={hl} />
    </>
    case 'quarters': return <>
      <Box s={[34, 16, 24]} p={[-22, HULL_TOP + 8, -80]} c={W} hl={hl} />
      <Box s={[34.4, 1.2, 24.4]} p={[-22, HULL_TOP + 5, -80]} c={'#3b5b78'} hl={hl} />
      <Box s={[34.4, 1.2, 24.4]} p={[-22, HULL_TOP + 10, -80]} c={'#3b5b78'} hl={hl} />
      <Box s={[12, 5, 10]} p={[-30, HULL_TOP + 18.5, -76]} c={S} hl={hl} />
    </>
    case 'helideck': return <>
      <mesh position={[-22, HULL_TOP + 21, -96]} castShadow receiveShadow><cylinderGeometry args={[13, 13, 0.8, 8]} /><Mat color={'#2f3f38'} hl={hl} /></mesh>
      <mesh position={[-22, HULL_TOP + 21.45, -96]} rotation-x={-Math.PI / 2}><ringGeometry args={[8.5, 9.5, 32]} /><Mat color={Y} hl={hl} /></mesh>
      <Box s={[1.2, 0.1, 7]} p={[-24.5, HULL_TOP + 21.45, -96]} c={W} hl={hl} />
      <Box s={[1.2, 0.1, 7]} p={[-19.5, HULL_TOP + 21.45, -96]} c={W} hl={hl} />
      <Box s={[5, 0.1, 1.2]} p={[-22, HULL_TOP + 21.45, -96]} c={W} hl={hl} />
      {[-8, 8].map((dx, k) => <Box key={k} s={[1, 8, 1]} p={[-22 + dx, HULL_TOP + 16.5, -90]} c={S} hl={hl} r={[0.5, 0, 0]} />)}
    </>
    case 'cranes': return <>{([[42, -62, 0.9], [-42, -40, -2.3]] as [number, number, number][]).map(([x, z, yaw], k) => (
      <group key={k} position={[x, HULL_TOP, z]} rotation-y={yaw}>
        <mesh position={[0, 7, 0]} castShadow><cylinderGeometry args={[2.2, 2.6, 14, 12]} /><Mat color={O} hl={hl} metal /></mesh>
        <Box s={[5, 4, 5]} p={[0, 16, 0]} c={W} hl={hl} />
        <Box s={[2, 2, 38]} p={[0, 16 + 19 * Math.sin(0.55), 19 * Math.cos(0.55)]} c={O} hl={hl} r={[-0.55, 0, 0]} />
      </group>))}</>
    case 'flare': return <>
      <Members list={flareBoom} color={W} hl={hl} />
      <mesh ref={flame} position={[96, 84, 26]} userData={{ keep: true }}><coneGeometry args={[2.6, 12, 10, 1, true]} /><Mat color={'#ffb347'} hl={false} emissive={'#ff7a1a'} /></mesh>
    </>
    case 'boats': return <>{[-56, -68].map((z, k) => (
      <mesh key={k} position={[-48, HULL_TOP - 3, z]} rotation-x={Math.PI / 2} castShadow><capsuleGeometry args={[2.2, 6.5, 4, 10]} /><Mat color={O} hl={hl} /></mesh>))}</>
  }
  return null
}

function Part({ part, amount, hl, still, onPick }: { part: RigPart; amount: number; hl: boolean; still: boolean; onPick: (e: ThreeEvent<MouseEvent>) => void }) {
  const o = part.offset
  return (
    <group position={[o[0] * amount, o[1] * amount, o[2] * amount]} onClick={onPick}>
      <MergeStatic hl={hl}><PartBody id={part.id} hl={hl} still={still} /></MergeStatic>
    </group>
  )
}

export function Rig({ exploded, focus, still, onSelect, onPart, amountOut }: {
  exploded: boolean; focus: string | null; still: boolean; onSelect: (id: string) => void; onPart: (id: string) => void; amountOut?: { current: number }
}): ReactNode {
  const [amount, setAmount] = useState(exploded ? 1 : 0)
  const cur = useRef(amount)
  const { invalidate } = useThree()
  useEffect(() => { if (still) { cur.current = exploded ? 1 : 0; setAmount(cur.current); invalidate() } }, [exploded, still, invalidate])
  useFrame((_, dt) => {
    if (still) return
    const target = exploded ? 1 : 0, d = target - cur.current
    if (Math.abs(d) < 0.001) { if (cur.current !== target) { cur.current = target; setAmount(target) } return }
    cur.current += d * Math.min(1, dt * 3.2); setAmount(cur.current)
  })
  if (amountOut) amountOut.current = amount
  return (
    <group>
      {RIG_PARTS.map((p) => (
        <Part key={p.id} part={p} amount={amount} hl={focus === p.id} still={still}
          onPick={(e) => { e.stopPropagation(); if (exploded) onPart(p.id); else onSelect('rig') }} />
      ))}
    </group>
  )
}
