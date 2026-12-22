// Blockout of the whole route: shapes, places, proportions and flat colours. Materials, light and detail come in stage 2.
// Every mesh has a role. 'shell' turns to dim glass in the X-ray view; 'inside' stays lit.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { arch, clamp01, CREST, PORE, RES_THICK, SHIP_A, shipX, smooth, truckX, carDx, TRUCK_A, CAR_X, type V3 } from './route'

type Role = 'shell' | 'inside'
// Desert coast: pale sand, dusty rock, muted blue-green sea, painted steel. Bright orange belongs to the followed oil alone.
const G = { ground: 0xa58c6e, rock1: 0xb8a58a, cap: 0x5f6b72, res: 0xdcc08a, src: 0x39343a, base: 0x8d8072, sea: 0x4f8f96, land: 0xe0d2b4, sand: 0xcbb994, steel: 0xe4e8ea, mid: 0x93a4ae, dark: 0x43525c, road: 0x53585c, blue: 0x4a7488, hull: 0x34495a, red: 0x93504a, brick: 0xb7a48f, water: 0x5fa3bd, crude: 0x4a3426, fuel: 0xc0a468 }
const SKY = 0xd3dee0
/** Gas, kerosene, diesel, residue: one amber-to-dark-brown scale (the brief), so height in the column reads as weight. */
const STREAMS = [0xe8c98c, 0xb98a4a, 0x7d5630, 0x35231a]
const V = (p: V3) => new THREE.Vector3(...p)

export class World {
  scene = new THREE.Scene()
  shells: THREE.MeshStandardMaterial[] = []
  parcel = new THREE.Group()
  private rig = new THREE.Group(); private string = new THREE.Group(); private hole!: THREE.Mesh; private casing!: THREE.Mesh; private cement!: THREE.Mesh; private tubing!: THREE.Mesh; private tree = new THREE.Group()
  private perfs = new THREE.Group(); private mud!: THREE.InstancedMesh; private ship = new THREE.Group(); private truck = new THREE.Group(); private car = new THREE.Group(); private piston = new THREE.Group(); private flash!: THREE.Mesh; private rod!: THREE.Mesh
  private cuts: { m: THREE.Mesh; path: V3[] }[] = []
  private mats = new Map<string, THREE.MeshStandardMaterial>()
  private at: THREE.Object3D = this.scene

