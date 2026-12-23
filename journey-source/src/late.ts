// Stops 4 to 9 in detail: separator, pipeline, tanks, ship, refinery, blending, depot, filling station and car.
// Vessels are cut along the page through their axis. What is inside them is painted on the cut face, so nothing hides it.
import * as THREE from 'three'
import type { Early } from './early'
import { carDx, clamp01, COIL, COLUMN, crankAt, ENGINE, ENGINE_SIZE, REACTORS, SHIP_A, SHIP_B, shipX, smooth, TRUCK_A, TRUCK_B, truckX, CAR_X, RACK_Z, type V3 } from './route'
import { Batch, halfTube, shade } from './kit'
import { U } from './ground'
import { carBody } from './car'

type M = THREE.MeshStandardMaterial
const H = Math.PI / 2
/** Kerosene, diesel, residue, LPG: one amber-to-dark-brown scale (the brief), so height in the column reads as weight. */
const CUT = { lpg: 0xe8cf9a, kero: 0xb98a4a, diesel: 0x7d5630, residue: 0x35231a, naphtha: 0xd2ab66 }
export const GLSL = `
uniform float uT;
/** Scattered round drops, one to a cell at most. */
float dots(vec2 p,float r){ vec2 i=floor(p),f=fract(p)-.5; vec2 h=vec2(h31(vec3(i,1.)),h31(vec3(i,7.))); f-=(h-.5)*.5; return (1.-smoothstep(r*.75,r,length(f)))*step(.42,h31(vec3(i,3.))); }
const vec3 OIL=vec3(.066,.034,.017), WAT=vec3(.11,.33,.41), FUEL=vec3(.56,.31,.085);
vec3 heat(float k){ return k<.35?mix(vec3(.045,.022,.012),vec3(.24,.105,.035),k/.35):k<.7?mix(vec3(.24,.105,.035),vec3(.55,.29,.09),(k-.35)/.35):mix(vec3(.55,.29,.09),vec3(.86,.66,.36),(k-.7)/.3); }
/** Stacked catalyst pellets: brightness and number of the pellet at p. */
vec2 pellet(vec2 p){ p.y/=.866; float row=floor(p.y); p.x+=.5*mod(row,2.); vec2 i=vec2(floor(p.x),row); return vec2(length((fract(p)-.5)*vec2(1.,.866)),h31(vec3(i,5.))); }
`

export class Late {
  root = new THREE.Group()
  m: Early['m']; steel: M; cut: M; i: Record<'steel' | 'dark' | 'crude' | 'water' | 'fuel' | 'lpg' | 'kero' | 'diesel' | 'residue' | 'naphtha' | 'brick', M>
  private mv: Record<'white' | 'blue' | 'dark' | 'zinc' | 'red' | 'hull' | 'deck' | 'rubber', M>
  U = { uT: U.uT, uFill: { value: 0 }, uX: { value: 0 } }
  private impeller = new THREE.Group(); private ship = new THREE.Group(); private armsA = new THREE.Group(); private armsB = new THREE.Group(); private wake!: THREE.Mesh; private truck = new THREE.Group(); private car = new THREE.Group(); private near = new THREE.Group(); private works = new THREE.Group(); private nearMats: M[] = []; private wheels: [THREE.Object3D, 'truck' | 'car'][] = []; private hoseA = new THREE.Group(); private hoseB = new THREE.Group(); private nozzle = new THREE.Group(); private fans: THREE.Group[] = []
  private crank = new THREE.Group(); private rod!: THREE.Group; private piston = new THREE.Group(); private gas!: THREE.Mesh; private spray!: THREE.Mesh; private spark!: THREE.Mesh; private inV!: THREE.Group; private exV!: THREE.Group
  private cuts: { m: THREE.Mesh; path: V3[]; from: number; to: number }[] = []

