import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { cropToBlock, exaggerate, gridMesh, type Grid, type Pick, type SceneData } from '../data/scene'
import type { Labelled } from '../data/meta'
import { BLOCK_CENTRE, BLOCK_D, BLOCK_W, CLIP_PLANES } from './Block'
import { MergeStatic } from './merge'

type Sel = (id: string) => void
/** Frees GPU buffers of a memoised geometry when it is replaced (e.g. a new vertical exaggeration) or unmounted. */
export function useDisposable<T extends { dispose(): void }>(o: T): T { useEffect(() => () => o.dispose(), [o]); return o }

const pick = (id: string, onSelect: Sel) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(id) }

export interface Palette { ink: string; blue: string; paleBlue: string; orange: string; sea: string; sand: string; steel: string; hull: string }

/** Sea surface: gentle procedural waves (atmosphere only). Static when motion is reduced. */
export function Ocean({ palette, still, onSelect, segments = 160 }: { palette: Palette; still: boolean; onSelect: Sel; segments?: number }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(palette.sea) } },
    vertexShader: `uniform float uTime; varying vec3 vW; varying vec3 vN;
      float h(vec2 p){ return sin(p.x*0.012+uTime*0.6)*0.9 + sin(p.y*0.017-uTime*0.45)*0.7 + sin((p.x+p.y)*0.006+uTime*0.3)*1.2; }
      void main(){ vec3 p = position; p.z += h(p.xy);
        float e = 2.0; vec3 dx = vec3(e, 0.0, h(p.xy+vec2(e,0.0))-h(p.xy)); vec3 dy = vec3(0.0, e, h(p.xy+vec2(0.0,e))-h(p.xy));
        vN = normalize(mat3(modelMatrix) * normalize(cross(dx, dy)));
        vec4 w = modelMatrix * vec4(p,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uColor; varying vec3 vW; varying vec3 vN;
      void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 v = normalize(cameraPosition - vW);
        float f = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        vec3 sun = normalize(vec3(0.5, 0.8, 0.35)); float sp = pow(max(dot(reflect(-sun, n), v), 0.0), 120.0);
        vec3 col = mix(uColor*0.75, vec3(0.62,0.72,0.86), f*0.8) + sp*0.9;
        gl_FragColor = vec4(col, 0.5 + f*0.4); }`,
  }), [palette.sea])
  useFrame((_, dt) => { if (!still) mat.uniforms.uTime.value += dt })
  return (
    <mesh rotation-x={-Math.PI / 2} position={[BLOCK_CENTRE.x, 0, BLOCK_CENTRE.z]} material={mat} onClick={pick('ocean', onSelect)} renderOrder={4}>
      <planeGeometry args={[BLOCK_W, BLOCK_D, segments, segments]} />
    </mesh>
  )
}

export function GridSurface({ grid: lg, ve, colorA, colorB, colorM, id, onSelect, wire, hidden = false }: {
  grid: Labelled<Grid>; ve: number; colorA: string; colorB: string; colorM?: string; id: string; onSelect: Sel; wire?: boolean; hidden?: boolean
}) {
  const grid = lg.value
  const geom = useDisposable(useMemo(() => {
    const { positions, indices, ys } = gridMesh(grid, ve)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setIndex(new THREE.BufferAttribute(cropToBlock(positions, indices), 1))
    let lo = Infinity, hi = -Infinity
    grid.nodes.forEach((row) => row.forEach((p) => { if (p) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]) } }))
    const a = new THREE.Color(colorA), b = new THREE.Color(colorB), m = colorM ? new THREE.Color(colorM) : null, c = new THREE.Color()
    const cols = new Float32Array(ys.length * 3)
    ys.forEach((y, k) => {
      const t = hi > lo ? (y - lo) / (hi - lo) : 0 // depth colour ramp: deep (a) to shallow (b), through m if given
      if (m) { if (t < 0.5) c.lerpColors(a, m, t * 2); else c.lerpColors(m, b, t * 2 - 1) } else c.lerpColors(a, b, t)
      cols.set([c.r, c.g, c.b], k * 3)
    })
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3))
    g.computeVertexNormals()
    return g
  }, [grid, ve, colorA, colorB, colorM]))
  const wireGeom = useDisposable(useMemo(() => new THREE.WireframeGeometry(geom), [geom]))
  return (
    <group>
      <mesh geometry={geom} visible={!hidden} onClick={pick(id, onSelect)}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.8} metalness={0} clippingPlanes={CLIP_PLANES} envMapIntensity={0.3} />
      </mesh>
      {wire && (
        <lineSegments geometry={wireGeom} visible={!hidden} onClick={pick(id, onSelect)}>
          <lineBasicMaterial color={'#000000'} transparent opacity={0.14} clippingPlanes={CLIP_PLANES} />
        </lineSegments>
      )}
    </group>
  )
}

