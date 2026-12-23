// The whole route: sky, light, the parcel and the X-ray view. Stops 1 to 3 are in early.ts, stops 4 to 9 in late.ts.
// Materials registered as shells turn to dim glass in the X-ray view; everything else stays lit.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Early } from './early'
import { Driller } from './driller'
import { BOTTOM as KICK_DEPTH, KICK_U, type Kick } from './kick'
import { Voyage } from './voyage'
import { Late } from './late'
import { Branch } from './branch'
import type { V3 } from './route'
import { DIESEL, GAS, JET, OIL, WATER, type Route } from './routes'

const SKY = 0xe9e3d6, ZENITH = 0x86aec0, NIGHT = 0x0b1a21
const SUN = new THREE.Vector3(-62, 74, 70)

export class World {
  scene = new THREE.Scene()
  shells: THREE.MeshStandardMaterial[] = []
  parcel = new THREE.Group()
  early: Early; late: Late; branch: Branch; driller: Driller; voyage: Voyage; private x = 0; private sky!: THREE.ShaderMaterial; private hemi!: THREE.HemisphereLight

  constructor() {
    this.scene.fog = new THREE.Fog(SKY, 55, 560)
    this.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { lo: { value: new THREE.Color(SKY) }, hi: { value: new THREE.Color(ZENITH) } }, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `uniform vec3 lo,hi; varying vec3 d; void main(){ float h=normalize(d).y; gl_FragColor=vec4(mix(lo,hi,pow(clamp(h,0.,1.),.55)),1.);
#include <colorspace_fragment>
}` })
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), this.sky); dome.frustumCulled = false; dome.renderOrder = -1; this.scene.add(dome)
    this.hemi = new THREE.HemisphereLight(0xe6eef2, 0xb09a78, 1.05); this.scene.add(this.hemi)
    const sun = new THREE.DirectionalLight(0xffe9cc, 3.4); sun.position.set(-40, 60, 50); this.scene.add(sun, sun.target); this.sun = sun
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.far = 260; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03
    const shell = (m: THREE.MeshStandardMaterial) => { this.shells.push(m); return m }; this.early = new Early(shell); this.late = new Late(shell, this.early); this.branch = new Branch(this.late); this.driller = new Driller(this.early); this.scene.add(this.driller.root); this.voyage = new Voyage(this.late); this.scene.add(this.voyage.root); this.scene.add(this.early.root, this.late.root, this.branch.root); this.light()
    this.late.line.geometry = way(OIL, 2.3, 8.456, (p) => (p.x > 231.2 ? 0.008 : p.y < -10 ? 0.02 : 0.035)); this.branch.line(GAS, way(GAS, 0.6, 7.6, (p) => (p.x < -123 ? 0.006 : 0.035))); this.branch.line(WATER, way(WATER, 0.4, 3, (p) => (p.y < -10 ? 0.02 : 0.03))); this.voyage.line(JET, way(JET, 0, 4.6, () => 0.03)); this.voyage.line(DIESEL, way(DIESEL, 0, 3.46, () => 0.03))
  }
  sun: THREE.DirectionalLight
  private core!: THREE.MeshBasicMaterial; private glow!: THREE.SpriteMaterial; private lit = 0

  private light() {
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), (this.core = new THREE.MeshBasicMaterial({ depthTest: false, fog: false, toneMapped: false }))), c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!, grad = g.createRadialGradient(64, 64, 8, 64, 64, 64); grad.addColorStop(0, 'rgba(255,255,255,.85)'); grad.addColorStop(0.35, 'rgba(255,255,255,.32)'); grad.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
    const halo = new THREE.Sprite((this.glow = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, fog: false, toneMapped: false }))); halo.scale.setScalar(6); core.renderOrder = 10; halo.renderOrder = 9; this.parcel.add(core, halo); this.scene.add(this.parcel)
  }

  /** Put every moving thing where the story has it at u. t is a clock for small motions (0 when motion is reduced). */
  update(r: Route, u: number, t: number, camera: THREE.Camera, p: V3, look: THREE.Vector3, kick: Kick | null = null) {
    const w = kick ? KICK_U : r.world(u); this.early.kick = kick; this.driller.update(kick, KICK_DEPTH, t); this.early.update(w, t); this.late.update(w, t, this.x); this.branch.update(r, u, t, this.x); this.voyage.update(r, u, t, this.x); if (r.id !== 'oil') this.late.line.visible = false
    if (this.lit !== r.colour) { this.lit = r.colour; this.core.color.set(r.colour); this.glow.color.set(r.colour) }
    this.parcel.position.set(...p); const d = camera.position.distanceTo(this.parcel.position); this.parcel.scale.setScalar(Math.max(r.size(u), d * 0.0085)); this.parcel.visible = u < r.ends && !kick
    // the shadow map covers what the camera looks at, in steps, so close views get fine shadows
    const far = camera.position.distanceTo(look), half = Math.pow(1.4, Math.ceil(Math.log(Math.max(6, Math.min(70, far * 0.85))) / Math.log(1.4))), c = this.sun.shadow.camera, q = (v: number) => Math.round(v / (half / 8)) * (half / 8)
    if (c.right !== half) { c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); this.sun.shadow.normalBias = half * 0.0011 }
    this.sun.target.position.set(q(look.x), q(look.y), q(Math.min(0, look.z) - Math.min(4, half * 0.2))); this.sun.position.copy(this.sun.target.position).add(SUN)
  }
  /** 0 normal, 1 X-ray: shells become dim glass and the air turns dark. */
  xray(k: number) {
    this.x = k
    for (const m of this.shells) { m.transparent = k > 0.01; m.opacity = 1 - 0.86 * k; m.depthWrite = k < 0.5 }
    const n = new THREE.Color(NIGHT); this.sky.uniforms.lo.value.set(SKY).lerp(n, k); this.sky.uniforms.hi.value.set(ZENITH).lerp(n, k); (this.scene.fog as THREE.Fog).color.copy(this.sky.uniforms.lo.value)
  }
}
/** A route as a chain of thin tubes, for the X-ray view. */
function way(r: Route, from: number, to: number, size: (p: THREE.Vector3) => number): THREE.BufferGeometry { const pts = r.parcel.filter((k) => k.u > from && k.u < to).map((k) => new THREE.Vector3(...k.v)), parts: THREE.BufferGeometry[] = []; for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > 0.001) parts.push(new THREE.TubeGeometry(new THREE.LineCurve3(pts[i - 1], pts[i]) as unknown as THREE.Curve<THREE.Vector3>, 1, size(pts[i - 1]), 6)); return mergeGeometries(parts) }
