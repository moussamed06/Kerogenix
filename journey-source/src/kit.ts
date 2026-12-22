// Shared tools for the detailed scenes: surface shaders, merged geometry and sectioned pipe.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { V3 } from './route'

type Uniforms = Record<string, THREE.IUniform>
const NOISE = `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return .5*vn(p)+.25*vn(p*2.03+7.1)+.125*vn(p*4.1+3.7)+.0625*vn(p*8.3+1.9)+.03; }
`
/** Adds colour, relief and roughness computed from the place in the world (or, for things that move, in the object) to a standard material. The body may change diffuseColor, `hgt` and `rgh`. */
export function shade<M extends THREE.MeshStandardMaterial>(m: M, uniforms: Uniforms, head: string, body: string, local = false): M {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=' + (local ? 'wq.xyz;' : '(modelMatrix*wq).xyz;'))
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;${NOISE}${head}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat hgt=0.,rgh=1.; vec3 P=vWP;\n${body}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*rgh,.04,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(hgt)*r1+dFdy(hgt)*r2); normal=normalize(abs(dt)*normal-gr); }')
  }
  m.customProgramCacheKey = () => head + body + local
  return m
}

/** Collects many small static parts and merges them into one mesh per material. */
export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>()
  put(g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const k = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(k.attributes)) if (a !== 'position' && a !== 'normal') k.deleteAttribute(a)
    k.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)))
    const l = this.parts.get(m); if (l) l.push(k); else this.parts.set(m, [k]); return this
  }
  box(m: THREE.Material, w: number, h: number, d: number, p: V3, rot?: V3) { return this.put(new THREE.BoxGeometry(w, h, d), m, p, rot) }
  /** Upright cylinder; r may be a pair [top, bottom]. */
  cyl(m: THREE.Material, r: number | [number, number], h: number, p: V3, rot?: V3, n = 24) { const [a, b] = typeof r === 'number' ? [r, r] : r; return this.put(new THREE.CylinderGeometry(a, b, h, n), m, p, rot) }
  rod(m: THREE.Material, a: V3, b: V3, r: number, n = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, l, n, 1, n < 7)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize())); return this.put(g, m, A.add(B).multiplyScalar(0.5).toArray() as V3)
  }
  /** Bent pipe with rounded corners. */
  pipe(m: THREE.Material, pts: V3[], r: number, bend = r * 3, n = 14) {
    const path = new THREE.CurvePath<THREE.Vector3>(), v = pts.map((p) => new THREE.Vector3(...p)); let from = v[0]
    for (let i = 1; i < v.length - 1; i++) { const k = Math.min(bend, v[i].distanceTo(v[i - 1]) * 0.45, v[i].distanceTo(v[i + 1]) * 0.45), a = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(k)), b = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(k)); path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, v[i], b)); from = b }
    path.add(new THREE.LineCurve3(from, v[v.length - 1]))
    for (const c of path.curves) this.put(new THREE.TubeGeometry(c as THREE.Curve<THREE.Vector3>, c instanceof THREE.LineCurve3 ? 1 : 7, r, n), m)
    return this
  }
  /** Flange: a disc with bolts, axis along `axis`. */
  flange(m: THREE.Material, bolts: THREE.Material, r: number, h: number, p: V3, axis: 'y' | 'x' | 'z' = 'y') {
    const rot: V3 = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]; this.cyl(m, r, h, p, rot, 28)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, c = Math.cos(a) * r * 0.82, s = Math.sin(a) * r * 0.82, q: V3 = axis === 'y' ? [p[0] + c, p[1], p[2] + s] : axis === 'x' ? [p[0], p[1] + c, p[2] + s] : [p[0] + c, p[1] + s, p[2]]; this.cyl(bolts, r * 0.09, h * 1.7, q, rot, 6) }
    return this
  }
  /** Back half of a closed vessel, cut along the page through its axis. The cut wall shows as a band in `cut`. Upright, or lying along x. */
  vessel(m: THREE.Material, cut: THREE.Material, r: number, L: number, t: number, head: number, p: V3, lying = false) {
    const side = (q: number, hl: number, hd: number) => { const o: THREE.Vector2[] = [], n = 9; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; o.push(new THREE.Vector2(q * Math.sin(a), -hl - hd * Math.cos(a))) } return [...o, ...o.map((v) => new THREE.Vector2(v.x, -v.y)).reverse()] }
    const out = side(r, L / 2, Math.max(head, 0.001)), inn = side(r - t, L / 2 - (head ? 0 : t), Math.max(head - t, 0.001)), rot: V3 = lying ? [0, 0, -Math.PI / 2] : [0, 0, 0]
    this.put(new THREE.LatheGeometry(out, 30, Math.PI / 2, Math.PI), m, p, rot); this.put(new THREE.LatheGeometry([...inn].reverse(), 30, Math.PI / 2, Math.PI), m, p, rot)
    const loop = (l: THREE.Vector2[]) => [...l, ...l.slice(1, -1).map((v) => new THREE.Vector2(-v.x, v.y)).reverse()], s = new THREE.Shape(loop(out)); s.holes.push(new THREE.Path(loop(inn))); return this.put(new THREE.ShapeGeometry(s), cut, p, rot)
  }
  flush(to: THREE.Object3D, shadow = true) { for (const [m, l] of this.parts) { const o = new THREE.Mesh(mergeGeometries(l), m); o.castShadow = shadow; o.receiveShadow = true; to.add(o) } this.parts.clear() }
}

/** The back half of a pipe, cut along the page: its wall shows as two bands on the cut face. Runs from y = 0 down to -h. */
export function halfTube(ri: number, ro: number, h: number, n = 28): THREE.BufferGeometry {
  const s = new THREE.Shape(), a = Math.PI, b = Math.PI * 2
  s.absarc(0, 0, ro, a, b, false); if (ri > 0) s.absarc(0, 0, ri, b, a, true); s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }).rotateX(Math.PI / 2)
}
export const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
