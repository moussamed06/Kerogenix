// What the kick scene adds to the rig: the preventer cut open, the level in the mud tanks, the gas on its way out and the mud that is thrown up.
import * as THREE from 'three'
import { Batch, halfTube, rng, shade } from './kit'
import { BUBBLES, type Early } from './early'
import type { Kick } from './kick'

const H = Math.PI / 2, BORE = 0.27, PIPE = 0.12
export class Driller {
  root = new THREE.Group()
  private rubber!: THREE.Mesh; private rams: THREE.Group[] = []; private level!: THREE.Mesh; private spray!: THREE.InstancedMesh; private specks!: THREE.InstancedMesh; private seeds: number[][] = []; private way!: THREE.CurvePath<THREE.Vector3>
  private U = { uM: { value: 0 }, uGas: { value: new THREE.Vector4() }, uD: { value: new THREE.Vector2() }, uTop: { value: 0 }, uUp: { value: 0 } }

  constructor(e: Early) {
    const { red, dark, zinc, blue, pipe, rubber } = e.m, cut = new THREE.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 0.85 }), b = new Batch(), W = (r: number, h: number, y: number, m: THREE.Material) => { b.put(halfTube(BORE, r, h, 36), m, [0, y, 0]); for (const s of [-1, 1]) b.box(cut, r - BORE, h, 0.012, [s * (r + BORE) / 2, y - h / 2, 0.004]) }
    // spool, two rams, spool, annular body, bell nipple: everything cut along the page
    W(0.34, 0.12, 0.42, zinc); W(0.44, 0.09, 0.76, zinc); W(0.46, 0.08, 1.15, zinc); W(0.46, 0.08, 1.62, zinc)
    for (const y of [0.55, 0.96]) { for (const s of [-1, 1]) { b.box(red, 0.46, 0.28, 0.42, [s * 0.52, y, -0.24]); b.box(cut, 0.46, 0.05, 0.012, [s * 0.52, y + 0.115, -0.02]); b.box(cut, 0.46, 0.05, 0.012, [s * 0.52, y - 0.115, -0.02]); b.cyl(red, 0.13, 0.5, [s * 0.98, y, -0.16], [0, 0, H], 20); b.cyl(dark, 0.15, 0.07, [s * 1.24, y, -0.16], [0, 0, H], 20) } b.box(red, 0.6, 0.28, 0.16, [0, y, -0.4]) }
    b.put(halfTube(0.47, 0.56, 0.36, 40), red, [0, 1.52, 0]); for (const s of [-1, 1]) b.box(cut, 0.09, 0.36, 0.012, [s * 0.515, 1.34, 0.004])
    b.put(halfTube(BORE, 0.33, 0.62, 30), dark, [0, 2.22, 0])
    b.pipe(blue, [[0.42, 0.76, -0.1], [1.35, 0.76, -0.1], [1.7, 0.76, -1], [1.7, 0.76, -2.9], [3.3, 0.76, -3.6]], 0.055, 0.2); b.cyl(blue, 0.34, 1.5, [3.6, 0.95, -3.8], undefined, 26); b.box(red, 0.24, 0.3, 0.26, [1.35, 0.76, -0.1]); b.cyl(zinc, 0.03, 0.3, [1.35, 1.02, -0.1]); b.put(new THREE.TorusGeometry(0.13, 0.018, 8, 22).rotateX(H), red, [1.35, 1.18, -0.1])
    b.pipe(pipe, [[-0.42, 0.76, -0.1], [-1.35, 0.76, -0.1], [-1.7, 0.76, -1], [-1.7, 0.4, -3]], 0.05, 0.2); b.flush(this.root)
    this.way = new THREE.CurvePath(); const P = [[0.2, 0.76, 0.03], [0.6, 0.76, 0.03], [1.35, 0.76, 0.06], [1.7, 0.76, -0.9], [1.7, 0.76, -2.8]].map((p) => new THREE.Vector3(...(p as [number, number, number]))); for (let i = 1; i < P.length; i++) this.way.add(new THREE.LineCurve3(P[i - 1], P[i]))
    // the rubber ring that closes, and the ram blocks that stand by
    this.rubber = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: 0x6b7a80, roughness: 0.9, side: THREE.DoubleSide })); this.root.add(this.rubber)
    for (const s of [-1, 1]) for (const y of [0.55, 0.96]) { const g = new THREE.Group(), r = new Batch(); r.box(zinc, 0.34, 0.16, 0.2, [s * 0.47, y, -0.1]); r.box(rubber, 0.05, 0.12, 0.2, [s * 0.295, y, -0.1]); r.flush(g); this.root.add(g); this.rams.push(g) }
    // mud in the bore of the stack
    const bore = shade(new THREE.MeshStandardMaterial({ roughness: 0.55 }), this.U, `uniform float uM,uTop,uUp; uniform vec4 uGas; uniform vec2 uD;${BUBBLES}`, ` if(abs(P.x)<${PIPE}||P.y>uTop) discard; vec3 c=vec3(.115,.092,.066)*(.8+.5*fbm(vec3(P.x*8.,P.y*4.-uM*1.5,1.))); if(uUp>.98) c=HEAVY; c=gassy(c,vec2(P.x,P.y-.02)); diffuseColor.rgb=c;`)
    this.root.add(Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(BORE * 2, 2.2), bore), { name: 'bore' })); this.root.getObjectByName('bore')!.position.set(0, 1.1, -0.012)
    // a glass strip in the front of the first two mud tanks shows how high the mud stands
    const g = new Batch(); for (const x of [-5.4, -8.4]) { g.box(dark, 0.62, 1.06, 0.03, [x, 0.66, -2.53]); for (let i = 0; i <= 8; i++) g.box(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), i % 4 ? 0.1 : 0.18, 0.018, 0.02, [x + 0.21 - (i % 4 ? 0 : 0.04), 0.2 + i * 0.115, -2.49]) } g.flush(this.root)
    const lv = new Batch(); for (const x of [-5.4, -8.4]) lv.box(new THREE.MeshStandardMaterial({ color: 0x9a7a55, roughness: 0.5 }), 0.36, 1, 0.03, [x - 0.08, 0.5, -2.505]); const G = new THREE.Group(); lv.flush(G, false); this.level = G as unknown as THREE.Mesh; this.level.position.y = 0.17; this.root.add(G)
    // mud thrown over the rig floor, and gas in the choke line
    const r = rng(31); for (let i = 0; i < 260; i++) this.seeds.push([r(), r(), r(), r()])
    this.spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 6), new THREE.MeshStandardMaterial({ color: 0x6d5338, roughness: 0.5 }), 260); this.spray.frustumCulled = false; this.root.add(this.spray)
    this.specks = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffcf7a, toneMapped: false, depthTest: false }), 40); this.specks.frustumCulled = false; this.specks.renderOrder = 8; this.root.add(this.specks)
    this.root.visible = false
  }
  private shut = -1
  update(k: Kick | null, D: number, t: number) {
    this.root.visible = Boolean(k); if (!k) return
    this.U.uM.value = k.mud; this.U.uGas.value.set(k.top, k.foot, 0.1, 0.7); this.U.uD.value.set(D, 0); this.U.uUp.value = k.up; this.U.uTop.value = k.closed > 0.5 ? 1.2 : 1.66
    if (this.shut !== k.closed) { // the ring bulges inward until it holds the pipe
      this.shut = k.closed; const a = BORE - (BORE - PIPE) * k.closed, pts = [[0.46, -0.17], [0.3, -0.17], [a, -0.08], [a, 0.08], [0.3, 0.17], [0.46, 0.17]].map((p) => new THREE.Vector2(p[0], p[1])), s = new THREE.Shape(pts), l = new THREE.LatheGeometry([...pts, pts[0]], 28, H, Math.PI)
      const faces = [1, -1].map((m) => { const g = new THREE.ShapeGeometry(m > 0 ? s : new THREE.Shape(pts.map((p) => new THREE.Vector2(-p.x, p.y)).reverse())); g.translate(0, 0, 0.005); return g.toNonIndexed() }), all = [l.toNonIndexed(), ...faces], g = new THREE.BufferGeometry()
      for (const n of ['position', 'normal']) g.setAttribute(n, new THREE.Float32BufferAttribute(all.flatMap((q) => [...(q.attributes[n].array as Float32Array)]), 3)); this.rubber.geometry.dispose(); this.rubber.geometry = g; this.rubber.position.set(0, 1.34, 0)
    }
    this.level.scale.y = 0.42 + 0.5 * k.gain
    const M = new THREE.Matrix4(), blow = k.phase === 'blowout' ? Math.min(1, k.t / 1.2) : 0; this.spray.visible = blow > 0
    if (blow) { this.seeds.forEach(([a, b, c, d], i) => { const f = (a + t * (0.55 + 0.25 * b)) % 1, h = 2.25 + blow * (1.5 + 3.4 * c) * 4 * f * (1 - f) * (f < 0.5 ? 1 : 1), out = f * (0.35 + 1.3 * d), q = b * 6.283, s = 0.022 + 0.045 * d * d; this.spray.setMatrixAt(i, M.makeScale(s, s * 1.5, s).setPosition(Math.cos(q) * out, Math.max(2.32, h), Math.sin(q) * out)) }); this.spray.instanceMatrix.needsUpdate = true }
    const out = k.phase === 'kill' && k.top < 0.5; this.specks.visible = out
    if (out) { for (let i = 0; i < 40; i++) { const f = (i / 40 + t * 0.16) % 1, p = this.way.getPoint(f), s = 0.022 + 0.014 * this.seeds[i][0]; this.specks.setMatrixAt(i, M.makeScale(s, s, s).setPosition(p.x, p.y + 0.03 * (this.seeds[i][1] - 0.5), p.z)) } this.specks.instanceMatrix.needsUpdate = true }
  }
}
