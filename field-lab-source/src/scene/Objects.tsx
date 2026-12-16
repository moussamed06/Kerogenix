import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { exaggerate, gridMesh, type Grid, type Pick, type SceneData } from '../data/scene'

type Sel = (id: string) => void
const pick = (id: string, onSelect: Sel) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(id) }

export interface Palette { ink: string; blue: string; paleBlue: string; orange: string; sea: string; sand: string; steel: string; hull: string }

/** Sea surface: gentle procedural waves (atmosphere only). Static when motion is reduced. */
export function Ocean({ palette, still, onSelect, segments = 160 }: { palette: Palette; still: boolean; onSelect: Sel; segments?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(palette.sea) } },
    vertexShader: `uniform float uTime; varying float vH;
      void main(){ vec3 p = position;
        float h = sin(p.x*0.012+uTime*0.6)*0.9 + sin(p.y*0.017-uTime*0.45)*0.7 + sin((p.x+p.y)*0.006+uTime*0.3)*1.2;
        p.z += h; vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
    fragmentShader: `uniform vec3 uColor; varying float vH;
      void main(){ gl_FragColor = vec4(uColor * (0.9 + vH*0.05), 0.78); }`,
  }), [palette.sea])
  useFrame((_, dt) => { if (!still) mat.uniforms.uTime.value += dt })
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat} onClick={pick('ocean', onSelect)} renderOrder={2}>
      <planeGeometry args={[24000, 24000, segments, segments]} />
    </mesh>
  )
}

export function GridSurface({ grid, ve, colorA, colorB, id, onSelect, wire }: {
  grid: Grid; ve: number; colorA: string; colorB: string; id: string; onSelect: Sel; wire?: boolean
}) {
  const geom = useMemo(() => {
    const { positions, indices, ys } = gridMesh(grid, ve)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setIndex(new THREE.BufferAttribute(indices, 1))
    let lo = Infinity, hi = -Infinity
    grid.nodes.forEach((row) => row.forEach((p) => { if (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]) } }))
    const a = new THREE.Color(colorA), b = new THREE.Color(colorB), c = new THREE.Color()
    const cols = new Float32Array(ys.length * 3)
    ys.forEach((y, k) => { c.lerpColors(a, b, hi > lo ? (y - lo) / (hi - lo) : 0); cols.set([c.r, c.g, c.b], k * 3) })
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3))
    g.computeVertexNormals()
    return g
  }, [grid, ve, colorA, colorB])
  return (
    <group>
      <mesh geometry={geom} onClick={pick(id, onSelect)}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.9} metalness={0} />
      </mesh>
      {wire && (
        <lineSegments onClick={pick(id, onSelect)}>
          <wireframeGeometry args={[geom]} />
          <lineBasicMaterial color={colorA} transparent opacity={0.12} />
        </lineSegments>
      )}
    </group>
  )
}

export function Seabed({ data, palette, onSelect, wire = true }: { data: SceneData; palette: Palette; onSelect: Sel; wire?: boolean }) {
  // Seabed relief is never exaggerated (it is the exaggeration reference).
  return <GridSurface grid={data.seabed} ve={1} colorA={palette.sand} colorB={palette.sand} id="seabed" onSelect={onSelect} wire={wire} />
}

export function TopHugin({ data, ve, palette, onSelect, wire = true }: { data: SceneData; ve: number; palette: Palette; onSelect: Sel; wire?: boolean }) {
  return <GridSurface grid={data.surface} ve={ve} colorA={palette.blue} colorB={palette.paleBlue} id="surface" onSelect={onSelect} wire={wire} />
}

export function Well({ data, ve, palette, onSelect }: { data: SceneData; ve: number; palette: Palette; onSelect: Sel }) {
  const geom = useMemo(() => {
    const pts = data.well.points.map((p) => new THREE.Vector3(p[0], exaggerate(p[1], ve), p[2]))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    return new THREE.TubeGeometry(curve, Math.min(600, pts.length * 3), 4, 10, false)
  }, [data, ve])
  return (
    <mesh geometry={geom} onClick={pick('well', onSelect)}>
      <meshStandardMaterial color={palette.ink} roughness={0.5} />
    </mesh>
  )
}

export function Picks({ picks, ve, palette, onSelect }: { picks: Pick[]; ve: number; palette: Palette; onSelect: Sel }) {
  return (
    <group onClick={pick('picks', onSelect)}>
      {picks.map((p) => (
        <mesh key={p.surface + p.md_rkb_m} position={[p.x, exaggerate(p.y, ve), p.z]}>
          <boxGeometry args={[16, 3, 16]} />
          <meshBasicMaterial color={p.surface.startsWith('Hugin') ? palette.orange : palette.blue} />
        </mesh>
      ))}
    </group>
  )
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, key: string) => (
  <mesh key={key} position={[x, y, z]}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
)

/**
 * Jack-up rig, CJ70-X150 class. Cited: three legs about 70 m apart, legs over 200 m long, hull about
 * 88.8 x 102.5 m, drill floor 54.9 m above MSL. Everything else is illustrative.
 */
export function Rig({ palette, onSelect }: { palette: Palette; onSelect: Sel }) {
  const side = 70, rIn = side / Math.sqrt(3)
  const hullC: [number, number] = [0, -45] // hull centre north of the wells; cantilever reaches over the template
  const legs = [0, 1, 2].map((k) => {
    const a = (k * 2 * Math.PI) / 3 + Math.PI / 2
    return [hullC[0] + rIn * Math.cos(a), hullC[1] - rIn * Math.sin(a)] as [number, number]
  })
  const legLen = 206, legBottom = -91, hullBottom = 32, hullTop = 44
  return (
    <group onClick={pick('rig', onSelect)}>
      {legs.map(([x, z], k) => box(9, legLen, 9, x, legBottom + legLen / 2, z, palette.steel, 'leg' + k))}
      {legs.map(([x, z], k) => box(18, 4, 18, x, legBottom + 2, z, palette.steel, 'can' + k))}
      {box(88.8, hullTop - hullBottom, 102.5, hullC[0], (hullTop + hullBottom) / 2, hullC[1], palette.hull, 'hull')}
      {box(30, 8, 55, 0, 50.9, -5, palette.steel, 'cantilever')}
      {box(14, 2, 14, 0, 54.9, 0, palette.orange, 'floor')}
      <mesh position={[0, 54.9 + 30, 0]}><coneGeometry args={[9, 60, 4]} /><meshStandardMaterial color={palette.steel} wireframe /></mesh>
      {box(30, 14, 22, hullC[0] - 22, hullTop + 7, hullC[1] - 30, palette.hull, 'quarters')}
    </group>
  )
}

/** Storage vessel: length 269 m and beam 46 m cited; form, draft and position illustrative. */
export function Vessel({ palette, onSelect }: { palette: Palette; onSelect: Sel }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape(), L = 269, B = 46
    s.moveTo(-L / 2, -B / 2); s.lineTo(L / 2 - 40, -B / 2); s.quadraticCurveTo(L / 2, 0, L / 2 - 40, B / 2)
    s.lineTo(-L / 2, B / 2); s.lineTo(-L / 2, -B / 2)
    return s
  }, [])
  return (
    <group position={[-650, 0, -1500]} rotation-y={0.5} onClick={pick('vessel', onSelect)}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -14, 0]}>
        <extrudeGeometry args={[shape, { depth: 26, bevelEnabled: false }]} />
        <meshStandardMaterial color={palette.hull} roughness={0.8} />
      </mesh>
      {box(26, 22, 40, -115, 23, 0, palette.steel, 'house')}
    </group>
  )
}
