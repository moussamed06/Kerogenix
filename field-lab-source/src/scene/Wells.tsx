// G5: the other six wells, the perforations, the schematic pipes above the seabed and the flow markers.
// Paths and perforations are data. The pipes above the seabed, the line to the storage vessel and the moving markers are illustrative:
// the markers show only which wells flow in the chosen month and which way; their speed, size and spacing carry no data.
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { drawn, wellInterval, wellState, type FieldDoc, type FieldWell, type WellId, type WellState } from '../data/field'
import { shotsBy, type CompletionWell } from '../data/completion'
import type { Labelled } from '../data/meta'
import { exaggerate, type XYZ } from '../data/scene'
import { useDisposable } from './Objects'

const SEABED = -91, DECK = 48
/** Schematic oil line from the rig to the storage vessel (route and equipment not known: assumption A12). */
export const STORAGE_LINE: XYZ[] = [[24, 34, -92], [24, -84, -100], [-590, -84, -590], [-640, -10, -620]]
export const COLOURS = { producer: '#ff6a3d', injector: '#5aa9ff', shut: '#8d939e', selected: '#ffffff', perforation: '#ffd24a', closed: '#7d6a2c' } as const

const vecs = (p: ArrayLike<number>[], ve: number) => p.map((q) => new THREE.Vector3(q[0], exaggerate(q[1], ve), q[2]))
const tube = (p: THREE.Vector3[], r: number, per: number, radial = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, false, 'centripetal'), Math.max(2, Math.min(260, Math.round(p.length * per))), r, radial, false)

function WellTube({ well, ve, colour, onSelect }: { well: FieldWell; ve: number; colour: string; onSelect: (id: WellId) => void }) {
  const geom = useDisposable(useMemo(() => tube(vecs(well.points, ve), 4, 2, 8), [well, ve]))
  return <mesh geometry={geom} onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(well.id) }}><meshStandardMaterial color={colour} roughness={0.5} /></mesh>
}

/** Path of the flow markers of one well: from the shallowest open perforation (or the top reservoir pick) up to 150 m below the seabed; reversed for an injector. */
export function flowPath(w: FieldWell, ve: number, inject: boolean, tops: number[]): THREE.Vector3[] {
  const picks = w.picks.filter((p) => p.surface === 'top' && !p.qlf).map((p) => p.md_rkb_m)
  const end = tops.length ? Math.min(...tops) : picks.length ? Math.min(...picks) : w.points[w.points.length - 1][3]
  const p = vecs(w.points.filter((q) => q[3] <= end && q[1] < SEABED - 150), ve)
  return inject ? p : p.reverse()
}

interface Lane { curve: THREE.CurvePath<THREE.Vector3>; n: number; size: number; speed: number; colour: THREE.Color }
const chain = (p: THREE.Vector3[]) => { const c = new THREE.CurvePath<THREE.Vector3>(); for (let i = 1; i < p.length; i++) if (p[i].distanceToSquared(p[i - 1]) > 1e-6) c.add(new THREE.LineCurve3(p[i - 1], p[i])); return c }
const UP = new THREE.Vector3(0, 1, 0)

/** Cones pointing the way the fluid goes. With reduced motion they stand still. */
function Flow({ lanes, still }: { lanes: Lane[]; still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null), t = useRef(0), placed = useRef<Lane[] | null>(null)
  const count = lanes.reduce((s, l) => s + l.n, 0)
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), d: new THREE.Vector3(), s: new THREE.Vector3() }), [])
  useFrame((_, dt) => {
    const mesh = ref.current; if (!mesh || (still && placed.current === lanes)) return
    if (!still) t.current += Math.min(dt, 0.1)
    let k = 0
    for (const l of lanes) for (let i = 0; i < l.n; i++) {
      const u = still ? (i + 0.5) / l.n : (i / l.n + t.current * l.speed) % 1
      l.curve.getPointAt(u, tmp.p); l.curve.getTangentAt(Math.min(u, 0.9999), tmp.d); tmp.q.setFromUnitVectors(UP, tmp.d.normalize())
      mesh.setMatrixAt(k, tmp.m.compose(tmp.p, tmp.q, tmp.s.setScalar(l.size)))
      if (placed.current !== lanes) mesh.setColorAt(k, l.colour)
      k++
    }
    mesh.instanceMatrix.needsUpdate = true
    if (placed.current !== lanes && mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    placed.current = lanes
  })
  if (!count) return null
  return <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]} frustumCulled={false}><coneGeometry args={[0.55, 1.7, 8]} /><meshBasicMaterial /></instancedMesh>
}