export function Seabed({ grid, palette, onSelect, wire = true }: { grid: Labelled<Grid>; palette: Palette; onSelect: Sel; wire?: boolean }) {
  // Seabed relief is never exaggerated (it is the exaggeration reference).
  return <GridSurface grid={grid} ve={1} colorA={palette.sand} colorB={palette.sand} id="seabed" onSelect={onSelect} wire={wire} />
}

/** `covered`: a layer is drawn on the surface (thickness map), so the depth-coloured surface is hidden to avoid two surfaces fighting for the same pixels. */
export function TopHugin({ grid, ve, palette, onSelect, wire = true, covered = false }: { grid: Labelled<Grid>; ve: number; palette: Palette; onSelect: Sel; wire?: boolean; covered?: boolean }) {
  return <GridSurface grid={grid} ve={ve} colorA={'#1b2a7a'} colorM={'#2b8f8c'} colorB={'#e2892c'} id="surface" onSelect={onSelect} wire={wire} hidden={covered} />
}

export function Well({ well, ve, palette, onSelect }: { well: Labelled<SceneData['well']>; ve: number; palette: Palette; onSelect: Sel }) {
  const geom = useDisposable(useMemo(() => {
    const pts = well.value.points.map((p) => new THREE.Vector3(p[0], exaggerate(p[1], ve), p[2]))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    return new THREE.TubeGeometry(curve, Math.min(600, pts.length * 3), 4, 10, false)
  }, [well, ve]))
  return (
    <mesh geometry={geom} onClick={pick('well', onSelect)}>
      <meshStandardMaterial color={palette.ink} roughness={0.5} />
    </mesh>
  )
}

export function Picks({ picks, ve, palette, onSelect }: { picks: Labelled<Pick[]>; ve: number; palette: Palette; onSelect: Sel }) {
  return (
    <group onClick={pick('picks', onSelect)}>
      {picks.value.map((p) => (
        <mesh key={p.surface + p.md_rkb_m} position={[p.x, exaggerate(p.y, ve), p.z]}>
          <boxGeometry args={[16, 3, 16]} />
          <meshBasicMaterial color={p.surface.startsWith('Hugin') ? palette.orange : palette.blue} />
        </mesh>
      ))}
    </group>
  )
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, key: string) => (
  <mesh key={key} position={[x, y, z]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
)

/** Storage vessel: length 269 m and beam 46 m cited; hull form, draft, superstructure and position schematic. */
export function Vessel({ onSelect }: { onSelect: Sel }) {
  const shape = useMemo(() => {
    const s = new THREE.Shape(), L = 269, B = 46
    s.moveTo(-L / 2 + 6, -B / 2); s.lineTo(L / 2 - 48, -B / 2); s.bezierCurveTo(L / 2 - 10, -B / 2, L / 2, -8, L / 2, 0)
    s.bezierCurveTo(L / 2, 8, L / 2 - 10, B / 2, L / 2 - 48, B / 2); s.lineTo(-L / 2 + 6, B / 2); s.quadraticCurveTo(-L / 2, B / 2, -L / 2, B / 2 - 8)
    s.lineTo(-L / 2, -B / 2 + 8); s.quadraticCurveTo(-L / 2, -B / 2, -L / 2 + 6, -B / 2)
    return s
  }, [])
  const W = '#ece8df', R = '#7a2e22', D = '#5b6168', O = '#ff5600'
  return (
    <group position={[-640, 0, -620]} rotation-y={0.5} onClick={pick('vessel', onSelect)}>
      <MergeStatic roughness={0.75}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -14, 0]} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: 14, bevelEnabled: false }]} /><meshStandardMaterial color={R} roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} castShadow receiveShadow>
        <extrudeGeometry args={[shape, { depth: 12, bevelEnabled: false }]} /><meshStandardMaterial color={'#2d3a46'} roughness={0.7} />
      </mesh>
      {box(250, 0.6, 44, 4, 12.3, 0, '#8a7f6e', 'deck')}
      {box(26, 8, 40, -112, 16, 0, W, 'h1')}{box(22, 7, 36, -112, 23.5, 0, W, 'h2')}
      {box(18, 6, 46, -110, 30, 0, W, 'bridge')}{box(18.4, 1.4, 46.4, -110, 31, 0, '#3b5b78', 'win')}
      <mesh position={[-124, 31, 0]} castShadow><cylinderGeometry args={[3.2, 3.8, 12, 12]} /><meshStandardMaterial color={D} /></mesh>
      {box(4, 1.2, 4, -124, 37.6, 0, O, 'funnel')}
      {box(200, 1.4, 1.4, 10, 14, 6, D, 'pipe1')}{box(200, 1.4, 1.4, 10, 14, -6, D, 'pipe2')}
      {box(6, 4, 30, 0, 15, 0, D, 'manifold')}
      {box(20, 4, 40, 120, 14.5, 0, W, 'fc')}
      <mesh position={[96, 22, 0]} castShadow><cylinderGeometry args={[0.8, 0.8, 18, 8]} /><meshStandardMaterial color={W} /></mesh>
      </MergeStatic>
    </group>
  )
}
