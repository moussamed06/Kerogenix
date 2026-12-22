// The whole route: sky, light, the parcel and the X-ray view. Stops 1 to 3 are in early.ts, stops 4 to 9 in late.ts.
// Materials registered as shells turn to dim glass in the X-ray view; everything else stays lit.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Early } from './early'
import { Late } from './late'
import { PARCEL, type V3 } from './route'

const SKY = 0xe9e3d6, ZENITH = 0x86aec0, NIGHT = 0x0b1a21
const SUN = new THREE.Vector3(-62, 74, 70)

export class World {
  scene = new THREE.Scene()
  shells: THREE.MeshStandardMaterial[] = []
  parcel = new THREE.Group()
  early: Early; late: Late; private x = 0; private sky!: THREE.ShaderMaterial; private hemi!: THREE.HemisphereLight

  constructor() {
    this.scene.fog = new THREE.Fog(SKY, 55, 560)
    this.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { lo: { value: new THREE.Color(SKY) }, hi: { value: new THREE.Color(ZENITH) } }, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `uniform vec3 lo,hi; varying vec3 d; void main(){ float h=normalize(d).y; gl_FragColor=vec4(mix(lo,hi,pow(clamp(h,0.,1.),.55)),1.);
#include <colorspace_fragment>
}` })
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), this.sky); dome.frustumCulled = false; dome.renderOrder = -1; this.scene.add(dome)
    this.hemi = new THREE.HemisphereLight(0xe6eef2, 0xb09a78, 1.05); this.scene.add(this.hemi)
    const sun = new THREE.DirectionalLight(0xffe9cc, 3.4); sun.position.set(-40, 60, 50); this.scene.add(sun, sun.target); this.sun = sun
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.far = 260; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03
    const shell = (m: THREE.MeshStandardMaterial) => { this.shells.push(m); return m }; this.early = new Early(shell); this.late = new Late(shell, this.early); this.scene.add(this.early.root, this.late.root); this.oil()
    const pts = PARCEL.filter((k) => k.u > 2.3 && k.u < 8.456).map((k) => new THREE.Vector3(...k.v)), path = new THREE.CurvePath<THREE.Vector3>(); for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(pts[i - 1]) > 0.001) path.add(new THREE.LineCurve3(pts[i - 1], pts[i])); const parts = path.curves.map((c) => new THREE.TubeGeometry(c as THREE.LineCurve3, 1, c.getPoint(0).x > 231.2 ? 0.008 : c.getPoint(0).y < -10 ? 0.02 : 0.035, 6)); this.late.line.geometry = mergeGeometries(parts)
  }
  sun: THREE.DirectionalLight

  private oil() {
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshBasicMaterial({ color: 0xff7a24, depthTest: false, fog: false, toneMapped: false })), c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!, grad = g.createRadialGradient(64, 64, 8, 64, 64, 64); grad.addColorStop(0, 'rgba(255,122,36,.85)'); grad.addColorStop(0.35, 'rgba(255,122,36,.32)'); grad.addColorStop(1, 'rgba(255,122,36,0)'); g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, fog: false, toneMapped: false })); halo.scale.setScalar(6); core.renderOrder = 10; halo.renderOrder = 9; this.parcel.add(core, halo); this.scene.add(this.parcel)
  }

  /** Put every moving thing where the story has it at u. t is a clock for small motions (0 when motion is reduced). */
  update(u: number, t: number, camera: THREE.Camera, p: V3, look: THREE.Vector3) {
    this.early.update(u, t)
    this.late.update(u, t, this.x)
    this.parcel.position.set(...p); const d = camera.position.distanceTo(this.parcel.position); this.parcel.scale.setScalar(Math.max(u > 8 ? 0.012 : 0.02, d * 0.0085)); this.parcel.visible = u < 8.6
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