/** Colour of a well in a month: selected, producing, injecting or shut in. */
export const wellColour = (s: WellState, selected: boolean) => (selected ? COLOURS.selected : s === 'producing' ? COLOURS.producer : s === 'injecting' ? COLOURS.injector : COLOURS.shut)

export function FieldWells({ field, completion, month, ve, selected, still, flow, onSelect }: { field: Labelled<FieldDoc>; completion: CompletionWell[] | null; month: number; ve: number; selected: WellId | null; still: boolean; flow: boolean; onSelect: (id: WellId) => void }) {
  const f = field.value
  const shown = useMemo(() => f.wells.map((w) => ({ w, s: wellState(f, w, month) })).filter((x) => drawn(x.s)), [f, month])
  const key = shown.map((x) => x.w.id + x.s).join()
  const shots = useMemo(() => shown.flatMap(({ w }) => { const c = completion?.find((x) => x.id === w.id); return c ? shotsBy(c, f.months[month]).map((s) => ({ ...s, w })) : [] }), [shown, completion, f, month])
  const shotKey = shots.map((s) => `${s.w.id}${s.top}${s.open}`).join() // most months change nothing: the tubes are rebuilt only when an interval is shot or shut off
  const shotTubes = (open: boolean) => {
    const g = shots.filter((s) => s.open === open).map((s) => wellInterval(s.w, s.top, s.base)).filter((p) => p.length > 1).map((p) => tube(vecs(p, ve), open ? 11 : 9, 1))
    return g.length ? mergeGeometries(g) : new THREE.BufferGeometry()
  }
  const perf = useDisposable(useMemo(() => shotTubes(true), [shotKey, ve])) // eslint-disable-line react-hooks/exhaustive-deps
  const perfOff = useDisposable(useMemo(() => shotTubes(false), [shotKey, ve])) // eslint-disable-line react-hooks/exhaustive-deps
  const picks = useDisposable(useMemo(() => { // F-12 has its own picks, with more formations
    const g = shown.filter((x) => x.w.id !== 'F-12').flatMap(({ w }) => w.picks.filter((p) => !p.qlf).map((p) => { const b = new THREE.BoxGeometry(16, 3, 16); b.translate(p.x, exaggerate(p.y, ve), p.z); return b }))
    return g.length ? mergeGeometries(g) : new THREE.BufferGeometry()
  }, [key, ve])) // eslint-disable-line react-hooks/exhaustive-deps
  const pipes = useDisposable(useMemo(() => mergeGeometries([
    ...shown.map(({ w }) => { const g = new THREE.CylinderGeometry(0.5, 0.5, DECK - SEABED, 8); g.translate(w.points[0][0], (DECK + SEABED) / 2, w.points[0][2]); return g }),
    ...STORAGE_LINE.slice(1).map((q, i) => { const a = new THREE.Vector3(...STORAGE_LINE[i]), b = new THREE.Vector3(...q), g = new THREE.CylinderGeometry(1.2, 1.2, a.distanceTo(b), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, b.clone().sub(a).normalize())); const c = a.add(b).multiplyScalar(0.5); g.translate(c.x, c.y, c.z); return g }),
  ]), [key])) // eslint-disable-line react-hooks/exhaustive-deps
  const lanes = useMemo<Lane[]>(() => {
    const l = shown.filter((x) => x.s === 'producing' || x.s === 'injecting').map(({ w, s }) => ({ curve: chain(flowPath(w, ve, s === 'injecting', shots.filter((x) => x.w === w && x.open).map((x) => x.top))), n: 14, size: 17, speed: 0.05, colour: new THREE.Color(s === 'injecting' ? COLOURS.injector : COLOURS.producer) }))
    if (shown.some((x) => x.s === 'producing')) l.push({ curve: chain(STORAGE_LINE.map((q) => new THREE.Vector3(...q))), n: 16, size: 6, speed: 0.05, colour: new THREE.Color(COLOURS.producer) })
    return l
  }, [key, ve, shotKey]) // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    {shown.filter(({ w }) => w.id !== 'F-12').map(({ w, s }) => <WellTube key={w.id} well={w} ve={ve} onSelect={onSelect}
      colour={wellColour(s, w.id === selected)} />)}
    <mesh geometry={picks}><meshBasicMaterial color="#ff5600" /></mesh>
    <mesh geometry={perf}><meshStandardMaterial color={COLOURS.perforation} roughness={0.6} /></mesh>
    <mesh geometry={perfOff}><meshStandardMaterial color={COLOURS.closed} roughness={0.8} /></mesh>
    <mesh geometry={pipes}><meshStandardMaterial color="#c9ced8" roughness={0.6} /></mesh>
    {flow && <Flow lanes={lanes} still={still} />}
  </>
}