  private mat(c: number, role: Role, both = false) {
    const k = `${c}${role}${both}`; let m = this.mats.get(k)
    if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: both ? THREE.DoubleSide : THREE.FrontSide }); this.mats.set(k, m); if (role === 'shell') this.shells.push(m) }
    return m
  }
  private add(g: THREE.BufferGeometry, c: number, role: Role, p: V3 = [0, 0, 0], both = false) { const m = new THREE.Mesh(g, this.mat(c, role, both)); m.position.set(...p); m.castShadow = m.receiveShadow = true; this.at.add(m); return m }
  private box(w: number, h: number, d: number, p: V3, c = G.steel, role: Role = 'shell') { return this.add(new THREE.BoxGeometry(w, h, d), c, role, p) }
  private cyl(r: number, h: number, p: V3, c = G.steel, role: Role = 'shell', n = 28) { return this.add(new THREE.CylinderGeometry(r, r, h, n), c, role, p) }
  /** Upright vessel with the side toward the reader cut away. */
  private open(r: number, h: number, p: V3, c = G.steel) { const g = new THREE.CylinderGeometry(r, r, h, 36, 1, true, Math.PI * 0.36, Math.PI * 1.28); return this.add(g, c, 'shell', p, true) }
  private pipe(pts: V3[], r = 0.13, c = G.mid, role: Role = 'shell') {
    const g: THREE.BufferGeometry[] = []
    for (let i = 1; i < pts.length; i++) { const a = V(pts[i - 1]), b = V(pts[i]), l = a.distanceTo(b), k = new THREE.CylinderGeometry(r, r, l, 12); k.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); k.translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); g.push(k, new THREE.SphereGeometry(r, 10, 8).translate(...pts[i]) as THREE.BufferGeometry) }
    return this.add(mergeGeometries(g), c, role)
  }
  private group(g: THREE.Group, f: () => void) { const was = this.at; was.add(g); this.at = g; f(); this.at = was }

  constructor() {
    this.scene.background = new THREE.Color(SKY); this.scene.fog = new THREE.Fog(SKY, 60, 520)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8a84, 1.5))
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-40, 60, 50); this.scene.add(sun, sun.target); this.sun = sun
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const s = sun.shadow.camera; s.left = -45; s.right = 45; s.top = 45; s.bottom = -45; s.far = 220; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05
    this.ground(); this.well(); this.separator(); this.transport(); this.refinery(); this.conversion(); this.distribution(); this.theCar(); this.oil()
  }
  sun: THREE.DirectionalLight

  /** The sliced ground: strips between two depth curves, with the cut face at z = 0. */
  private slab(x0: number, x1: number, top: (x: number) => number, bottom: (x: number) => number, depth: number, c: number) {
    const s = new THREE.Shape(), n = 90; s.moveTo(x0, bottom(x0)); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; s.lineTo(x, top(x)) } for (let i = n; i >= 0; i--) { const x = x0 + ((x1 - x0) * i) / n; s.lineTo(x, bottom(x)) }
    return this.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth), c, 'shell')
  }
  private ground() {
    const X0 = -45, X1 = 290, D = 34, land = (x: number) => (x < 78 ? 0 : x < 86 ? -((x - 78) / 8) * 6 : x < 128 ? -6 : x < 134 ? -6 + ((x - 128) / 6) * 6 : 0)
    const cap = (x: number) => arch(x, CREST + 2.6), res = (x: number) => arch(x, CREST), low = (x: number) => arch(x, CREST - RES_THICK)
    const skin = (x: number) => land(x) - 0.45
    this.slab(X0, X1, skin, () => -12, D, G.ground); this.slab(X0, 78, land, skin, D, G.land); this.slab(78, 134, land, skin, D, G.sand); this.slab(134, X1, land, skin, D, G.land); this.slab(X0, X1, () => -12, cap, D, G.rock1); this.slab(X0, X1, cap, res, D, G.cap); this.slab(X0, X1, res, low, D, G.res); this.slab(X0, X1, low, (x) => arch(x, CREST - 7.6), D, G.base); this.slab(X0, X1, (x) => arch(x, CREST - 7.6), () => -36, D, G.src)
    const sea = new THREE.Mesh(new THREE.BoxGeometry(55.2, 5.7, D - 0.1).translate(105.9, -3.15, -D / 2), new THREE.MeshStandardMaterial({ color: G.sea, roughness: 0.4, transparent: true, opacity: 0.62, depthWrite: false })); this.scene.add(sea)
    // the pores: a close-packed patch of sand grains on the cut face, seen only when the camera is near
    const r = 0.19, list: V3[] = []; let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
    for (let k = 0; k < 3; k++) for (let j = -5; j <= 5; j++) for (let i = -9; i <= 9; i++) { const p: V3 = [PORE[0] + i * r * 2.06 + (j & 1 ? r : 0) + rnd() * 0.05, PORE[1] + j * r * 1.8 + rnd() * 0.05, 0.08 + k * r * 1.5]; if (Math.hypot(p[0] - PORE[0], p[1] - PORE[1]) > 0.2 || k === 0) { if (Math.abs(p[0]) > 0.62) list.push(p) } }
    const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(r, 2), this.mat(0xe3cfa0, 'shell'), list.length), m = new THREE.Matrix4(); list.forEach((p, i) => grains.setMatrixAt(i, m.makeScale(0.9 + rnd() * 0.24, 0.9 + rnd() * 0.24, 0.9).setPosition(...p))); grains.receiveShadow = true; this.scene.add(grains)
  }
  private well() {
    const deep = 24.6, z = 0.42
    this.hole = this.cyl(0.46, 1, [0, 0, 0.1], G.dark, 'inside'); this.cement = this.open(0.43, 1, [0, 0, z], G.mid); this.casing = this.open(0.33, 1, [0, 0, z], G.steel); this.tubing = this.open(0.14, deep, [0, -deep / 2 + 0.6, z], G.steel)
    this.group(this.rig, () => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.pipe([[sx * 1.7, 1.6, z + sz * 1.7], [sx * 0.45, 12, z + sz * 0.45]], 0.1, G.blue)
      for (const y of [4, 6.4, 8.8]) { const w = 1.7 - ((y - 1.6) / 10.4) * 1.25; this.pipe([[-w, y, z + w], [w, y, z + w], [w, y, z - w], [-w, y, z - w], [-w, y, z + w]], 0.06, G.blue) }
      this.box(5.4, 0.35, 4.4, [0, 1.45, z - 0.4]); this.box(1.1, 0.4, 1.1, [0, 12.1, z], G.dark); for (const sx of [-2.3, 2.3]) for (const sz of [-1.9, 1]) this.box(0.3, 1.3, 0.3, [sx, 0.65, z - 0.2 + sz], G.dark)
      this.box(3, 1.4, 1.8, [-6, 0.7, -2.6], G.brick); this.box(2.4, 1, 1.4, [-9.4, 0.5, -2.6], G.blue); this.pipe([[-4.6, 0.8, -2.6], [-2.6, 1.2, -1.4], [-0.6, 3.4, z], [-0.1, 5, z]], 0.09)
    })
    this.group(this.string, () => { this.cyl(0.1, 34, [0, 17.4, 0], G.steel, 'inside', 14); this.cyl(0.2, 0.9, [0, 0.75, 0], G.mid, 'inside', 14); const b = this.add(new THREE.ConeGeometry(0.4, 0.55, 9).rotateX(Math.PI), G.dark, 'inside', [0, 0.1, 0]); b.name = 'bit' })
    this.string.position.z = z
    this.mud = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 5), new THREE.MeshStandardMaterial({ color: 0x8fd6ff, roughness: 0.8 }), 160); this.mud.frustumCulled = false; this.scene.add(this.mud)
    this.group(this.tree, () => { this.cyl(0.42, 0.5, [0, 0.25, z], G.dark); this.cyl(0.2, 1.7, [0, 1.2, z]); this.box(0.5, 0.42, 0.5, [0, 0.75, z], G.red); this.box(0.5, 0.42, 0.5, [0, 1.3, z], G.red); this.box(0.44, 0.36, 0.44, [0, 1.95, z], G.red); this.pipe([[0, 1.3, z], [0.9, 1.3, 0.3], [2.2, 0.45, -0.6], [12.6, 0.45, -2.6], [12.6, 2.9, -2.6], [14.2, 2.9, -2.6]], 0.13); for (const y of [0.75, 1.3]) this.add(new THREE.TorusGeometry(0.2, 0.04, 8, 20), G.dark, 'shell', [0, y, z + 0.36]) })
    this.group(this.perfs, () => { for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const m = this.add(new THREE.ConeGeometry(0.07, 0.6, 8).rotateZ((s * Math.PI) / 2), 0x3c3b3a, 'inside', [s * 0.6, -22.4 - i * 0.4, z]); m.castShadow = false } })
  }
  private separator() {
    const [x0, x1, y, z, r] = [14.2, 21.4, 2.1, -2.6, 1.25], L = x1 - x0
    this.add(new THREE.CylinderGeometry(r, r, L, 40, 1, true, Math.PI * 0.33, Math.PI * 1.34).rotateZ(Math.PI / 2), G.steel, 'shell', [(x0 + x1) / 2, y, z], true)
    for (const x of [x0, x1]) this.add(new THREE.SphereGeometry(r, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1).rotateZ(x === x0 ? Math.PI / 2 : -Math.PI / 2), G.steel, 'shell', [x, y, z], true)
    /** Liquid between two heights inside a lying cylinder. */
    const layer = (a: number, b: number, h0: number, h1: number, c: number) => { const s = new THREE.Shape(), w = (h: number) => Math.sqrt(Math.max(0, (r - 0.05) ** 2 - h * h)), n = 14; for (let i = 0; i <= n; i++) { const h = h0 + ((h1 - h0) * i) / n; if (i) s.lineTo(-w(h), h); else s.moveTo(-w(h), h) } for (let i = n; i >= 0; i--) { const h = h0 + ((h1 - h0) * i) / n; s.lineTo(w(h), h) } this.add(new THREE.ExtrudeGeometry(s, { depth: b - a, bevelEnabled: false }).rotateY(Math.PI / 2), c, 'inside', [a, y, z]) }
    layer(x0, 19.4, -1.2, -0.25, G.water); layer(x0, 19.4, -0.25, 0.3, G.crude); layer(19.5, x1, -1.2, -0.35, G.crude)
    const weir = this.add(new THREE.CylinderGeometry(r - 0.06, r - 0.06, 0.1, 36, 1, false, 0, Math.PI * 2).rotateZ(Math.PI / 2), G.dark, 'inside', [19.45, y, z]); weir.geometry = weirShape(r - 0.06, 0.3); weir.position.set(19.4, y, z)
    this.box(0.12, 0.9, 1, [14.75, y + 0.65, z], G.dark, 'inside')
    this.pipe([[17.8, y + 1.2, z], [17.8, 4.6, z], [22.5, 4.6, -5], [22.5, 0.5, -9]], 0.11); this.pipe([[18.4, 0.9, z], [18.4, 0.4, z], [18.4, 0.4, -9]], 0.11); for (const x of [15.6, 20]) this.box(0.4, 1, 1.8, [x, 0.5, z], G.dark)
  }
  private tank(x: number, z: number, r: number, h: number, c = G.steel) { this.cyl(r, h, [x, h / 2, z], c, 'shell', 40); this.add(new THREE.ConeGeometry(r, r * 0.16, 40), G.mid, 'shell', [x, h + r * 0.08, z]) }
  private transport() {
    this.pipe([[20.6, 0.9, -2.6], [20.6, 0.45, -2.6], [39.4, 0.45, -2.6]], 0.17); this.pipe([[42.6, 0.45, -2.6], [60, 0.45, -2.6]], 0.17); for (let x = 24; x < 60; x += 3) if (Math.abs(x - 41) > 2) this.box(0.18, 0.35, 0.6, [x, 0.17, -2.6], G.dark)
    this.box(3.4, 0.2, 2.4, [41, 0.1, -2.6], G.mid); this.add(new THREE.CylinderGeometry(0.55, 0.55, 1, 24).rotateX(Math.PI / 2), G.blue, 'shell', [40.4, 0.7, -2.6]); this.add(new THREE.CylinderGeometry(0.42, 0.42, 1.5, 24).rotateZ(Math.PI / 2), G.steel, 'shell', [41.9, 0.7, -2.6]); this.box(3.4, 2.2, 2, [41, 1.1, -6], G.brick)
    for (const [x, z] of [[62.5, -4.6], [70, -4.6], [62.5, -11.5], [70, -11.5]] as const) this.tank(x, z, 2.7, 3.2)
    this.pipe([[64.5, 0.45, -2.6], [78, 0.45, -2.6], [83, 1, -3.2], [88.4, 1, -3.2]], 0.17); this.box(11, 0.3, 1.8, [83.6, 0.65, -3.2], G.mid); for (let x = 80; x < 90; x += 2.4) this.cyl(0.14, 7, [x, -2.8, -3.2], G.dark)
    this.box(8.5, 0.3, 1.8, [130, 0.65, -3.2], G.mid); for (let x = 127; x < 134; x += 2.4) this.cyl(0.14, 7, [x, -2.8, -3.2], G.dark); this.pipe([[126, 1, -3.2], [133, 1, -3.2], [136, 0.45, -2.6], [141, 0.45, -2.6]], 0.17)
    this.group(this.ship, () => {
      const s = new THREE.Shape(); s.moveTo(-10, -1.9); s.lineTo(9, -1.9); s.quadraticCurveTo(10.6, -1, 11.4, 1); s.lineTo(-10.6, 1); s.lineTo(-10, -1.9)
      const hull = this.add(new THREE.ExtrudeGeometry(s, { depth: 3.6, bevelEnabled: false }).translate(0, 0, -3.6), G.hull, 'shell', [0, 0, 0]); hull.scale.z = 1
      this.box(2.4, 2.8, 3, [-8.6, 2.4, -1.8]); this.box(0.7, 1.2, 0.7, [-9.4, 4.4, -1.8], G.red); this.pipe([[-7, 1.2, -1.8], [9, 1.2, -1.8]], 0.12); for (let i = 0; i < 5; i++) this.box(2.3, 0.18, 2.6, [-5.6 + i * 2.8, 1.08, -1.8], G.red)
    })
    this.ship.position.set(SHIP_A, 0, -3.8)
  }
  private refinery() {
    this.tank(138, -8, 2.7, 3.2)
    this.add(new THREE.CylinderGeometry(0.95, 0.95, 5, 36, 1, true, Math.PI * 0.33, Math.PI * 1.34).rotateZ(Math.PI / 2), G.steel, 'shell', [144.6, 1.7, -2.6], true); for (const x of [142.1, 147.1]) this.add(new THREE.SphereGeometry(0.95, 24, 12).scale(0.35, 1, 1), G.steel, 'shell', [x, 1.7, -2.6]); for (const y of [1.75, 2.0]) this.box(4, 0.05, 1.2, [144.6, y, -2.6], G.dark, 'inside'); this.box(4.6, 0.5, 1.2, [144.6, 1.1, -2.6], G.water, 'inside')
    this.pipe([[147.4, 0.9, -2.6], [150, 0.9, -2.6]], 0.15)
    // furnace: a box with its near wall away, a coil of pipe and burners below
    this.box(4, 4.6, 0.12, [152, 2.6, -4.2]); for (const x of [150, 154]) this.box(0.12, 4.6, 2.8, [x, 2.6, -2.8]); this.box(4.1, 0.12, 2.9, [152, 4.95, -2.8]); this.cyl(0.5, 4, [152, 7, -3], G.mid)
    const coil: V3[] = [[150, 1.4, -2.5]]; for (let i = 0; i < 5; i++) { const y = 1.4 + i * 0.5; coil.push(i % 2 ? [150.5, y, -2.5] : [153.5, y, -2.5]); if (i < 4) coil.push(i % 2 ? [150.5, y + 0.5, -2.5] : [153.5, y + 0.5, -2.5]) } this.pipe([...coil, [154, 3.4, -2.5]], 0.11, G.dark, 'inside'); for (let x = 150.8; x < 153.6; x += 0.8) this.add(new THREE.ConeGeometry(0.16, 0.5, 10), G.mid, 'inside', [x, 0.6, -2.9])
    this.pipe([[154, 3.4, -2.5], [156.5, 4.1, -2.5], [159.2, 4.1, -2.5]], 0.15)
    // the column in section: flash zone below, trays above
    const X = 160.6, Z = -2.8, R = 1.55, H = 15.6; this.open(R, H, [X, H / 2 + 0.5, Z]); this.add(new THREE.SphereGeometry(R, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), G.steel, 'shell', [X, H + 0.5, Z], true); this.cyl(R + 0.25, 0.5, [X, 0.25, Z], G.dark)
    for (let i = 0; i < 12; i++) { const y = 5.4 + i * 0.86; const g = new THREE.CircleGeometry(R - 0.08, 32, Math.PI * (i % 2 ? 0.1 : -0.1), Math.PI * 1.8); this.add(new THREE.ExtrudeGeometry(new THREE.Shape(circleCut(R - 0.08, i % 2 ? 1 : -1)), { depth: 0.07, bevelEnabled: false }).rotateX(-Math.PI / 2), G.mid, 'inside', [X, y, Z]); g.dispose() }
    const draws: [number, V3[]][] = [[STREAMS[0], [[X, 16.1, Z], [X, 17, Z], [165, 17, Z], [165, 15.8, -8], [165, 1, -12]]], [STREAMS[1], [[162, 10.4, Z], [164.4, 10.4, Z], [164.4, 10.4, -7], [164.4, 1, -12]]], [STREAMS[2], [[162, 7.6, Z], [164.4, 7.6, Z], [164.4, 7.6, -5.6], [166.8, 1, -12]]], [STREAMS[3], [[162, 1.3, Z], [165.5, 1.3, Z], [168, 1, -12]]]]
    const shades = STREAMS
    draws.forEach(([c, p], i) => { this.pipe(p, 0.12, c); const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), new THREE.MeshStandardMaterial({ color: shades[i], emissive: shades[i], emissiveIntensity: 0.5 })); this.scene.add(m); this.cuts.push({ m, path: [[160.7, 4.6, -2.4], [160.7, p[0][1], -2.4], ...p.slice(1)] }) })
    this.pipe([[162, 13.2, -2.5], [162.6, 13.2, -2.5], [165.5, 6, -2.5], [172, 5.4, -2.5]], 0.13); for (let i = 0; i < 4; i++) this.tank(161 + i * 5.4, -15, 2, 2.4)
  }
  private conversion() {
    this.open(0.85, 4.8, [172, 3.1, -2.6]); this.add(new THREE.SphereGeometry(0.85, 24, 12), G.steel, 'shell', [172, 5.5, -2.8]).scale.set(1, 0.45, 0.8); for (let i = 0; i < 3; i++) this.cyl(0.74, 0.9, [172, 1.9 + i * 1.2, -2.9], G.brick, 'inside'); this.cyl(1, 0.6, [172, 0.3, -2.6], G.dark)
    this.pipe([[172, 1, -2.5], [173.6, 1, -2.5], [173.6, 5, -2.5], [177, 5, -2.5]], 0.12)
    for (const x of [177, 179.4]) { this.open(0.7, 3.9, [x, 2.9, -2.6]); this.cyl(0.6, 2.6, [x, 2.9, -2.9], G.brick, 'inside'); this.cyl(0.85, 0.8, [x, 0.4, -2.6], G.dark) } this.pipe([[177, 1.2, -2.5], [178.2, 1.2, -2.5], [178.2, 5, -2.5], [179.4, 5, -2.5]], 0.12); this.box(2, 2.6, 1.8, [178.2, 1.3, -6], G.mid)
    this.pipe([[179.4, 1.2, -2.5], [181, 1.2, -2.5], [186.4, 2.6, -2.6]], 0.12); this.pipe([[182, 0.4, -8], [184, 3.4, -5], [187.4, 3.4, -3.4]], 0.1); this.pipe([[185, 0.4, -9], [188.4, 3.9, -5], [188.4, 3.9, -3.4]], 0.1)
    this.open(1.8, 3, [188.4, 1.6, -3]); this.cyl(1.7, 1.7, [188.4, 0.95, -3.1], G.fuel, 'inside', 40); this.pipe([[188.4, 0.9, -2.4], [190.6, 0.45, -2.6], [195, 0.45, -3]], 0.13)
  }
  private distribution() {
    for (const [x, z] of [[195.6, -5], [200.4, -6], [195.6, -10.5]] as const) this.tank(x, z, 1.9, 2.8)
    this.pipe([[195.6, 0.45, -3], [199.7, 0.45, -3], [199.9, 3.6, -3], [200.9, 3.6, -3], [200.9, 2.9, -3]], 0.1); this.box(3.6, 0.14, 2.6, [201, 4.1, -3]); for (const x of [199.5, 202.5]) this.cyl(0.08, 4, [x, 2, -4], G.dark)
    this.box(96, 0.06, 3.4, [244, 0.03, -3], G.road, 'shell'); for (let x = 200; x < 290; x += 3) this.box(1.2, 0.02, 0.1, [x, 0.075, -3], G.steel)
    this.group(this.truck, () => { this.add(new THREE.CylinderGeometry(0.62, 0.62, 4.2, 28).rotateZ(Math.PI / 2), G.steel, 'shell', [-0.6, 1.4, 0]); this.box(1.1, 1.5, 1.3, [2.4, 1.15, 0], G.blue); this.box(5.8, 0.16, 0.9, [0.1, 0.62, 0], G.dark); for (const x of [-2.2, -1.4, 1.2, 2.5]) for (const z of [-0.55, 0.55]) this.add(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 20).rotateX(Math.PI / 2), G.dark, 'shell', [x, 0.36, z]) })
    this.truck.position.set(TRUCK_A, 0, -3)
    this.add(new THREE.CylinderGeometry(0.85, 0.85, 4.6, 36, 1, true, Math.PI * 0.33, Math.PI * 1.34).rotateZ(Math.PI / 2), G.steel, 'inside', [225.6, -2.4, 0.1], true); this.box(4.4, 0.85, 0.9, [225.6, -2.75, 0], G.fuel, 'inside'); this.box(5.4, 2.6, 0.06, [225.6, -2.2, 0.0], G.dark, 'inside')
    this.pipe([[223.4, 0.1, -1.6], [224.6, -0.4, 0.1], [224.6, -2.6, 0.1]], 0.08, G.mid, 'inside'); this.pipe([[227.6, -2.7, 0.1], [227.7, -0.4, 0.1], [228.6, 0.1, -1.4], [228.6, 0.5, -1.4]], 0.07, G.mid, 'inside')
    this.box(0.6, 1.7, 0.5, [228.6, 0.9, -1.6], G.blue); this.box(8.4, 0.3, 4.4, [228.6, 3.9, -3]); for (const x of [225.4, 231.8]) this.cyl(0.12, 3.8, [x, 1.9, -4.8], G.dark); this.pipe([[228.6, 1.5, -1.4], [229.4, 1.2, -1.3], [230.4, 1.05, -1.75]], 0.045, G.dark); this.box(4.6, 2.6, 3, [226.6, 1.3, -9.4], G.brick)
  }
  private theCar() {
    this.group(this.car, () => {
      const s = new THREE.Shape(); s.moveTo(-2.35, 0.3); s.lineTo(2.3, 0.3); s.quadraticCurveTo(2.45, 0.75, 2.1, 0.86); s.lineTo(1.0, 1.02); s.quadraticCurveTo(0.4, 1.55, -0.2, 1.58); s.lineTo(-1.2, 1.56); s.quadraticCurveTo(-1.9, 1.4, -2.2, 1.02); s.quadraticCurveTo(-2.45, 0.8, -2.35, 0.3)
      this.add(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), G.blue, 'shell', [0, 0, -1.72]); const floor = this.box(4.5, 0.06, 1.7, [0, 0.3, -0.85], G.mid); floor.name = 'floor'
      this.pipe([[-2.3, 0.95, -1.6], [-1.2, 1.58, -1.6], [-0.2, 1.6, -1.6], [1, 1.02, -1.6], [2.2, 0.86, -1.6]], 0.04, G.mid); for (const x of [-1.45, 1.45]) for (const z of [-0.12, -1.6]) this.add(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 26).rotateX(Math.PI / 2), G.dark, 'shell', [x + (z > -1 ? 0 : 0), 0.35, z === -0.12 ? -1.45 : z])
      for (const x of [-0.5, 0.35]) { this.box(0.5, 0.14, 0.5, [x, 0.5, -1.2], G.mid); this.box(0.12, 0.6, 0.5, [x - 0.26, 0.8, -1.2], G.mid) }
      this.box(0.9, 0.34, 0.8, [-1.7, 0.58, -0.45], G.fuel, 'inside') // fuel tank
      this.pipe([[-1.7, 0.42, -0.35], [1.2, 0.36, -0.35], [1.62, 1.12, -0.35], [1.62, 1.02, -0.3]], 0.025, G.dark, 'inside')
      // one cylinder in section, with injector, spark plug, piston, rod and crank
      this.add(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 30, 1, true, Math.PI * 0.4, Math.PI * 1.2), G.steel, 'inside', [1.75, 0.7, -0.35], true); this.box(0.5, 0.06, 0.4, [1.75, 1.04, -0.4], G.mid, 'inside'); this.cyl(0.03, 0.18, [1.62, 1.1, -0.35], G.dark, 'inside', 10); this.cyl(0.025, 0.2, [1.8, 1.1, -0.35], G.dark, 'inside', 10)
      this.group(this.piston, () => { this.cyl(0.185, 0.16, [0, 0, 0], G.mid, 'inside') }); this.rod = this.box(0.05, 1, 0.05, [1.75, 0.5, -0.35], G.dark, 'inside'); this.add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 24).rotateX(Math.PI / 2), G.dark, 'inside', [1.75, 0.34, -0.45])
      this.flash = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0 })); this.flash.position.set(1.75, 0.95, -0.35); this.car.add(this.flash)
    })
    this.car.position.set(CAR_X, 0, -1.95)
  }
  private oil() {
    const core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshBasicMaterial({ color: 0xff7a24, depthTest: false, fog: false, toneMapped: false })), c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!, grad = g.createRadialGradient(64, 64, 8, 64, 64, 64); grad.addColorStop(0, 'rgba(255,122,36,.85)'); grad.addColorStop(0.35, 'rgba(255,122,36,.32)'); grad.addColorStop(1, 'rgba(255,122,36,0)'); g.fillStyle = grad; g.fillRect(0, 0, 128, 128)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, depthWrite: false, fog: false, toneMapped: false })); halo.scale.setScalar(6); core.renderOrder = 10; halo.renderOrder = 9; this.parcel.add(core, halo); this.scene.add(this.parcel)
  }

  /** Put every moving thing where the story has it at u. t is a clock for small motions (0 when motion is reduced). */
  update(u: number, t: number, camera: THREE.Camera, p: V3) {
    const depth = 0.4 + 24.2 * smooth(1.3, 1.8, u), gone = smooth(1.92, 2.08, u), pull = smooth(1.8, 1.88, u), cased = smooth(1.8, 1.92, u), Z = 0.42
    this.rig.visible = u > 0.95 && gone < 1; this.rig.position.set(-26 * gone, 0, -16 * gone); this.string.visible = u > 1 && u < 1.9; this.string.position.y = -depth + pull * 30; this.string.rotation.y = u < 1.8 ? t * 5 : 0
    const h = u < 1.05 ? 0.001 : depth; this.hole.visible = u > 1.05; this.hole.scale.y = h; this.hole.position.y = -h / 2
    const ch = Math.max(0.001, 24.4 * cased); for (const m of [this.casing, this.cement]) { m.visible = cased > 0; m.scale.y = ch; m.position.y = -ch / 2 } this.casing.position.z = this.cement.position.z = Z
    this.tubing.visible = u > 2.06; this.tree.visible = gone > 0.5; this.perfs.visible = u > 2.16
    const drilling = u > 1.3 && u < 1.8; this.mud.visible = drilling || (u > 1.2 && u < 1.3)
    if (this.mud.visible) { const m = new THREE.Matrix4(), n = this.mud.count; for (let i = 0; i < n; i++) { const up = i % 2 === 0, k = (i / n + t * 0.05) % 1, y = up ? -depth * (1 - k) : -depth * k, a = i * 2.4, r = up ? 0.27 + 0.08 * Math.sin(i) : 0.02; m.makeScale(up ? 1.2 : 0.9, up ? 1.2 : 0.9, 1).setPosition(r * Math.cos(a), y, Z + (up ? Math.abs(r * Math.sin(a)) : 0.12)); this.mud.setMatrixAt(i, m) } this.mud.instanceMatrix.needsUpdate = true }
    this.ship.position.x = shipX(u); this.truck.position.x = truckX(u); this.car.position.x = CAR_X + carDx(u)
    // four strokes would take a second look: stage 1 shows only the power stroke, once, then the engine runs
    const run = u > 8.8 ? t * 14 : smooth(8.62, 8.78, u) * Math.PI, y = 0.74 + 0.11 * Math.cos(run); this.piston.position.set(1.75, y, -0.35); this.rod.scale.y = y - 0.34; this.rod.position.y = (y + 0.34) / 2
    ;(this.flash.material as THREE.MeshBasicMaterial).opacity = u > 8.58 && u < 8.8 ? 0.9 * Math.sin(Math.PI * clamp01((u - 8.58) / 0.2)) : 0
    for (const c of this.cuts) { const k = clamp01((u - 5.56) / 0.42); c.m.visible = k > 0 && k < 1; if (c.m.visible) c.m.position.set(...along(c.path, k)) }
    this.parcel.position.set(...p); const d = camera.position.distanceTo(this.parcel.position); this.parcel.scale.setScalar(Math.max(u > 8 ? 0.028 : 0.09, d * 0.0085)); this.parcel.visible = u < 8.6
    this.sun.target.position.set(camera.position.x, Math.max(-12, Math.min(2, p[1])), -4); this.sun.position.copy(this.sun.target.position).add(new THREE.Vector3(-38, 62, 56))
  }
  /** 0 normal, 1 X-ray: shells become dim glass and the air turns dark. */
  xray(k: number) {
    for (const m of this.shells) { m.transparent = k > 0.01; m.opacity = 1 - 0.86 * k; m.depthWrite = k < 0.5 }
    const c = new THREE.Color(SKY).lerp(new THREE.Color(0x0b1a21), k); (this.scene.background as THREE.Color).copy(c); (this.scene.fog as THREE.Fog).color.copy(c)
  }
}
function along(p: V3[], k: number): V3 { const l = p.slice(1).map((q, i) => Math.hypot(...q.map((v, j) => v - p[i][j]))), total = l.reduce((a, b) => a + b, 0); let s = k * total; for (let i = 0; i < l.length; i++) { if (s <= l[i]) return p[i].map((v, j) => v + ((p[i + 1][j] - v) * s) / l[i]) as V3; s -= l[i] } return p[p.length - 1] }
/** Disc with one side cut off: a tray with its downcomer gap, alternating sides. */
function circleCut(r: number, side: number) { const o: THREE.Vector2[] = [], a = Math.acos(0.72); for (let i = 0; i <= 40; i++) { const t = a + ((2 * Math.PI - 2 * a) * i) / 40; o.push(new THREE.Vector2(side * r * Math.cos(t), r * Math.sin(t))) } return o }
/** The separator's weir: a plate across the vessel, filled up to a height. */
function weirShape(r: number, top: number) { const s: THREE.Vector2[] = [], a = Math.asin(top / r); for (let i = 0; i <= 30; i++) { const t = Math.PI - a + ((Math.PI + 2 * a) * i) / 30; s.push(new THREE.Vector2(r * Math.cos(t), r * Math.sin(t))) } return new THREE.ExtrudeGeometry(new THREE.Shape(s), { depth: 0.1, bevelEnabled: false }).rotateY(Math.PI / 2) }