  constructor(private shell: (m: M) => M, early: Early) {
    this.m = early.m; this.steel = early.steel; this.cut = shell(new THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.8 }))
    const inn = (c: number, rough = 0.6, metal = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal })
    this.i = { steel: inn(0xa4adb0, 0.45, 0.5), dark: inn(0x3c464c, 0.6, 0.2), crude: inn(0x2e1a0f, 0.35), water: inn(0x4f93ad, 0.3), fuel: inn(0xc39654, 0.3), lpg: inn(CUT.lpg), kero: inn(CUT.kero), diesel: inn(CUT.diesel), residue: inn(CUT.residue), naphtha: inn(CUT.naphtha), brick: shell(inn(0x9a7c66, 0.95)) }
    const paint = (c: number, rough = 0.5, metal = 0.1, body = ' float n=fbm(P*2.6); diffuseColor.rgb*=.9+.18*n; rgh=.8+.4*n;') => shell(shade(new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }), {}, '', body, true))
    this.mv = { white: paint(0xdfe1dc), blue: paint(0x4d6f80, 0.4), dark: paint(0x363f45, 0.7), zinc: paint(0xb4babb, 0.35, 0.6), red: paint(0x8c4a40), deck: paint(0x7d4f45, 0.85), rubber: paint(0x202427, 0.9, 0), hull: paint(0x2f4454, 0.55, 0.1, ' float n=fbm(P*1.4); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.075,.055),step(P.y,-.28)); diffuseColor.rgb*=.85+.28*n; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),step(abs(P.y+.26),.022)*.8);') }
    this.separator(); this.pipeline(); this.tanks(); this.sea(); this.jetties(); this.tanker(); this.desalter(); this.furnace(); this.column(); this.lightEnds(); this.reforming(); this.blending(); this.depot(); this.roadTanker(); this.station(); this.theCar(); this.engine(); this.follow()
  }
  private zone(b: Batch, to: THREE.Object3D = this.root) { b.flush(to) }
  mesh(g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], at: THREE.Object3D = this.root) { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = false; o.receiveShadow = true; at.add(o); return o }
  /** A flat picture of a liquid or a bed on the cut face of a vessel. */
  face(w: number, h: number, p: V3, body: string, clear = false, local = false, at?: THREE.Object3D, more = '') { const m = shade(new THREE.MeshStandardMaterial({ roughness: 0.45, transparent: clear, depthWrite: !clear }), this.U, GLSL + 'uniform float uFill;' + more, body, local); const o = this.mesh(new THREE.PlaneGeometry(w, h), m, p, at); o.receiveShadow = !clear; return o }
  /** Level surface of a liquid behind the cut face. */
  level(b: Batch, m: THREE.Material, x0: number, x1: number, y: number, z: number, depth: number) { b.put(new THREE.PlaneGeometry(x1 - x0, depth).rotateX(-H), m, [(x0 + x1) / 2, y, z - depth / 2]) }
  wheel(b: Batch, p: V3, axis: 'y' | 'z', r = 0.16) { const m = this.m.red; b.put(new THREE.TorusGeometry(r, 0.018, 6, 20), m, p, axis === 'y' ? [H, 0, 0] : [0, 0, 0]); for (let i = 0; i < 2; i++) { const a = i * H + 0.4, c = Math.cos(a) * r, s = Math.sin(a) * r; b.rod(m, axis === 'z' ? [p[0] - c, p[1] - s, p[2]] : [p[0] - c, p[1], p[2] - s], axis === 'z' ? [p[0] + c, p[1] + s, p[2]] : [p[0] + c, p[1], p[2] + s], 0.011) } }
  /** Gate valve in a level pipe. */
  valve(b: Batch, p: V3, r = 0.17) { const { zinc, dark, blue } = this.m; b.box(blue, r * 2.1, r * 2.3, r * 2.2, p); for (const s of [-1, 1]) b.flange(zinc, dark, r * 1.6, 0.05, [p[0] + s * r * 1.25, p[1], p[2]], 'x'); b.cyl(blue, r * 0.7, r * 1.4, [p[0], p[1] + r * 1.6, p[2]], undefined, 16); b.cyl(zinc, 0.025, r * 1.6, [p[0], p[1] + r * 2.7, p[2]], undefined, 8); this.wheel(b, [p[0], p[1] + r * 3.4, p[2]], 'y', r) }
  supports(b: Batch, x0: number, x1: number, y: number, z: number, step = 2.6) { for (let x = x0; x <= x1; x += step) { b.box(this.m.concrete, 0.26, y - 0.24, 0.6, [x, (y - 0.24) / 2, z]); b.box(this.m.dark, 0.16, 0.12, 0.4, [x, y - 0.2, z]) } }
  rail(b: Batch, a: V3, c: V3, n: number, h = 0.5) { for (const k of [0.55, 1]) b.rod(this.m.sand, [a[0], a[1] + h * k, a[2]], [c[0], c[1] + h * k, c[2]], 0.014); for (let i = 0; i <= n; i++) { const t = i / n, p = a.map((v, j) => v + (c[j] - v) * t) as V3; b.rod(this.m.sand, p, [p[0], p[1] + h, p[2]], 0.014) } }
  ladder(b: Batch, x: number, z: number, y0: number, y1: number) { for (const s of [-0.11, 0.11]) b.rod(this.m.sand, [x + s, y0, z], [x + s, y1, z], 0.014); for (let y = y0 + 0.2; y < y1; y += 0.24) b.rod(this.m.sand, [x - 0.11, y, z], [x + 0.11, y, z], 0.01, 5) }

  // ---- stop 4: the separator -----------------------------------------------------------------------------------
  private separator() {
    const b = new Batch(), { white, dark, zinc, pipe, concrete, blue } = this.m, { steel, crude } = this.i, y = 2.1, z = -2.6, r = 1.25
    b.vessel(white, this.cut, r, 7.2, 0.07, 0.42, [17.8, y, z], true)
    for (const x of [15.4, 20.2]) { b.box(blue, 0.3, 0.75, 1.5, [x, 0.6, z - 0.95]); b.box(concrete, 0.6, 0.4, 1.9, [x, 0.2, z - 0.95]) }
    // inside: inlet diverter, calming baffle, weir, mist extractor
    b.put(new THREE.SphereGeometry(0.5, 18, 10, 0, Math.PI, 0.5, 1.9).rotateY(-H), steel, [15.0, y + 0.72, z]); b.put(new THREE.CylinderGeometry(r - 0.09, r - 0.09, 0.05, 30, 1, false, H, Math.PI).rotateZ(-H), steel, [16.1, y, z]); b.box(steel, 0.08, 1.46, 0.03, [19.45, y - 0.44, z + 0.03])
    b.put(new THREE.CylinderGeometry(r - 0.09, r - 0.09, 0.36, 24, 1, false, Math.PI - 0.38, H + 0.38).rotateZ(-H), steel, [20.55, y, z]); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const hy = -0.96 + i * 0.24, hz = 0.12 + j * 0.24; if (Math.hypot(hy, hz) < 1.06) b.cyl(dark, 0.05, 0.062, [16.1, y + hy, z - hz], [0, 0, H], 12) }
    this.zone(b)
    this.face(8, 2.4, [17.8, y, z + 0.004], ` float h=P.y-2.1,x=P.x,e=x<14.2?(14.2-x)/.36:x>21.4?(x-21.4)/.36:0.; if(h*h/1.3924+e*e>1.) discard;
 bool aft=x>19.45; float inl=exp(-max(x-14.3,0.)*1.3), calm=smoothstep(14.6,17.4,x), wav=(.012+.05*inl)*sin(x*(6.+8.*inl)-uT*3.)+.012*sin(x*13.+uT*2.); float top=(aft?-.32:.3)+wav*(aft?.5:1.);
 float fall=aft?1.-smoothstep(.03,.07,abs(x-19.53-.1*sqrt(clamp(.36-h,0.,1.)))):0.; float jet=x<15.2?1.-smoothstep(.1,.16,abs(x-14.72-.06*sin(h*9.+uT*7.))):0.; vec3 c;
 if(h>top){ if(fall>.5&&h<.36) c=OIL*1.6; else if(jet>.5&&h<.78) c=mix(OIL*1.5,WAT,.35+.35*sin(h*17.+uT*9.)); else { float mist=dots(vec2(x*9.-uT*1.6,h*9.),.13)*(1.-smoothstep(20.,20.6,x))*(h>.35?1.:0.); bool pad=abs(x-20.55)<.18; if(pad){ float w=max(step(.72,fract((x+h)*11.)),step(.72,fract((x-h)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); } else { if(mist<.4) discard; c=vec3(.42,.36,.3); } } }
 else { float inter=-.3+.02*sin(x*3.+uT)+.12*inl*sin(x*9.-uT*3.); if(!aft&&h<inter){ c=WAT*(.8+.35*fbm(vec3(x*2.,h*5.,uT*.1))); c=mix(c,OIL*1.6,dots(vec2(x*8.-uT*.5,h*8.-uT*.5),.27)*(1.-calm)); } else { c=OIL*(.8+.7*fbm(vec3(x*2.-uT*.3,h*6.,1.))); if(!aft) c=mix(c,WAT*1.2,dots(vec2(x*8.-uT*.5+3.,h*8.+uT*.45),.25)*(1.-calm)); c=mix(c,vec3(.55,.48,.38),dots(vec2(x*10.-uT*.4,h*10.-uT*1.3),.17)*(1.-smoothstep(15.4,18.4,x))); } }
 diffuseColor.rgb=c;`)
    const s = new Batch(), half = (h: number) => Math.sqrt(1.18 ** 2 - h * h); this.level(s, crude, 13.95, 19.42, y + 0.26, z, half(0.26)); this.level(s, crude, 19.5, 21.6, y - 0.36, z, half(0.36))
    // ways out: gas at the top behind the mist extractor, water before the weir, oil after it
    s.cyl(zinc, 0.16, 0.3, [21.15, y + 1.3, z - 0.3]); s.pipe(pipe, [[21.15, y + 1.3, z - 0.3], [21.15, 4.3, z - 0.3], [21.15, 4.3, RACK_Z], [18, 4.3, RACK_Z]], 0.12); s.pipe(pipe, [[18.7, 0.95, z - 0.3], [18.7, 0.4, z - 0.3], [18.7, 0.4, -6], [18.7, 0.4, -8]], 0.1); s.pipe(pipe, [[20.6, 0.95, z - 0.1], [20.6, 0.45, z - 0.1], [21.4, 0.45, z]], 0.13, 0.2); this.valve(s, [22.2, 0.45, z], 0.15)
    s.cyl(white, 1.4, 1.9, [18.7, 0.95, -9.6], undefined, 36); s.put(new THREE.ConeGeometry(1.45, 0.3, 36), white, [18.7, 2.05, -9.6])
    s.box(this.m.deck, 3, 0.05, 0.8, [17.4, y + 1.42, z - 0.95]); this.rail(s, [15.9, y + 1.44, z - 1.35], [18.9, y + 1.44, z - 1.35], 5); this.ladder(s, 15.7, z - 1.45, 0, y + 1.9); s.cyl(this.m.red, 0.1, 0.4, [16.6, y + 1.45, z - 0.5]); s.pipe(pipe, [[16.6, y + 1.6, z - 0.5], [16.6, y + 1.8, z - 0.5], [16.6, y + 1.8, z - 1.2]], 0.05) // safety valve
    s.pipe(pipe, [[12.6, 2.88, z], [13.7, 2.88, z], [14.62, 2.88, z - 0.02]], 0.12); s.flange(zinc, dark, 0.22, 0.06, [13.5, 2.88, z], 'x'); this.zone(s)
  }

  // ---- stop 5: pipeline, pump, tanks, ship ---------------------------------------------------------------------
  private pipeline() {
    const b = new Batch(), { pipe, zinc, dark, blue, concrete, sand, white, red, deck } = this.m, y = 0.45, z = -2.6
    b.pipe(pipe, [[21.4, y, z], [38.9, y, z], [39.6, y, z + 1], [40.2, y, z + 1]], 0.17, 0.3, 18); b.pipe(pipe, [[40.1, y, z + 1], [41, y, z + 1], [41, 0.95, z + 1], [41, 0.95, z + 0.12]], 0.13, 0.2, 18); b.flange(zinc, dark, 0.24, 0.07, [40.15, y, z + 1], 'x'); b.flange(zinc, dark, 0.2, 0.06, [41, 0.95, z + 0.45], 'z'); b.pipe(pipe, [[41.9, 1.53, z], [42.7, 1.53, z], [43.4, y, z], [58.4, y, z], [59.3, y, z - 3], [60, y, z - 3]], 0.17, 0.4, 18); this.supports(b, 23.6, 37.6, y, z); this.supports(b, 45, 57.4, y, z); for (const x of [38, 44.4]) this.valve(b, [x, y, z]); for (const x of [28, 33, 49, 54]) b.flange(zinc, dark, 0.26, 0.07, [x, y, z], 'x')
    // end-suction pump: the oil comes in along the axis, at the eye of the wheel; discharge at the top right
    const C: V3 = [41, 0.95, z], R = (a: number) => 0.5 + (0.26 * a) / 320, pt = (deg: number, r: number): [number, number] => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r]
    const shape = (g: number, start: number) => { const s = new THREE.Shape(); for (let a = start; a <= 320; a += 8) { const [px, py] = pt(50 - a, R(a) + g); if (a === start) s.moveTo(px, py); else s.lineTo(px, py) } s.lineTo(0, 0.76 + g); s.lineTo(1, 0.76 + g); s.lineTo(1, 0.4 - g); s.closePath(); return s }
    b.put(new THREE.ExtrudeGeometry(shape(0.09, 40), { depth: 1, bevelEnabled: false }).translate(0, 0, -1), blue, C); b.put(new THREE.ShapeGeometry(shape(0.09, 40)), this.cut, [C[0], C[1], C[2] + 0.004]); b.flange(zinc, dark, 0.26, 0.07, [42.05, 1.53, z], 'x')
    b.cyl(dark, 0.12, 0.7, [41, 0.95, z - 1.3], [H, 0, 0]); b.box(sand, 0.44, 0.44, 0.4, [41, 1, z - 1.3]); b.cyl(white, 0.52, 1.5, [41, 0.95, z - 2.4], [H, 0, 0], 28); b.cyl(white, 0.46, 0.3, [41, 0.95, z - 3.25], [H, 0, 0], 28); for (let i = 0; i < 12; i++) { const [px, py] = pt(i * 30, 0.53); b.box(white, 0.03, 0.05, 1.4, [41 + px, 0.95 + py, z - 2.4], [0, 0, (i * Math.PI) / 6 - H]) } b.box(white, 0.4, 0.3, 0.5, [41.6, 1.2, z - 2.4]); b.box(concrete, 2.6, 0.28, 4.6, [41, 0.14, z - 1.7]); b.box(dark, 1, 0.16, 1.6, [41, 0.36, z - 2.4]); b.box(dark, 1.2, 0.12, 0.8, [41, 0.3, z - 0.5])
    b.box(sand, 4, 1.9, 2.4, [46.4, 0.95, -8]); b.box(white, 4.3, 0.12, 2.7, [46.4, 1.95, -8]); b.box(dark, 0.7, 1.4, 0.04, [45.4, 0.7, -6.78]); b.box(dark, 1.3, 0.5, 0.04, [47.2, 1.2, -6.78]); b.box(zinc, 1, 1, 0.8, [50, 0.5, -8]); for (let i = 0; i < 3; i++) b.cyl(red, 0.05, 0.4, [49.7 + i * 0.3, 1.2, -8], undefined, 10); this.rail(b, [37.6, 0, -9.8], [52, 0, -9.8], 12, 0.9); this.rail(b, [37.6, 0, -9.8], [37.6, 0, -4.4], 5, 0.9); this.rail(b, [52, 0, -9.8], [52, 0, -4.4], 5, 0.9); void deck
    this.zone(b)
    this.mesh(new THREE.ShapeGeometry(shape(0, 0)), shade(new THREE.MeshStandardMaterial({ roughness: 0.4 }), this.U, GLSL, ' vec2 q=P.xy-vec2(41.,.95); float r=length(q),a=atan(q.y,q.x); float swirl=q.x>.34&&q.y>.38?fbm(vec3(q.x*4.-uT*3.,q.y*14.,1.)):fbm(vec3(a*2.2+uT*2.4,r*14.,1.)); diffuseColor.rgb=OIL*(.7+2.1*swirl);'), [C[0], C[1], C[2] + 0.01])
    const w = new Batch(); w.cyl(this.i.steel, 0.44, 0.04, [0, 0, -0.03], [H, 0, 0], 40); w.cyl(this.i.dark, 0.13, 0.12, [0, 0, 0], [H, 0, 0], 24); w.cyl(this.i.steel, 0.07, 0.16, [0, 0, 0.01], [H, 0, 0], 20)
    for (let i = 0; i < 6; i++) { let q: V3 | null = null; for (let k = 0; k <= 7; k++) { const t = k / 7, [px, py] = pt(i * 60 + t * 58, 0.13 + 0.31 * t), n: V3 = [px, py, 0.02]; if (q) w.rod(this.i.dark, q, n, 0.022, 7); q = n } }
    w.flush(this.impeller, false); this.impeller.position.set(C[0], C[1], C[2] + 0.05); this.root.add(this.impeller)
  }
  private roofTank(b: Batch, x: number, z: number, r: number, h: number, roof: number, open: boolean) {
    const { white, zinc, dark, concrete, sand } = this.m
    if (open) { b.put(halfTube(r - 0.06, r, h, 48), white, [x, h, z]); b.put(new THREE.RingGeometry(r - 0.06, r, 48, 1, 0, Math.PI).rotateX(-H), this.cut, [x, h + 0.003, z]); for (const s of [-1, 1]) b.box(this.cut, 0.07, h, 0.012, [x + s * (r - 0.03), h / 2, z]); b.put(new THREE.CylinderGeometry(r - 0.07, r - 0.07, 0.14, 48, 1, false, H, Math.PI), zinc, [x, roof, z]); b.box(this.cut, 2 * r - 0.14, 0.14, 0.012, [x, roof, z]) }
    else { b.put(new THREE.CylinderGeometry(r, r, h, 48, 1, true), white, [x, h / 2, z]); b.put(new THREE.CylinderGeometry(r - 0.05, r - 0.05, h, 48, 1, true).scale(-1, 1, 1), white, [x, h / 2, z]); b.cyl(zinc, r - 0.06, 0.12, [x, roof, z], undefined, 48); b.rod(zinc, [x - r + 0.1, h, z - 0.3], [x + r * 0.35, roof + 0.1, z - 0.3], 0.03); b.rod(zinc, [x - r + 0.1, h, z - 0.55], [x + r * 0.35, roof + 0.1, z - 0.55], 0.03) }
    const arc = open ? Math.PI : Math.PI * 2, off = 0; for (const y of [h - 0.12, h * 0.62, h * 0.33]) b.put(new THREE.TorusGeometry(r + 0.02, y > h - 0.2 ? 0.07 : 0.018, 6, 56, arc).rotateX(-H).rotateY(off), y > h - 0.2 ? zinc : white, [x, y, z])
    b.put(new THREE.CylinderGeometry(r + 0.25, r + 0.3, 0.1, 48, 1, false, open ? H : 0, arc), concrete, [x, 0.05, z])
    for (let i = 0; i < 26; i++) { const a = (open ? 0.12 : -0.9) + i * 0.062, px = Math.cos(a) * (r + 0.14), pz = -Math.sin(a) * (r + 0.14); b.box(zinc, 0.2, 0.025, 0.24, [x + px, ((i + 0.5) / 26) * h, z + pz], [0, a, 0]); if (i % 3 === 0) b.rod(sand, [x + px * 1.03, ((i + 0.5) / 26) * h, z + pz * 1.03], [x + px * 1.03, ((i + 0.5) / 26) * h + 0.42, z + pz * 1.03], 0.012, 5) } void dark
  }
  private tanks() {
    const b = new Batch(), { pipe, concrete } = this.m, z = -5.6
    this.roofTank(b, 62.5, z, 2.7, 3.2, 2.34, true); this.roofTank(b, 70, z, 2.7, 3.2, 2.7, false); this.roofTank(b, 62.5, -12.6, 2.7, 3.2, 1.7, false); this.roofTank(b, 70, -12.6, 2.7, 3.2, 2.5, false)
    b.pipe(pipe, [[65, 0.45, z], [65.9, 0.45, z], [66.4, 0.45, -2.6], [78, 0.45, -2.6], [79.4, 0.95, -2.6], [SHIP_A + 0.9, 0.95, -2.6]], 0.17, 0.4, 18); this.supports(b, 67.4, 77, 0.45, -2.6); this.valve(b, [74, 0.45, -2.6])
    for (const [w, d, x, zz] of [[17.4, 0.16, 66.2, -16.6], [0.16, 13.6, 57.5, -9.9], [0.16, 13.6, 74.9, -9.9]]) b.box(concrete, w, 0.55, d, [x, 0.27, zz]) // the wall that would hold a spill
    this.zone(b)
    this.face(5.26, 2.27, [62.5, 1.135, z + 0.006], ' diffuseColor.rgb=OIL*(.7+1.1*fbm(vec3(P.x*1.2-uT*.05,P.y*3.,uT*.06)));')
  }
  private sea() {
    const body = ' float e=length(fwidth(P)); vec3 q=vec3(P.x*.9+uT*.12,P.z*1.5,uT*.25); float n=vn(q)*.6+vn(q*2.7+4.)*.3; diffuseColor.rgb*=.8+.4*fbm(vec3(P.x*.07,P.z*.05,2.)); hgt=n*.12*(1.-smoothstep(.05,.6,e));'
    const top = this.shell(shade(new THREE.MeshStandardMaterial({ color: 0x5b949a, roughness: 0.22 }), this.U, 'uniform float uT;', body)); this.mesh(new THREE.PlaneGeometry(56, 34.2).rotateX(-H), top, [106, -0.32, -17.1])
    const s = new THREE.Shape([[78.43, -0.32], [86, -6], [128, -6], [133.68, -0.32]].map((p) => new THREE.Vector2(p[0], p[1])))
    this.mesh(new THREE.ShapeGeometry(s), shade(new THREE.MeshStandardMaterial({ color: 0x5b949a, roughness: 0.3, transparent: true, opacity: 0.5, depthWrite: false }), this.U, 'uniform float uT,uX;', ' float d=clamp((-.32-P.y)/5.7,0.,1.); diffuseColor.rgb=mix(vec3(.16,.36,.38),vec3(.035,.13,.17),d)*(.9+.2*fbm(vec3(P.x*.5+uT*.1,P.y*2.,1.))); diffuseColor.a=mix(.6,.86,d); if(P.y>-.36) diffuseColor=vec4(.7,.82,.8,.9); diffuseColor.rgb*=1.-.6*uX; diffuseColor.a*=1.-.65*uX;'), [0, 0, 0.004])
  }
  private jetties() {
    const { concrete, deck, pipe, dark, zinc, white, red } = this.m
    for (const [x0, x1, sx, g] of [[79, SHIP_A + 2.4, SHIP_A, this.armsA], [SHIP_B - 2.4, 134, SHIP_B, this.armsB]] as const) {
      const b = new Batch(); b.box(concrete, x1 - x0, 0.26, 1.7, [(x0 + x1) / 2, 0.55, -2.5]); for (let x = x0 + 1; x < x1; x += 2.6) for (const z of [-1.95, -3.05]) b.cyl(concrete, 0.13, 6.4, [x, -2.7, z], undefined, 14); this.rail(b, [x0, 0.68, -1.7], [x1, 0.68, -1.7], 14, 0.45); for (const s of [-1.6, 1.6]) b.box(dark, 0.3, 0.9, 0.26, [sx + s, 0.3, -3.5]); b.box(white, 1, 0.9, 0.7, [x0 + 2.2, 1.12, -2.1]); void deck
      if (sx === SHIP_B) b.pipe(pipe, [[SHIP_B - 0.9, 0.95, -2.6], [133.6, 0.95, -2.6], [135.4, 0.45, -2.6], [142.4, 0.45, -2.6]], 0.17, 0.4, 18)
      for (const d of [0, 0.9]) { b.cyl(zinc, 0.13, 2.3, [sx + d, 1.95, -2.6], undefined, 18); b.flange(zinc, dark, 0.24, 0.07, [sx + d, 1.0, -2.6]) } this.zone(b)
      const a = new Batch(); for (const d of [0]) { a.cyl(red, 0.2, 0.34, [d, 0, 0]); a.pipe(zinc, [[d, 0.06, 0], [d, 0.12, -0.3], [d, -0.02, -2.4], [d, -1.2, -2.6]], 0.085, 0.15); a.rod(zinc, [d, 0.1, 0], [d, 0.2, 0.7], 0.06, 8); a.box(red, 0.3, 0.4, 0.34, [d, 0.2, 0.8]); a.rod(dark, [d, 0.62, 0], [d, 0.05, -2.3], 0.012); a.rod(dark, [d, 0.62, 0], [d, 0.25, 0.7], 0.012); a.rod(red, [d, 0, 0], [d, 0.62, 0], 0.03) }
      const one = new THREE.Group(); a.flush(one); one.position.set(0, 3.12, 0); const two = one.clone(); two.position.x = 0.9; g.add(one, two); g.position.set(sx, 0, -2.6); this.root.add(g)
    }
  }
  private tanker() {
    const { white, dark, zinc, red, hull, deck } = this.mv, b = new Batch(), X0 = -10.6, N = 46, half = (x: number) => 1.8 * (x > 5.6 ? Math.sqrt(Math.max(0, 1 - ((x - 5.6) / 5.4) ** 2.4)) : x < -8 ? 1 - 0.16 * ((-8 - x) / 2.6) ** 2 : 1)
    // hull: sections from the keel up to the deck edge; the bow leans forward and the stern rises
    const pos: number[] = [], idx: number[] = [], rows = 8
    for (let i = 0; i <= N; i++) { const t = i / N, x = X0 + 21.6 * t, w = Math.max(0.02, half(x)), k = -1.9 + (x < -7.4 ? 1.3 * ((-7.4 - x) / 3.2) ** 1.6 : 0); for (let j = 0; j <= rows; j++) { const v = j / rows, y = v < 0.16 ? k : k + (1 - k) * ((v - 0.16) / 0.84), side = v < 0.16 ? (v / 0.16) * 0.8 : 0.8 + 0.2 * Math.min(1, (v - 0.16) / 0.2), low = clamp01((1 - y) / 2.9), rake = x > 5.6 ? -0.75 * low * ((x - 5.6) / 5.4) ** 2 : 0; pos.push(x + rake, y, w * side * (x > 5.6 ? 1 - 0.22 * low * ((x - 5.6) / 5.4) : 1)) } }
    for (let i = 0; i < N; i++) for (let j = 0; j < rows; j++) { const a = i * (rows + 1) + j, c = a + rows + 1; idx.push(a, c, a + 1, a + 1, c, c + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.put(g.clone(), hull); const m2 = g.clone().scale(1, 1, -1); m2.setIndex(idx.map((_, i) => idx[i - (i % 3) + [0, 2, 1][i % 3]])); m2.computeVertexNormals(); b.put(m2, hull)
    const d = new THREE.Shape(); for (let i = 0; i <= N; i++) { const x = X0 + (21.6 * i) / N; if (i) d.lineTo(x, half(x) - 0.01); else d.moveTo(x, half(x) - 0.01) } for (let i = N; i >= 0; i--) { const x = X0 + (21.6 * i) / N; d.lineTo(x, -half(x) + 0.01) } b.put(new THREE.ShapeGeometry(d).rotateX(-H), deck, [0, 0.96, 0]); b.box(hull, 0.05, 1.7, 3, [X0, 0.12, 0]); b.put(new THREE.SphereGeometry(1, 20, 14).scale(0.95, 0.42, 0.42), hull, [10.1, -1.3, 0])
    // deck: pipes, manifold in the middle, hatches, mast; house and funnel at the stern
    for (const z of [-0.24, 0, 0.24]) b.rod(zinc, [-7, 1.14, z], [9, 1.14, z], 0.05, 10); for (let x = -6; x < 9; x += 1.25) b.box(dark, 0.06, 0.16, 0.8, [x, 1.05, 0]); for (const x of [0, 0.9]) { b.rod(zinc, [x, 1.2, -1.45], [x, 1.2, 1.45], 0.08, 12); for (const s of [-1, 1]) b.flange(red, dark, 0.15, 0.06, [x, 1.2, s * 1.48], 'z') } b.box(dark, 1.9, 0.05, 0.6, [0.45, 1.0, 1.4])
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { b.cyl(zinc, 0.16, 0.14, [-6 + i * 2.5, 1.03, s * 1.05], undefined, 18); b.cyl(red, 0.03, 0.3, [-5.3 + i * 2.5, 1.1, s * 1.2], undefined, 8) } b.rod(zinc, [2.2, 0.96, 0.6], [2.2, 2.3, 0.6], 0.07, 10); b.rod(zinc, [2.2, 2.2, 0.6], [3.9, 2.6, 0.5], 0.04, 8); b.rod(zinc, [9.4, 0.96, 0], [9.4, 2.5, 0], 0.04, 8)
    for (const s of [-1, 1]) for (const h of [0.14, 0.28]) b.rod(white, [-10.4, 0.96 + h, s * 1.6], [6.6, 0.96 + h, s * 1.72], 0.01, 4)
    for (let i = 0; i < 4; i++) { const w = 2.1 - i * 0.18; b.box(white, w, 0.44, 3 - i * 0.24, [-8.5 - i * 0.05, 1.18 + i * 0.46, 0]); b.box(dark, w * 0.86, 0.13, 3.02 - i * 0.24, [-8.5 - i * 0.05, 1.24 + i * 0.46, 0]); b.box(dark, w + 0.02, 0.13, 2.6 - i * 0.24, [-8.5 - i * 0.05, 1.24 + i * 0.46, 0]) } b.box(white, 1.1, 0.34, 3.6, [-8.2, 3.02, 0]); b.box(dark, 1.12, 0.15, 3.4, [-8.2, 3.07, 0]); b.rod(zinc, [-8.5, 3.2, 0], [-8.5, 4.1, 0], 0.04, 8); b.box(dark, 0.7, 0.04, 0.06, [-8.5, 3.9, 0], [0, 0.5, 0])
    b.box(this.mv.blue, 0.9, 1.7, 1.0, [-10, 1.95, 0]); b.box(dark, 0.7, 0.14, 0.8, [-10, 2.86, 0]); for (const s of [-1, 1]) b.put(new THREE.CapsuleGeometry(0.16, 0.6, 4, 10).rotateZ(H), white, [-9.9, 1.62, s * 1.6])
    b.flush(this.ship); const c = new Batch(); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) c.box(this.i.crude, 2.3, 2.2, 1.45, [-5.9 + i * 2.5, -0.55, s * 0.78]); c.flush(this.ship, false); this.root.add(this.ship) // cargo: seen in the X-ray view
    this.wake = this.mesh(new THREE.PlaneGeometry(16, 5.4, 1, 1).rotateX(-H), shade(new THREE.MeshStandardMaterial({ roughness: 0.8, transparent: true, depthWrite: false }), this.U, 'uniform float uT;', ' float k=(P.x+8.)/16.; float w=mix(2.6,1.5,k), e=1.-smoothstep(.0,.5,abs(abs(P.z)-w*.86)); float n=fbm(vec3(P.x*1.4+uT*2.,P.z*2.4,1.)); diffuseColor=vec4(.85,.92,.9,smoothstep(.42,.66,n+.12*e)*k*.8*step(abs(P.z),w));', true), [-17.6, -0.3, 0], this.ship)
    this.ship.position.set(SHIP_A, 0, -5.65)
  }

  // ---- stop 6: refinery ----------------------------------------------------------------------------------------
  private desalter() {
    const b = new Batch(), { white, blue, concrete, pipe, zinc, dark, deck } = this.m, { steel } = this.i, z = -2.6, y = 2
    this.roofTank(b, 137.4, -9, 2.7, 3.2, 2.4, false)
    b.vessel(white, this.cut, 0.95, 4.6, 0.06, 0.34, [144.6, y, z], true); for (const x of [143.2, 146]) { b.box(blue, 0.24, 0.7, 1.4, [x, 0.75, z - 0.7]); b.box(concrete, 0.5, 0.4, 1.7, [x, 0.2, z - 0.7]) }
    b.pipe(pipe, [[142.4, 0.45, z], [143, 0.45, z], [143, 1.12, z]], 0.13, 0.25); b.rod(steel, [142.8, y - 0.26, z + 0.03], [146.4, y - 0.26, z + 0.03], 0.05, 10); b.rod(steel, [143, 1.1, z + 0.03], [143, y - 0.26, z + 0.03], 0.05, 10)
    for (const h of [0.3, 0.52]) { for (let i = 0; i <= 12; i++) b.rod(steel, [142.8 + i * 0.3, y + h, z + 0.02], [142.8 + i * 0.3, y + h, z - 0.62], 0.012, 5); for (const d of [0.02, -0.3, -0.62]) b.rod(steel, [142.8, y + h, z + d], [146.4, y + h, z + d], 0.018, 6) } b.cyl(zinc, 0.09, 0.4, [144.2, y + 1.1, z - 0.4], undefined, 14); b.box(zinc, 0.7, 0.6, 0.6, [144.2, y + 1.55, z - 0.6]) // power for the grids
    b.pipe(this.m.pipe, [[146.6, y + 0.9, z], [146.6, 3.8, z], [148.2, 3.8, -3]], 0.13, 0.25); b.pipe(pipe, [[145.4, 1.1, z - 0.2], [145.4, 0.35, z - 0.2], [145.4, 0.35, -8]], 0.08); b.pipe(this.i.water, [[141, 0.45, -16], [141, 0.45, -4], [140.4, 0.45, z]], 0.07, 0.2); b.pipe(pipe, [[137.4, 0.45, -6.3], [137.4, 0.45, z]], 0.13); this.valve(b, [141.2, 0.45, z], 0.15) // wash water, then the mixing valve
    // heat exchangers, two on a frame
    for (const h of [3.45, 4.15]) { b.cyl(white, 0.3, 2.2, [148.7, h, -3.4], [H, 0, 0], 24); for (const s of [-1.05, 0.85]) b.flange(zinc, dark, 0.38, 0.08, [148.7, h, -3.4 + s], 'z') } for (const s of [-0.7, 0.6]) { b.box(blue, 0.12, 3.1, 0.12, [148.4, 1.55, -3.4 + s]); b.box(blue, 0.12, 3.1, 0.12, [149, 1.55, -3.4 + s]) } b.box(deck, 1, 0.06, 2.2, [148.7, 3.1, -3.4]); b.pipe(pipe, [[148.7, 4.45, -3], [148.7, 5.9, -3], [149.6, 5.9, -3]], 0.12, 0.25); this.zone(b)
    this.face(5.3, 1.8, [144.6, y, z + 0.004], ` float h=P.y-2.,x=P.x,e=x<142.3?(142.3-x)/.28:x>146.9?(x-146.9)/.28:0.; if(h*h/.792+e*e>1.) discard; float inter=-.42+.012*sin(x*5.+uT); vec3 c;
 if(h<inter) c=WAT*(.75+.4*fbm(vec3(x*2.,h*5.,uT*.1))); else { c=OIL*(1.+.9*fbm(vec3(x*2.,h*4.-uT*.3,1.))); float k=smoothstep(.62,-.1,h); vec2 q=vec2(x,h+uT*.09); float fine=dots(vec2(x*22.,(h-uT*.06)*22.),.24)*smoothstep(.75,.4,h)*step(-.26,h), big=dots(q*8.,.3)*k; c=mix(c,WAT*1.5,max(fine*.7,big)); float el=exp(-60.*pow(h-.41,2.)); c+=vec3(.02,.05,.06)*el*(.6+.4*sin(uT*5.)); } diffuseColor.rgb=c;`)
  }
  private furnace() {
    const b = new Batch(), { white, blue, dark, zinc, concrete, pipe, sand } = this.m, { steel, brick } = this.i, z = -2.6, D = 2, wall = (w: number, h: number, x: number, y: number) => { b.box(white, w, h, D, [x, y, z - D / 2]); b.box(this.cut, w, h, 0.012, [x, y, z]) }
    // radiant box on legs, narrower convection part above, then the stack; brick lines the inside
    wall(0.12, 4.1, 150.06, 2.85); wall(0.12, 4.1, 153.94, 2.85); wall(4, 0.14, 152, 0.8); for (const s of [-1, 1]) { b.put(new THREE.BoxGeometry(1.05, 0.12, D), white, [152 + s * 1.5, 5.02, z - D / 2], [0, 0, -s * 0.24]); wall(0.12, 1.5, 152 + s * 1.05, 5.75) } b.box(white, 4, 5.8, 0.1, [152, 3.7, z - D]); b.box(brick, 3.76, 4, 0.06, [152, 2.86, z - D + 0.09]); for (const x of [150.15, 153.85]) b.box(brick, 0.06, 4, D - 0.1, [x, 2.86, z - D / 2 - 0.02]); b.box(brick, 3.76, 0.08, D - 0.1, [152, 0.9, z - D / 2 - 0.02])
    for (const s of [-1, 1]) b.put(new THREE.BoxGeometry(0.9, 0.1, D), white, [152 + s * 0.72, 6.75, z - D / 2], [0, 0, -s * 0.6]); b.cyl(white, 0.36, 3.6, [152, 8.7, z - 1], undefined, 28); for (const y of [7.4, 9, 10.4]) b.cyl(zinc, 0.39, 0.06, [152, y, z - 1], undefined, 28); for (const x of [150.2, 153.8]) for (const d of [0.15, D - 0.15]) { b.box(blue, 0.16, 0.76, 0.16, [x, 0.38, z - d]); b.box(concrete, 0.4, 0.1, 0.4, [x, 0.05, z - d]) }
    b.pipe(steel, COIL, 0.1, 0.32, 14); for (const [x, y] of [[150.4, 4.05], [153.7, 3.35], [150.4, 2.65]]) b.box(steel, 0.1, 1.1, 0.06, [x, y, -3.22]); b.pipe(pipe, [[155.2, 2.3, -3], [156.8, 2.3, -3], [156.8, 4.1, -2.8], [159.1, 4.1, -2.8]], 0.16, 0.4, 18); this.rail(b, [150.9, 5.2, z - D + 0.1], [153.1, 5.2, z - D + 0.1], 4); void dark; void sand
    for (let i = 0; i < 5; i++) { const x = 150.7 + i * 0.65; b.cyl(steel, [0.13, 0.09], 0.24, [x, 1.02, -3.7], undefined, 16); b.rod(steel, [x, 0.4, -3.7], [x, 0.9, -3.7], 0.04, 8) } b.rod(steel, [150.4, 0.4, -3.7], [153.6, 0.4, -3.7], 0.05, 10); this.zone(b)
    this.face(3.5, 1.5, [152, 1.86, -3.55], ' float x=(P.x-150.7)/.65, f=fract(x+.5)-.5, h=(P.y-1.12)/1.2; float w=.24*(1.-h)*(.5+1.3*h)*(1.+.2*sin(h*9.-uT*13.+floor(x+.5)*2.)); float k=1.-smoothstep(w*.4,w,abs(f+.05*h*sin(uT*7.+h*7.+floor(x+.5)))); if(x<-.5||x>4.5||h<0.||h>1.) k=0.; diffuseColor=vec4(mix(vec3(.25,.5,1.),vec3(1.,.72,.3),smoothstep(.05,.45,h))*1.5,k*(1.-smoothstep(.35,.85,h))*.8);', true)
  }
  private column() {
    const b = new Batch(), { white, zinc, concrete, deck, pipe } = this.m, { steel } = this.i, [X, , Z] = COLUMN, R = 1.55
    b.vessel(white, this.cut, R, 15.2, 0.07, 0.6, [X, 8.5, Z]); b.put(halfTube(R - 0.08, R + 0.02, 0.9), white, [X, 0.9, Z]); b.put(new THREE.CylinderGeometry(R + 0.4, R + 0.4, 0.2, 40), concrete, [X, 0.1, Z - 0.2])
    const LV = ['residue', 'diesel', 'diesel', 'kero', 'kero', 'naphtha', 'naphtha', 'lpg'] as const
    const tray = (y: number, side: number, m: THREE.Material) => { const s = new THREE.Shape(), r = R - 0.08, c = 0.74 * r, a = Math.acos(0.74); s.moveTo(side * c, 0); s.lineTo(side * c, Math.sin(a) * r); for (let i = 0; i <= 16; i++) { const t = a + ((Math.PI - a) * i) / 16; s.lineTo(side * Math.cos(t) * r, Math.sin(t) * r) } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).rotateX(-H); b.put(g, steel, [X, y, Z]); b.put(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }).rotateX(-H), m, [X, y + 0.05, Z - 0.004]); b.box(steel, 0.03, 0.74, Math.sin(a) * r, [X + side * c, y - 0.2, Z - (Math.sin(a) * r) / 2]) }
    for (let i = 0; i < 12; i++) tray(5.5 + i * 0.86, i % 2 ? 1 : -1, this.i[LV[Math.min(7, 1 + Math.floor((i * 7) / 12))]]); for (let i = 0; i < 2; i++) tray(2.2 + i * 0.86, i % 2 ? 1 : -1, this.i.residue)
    // platforms and ladder behind, draws on the right
    for (const y of [5.2, 9.4, 13.4]) { b.put(new THREE.RingGeometry(R, R + 0.6, 40, 1, 0.15, Math.PI - 0.3).rotateX(-H), deck, [X, y, Z]); b.put(new THREE.RingGeometry(R, R + 0.6, 40, 1, 0.15, Math.PI - 0.3).rotateX(H), deck, [X, y - 0.02, Z], [0, Math.PI, 0], [1, 1, 1]); for (const h of [0.28, 0.5]) b.put(new THREE.TorusGeometry(R + 0.58, 0.014, 5, 40, Math.PI - 0.3).rotateX(-H).rotateY(0.15), this.m.sand, [X, y + h, Z]) } this.ladder(b, X - 1.2, Z - 1.35, 0.4, 13.8)
    const { kero, diesel, residue } = this.i, K: V3[] = [[X + 1.45, 9.35, Z], [162.9, 9.35, Z], [162.9, 0.7, Z], [162.9, 0.4, -12.4]], D: V3[] = [[X + 1.45, 7.6, Z], [162.5, 7.6, Z], [162.5, 0.7, Z], [162.5, 0.4, -12.4]], S: V3[] = [[X, 0.4, Z - 0.1], [X + 0.4, 0.3, Z + 0.3], [162.1, 0.3, Z], [162.1, 0.3, -12.4]]
    b.pipe(kero, K, 0.09, 0.3); b.pipe(diesel, D, 0.09, 0.3); b.pipe(residue, S, 0.1, 0.2); for (const [y, x] of [[9.35, 162.3], [7.6, 162.25]]) b.flange(zinc, this.m.dark, 0.17, 0.05, [x, y, Z], 'x')
    b.pipe(pipe, [[X, 16.6, Z], [X, 17.2, Z], [164.6, 17.2, -5.4], [164.6, 11.8, -5.4]], 0.17, 0.5, 18); this.zone(b)
    // products wait in tanks behind; LPG in spheres
    const t = new Batch(); this.roofTank(t, 157, -15.6, 2, 2.4, 1.9, false); this.roofTank(t, 162.4, -15.6, 2, 2.4, 1.6, false); for (const x of [167.4, 171.4]) { t.put(new THREE.SphereGeometry(1.35, 32, 22), white, [x, 2.2, -15.6]); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; t.rod(white, [x + Math.cos(a) * 1.25, 0, -15.6 + Math.sin(a) * 1.25], [x + Math.cos(a) * 1.25, 2.1, -15.6 + Math.sin(a) * 1.25], 0.07, 8) } } this.zone(t)
    this.face(2 * R - 0.14, 15.4, [X, 8.6, Z + 0.004], ` float y=P.y,x=(P.x-160.6)/1.48; if(y<.9&&x*x+pow((.9-y)/.53,2.)>1.) discard; float k=clamp((y-1.4)/14.4,0.,1.); float lv=1.5+.012*sin(x*9.+uT*2.);
 if(y<lv) diffuseColor=vec4(vec3(.03,.016,.01)*(.8+.8*fbm(vec3(x*2.,y*4.,uT*.1))),1.);
 else { float i=floor((y-5.5)/.86), yy=fract((y-5.5)/.86)*.86, side=mod(i,2.)<.5?-1.:1.; bool tr=y>5.5&&i<12.; float flash=exp(-1.6*abs(y-4.2)); float v=fbm(vec3(x*3.2+.3*sin(y*2.),y*1.5-uT*.9,uT*.12)); vec3 c=heat(k); float a=smoothstep(.4,.75,v)*.34+.12+flash*.2;
  if(flash>.25&&x<.2){ float j=dots(vec2(x*9.-uT*3.,(y-4.1)*9.+x*3.),.3)*(1.-smoothstep(-.9,.3,x)); c=mix(c,vec3(.04,.02,.01),j); a=max(a,j*.9); }
  if(tr){ bool dc=x*side>.74; if(!dc&&yy>.05&&yy<.3){ float b2=dots(vec2(x*16.,yy*16.-uT*4.),.3)*(1.-smoothstep(.12,.3,yy)); c=mix(c*1.05,vec3(1.,.95,.85),b2*.6); a=max(a,mix(.85,.0,smoothstep(.12,.2,yy))+b2*.7); } if(i<11.&&x*side<-.74&&yy>.29){ float f=fbm(vec3(x*20.,y*2.+uT*2.2,3.)); c*=.9; a=.55+.45*f; } if(yy<.05&&!dc) a=0.; }\n  else if(y>4.65&&x<-.74){ float f=fbm(vec3(x*20.,y*2.+uT*2.2,3.)); c*=.9; a=.55+.45*f; }
  else if(y<4.){ float r2=dots(vec2(x*9.,y*7.+uT*3.),.24); c=mix(c,vec3(.04,.02,.01),r2); a=max(a*.6,r2*.8); }
  diffuseColor=vec4(c,clamp(a,0.,1.)); }`, true)
    const ball = (c: number, path: V3[], from: number, to: number) => { const m = this.mesh(new THREE.SphereGeometry(0.17, 18, 14), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45 })); this.cuts.push({ m, path, from, to }) }, f: V3 = [160.4, 4.4, -2.7]
    ball(CUT.kero, [f, [160.2, 9.9, -2.7], [161.8, 9.9, -2.7], ...K], 5.49, 5.84); ball(CUT.diesel, [f, [161, 8.2, -2.7], [161.8, 8.2, -2.7], ...D], 5.49, 5.78); ball(CUT.residue, [f, [160.5, 0.6, -2.7], ...S], 5.49, 5.72); ball(CUT.lpg, [[168.9, 5.2, -2.7], [168.9, 9.8, -2.8], [168.9, 9.8, -10], [168.9, 0.6, -10], [168.4, 0.6, -14]], 5.9, 6.0)
  }
  private lightEnds() {
    const b = new Batch(), { white, zinc, blue, dark, deck, pipe, concrete } = this.m, { steel, naphtha, lpg } = this.i, z = -5.4
    // steel frame with the fan cooler on top and the drum below it
    for (const x of [163.3, 166.7]) for (const d of [-1.3, 1.3]) { b.box(blue, 0.16, 11, 0.16, [x, 5.5, z + d]); b.box(concrete, 0.4, 0.1, 0.4, [x, 0.05, z + d]) } for (const y of [3.8, 7.7, 10.9]) { for (const d of [-1.3, 1.3]) b.box(blue, 3.5, 0.16, 0.12, [165, y, z + d]); for (const x of [163.3, 166.7]) b.box(blue, 0.12, 0.16, 2.6, [x, y, z]); if (y < 10) b.box(deck, 3.4, 0.05, 2.6, [165, y + 0.1, z]) } for (const [a, c] of [[0, 3.8], [3.8, 7.7]]) b.rod(blue, [163.3, a, z - 1.3], [166.7, c, z - 1.3], 0.05)
    b.box(zinc, 3.6, 0.34, 2.8, [165, 11.4, z]); for (let i = 0; i < 14; i++) b.box(dark, 0.05, 0.36, 2.7, [163.4 + i * 0.246, 11.41, z]); for (const x of [164.15, 165.85]) { b.put(new THREE.CylinderGeometry(0.72, 0.72, 0.3, 32, 1, true), white, [x, 11.72, z]); const g = new THREE.Group(), w = new Batch(); for (let i = 0; i < 4; i++) w.box(steel, 1.3, 0.03, 0.18, [0, 0, 0], [0.3, (i * Math.PI) / 4, 0]); w.cyl(dark, 0.12, 0.12, [0, 0, 0]); w.flush(g); g.position.set(x, 11.76, z); this.fans.push(g); this.root.add(g) }
    b.put(new THREE.CapsuleGeometry(0.5, 2, 8, 24).rotateZ(H), white, [165, 8.6, z]); for (const x of [164.3, 165.7]) b.box(blue, 0.2, 0.4, 0.8, [x, 8, z]); b.pipe(pipe, [[166.2, 11.2, z], [166.2, 9.6, z], [165.6, 9.6, z], [165.6, 9, z]], 0.1, 0.2)
    b.pipe(pipe, [[164.4, 8.1, z], [164.4, 6.4, z], [163.1, 6.4, -4.4], [163.1, 15.3, -5], [158.7, 15.3, -5], [158.7, 15.3, -3.4], [159.3, 15.3, -3.2]], 0.09, 0.3) // reflux, back to the top tray
    b.pipe(naphtha, [[166.2, 8.2, z], [166.2, 5.2, z], [168.4, 5.2, -2.8]], 0.09, 0.3)
    b.vessel(white, this.cut, 0.5, 8, 0.05, 0.3, [168.9, 5, -2.8]); b.cyl(concrete, 0.7, 0.4, [168.9, 0.2, -2.9]); b.put(halfTube(0.42, 0.52, 0.5), white, [168.9, 0.8, -2.8]); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1; b.put(new THREE.CylinderGeometry(0.44, 0.44, 0.04, 20, 1, false, H + (s > 0 ? 0.5 : 0), Math.PI - 0.5), i > 4 ? lpg : naphtha, [168.9, 1.9 + i * 0.75, -2.8]) }
    b.pipe(lpg, [[168.9, 9.3, -2.8], [168.9, 9.8, -2.8], [168.9, 9.8, -10], [168.9, 0.6, -10], [168.4, 0.6, -14.3]], 0.08, 0.3); b.pipe(naphtha, [[168.9, 0.75, -2.7], [168.9, 0.5, -2.6], [170.6, 0.5, -2.8], [170.6, 6.5, -2.8], [172, 6.5, -2.8], [172, 6.1, -2.8]], 0.1, 0.3); this.zone(b)
    this.face(0.88, 8.2, [168.9, 5, -2.8 + 0.004], ' float x=(P.x-168.9)/.44,y=P.y; if(y<1.&&x*x+pow((1.-y)/.24,2.)>1.) discard; float v=fbm(vec3(x*3.,y*1.8-uT*.9,2.)); diffuseColor=vec4(mix(vec3(.6,.36,.13),vec3(.88,.7,.42),smoothstep(2.,8.,y)),y<1.35?1.:smoothstep(.42,.7,v)*.4+.1);', true)
  }

  // ---- stop 7: conversion and blending -------------------------------------------------------------------------
  /** Upright reactor cut open, with its catalyst beds given as [top, bottom]. */
  private reactor(b: Batch, x: number, r: number, y0: number, y1: number, beds: [number, number][], tint: string) {
    const { white, concrete, zinc, dark, sand } = this.m, z = -2.8, L = y1 - y0; b.vessel(white, this.cut, r, L, 0.07, r * 0.42, [x, (y0 + y1) / 2, z]); b.put(halfTube(r - 0.06, r + 0.02, y0), white, [x, y0, z]); b.cyl(concrete, r + 0.25, 0.16, [x, 0.08, z - 0.1]); b.flange(zinc, dark, 0.22, 0.07, [x, y1 + r * 0.42 + 0.06, z])
    for (const [t, l] of beds) { b.put(new THREE.CylinderGeometry(r - 0.08, r - 0.08, 0.05, 28, 1, false, H, Math.PI), this.i.steel, [x, l, z]); b.put(new THREE.CylinderGeometry(r - 0.08, r - 0.08, 0.02, 28, 1, false, H, Math.PI), this.i.brick, [x, t, z]); this.face(2 * r - 0.16, t - l, [x, (t + l) / 2, z + 0.004], ` vec2 q=pellet(P.xy*9.); float k=1.-smoothstep(.40,.47,q.x); vec3 p=mix(${tint},vec3(.62,.55,.46),q.y*.5)*(.55+.75*sqrt(clamp(1.-q.x*q.x*4.,0.,1.))); float w=fbm(vec3(P.x*3.,P.y*2.2+uT*1.1,3.)); diffuseColor.rgb=mix(vec3(.5,.29,.09)*(.35+1.3*smoothstep(.35,.7,w)),p*(.9+.35*smoothstep(.5,.75,w)),k);`) } void sand
  }
  private reforming() {
    const b = new Batch(), { white, zinc, dark, blue, pipe, concrete, deck } = this.m, { water, naphtha, steel } = this.i
    this.reactor(b, 172, 0.85, 1.3, 5.6, [[5.1, 3.7], [3.2, 1.7]], 'vec3(.16,.26,.33)'); b.pipe(water, [[171.4, 0.5, -9], [171.4, 7.4, -5], [170.6, 7.4, -2.9], [170.6, 6.6, -2.9]], 0.06, 0.3); this.ladder(b, 172.95, -3.3, 0, 5.6)
    b.pipe(naphtha, [[172, 0.95, -2.8], [172, 0.5, -2.7], [173.6, 0.5, -2.7]], 0.1, 0.25); b.put(new THREE.CapsuleGeometry(0.34, 0.7, 6, 20), white, [174, 0.95, -2.9]); for (const s of [-1, 1]) b.box(blue, 0.08, 0.5, 0.3, [174 + s * 0.3, 0.25, -2.9]); b.pipe(pipe, [[174, 1.6, -2.9], [174, 2.3, -2.9], [174, 2.3, -9], [174, 0.4, -9]], 0.06, 0.25) // drum where the gas with the sulphur leaves
    b.pipe(naphtha, [[174.3, 0.5, -2.7], [174.8, 0.5, -2.7], [REACTORS[0] - 1.4, 0.5, -5.6], [REACTORS[0] - 1.4, 0.6, -6.2], [REACTORS[0] - 1.4, 1, -6.2]], 0.1, 0.25)
    REACTORS.forEach((x, i) => {
      this.reactor(b, x, 0.72, 1.4, 5.2, [[4.7, 1.8]], 'vec3(.42,.40,.36)'); const h = x - 1.4 // each reactor has its heater behind it
      b.box(white, 2.1, 3.2, 1.9, [h, 2.3, -6.3]); b.box(dark, 2.14, 0.08, 1.94, [h, 1.7, -6.3]); b.box(dark, 2.14, 0.08, 1.94, [h, 3, -6.3]); for (const s of [-0.85, 0.85]) for (const d of [-0.75, 0.75]) b.box(blue, 0.14, 0.7, 0.14, [h + s, 0.35, -6.3 + d]); b.put(new THREE.CylinderGeometry(0.34, 1.2, 0.8, 4, 1).rotateY(Math.PI / 4), white, [h, 4.3, -6.3]); b.cyl(white, 0.26, 2.6, [h, 5.9, -6.3], undefined, 22); b.cyl(zinc, 0.29, 0.06, [h, 7.1, -6.3], undefined, 22); b.box(steel, 0.5, 0.3, 0.03, [h, 1.25, -5.34])
      b.pipe(naphtha, [[h + 0.55, 3.8, -5.8], [h + 0.55, 6.3, -5.4], [x, 6.3, -4.4], [x, 6.3, -2.8], [x, 5.7, -2.8]], 0.1, 0.35)
      if (i < 2) b.pipe(naphtha, [[x, 1, -2.8], [x, 0.5, -2.7], [REACTORS[i + 1] - 1.4, 0.5, -4.4], [REACTORS[i + 1] - 1.4, 0.6, -5.4], [REACTORS[i + 1] - 1.4, 1, -5.6]], 0.1, 0.3)
    }); b.box(deck, 8.4, 0.05, 0.9, [180, 5.5, -4]); this.rail(b, [175.9, 5.52, -4.4], [184.1, 5.52, -4.4], 10); for (const x of [176, 178.6, 181.4, 184]) b.box(blue, 0.12, 5.5, 0.12, [x, 2.75, -4.3]); b.box(concrete, 9, 0.1, 6, [179.6, 0.05, -5.2])
    b.pipe(naphtha, [[REACTORS[2], 1, -2.8], [REACTORS[2], 0.5, -2.7], [184.4, 0.6, -2.6], [187.8, 0.6, -2.6], [188.2, 0.6, -3.2]], 0.1, 0.3); this.zone(b)
  }
  private blending() {
    const b = new Batch(), { white, concrete, pipe, zinc, dark, sand } = this.m, { fuel, kero, lpg } = this.i, X = 189.4, Z = -3.2, R = 1.8, h = 3
    for (const [x, m] of [[185.4, lpg], [186, kero], [186.6, fuel]] as const) { b.pipe(m, [[x, 0.4, -12], [x, 0.4, -6], [x, 1.7, -5], [x, 1.7, -2.6], [x, 0.7, -2.6]], 0.08, 0.3); b.box(this.m.blue, 0.2, 0.22, 0.2, [x, 1.2, -2.6]); this.wheel(b, [x, 1.2, -2.42], 'z', 0.11) } b.cyl(zinc, 0.15, 0.7, [187.3, 0.6, -2.6], [0, 0, H], 20); for (const x of [186.95, 187.65]) b.flange(zinc, dark, 0.22, 0.05, [x, 0.6, -2.6], 'x')
    b.put(halfTube(R - 0.06, R, h, 44), white, [X, h, Z]); for (const s of [-1, 1]) b.box(this.cut, 0.07, h, 0.012, [X + s * (R - 0.03), h / 2, Z]); b.put(new THREE.ConeGeometry(R + 0.06, 0.42, 44, 1, true, H, Math.PI), white, [X, h + 0.21, Z]); b.put(new THREE.ConeGeometry(R + 0.02, 0.4, 44, 1, true, H, Math.PI).scale(1, 1, 1), white, [X, h + 0.19, Z]); for (const s of [-1, 1]) b.rod(this.cut, [X, h + 0.41, Z], [X + s * R, h, Z], 0.03, 6); b.put(new THREE.CylinderGeometry(R - 0.07, R - 0.07, 0.1, 44, 1, false, H, Math.PI), sand, [X, 2.05, Z]); b.box(this.cut, 2 * R - 0.14, 0.1, 0.012, [X, 2.05, Z]); b.cyl(concrete, R + 0.3, 0.1, [X, 0.05, Z - 0.2], undefined, 44)
    b.pipe(pipe, [[191.1, 0.5, Z], [192.2, 0.45, Z], [193.4, 0.45, -5.6], [194, 0.45, -6]], 0.13, 0.4); this.zone(b)
    this.face(2 * R - 0.12, 1.94, [X, 1.03, Z + 0.006], ' float n=fbm(vec3(P.x*2.2+sin(P.y*3.+uT*.7)*.5,P.y*3.-uT*.2,uT*.12)); diffuseColor.rgb=FUEL*(.55+1.*n);')
  }

  // ---- stop 8: depot, road tanker, filling station -------------------------------------------------------------
  private depot() {
    const b = new Batch(), { white, zinc, dark, concrete, pipe, blue, sand, red } = this.m
    for (const [x, z] of [[195.6, -6], [195.6, -11.6], [200.6, -11.6]]) { b.cyl(white, 1.95, 2.8, [x, 1.4, z], undefined, 44); b.put(new THREE.ConeGeometry(2, 0.4, 44), white, [x, 3, z]); for (const y of [0.95, 1.9]) b.put(new THREE.TorusGeometry(1.96, 0.016, 6, 48).rotateX(H), zinc, [x, y, z]); b.cyl(concrete, 2.25, 0.1, [x, 0.05, z], undefined, 44); for (let i = 0; i < 22; i++) { const a = -2.4 + i * 0.075; b.box(zinc, 0.2, 0.025, 0.24, [x + Math.cos(a) * 2.08, ((i + 0.5) / 22) * 2.8, z - Math.sin(a) * 2.08], [0, a, 0]) } }
    // loading rack: a roof over the road, the metered arm on an island in front
    for (const x of [199.2, 203.6]) for (const z of [-5.2, -0.9]) b.box(blue, 0.16, 4.4, 0.16, [x, 2.2, z]); b.box(white, 5.4, 0.18, 5.2, [201.4, 4.62, -3.05]); b.box(blue, 5.5, 0.12, 0.1, [201.4, 4.5, -0.5]); b.box(concrete, 3.4, 0.16, 0.8, [201.2, 0.08, -0.9])
    b.pipe(pipe, [[197.4, 0.45, -6], [198.6, 0.45, -6], [199.2, 0.45, -5.4], [199.2, 4.3, -5.4], [199.2, 4.3, -0.9], [200.9, 4.3, -0.9], [200.9, 0.95, -0.9]], 0.1, 0.3); b.box(sand, 0.4, 0.55, 0.3, [200.9, 1.45, -0.9]); b.box(dark, 0.28, 0.18, 0.02, [200.9, 1.55, -0.74]); b.cyl(red, 0.06, 0.4, [202.4, 0.36, -0.9], undefined, 12)
    // the road: asphalt, lines, posts
    const road = this.shell(shade(new THREE.MeshStandardMaterial({ color: 0x5b5f61, roughness: 0.95 }), {}, '', ' float n=fbm(P*3.),m=fbm(vec3(P.x*.4,1.,P.z*3.)); diffuseColor.rgb*=.8+.2*n+.18*m; float d=abs(P.z+3.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68),step(abs(d-1.55),.045)*.85); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.44,.3),smoothstep(1.6,1.95,d+n*.3)*.8);')); b.box(road, 92, 0.05, 3.8, [244.5, 0.025, -3])
    for (let x = 206; x < 290; x += 6) { b.rod(zinc, [x, 0, -6], [x, 3.4, -6], 0.04, 6); b.rod(zinc, [x, 3.4, -6], [x, 3.55, -5.1], 0.03, 6); b.box(dark, 0.14, 0.05, 0.4, [x, 3.55, -5]) } this.zone(b)
    const h = new Batch(); h.pipe(this.i.dark, [[200.9, 1, -0.9], [200.9, 0.62, -0.95], [200.9, 0.5, -1.8], [TRUCK_A - 0.6, 0.7, -2.42]], 0.06, 0.25); h.flush(this.hoseA); this.root.add(this.hoseA)
  }
  private roadTanker() {
    const { white, blue, dark, zinc, red, rubber } = this.mv, b = new Batch(), e = (g: THREE.BufferGeometry) => g.scale(1, 0.86, 1)
    b.put(e(new THREE.CapsuleGeometry(0.72, 4.3, 6, 32).rotateZ(H).scale(0.94, 1, 1)), zinc, [-1.1, 1.5, 0]); for (let i = 0; i < 6; i++) b.put(e(new THREE.TorusGeometry(0.725, 0.02, 6, 40).rotateY(H)), white, [-3.1 + i * 0.8, 1.5, 0]); b.box(dark, 3.9, 0.05, 0.5, [-1.1, 2.13, 0]); for (let i = 0; i < 4; i++) b.cyl(zinc, 0.17, 0.08, [-2.6 + i, 2.18, 0], undefined, 18); for (const s of [-1, 1]) b.rod(zinc, [-3, 2.42, s * 0.25], [0.8, 2.42, s * 0.25], 0.014, 5)
    b.box(dark, 5.6, 0.14, 0.7, [-0.9, 0.78, 0]); b.box(dark, 3.6, 0.12, 0.8, [2, 0.6, 0]); for (let i = 0; i < 4; i++) b.cyl(zinc, 0.075, 0.12, [-1.05 + i * 0.3, 0.72, 0.62], [H, 0, 0], 14); b.box(dark, 1.4, 0.24, 0.3, [-0.6, 0.72, 0.42]); b.box(red, 0.05, 0.2, 1.2, [-3.75, 0.86, 0])
    const s = new THREE.Shape([[1.95, 0.55], [3.35, 0.55], [3.38, 1.15], [3.22, 1.98], [2.95, 2.18], [1.95, 2.18]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }).translate(0, 0, -0.65), blue); const w = new THREE.Shape([[2.45, 1.3], [3.24, 1.3], [3.12, 1.86], [2.45, 1.86]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ExtrudeGeometry(w, { depth: 1.43, bevelEnabled: false }).translate(0, 0, -0.715), dark); b.put(new THREE.BoxGeometry(0.02, 0.62, 1.14), dark, [3.37, 1.55, 0], [0, 0, 0.195]); b.box(dark, 0.06, 0.24, 1.1, [3.42, 0.95, 0]); b.box(white, 0.1, 0.16, 1.38, [3.4, 0.62, 0]); for (const z of [-0.5, 0.5]) b.box(white, 0.04, 0.12, 0.24, [3.44, 0.78, z]); b.rod(zinc, [1.8, 0.7, -0.5], [1.8, 2.5, -0.5], 0.06, 10); for (const z of [-0.78, 0.78]) b.box(dark, 0.06, 0.4, 0.16, [3.2, 1.6, z])
    b.flush(this.truck); for (const x of [-3, -2.2, 1.9, 2.95]) for (const z of [-0.62, 0.62]) this.tyre(x, z, 0.36, 0.26, this.truck, 'truck', rubber, zinc, 0)
    const c = new Batch(); c.put(e(new THREE.CapsuleGeometry(0.66, 4.2, 4, 20).rotateZ(H).scale(0.94, 1, 1)), this.i.fuel, [-1.1, 1.5, 0]); c.flush(this.truck, false); this.truck.position.set(TRUCK_A, 0, -3); this.root.add(this.truck)
  }
  private tyre(x: number, z: number, r: number, w: number, at: THREE.Object3D, kind: 'truck' | 'car', rubber: M, rim: M, spokes: number) {
    const b = new Batch(), g = new THREE.Group(), s = Math.sign(z) || 1; b.put(new THREE.LatheGeometry([[r * 0.62, -w / 2], [r * 0.93, -w / 2], [r, -w * 0.36], [r, w * 0.36], [r * 0.93, w / 2], [r * 0.62, w / 2]].map((p) => new THREE.Vector2(p[0], p[1])), 34).rotateX(H), rubber); b.cyl(rim, r * 0.64, w * 0.7, [0, 0, 0], [H, 0, 0], 28); b.cyl(rim, r * 0.16, w * 0.16, [0, 0, s * w * 0.42], [H, 0, 0], 14)
    if (spokes) { for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2; b.box(rim, r * 0.5, r * 0.15, 0.03, [Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * w * 0.4], [0, 0, a]) } b.put(new THREE.TorusGeometry(r * 0.6, 0.012, 6, 30), rim, [0, 0, s * w * 0.42]) } else for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; b.cyl(rubber, r * 0.05, 0.03, [Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, s * w * 0.36], [H, 0, 0], 8) }
    b.flush(g); g.position.set(x, r, z); at.add(g); this.wheels.push([g, kind])
  }
  private station() {
    const b = new Batch(), { white, blue, dark, concrete, sand, zinc, red } = this.m, { steel } = this.i, z = -1.2, y = -2.1, r = 0.95
    // the pit around the tank, filled with gravel in real life; here only its back and sides are drawn
    const gravel = this.shell(shade(new THREE.MeshStandardMaterial({ color: 0x9c9284, roughness: 1, side: THREE.BackSide }), {}, '', ' vec3 q=P*11.; float n=vn(q),m=vn(q*2.1+3.); diffuseColor.rgb*=.45+.6*n+.25*m; hgt=.03*n;')); this.mesh(new THREE.BoxGeometry(6.3, 2.85, 2.5), gravel, [226.05, -1.975, -1.249])
    b.vessel(white, this.cut, r, 4.7, 0.06, 0.2, [226, y, z], true); b.vessel(sand, this.cut, r + 0.13, 4.8, 0.05, 0.26, [226, y, z - 0.004], true) // two walls with a gap between them
    for (const x of [224.4, 227.6]) b.box(concrete, 0.5, 0.36, 1.2, [x, -3.2, z - 0.6]); b.box(concrete, 8.6, 0.08, 3.1, [226.4, 0.0, -1.55 - 0.02])
    b.rod(steel, [224.3, 0.04, z + 0.03], [224.3, -2.8, z + 0.03], 0.06, 12); b.cyl(dark, 0.16, 0.06, [224.3, 0.06, z + 0.03]); b.rod(steel, [227.9, -0.35, z + 0.03], [227.9, -2.5, z + 0.03], 0.045, 12); b.cyl(steel, 0.11, 0.42, [227.9, -2.68, z + 0.04], undefined, 18); b.cyl(dark, 0.1, 0.1, [227.9, -2.93, z + 0.04], undefined, 18); b.cyl(steel, 0.2, 0.4, [227.9, -0.78, z], undefined, 20); b.pipe(steel, [[227.9, -0.36, z + 0.03], [227.95, -0.3, z], [229.9, -0.3, -1.6], [229.9, 0.2, -1.6]], 0.045, 0.12)
    b.pipe(zinc, [[226.8, -1.1, z - 0.3], [226.8, -0.3, z - 0.5], [226.8, -0.3, -5.6], [226.8, 3.2, -5.6]], 0.035, 0.1) // vent
    // dispenser, island, canopy, shop
    b.box(concrete, 2.2, 0.16, 0.8, [229.9, 0.1, -1.6]); b.box(blue, 0.62, 1.5, 0.42, [229.9, 0.93, -1.6]); b.box(white, 0.66, 0.34, 0.46, [229.9, 1.82, -1.6]); b.box(dark, 0.42, 0.24, 0.02, [229.9, 1.5, -1.38]); b.box(dark, 0.42, 0.24, 0.02, [229.9, 1.5, -1.82]); b.box(red, 0.62, 0.05, 0.44, [229.9, 0.4, -1.6])
    for (const x of [227.6, 235.6]) b.box(white, 0.26, 4, 0.26, [x, 2, -5.2]); b.box(white, 10.4, 0.42, 5.2, [231.6, 4.2, -3.6]); b.box(blue, 10.5, 0.14, 5.3, [231.6, 4.2, -3.6])
    b.box(sand, 6, 2.6, 3, [232, 1.3, -10.4]); b.box(white, 6.3, 0.16, 3.3, [232, 2.68, -10.4]); b.box(dark, 3.6, 1.5, 0.04, [231.4, 1.1, -8.88]); b.box(dark, 0.9, 1.9, 0.04, [234, 0.95, -8.88]); for (let i = 0; i < 4; i++) b.box(white, 0.06, 1.5, 0.05, [229.7 + i * 1.13, 1.1, -8.87]); this.zone(b)
    this.face(5, 1.8, [226, y, z + 0.006], ' float h=P.y+2.1,x=P.x,e=x<223.65?(223.65-x)/.14:x>228.35?(x-228.35)/.14:0.; if(h*h/.79+e*e>1.) discard; float top=mix(-.35,.28,uFill)+.012*sin(x*6.+uT*2.); if(h>top) discard; float n=fbm(vec3(x*2.-uT*.1,h*4.,uT*.1)); diffuseColor.rgb=FUEL*(.6+.9*n); if(h>top-.025) diffuseColor.rgb*=1.5;')
    const h = new Batch(); h.pipe(this.i.dark, [[TRUCK_B - 0.6, 0.7, -2.42], [TRUCK_B - 0.6, 0.35, -2.2], [224.1, 0.2, -1.6], [224.3, 0.3, z + 0.03], [224.3, 0.08, z + 0.03]], 0.055, 0.14); h.flush(this.hoseB); this.root.add(this.hoseB)
    const q = new Batch(); q.pipe(this.i.dark, [[230.15, 1.6, -1.6], [230.4, 1.7, -1.5], [230.7, 0.55, -1.5], [231.25, 0.95, -1.72]], 0.03, 0.3); q.rod(this.i.steel, [231.38, 0.93, -1.8], [231.56, 0.88, -1.97], 0.02, 8); q.box(red, 0.2, 0.09, 0.07, [231.3, 0.96, -1.75], [0, 0.6, 0.2]); q.flush(this.nozzle); this.root.add(this.nozzle)
  }

  // ---- stop 9: the car -----------------------------------------------------------------------------------------
  private theCar() {
    const { dark, zinc, rubber } = this.mv, sh = this.shell, body = (c: number, rough: number, metal: number) => sh(new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, side: THREE.DoubleSide })), far = { paint: body(0x4d7186, 0.32, 0.25), glass: body(0x27343b, 0.12, 0.3), trim: body(0x23282b, 0.7, 0.1), lamp: body(0xe6e8e2, 0.2, 0) }, near = Object.fromEntries(Object.entries(far).map(([k, m]) => { const c = m.clone(); sh(c); this.nearMats.push(c); return [k, c] })) as typeof far
    const Z = -0.86, a = new Batch(), n = new Batch(); for (const [k, g] of Object.entries(carBody(-1))) a.put(g, far[k as keyof typeof far], [0, 0, Z]); for (const [k, g] of Object.entries(carBody(1))) n.put(g, near[k as keyof typeof far], [0, 0, Z])
    // floor, seats, dashboard, axles: behind the cut
    a.box(dark, 3.4, 0.05, 0.8, [-0.35, 0.27, Z - 0.41]); const seat = this.i.brick; for (const x of [-0.72, 0.14]) { a.put(new THREE.BoxGeometry(0.5, 0.14, 0.46), seat, [x, 0.5, Z - 0.36]); a.put(new THREE.BoxGeometry(0.13, 0.6, 0.46), seat, [x - 0.27, 0.8, Z - 0.36], [0, 0, 0.18]); a.put(new THREE.BoxGeometry(0.09, 0.16, 0.24), seat, [x - 0.35, 1.18, Z - 0.36], [0, 0, 0.18]) } a.box(dark, 0.24, 0.3, 0.7, [0.86, 0.78, Z - 0.4]); a.put(new THREE.TorusGeometry(0.15, 0.016, 8, 26), dark, [0.62, 0.86, Z - 0.36], [0, H, 0.35]); a.box(dark, 0.05, 0.6, 0.76, [1.02, 0.58, Z - 0.4]); for (const x of [-1.4, 1.4]) a.rod(zinc, [x, 0.34, Z - 0.7], [x, 0.34, Z], 0.035, 8)
    a.flush(this.car); n.flush(this.near); this.car.add(this.near); for (const x of [-1.4, 1.4]) { this.tyre(x, Z - 0.74, 0.34, 0.2, this.car, 'car', rubber, zinc, 5); const nr = rubber.clone(), nz = zinc.clone(); for (const [c, o] of [[nr, rubber], [nz, zinc]] as const) { c.onBeforeCompile = o.onBeforeCompile; c.customProgramCacheKey = o.customProgramCacheKey; sh(c); this.nearMats.push(c) } this.tyre(x, Z + 0.74, 0.34, 0.2, this.near, 'car', nr, nz, 5) }
    // fuel tank cut open, with its pump, the filler neck and the line to the engine
    const f = new Batch(), { steel, dark: d } = this.i, z = -0.5; f.vessel(d, steel, 0.15, 0.64, 0.018, 0.06, [-0.98, 0.45, z], true); f.cyl(steel, 0.035, 0.2, [-0.84, 0.42, z + 0.01], undefined, 14); f.pipe(d, [[-1.42, 0.86, z + 0.42], [-1.36, 0.8, z + 0.2], [-1.3, 0.55, z], [-1.2, 0.5, z]], 0.03, 0.1); f.pipe(d, [[-0.84, 0.5, z + 0.01], [-0.84, 0.64, z + 0.01], [-0.55, 0.64, z + 0.01], [-0.5, 0.24, z + 0.02], [1.1, 0.24, z + 0.02], [1.2, 0.5, z + 0.02], [1.2, 0.76, z + 0.02], [1.52, 0.76, z + 0.02], [1.565, 0.745, z + 0.02]], 0.014, 0.06, 8); f.flush(this.works, false); this.car.add(this.works)
    this.face(0.7, 0.17, [-0.98, 0.4, z + 0.006], ' float h=P.y+.035,x=P.x; if(abs(x)>.345-.05*smoothstep(-.0,-.12,h)||h<-.0-.0) discard; diffuseColor.rgb=FUEL*(.7+.7*fbm(vec3(x*8.,h*14.,uT*.2)));', false, true, this.works); this.car.position.set(CAR_X, 0, -1.95); this.root.add(this.car)
  }
  private engine() {
    const e = new THREE.Group(), b = new Batch(), { steel, dark } = this.i, R = 0.2, cutM = new THREE.MeshStandardMaterial({ color: 0xc9cdcc, roughness: 0.7 }), z = -0.02
    // block and head: solid pieces with the bore, the ports and the crankcase taken out of the cut face
    const block = new THREE.Shape([[-0.36, 0.14], [-R, 0.14], [-R, 0.655], [-0.03, 0.735], [0.03, 0.735], [R, 0.655], [R, 0.14], [0.36, 0.14], [0.36, 0.86], [0.26, 0.98], [-0.26, 0.98], [-0.36, 0.86]].map((p) => new THREE.Vector2(p[0], p[1])))
    for (const k of [-1, 1]) { const port = new THREE.Path([[k * 0.055, 0.735], [k * 0.15, 0.697], [k * 0.19, 0.76], [k * 0.33, 0.8], [k * 0.33, 0.88], [k * 0.15, 0.85]].map((p) => new THREE.Vector2(p[0], p[1]))); block.holes.push(port) } for (const k of [-1, 1]) block.holes.push(new THREE.Path([[k * 0.24, 0.3], [k * 0.31, 0.3], [k * 0.31, 0.6], [k * 0.24, 0.6]].map((p) => new THREE.Vector2(p[0], p[1])))) // cooling water
    b.put(new THREE.ExtrudeGeometry(block, { depth: 0.3, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -0.3), steel, [0, 0, z]); b.put(new THREE.ShapeGeometry(block), cutM, [0, 0, z + 0.002]); b.box(dark, 0.74, 0.92, 0.02, [0, 0.42, z - 0.3])
    const sump = new THREE.Shape([[-0.36, 0.14], [-0.36, -0.1], [-0.26, -0.24], [0.26, -0.24], [0.36, -0.1], [0.36, 0.14], [0.32, 0.14], [0.32, -0.08], [0.24, -0.2], [-0.24, -0.2], [-0.32, -0.08], [-0.32, 0.14]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ExtrudeGeometry(sump, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.3), dark, [0, 0, z]); b.put(new THREE.ShapeGeometry(sump), cutM, [0, 0, z + 0.002])
    b.put(new THREE.CylinderGeometry(0.016, 0.024, 0.24, 14), dark, [-0.29, 0.735, z + 0.03], [0, 0, 0.95]); b.cyl(cutM, 0.02, 0.17, [0, 0.93, z + 0.02], undefined, 12); b.cyl(dark, 0.026, 0.07, [0, 0.82, z + 0.02], undefined, 6); b.cyl(steel, 0.012, 0.09, [0, 0.76, z + 0.02], undefined, 10)
    b.flush(e, false)
    const valve = () => { const g = new THREE.Group(), v = new Batch(); v.cyl(cutM, 0.01, 0.3, [0, 0.16, 0], undefined, 10); v.cyl(cutM, [0.018, 0.056], 0.035, [0, 0.0, 0], undefined, 20); v.cyl(dark, 0.03, 0.02, [0, 0.31, 0], undefined, 12); v.flush(g, false); return g }; this.inV = valve(); this.exV = valve(); for (const [g, k] of [[this.inV, -1], [this.exV, 1]] as const) { g.position.set(k * 0.105, 0.7, z + 0.02); g.rotation.z = -k * 0.36; e.add(g) }
    const c = new Batch(); c.cyl(dark, 0.075, 0.07, [0, 0, -0.03], [H, 0, 0], 26); c.cyl(cutM, 0.05, 0.1, [0, 0, 0], [H, 0, 0], 22); c.box(dark, 0.11, 0.2, 0.05, [0, 0.06, -0.05]); c.put(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 26, 1, false, H + 0.35, Math.PI - 0.7).rotateX(-H), dark, [0, 0, -0.05]); c.cyl(cutM, 0.04, 0.1, [0, 0.12, 0], [H, 0, 0], 20); c.flush(this.crank, false); this.crank.position.z = z; e.add(this.crank)
    this.rod = new THREE.Group(); const r = new Batch(); r.box(steel, 0.05, 0.34, 0.035, [0, 0.21, 0]); r.put(new THREE.TorusGeometry(0.052, 0.018, 8, 22), steel, [0, 0, 0]); r.put(new THREE.TorusGeometry(0.03, 0.014, 8, 18), steel, [0, 0.42, 0]); r.flush(this.rod, false); this.rod.position.z = z + 0.045; e.add(this.rod)
    const p = new Batch(); p.put(halfTube(0, R - 0.006, 0.055), cutM, [0, 0.085, 0]); p.put(halfTube(0.13, R - 0.006, 0.12), cutM, [0, 0.03, 0]); for (const y of [0.066, 0.045]) p.box(dark, 2 * R - 0.002, 0.008, 0.006, [0, y, 0.004]); p.cyl(dark, 0.024, 0.09, [0, 0, 0.02], [H, 0, 0], 16); p.flush(this.piston, false); this.piston.position.z = z + 0.012; e.add(this.piston)
    this.gas = this.mesh(new THREE.PlaneGeometry(2 * R - 0.01, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), [0, 0, z + 0.006], e); const roof = this.mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.195, 0.655], [0.195, 0.655], [0.03, 0.732], [-0.03, 0.732]].map((p) => new THREE.Vector2(p[0], p[1])))), this.gas.material as THREE.Material, [0, 0, z + 0.006], e); roof.name = 'roof'; this.spray = this.mesh(new THREE.ConeGeometry(0.1, 0.24, 20, 1, true).translate(0, -0.12, 0), new THREE.MeshBasicMaterial({ color: 0xffa763, transparent: true, depthWrite: false, toneMapped: false }), [-0.19, 0.665, z + 0.03], e); this.spray.rotation.z = 0.95; this.spark = this.mesh(new THREE.OctahedronGeometry(0.022), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), [0, 0.705, z + 0.04], e)
    e.scale.setScalar(ENGINE_SIZE); e.position.set(ENGINE[0] - CAR_X, ENGINE[1], ENGINE[2] + 1.95); this.works.add(e)
  }
  /** The whole way as a thin lit line: only seen in the X-ray view. */
  line!: THREE.Mesh
  private follow() { const m = new THREE.MeshBasicMaterial({ color: 0xff7a24, transparent: true, opacity: 0, fog: false, toneMapped: false, depthWrite: false, depthTest: false }); this.line = new THREE.Mesh(new THREE.BufferGeometry(), m); this.line.frustumCulled = false; this.root.add(this.line) }

  /** The diesel route has its own ship; the crude tanker makes room. */
  swap(away: boolean) { this.ship.visible = this.armsA.visible = this.armsB.visible = !away }
  update(u: number, t: number, x: number) {
    this.impeller.rotation.z = -t * 5; for (const f of this.fans) f.rotation.y = t * 6
    const load = smooth(4.57, 4.64, u) * (1 - smooth(4.93, 4.99, u)); this.ship.position.set(shipX(u), 0.26 * (1 - load), -5.65); this.ship.rotation.x = Math.sin(t * 0.7) * 0.006; this.wake.visible = u > 4.63 && u < 4.91; (this.wake.material as M).opacity = smooth(4.63, 4.7, u) * (1 - smooth(4.84, 4.91, u)) * (1 - 0.8 * x); this.U.uX.value = x
    this.armsA.children.forEach((g) => { g.rotation.y = -1.5 * smooth(4.61, 4.64, u) }); this.armsB.children.forEach((g) => { g.rotation.y = 1.5 * (1 - smooth(4.885, 4.915, u)) })
    this.truck.position.x = truckX(u); this.hoseA.visible = u < 7.32; this.hoseB.visible = u > 7.6 && u < 8.6; this.nozzle.visible = u > 7.86 && u < 8.06; this.U.uFill.value = smooth(7.64, 7.78, u)
    const dx = carDx(u); this.car.position.x = CAR_X + dx; for (const [w, k] of this.wheels) w.rotation.z = k === 'truck' ? -(truckX(u) - TRUCK_A) / 0.36 : -dx / 0.34
    const nearK = 1 - smooth(8.05, 8.13, u) + smooth(8.79, 8.85, u); this.near.visible = nearK > 0.01; this.works.visible = nearK < 0.99 || x > 0.01; for (const m of this.nearMats) { m.transparent = nearK < 0.99 || x > 0.01; m.opacity = nearK * (1 - 0.86 * x) }
    for (const c of this.cuts) { const k = (u - c.from) / (c.to - c.from); c.m.visible = k > 0 && k < 1; if (c.m.visible) c.m.position.set(...along(c.path, k)) }
    // one cylinder through its four strokes
    const a = crankAt(u), px = Math.sin(a) * 0.12, py = Math.cos(a) * 0.12, gy = py + Math.sqrt(0.42 ** 2 - px * px), k = a / Math.PI; this.crank.rotation.z = -a; this.rod.position.x = px; this.rod.position.y = py; this.rod.rotation.z = Math.atan2(px, gy - py); this.piston.position.y = gy
    const lift = (from: number) => { const s = ((k - from) % 4 + 4) % 4; return s < 1 ? Math.sin(Math.PI * s) * 0.045 : 0 }, open = (g: THREE.Group, v: number, q: number) => g.position.set(q * (0.105 - 0.36 * v), 0.7 - v, g.position.z); open(this.inV, lift(0), -1); open(this.exV, lift(3), 1)
    const run = u > 8.8, stroke = ((k % 4) + 4) % 4, crown = gy + 0.085, g = this.gas, gm = g.material as THREE.MeshBasicMaterial; g.position.y = crown; g.scale.y = Math.max(0.001, 0.655 - crown)
    const burn = u > 8.6 && u < 8.75 ? smooth(8.6, 8.615, u) * (1 - 0.75 * smooth(8.64, 8.75, u)) : run && stroke >= 2 && stroke < 3 ? 1 - 0.7 * (stroke - 2) : 0; if (burn > 0) { gm.color.set(0xff8a2e).lerp(new THREE.Color(0xffd070), burn * 0.6); gm.opacity = 0.4 + 0.6 * burn } else if (stroke > 2.9 && u > 8.7) { gm.color.set(0x8d8a86); gm.opacity = 0.5 } else { gm.color.set(0xf0c08a).lerp(new THREE.Color(0xbfe3f5), 1 - smooth(8.45, 8.52, u)); gm.opacity = 0.3 + 0.35 * smooth(8.52, 8.59, u) }
    const sp = this.spray.material as THREE.MeshBasicMaterial; this.spray.visible = u > 8.45 && u < 8.51; sp.opacity = 0.55 * smooth(8.45, 8.46, u) * (1 - smooth(8.49, 8.51, u)); this.spark.visible = u > 8.592 && u < 8.612
    const l = this.line.material as THREE.MeshBasicMaterial; l.opacity = 0.75 * x; this.line.visible = x > 0.01 && u < 8.8
  }
}
export function along(p: V3[], k: number): V3 { const l = p.slice(1).map((q, i) => Math.hypot(...q.map((v, j) => v - p[i][j]))), total = l.reduce((a, b) => a + b, 0); let s = k * total; for (let i = 0; i < l.length; i++) { if (s <= l[i]) return p[i].map((v, j) => v + ((p[i + 1][j] - v) * s) / l[i]) as V3; s -= l[i] } return p[p.length - 1] }
