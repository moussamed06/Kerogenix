// The aircraft and the cargo ship at the end of the jet fuel and diesel routes, with what brings the fuel to them.
import * as THREE from 'three'
import { GLSL, type Late } from './late'
import { Batch, halfTube, rng, shade } from './kit'
import { U as G } from './ground'
import { cargoAt, DHT, JETLINE, PLANE, planeAt, SHIP3, shipCrank, TURBOFAN } from './fuels'
import { smooth, type V3 } from './route'
import type { Route, RouteId } from './routes'

const H = Math.PI / 2
/** Points around a wing section: chord 1 from the leading edge at 0 to the trailing edge at -1. */
const FOIL = [[0, 0], [-0.03, 0.045], [-0.12, 0.085], [-0.3, 0.105], [-0.55, 0.08], [-0.8, 0.038], [-1, 0.003], [-0.8, -0.014], [-0.55, -0.032], [-0.3, -0.045], [-0.12, -0.042], [-0.03, -0.028]]
type Cut = { x: number; y: number; z: number; c: number; k?: number }
/** A wing or fin between two sections; `up` makes it stand. */
function wing(a: Cut, b: Cut, up = false): THREE.BufferGeometry {
  const ring = (s: Cut) => FOIL.map(([p, q]) => up ? [s.x + p * s.c, s.y, s.z + q * s.c * (s.k ?? 1)] : [s.x + p * s.c, s.y + q * s.c * (s.k ?? 1), s.z]), A = ring(a), B = ring(b), n = FOIL.length, pos: number[] = []
  const tri = (...v: number[][]) => pos.push(...v.flat()), flip = up ? b.y > a.y : b.z < a.z
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; if (flip) { tri(A[i], B[j], A[j]); tri(A[i], B[i], B[j]) } else { tri(A[i], A[j], B[j]); tri(A[i], B[j], B[i]) } }
  for (let i = 1; i < n - 1; i++) if (flip) tri(B[0], B[i + 1], B[i]); else tri(B[0], B[i], B[i + 1])
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}

export class Voyage {
  root = new THREE.Group(); lines: Partial<Record<RouteId, THREE.Mesh>> = {}
  private air = new THREE.Group(); private sea = new THREE.Group(); private plane = new THREE.Group(); private ship = new THREE.Group(); private hose = new THREE.Group(); private prop = new THREE.Group(); private pistons: THREE.Group[] = []; private rods: THREE.Group[] = []; private fires: THREE.Mesh[] = []; private wake!: THREE.Mesh; private links = new THREE.Group()
  private spin = { uRun: { value: 1 } }

  constructor(private L: Late) { this.root.add(this.air, this.sea); this.airport(); this.aircraft(); this.jetEngine(); this.hydrotreater(); this.harbour(); this.roof(); this.cargo(); this.shipEngine() }

  // ---- airport -------------------------------------------------------------------------------------------------------
  private airport() {
    const b = new Batch(), { concrete, pipe, zinc, dark, white, blue, red } = this.L.m, { a, b: from, y, r, top } = JETLINE
    b.box(concrete, 44, 0.06, 30, [267.5, 0.03, -16.2]); for (let x = 250; x < 289; x += 6) b.box(dark, 0.05, 0.012, 30, [x, 0.063, -16.2]); for (const z of [-8, -16, -24]) b.box(dark, 44, 0.012, 0.05, [267.5, 0.063, z]); b.box(white, 26, 0.014, 0.14, [265, 0.066, -9.5])
    const s = new Batch(); s.pipe(pipe, [[from, -0.2, -13.2], [from, y, -12.6], [from, y, -0.02], [from + 1, y, -0.02], [a, y, -0.02], [a, top, -0.02], [a, top + 0.1, -3.4], [a, 0.08, -3.4]], 0.236, 0.4, 18); s.flush(this.air)
    b.cyl(dark, 0.36, 0.05, [a, 0.08, -3.4]); b.cyl(red, 0.12, 0.26, [a, 0.2, -3.4]); b.cyl(zinc, 0.16, 0.06, [a, 0.3, -3.4])
    // the vehicle between hydrant and wing: filter vessel, meter and hoses
    b.box(blue, 3.1, 0.16, 1.2, [264, 0.5, -4.9]); b.box(white, 0.85, 0.95, 1.2, [262.9, 1.0, -4.95]); b.box(dark, 0.04, 0.4, 1.05, [262.47, 1.2, -4.95]); b.box(dark, 0.5, 0.36, 1.22, [262.8, 1.22, -4.95]); for (const x of [263, 265]) for (const z of [-4.45, -5.35]) { b.cyl(dark, 0.27, 0.2, [x, 0.27, z], [H, 0, 0], 22); b.cyl(zinc, 0.13, 0.22, [x, 0.27, z], [H, 0, 0], 16) }
    b.vessel(white, this.L.cut, 0.4, 1.2, 0.04, 0.16, [264.4, 1.02, -4.5], true); for (let i = 0; i < 4; i++) b.cyl(this.L.i.brick, 0.07, 1.1, [264.4, 0.82 + i * 0.15, -4.52], [0, 0, H], 12); b.box(zinc, 0.3, 0.34, 0.2, [265.35, 1.0, -4.5]); b.box(dark, 0.2, 0.12, 0.02, [265.35, 1.06, -4.39])
    b.pipe(dark, [[a, 0.3, -3.4], [262.3, 0.55, -3.4], [263, 0.16, -3.5], [263.5, 0.4, -3.9], [263.65, 1.0, -4.5]], 0.06, 0.25); b.pipe(dark, [[265.4, 1.0, -4.45], [265.7, 0.5, -4.2], [266.3, 1.3, -4.3], [266.75, 2.36, -4.45]], 0.055, 0.35); b.flush(this.air)
    // terminal far behind
    const t = new Batch(); t.box(white, 26, 3.4, 6, [262, 1.7, -36]); for (let i = 0; i < 12; i++) t.box(blue, 1.7, 1.9, 0.1, [250.8 + i * 2.05, 1.7, -32.96]); t.box(zinc, 27, 0.3, 8, [262, 3.5, -35.6]); t.cyl(white, 0.8, 9, [244, 4.5, -36]); t.cyl(blue, [1.7, 1.2], 1.2, [244, 9.4, -36]); t.cyl(white, 1.9, 0.2, [244, 10.1, -36]); t.flush(this.air)
    this.L.face(1.24, 0.7, [264.4, 1.02, -4.495], ' float o=(P.y-1.02)/.355,e=max(abs(P.x-264.4)-.6,0.)/.13; if(o*o+e*e>1.) discard; vec3 c=mix(vec3(.62,.42,.18),vec3(.78,.55,.27),fbm(vec3(P.x*4.-uT*.6,P.y*8.,1.))); if(abs(P.x-264.4)<.54){ float k=fract((P.y-.745)/.15); if(k>.1&&k<.9) c=mix(vec3(.80,.76,.66),vec3(.62,.58,.5),step(.5,fract(P.x*16.))); } diffuseColor.rgb=c;', false, false, this.air)
  }
  private aircraft() {
    const b = new Batch(), { white, dark, zinc, blue } = this.L.m, R = 1.32, Y = 3.05, at = this.plane; at.position.set(...PLANE)
    const pts = [[-11.4, 0.1], [-10.2, 0.42], [-7.8, 0.98], [-5.6, 1.26], [-4, R], [6.6, R], [8.4, 1.18], [9.6, 0.86], [10.5, 0.42], [10.75, 0.02]].map(([x, r]) => new THREE.Vector2(r, x)), curve = new THREE.SplineCurve(pts).getPoints(60).map((p) => new THREE.Vector2(Math.max(0.01, p.x), p.y))
    const body = new THREE.LatheGeometry(curve, 40).rotateZ(-H); { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (x < -4) p.setY(i, p.getY(i) + 0.75 * ((-4 - x) / 7.4) ** 1.4); if (x > 7) p.setY(i, p.getY(i) - 0.22 * ((x - 7) / 3.7) ** 2) } body.computeVertexNormals() } b.put(body, white, [0, Y, 0])
    for (let i = 0; i < 24; i++) b.cyl(dark, 0.085, 0.03, [-4.6 + i * 0.47, Y + 0.3, R * 0.975], [H - 0.23, 0, 0], 12); b.box(dark, 0.62, 0.26, 1.24, [9.25, Y + 0.42, 0], [0, 0, -0.62]); for (const x of [-5.4, 7.1]) b.box(zinc, 0.55, 1.1, 0.02, [x, Y + 0.12, x > 0 ? 1.31 : 1.27], [0.02, x > 0 ? 0.02 : -0.03, 0]); b.box(blue, 11, 0.07, 0.02, [1.2, Y - 0.2, R - 0.004])
    // wings: the near one is cut open, the far one is whole; the tail
    b.put(wing({ x: 2.3, y: 2.35, z: 0.9, c: 4.6 }, { x: 0.3, y: 2.52, z: 5.55, c: 2.95 }), zinc); b.put(wing({ x: 2.3, y: 2.35, z: -0.9, c: 4.6 }, { x: -3.6, y: 3.0, z: -13.4, c: 1.3 }), zinc); b.put(wing({ x: -8.0, y: 3.9, z: 0, c: 3.0 }, { x: -10.2, y: 7.6, z: 0, c: 1.6 }, true), blue); for (const s of [1, -1]) b.put(wing({ x: -8.6, y: 3.75, z: s * 0.3, c: 2.2 }, { x: -10.2, y: 3.95, z: s * 4.3, c: 1.1 }), zinc)
    // the far engine, and the wheels
    b.put(new THREE.LatheGeometry([[0.62, -1.4], [0.78, -0.4], [0.8, 0.9], [0.74, 1.4], [0.64, 1.36], [0.62, 0.8]].map((p) => new THREE.Vector2(p[0], p[1])), 28).rotateZ(-H), white, [2.1, 1.3, -4.6]); b.cyl(dark, 0.63, 0.1, [2.9, 1.3, -4.6], [0, 0, H]); b.box(zinc, 1.4, 0.7, 0.12, [1.2, 2.1, -4.6]); b.flush(at)
    const w = new Batch(); w.rod(zinc, [7.6, 1.9, 0], [7.6, 0.35, 0], 0.09, 10); for (const s of [-0.18, 0.18]) w.cyl(dark, 0.33, 0.16, [7.6, 0.36, s], [H, 0, 0], 22); for (const s of [-1.5, 1.5]) { w.rod(zinc, [-1.2, 2.2, s], [-1.2, 0.5, s], 0.12, 10); for (const q of [-0.2, 0.2]) w.cyl(dark, 0.46, 0.22, [-1.2, 0.5, s + q], [H, 0, 0], 24) } w.flush(this.wheels); at.add(this.wheels); this.air.add(at)
    // fuel between the spars, on the cut face of the wing
    const c = 2.95, X = 0.3, y = 2.52, sh = new THREE.ShapeGeometry(new THREE.Shape(FOIL.map(([p, q]) => new THREE.Vector2(X + p * c, y + q * c)))); this.L.mesh(sh, shade(new THREE.MeshStandardMaterial({ roughness: 0.5 }), this.L.U, GLSL + 'uniform float uFill;', ` float s=(${X.toFixed(2)}-P.x)/${c.toFixed(2)}; vec3 c=vec3(.80,.78,.72); bool rib=abs(s-.14)<.012||abs(s-.62)<.012; float edge=1.; if(s>.15&&s<.61&&!rib){ float lv=2.66+.008*sin(P.x*9.+uT*2.); c=P.y<lv?mix(vec3(.60,.40,.16),vec3(.76,.53,.25),fbm(vec3(P.x*3.-uT*.2,P.y*7.,1.))):vec3(.20,.23,.25); } diffuseColor.rgb=c;`, true), [0, 0, 5.556], at)
  }
  private wheels = new THREE.Group()
  private jetEngine() {
    const { white, dark, zinc } = this.L.m, b = new Batch(), at = new THREE.Group(), L = 1.75; at.position.set(TURBOFAN.x - PLANE[0], TURBOFAN.y, TURBOFAN.z - PLANE[2])
    // cowl and core cowl: the back halves of two shells, open toward the reader
    const shell = (p: number[][], m: THREE.Material) => b.put(new THREE.LatheGeometry(p.map((q) => new THREE.Vector2(q[1], q[0])), 36, H, Math.PI).rotateZ(-H).scale(1, 1, 1), m), out = [[-0.9, 0.72], [-0.2, 0.86], [0.9, 0.9], [1.6, 0.86], [L, 0.8]], inn = [[L, 0.8], [1.62, 0.75], [1.2, 0.76], [0.2, 0.78], [-0.9, 0.7]]
    shell(out, white); shell(inn, zinc); shell([[-1.62, 0.3], [-1.0, 0.46], [0.1, 0.52], [0.95, 0.36]], zinc); shell([[-2.1, 0.02], [-1.5, 0.2], [-1.2, 0.2]], dark)
    const cap = new THREE.Shape([...out, ...inn].map((p) => new THREE.Vector2(p[0], p[1]))); for (const s of [1, -1]) b.put(new THREE.ShapeGeometry(cap), this.L.cut, [0, 0, 0.002], [s > 0 ? 0 : Math.PI, 0, 0]); b.box(zinc, 1.7, 0.5, 0.1, [-0.5, 1.02, -0.1]); b.flush(at); this.plane.add(at)
    const m = shade(new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { ...this.L.U, ...this.spin }, GLSL + 'uniform float uFill,uRun;', `
 float x=P.x,h=abs(P.y),t=uT*uRun; float cowl=x>.95?0.:x>.1?mix(.52,.36,(x-.1)/.85):x>-1.?mix(.46,.52,(x+1.)/1.1):mix(.30,.46,clamp((x+1.62)/.62,0.,1.)); float duct=x>1.6?.79:.765; vec3 c=vec3(.1); float a=0.;
 float hub=x>1.32?.26*sqrt(clamp((1.66-x)/.34,0.,1.)):x>.95?.26:x>.1?mix(.27,.2,(x-.1)/.85):x>-.42?.24:x>-1.2?mix(.17,.25,(x+1.2)/.78):x>-2.05?.2*clamp((x+2.05)/.85,0.,1.):0.;
 if(h<hub){ c=mix(vec3(.42,.46,.48),vec3(.70,.73,.74),smoothstep(hub,0.,h)*.7); if(h<.05) c=vec3(.55,.58,.6); if(x>1.32) c=vec3(.2,.23,.25)+.25*step(.8,fract(h*5.+t*.7)); a=1.; }
 else if(x>1.08&&x<1.3&&h<duct){ float s=fract(h*3.+x*1.3-t*5.); c=mix(vec3(.23,.27,.30),vec3(.55,.60,.62),s); a=1.; }
 else if(x>.95&&h<duct){ float d=dots(vec2(x*6.+t*3.,h*7.),.17); c=vec3(.62,.86,.96); a=d*.9; }
 else if(h>cowl+.02&&h<duct&&x>-1.25){ float d=max(dots(vec2(x*5.+t*4.6,P.y*8.),.18),dots(vec2(x*8.+t*5.6+3.,P.y*13.),.16)); c=vec3(.62,.86,.96); a=d*.95; if(x>.55&&x<.68){ c=vec3(.6,.64,.65); a=1.; } }
 else if(h<cowl-.02&&x>-1.62){ a=1.; float in_=cowl-.02;
  if(x>.12){ float k=fract((x-.12)*8.5); bool rot=k<.45; float s=fract(h*9.+t*7.*(rot?1.:0.)); c=rot?mix(vec3(.30,.36,.40),vec3(.62,.67,.69),s):k<.56?vec3(.08,.1,.12):k<.92?vec3(.44,.47,.48):vec3(.08,.1,.12); c=mix(c,c*vec3(1.25,.85,.6),smoothstep(.75,.12,x)*.6); }
  else if(x>-.42){ float m=(h-.24)/(in_-.24); float n=fbm(vec3(x*7.+t*4.,h*12.,t*1.4)); bool can=m>.16&&m<.84; c=can?mix(vec3(.75,.23,.05),vec3(1.7,.95,.3),smoothstep(.3,.7,n+.25*smoothstep(.1,-.2,x))):vec3(.30,.26,.24); c=mix(vec3(.13,.12,.12),c,mix(.12,1.,uRun)*(can?1.:1.)); if(can&&abs(m-.5)<.05&&x>.02) c=vec3(.7,.72,.73); }
  else if(x>-1.2){ float k=fract((-.42-x)*6.4); bool rot=k>.5; float s=fract(h*8.-t*7.*(rot?1.:0.)); vec3 hot=mix(vec3(.95,.42,.1),vec3(.42,.2,.1),clamp((-.42-x)/.8,0.,1.)); c=(k>.42&&k<.5)||k>.94?hot*uRun:rot?mix(vec3(.42,.38,.34),vec3(.72,.67,.6),s):vec3(.5,.46,.42); }
  else { float n=fbm(vec3(x*4.+t*5.,h*9.,2.)); c=mix(vec3(.4,.2,.1),vec3(.7,.42,.22),n); a=.75*uRun; } }
 else if(h>=cowl-.02&&h<=cowl+.02&&x>-1.62&&x<.95){ c=vec3(.83,.82,.78); a=1.; }
 else if(x<=-1.62&&x>-2.6&&h<.32){ float n=fbm(vec3(x*3.+t*6.,h*9.,2.)); c=vec3(.75,.42,.2); a=smoothstep(.35,.7,n)*.4*smoothstep(-2.6,-1.6,x)*uRun; }
 if(a<.02) discard; diffuseColor=vec4(c,a);`, true)
    const f = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.7), m); f.geometry.translate(-0.4, 0, 0.004); f.renderOrder = 2; at.add(f)
  }

  // ---- diesel: reactor, pipe, hose ------------------------------------------------------------------------------------
  private hydrotreater() {
    const b = new Batch(), { white, pipe, zinc, dark, blue, concrete } = this.L.m, { diesel } = this.L.i, { x, z, r } = DHT
    b.vessel(white, this.L.cut, r, 4.4, 0.08, 0.4, [x, 3.5, z]); b.cyl(blue, [r - 0.1, r], 0.9, [x, 0.75, z]); b.cyl(concrete, r + 0.3, 0.14, [x, 0.07, z]); for (const y of [5.05, 3.62, 3.4, 1.95]) b.put(new THREE.CylinderGeometry(r - 0.09, r - 0.09, 0.05, 30, 1, false, H, Math.PI), this.L.i.steel, [x, y, z])
    b.pipe(diesel, [[162.5, 0.45, -11.2], [161.6, 0.45, -11.4], [141.7, 0.45, -11.4], [141.7, 0.45, -4.6], [141.7, 6.9, -4.5], [x, 6.9, -4.45], [x, 6.1, -4.45]], 0.1, 0.35); b.pipe(diesel, [[x, 1.0, z], [x, 0.45, z], [135.2, 0.45, z], [133.8, 0.95, -3.1], [118.6, 0.95, -3.1]], 0.1, 0.35); this.L.supports(b, 144, 160, 0.45, -11.4, 4)
    b.pipe(zinc, [[139.6, 0.4, -7.4], [139.6, 0.4, -4.9], [139.6, 6.6, -4.9], [139.6, 6.9, -4.5]], 0.06, 0.2); b.flange(zinc, dark, 0.22, 0.07, [x, 6.35, z]); b.flange(zinc, dark, 0.17, 0.06, [140.4, 6.9, -4.47], 'x'); b.pipe(pipe, [[x + r, 1.75, z - 0.2], [140.3, 1.75, z - 0.3], [140.3, 0.3, -7.4]], 0.06, 0.2); this.L.ladder(b, x - r - 0.16, z - 0.3, 0, 5.6); b.flush(this.sea)
    this.L.face(1.44, 5.1, [x, 3.5, z + 0.006], ` float q=(P.x-${x})/.7,e=max(abs(P.y-3.5)-2.2,0.)/.32; if(q*q+e*e>1.) discard; float y=P.y; bool bed=(y>3.65&&y<5.02)||(y>1.98&&y<3.38); vec3 D=vec3(.36,.17,.05); vec3 c;
 if(bed){ vec2 k=pellet(vec2(P.x,y)*13.); c=mix(D*.9,mix(vec3(.30,.33,.35),vec3(.55,.57,.56),k.y),1.-smoothstep(.3,.46,k.x)); float w=fbm(vec3(P.x*9.,y*2.6+uT*.9,1.)); c=mix(c,D*1.7,smoothstep(.45,.62,w)*.55); }
 else { float f=dots(vec2(P.x*13.,y*7.+uT*2.6),.3); if(f<.4&&y>1.5) c=vec3(.13,.15,.16); else c=D*(1.1+.5*fbm(vec3(P.x*4.,y*4.+uT*.2,2.))); } diffuseColor.rgb=c;`, false, false, this.sea)
  }
  /** Jet fuel stands under a fixed roof: rain must stay out. */
  private roof() { const b = new Batch(), { white, zinc } = this.L.m; b.cyl(white, [0.12, 2.06], 0.42, [162.4, 2.62, -15.6], undefined, 44); b.cyl(white, 2.07, 0.05, [162.4, 2.4, -15.6], undefined, 44); b.cyl(zinc, 0.12, 0.16, [162.4, 2.9, -15.6]); b.flush(this.root) }
  private harbour() {
    const b = new Batch(), { zinc, dark, red } = this.L.m; b.cyl(zinc, 0.09, 1.0, [118.3, 1.4, -3.1]); b.flange(zinc, dark, 0.18, 0.06, [118.3, 0.95, -3.1]); b.flush(this.sea)
    const h = new Batch(); h.pipe(dark, [[118.3, 1.85, -3.1], [117.8, 2.45, -3.3], [116.2, 2.7, -3.8], [114.7, 2.3, -4.4], [114.0, 1.9, -4.9]], 0.075, 0.5); h.rod(red, [116.4, 2.76, -3.75], [116.4, 5, -3.75], 0.012, 5); h.rod(zinc, [118.9, 0.95, -2.3], [118.9, 4.1, -2.3], 0.09, 10); h.rod(zinc, [118.9, 3.9, -2.3], [116.3, 5.06, -3.8], 0.05, 8); h.flush(this.hose); this.sea.add(this.hose)
  }
  /** A ship cut open at its engine room; the lower hull and the water in front stay whole. */
  private cargo() {
    const b = new Batch(), { dark, white, zinc, red, blue, deck, concrete } = this.L.m, S = SHIP3, len = S.stern - S.bow, c0 = 102.2, c1 = 113, X = (x: number) => x
    const half = (x: number) => { const k = (x - S.bow) / len; return S.half * (k < 0.26 ? Math.pow(Math.max(0, 1 - ((0.26 - k) / 0.26) ** 2.2), 0.62) : k > 0.93 ? 1 - 0.18 * ((k - 0.93) / 0.07) ** 2 : 1) }, side = (x0: number, x1: number, s: number, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return new THREE.Vector2(x, s * half(x)) })
    const slab = (pts: THREE.Vector2[], y0: number, y1: number, m: THREE.Material) => b.put(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: y1 - y0, bevelEnabled: false }).rotateX(-H), m, [0, y0, S.z]) // in the plan, up is away from the reader
    const whole = (x0: number, x1: number) => [...side(x0, x1, -1), ...side(x0, x1, 1).reverse()], far = (x0: number, x1: number) => [new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), ...side(x0, x1, 1).reverse()]; void far
    slab(whole(S.bow, S.stern - 1.4), -2.1, -0.9, red); slab(whole(S.bow, S.stern), -0.9, -0.16, dark); slab(whole(S.bow, c0), -0.16, S.deck, blue); slab(whole(c1, S.stern), -0.16, S.deck, blue)
    const back = new THREE.Shape([...side(c0, c1, 1), ...side(c0, c1, 0.93).reverse()]); b.put(new THREE.ExtrudeGeometry(back, { depth: S.deck + 0.16, bevelEnabled: false }).rotateX(-H), blue, [0, -0.16, S.z]); b.box(concrete, c1 - c0, 0.05, S.half * 1.94, [(c0 + c1) / 2, -0.14, S.z]) // engine room: floor and far side
    const cutm = this.L.cut; b.box(cutm, 0.012, S.deck + 0.16, S.half * 0.94, [c0 + 0.007, S.deck / 2 - 0.08, S.z + S.half * 0.5]); b.box(cutm, 0.012, S.deck + 0.16, S.half * 0.94, [c1 - 0.007, S.deck / 2 - 0.08, S.z + S.half * 0.5]); b.box(cutm, c1 - c0, 0.1, 0.06, [(c0 + c1) / 2, -0.2, S.z + S.half - 0.02])
    b.box(deck, c0 - S.bow - 5, 0.03, S.half * 1.9, [(c0 + S.bow + 5) / 2, S.deck + 0.015, S.z]); b.box(deck, c1 - c0, 0.06, 1.3, [(c0 + c1) / 2, S.deck, S.z - 1.7]); b.box(deck, 1.3, 0.03, S.half * 1.8, [S.stern - 0.72, S.deck + 0.015, S.z])
    // containers in muted paint, the bridge house and the funnel
    const r = rng(77), paints = [red, blue, white, zinc, this.L.i.brick, deck, dark]; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const n = 2 + Math.floor(r() * 2.4); for (let k = 0; k < n; k++) b.box(paints[Math.floor(r() * paints.length)], 1.36, 0.5, 0.86, [X(95.7 + i * 1.5), S.deck + 0.32 + k * 0.52, S.z - 1.8 + j * 0.9]) }
    b.box(white, 1.5, 3.6, 4.4, [101.4, S.deck + 1.8, S.z]); for (let i = 0; i < 5; i++) { b.box(dark, 1.2, 0.16, 4.42, [101.4, S.deck + 0.55 + i * 0.68, S.z]); b.box(dark, 1.52, 0.16, 3.8, [101.4, S.deck + 0.55 + i * 0.68, S.z]) } b.box(white, 1.1, 0.4, 5.3, [101.3, S.deck + 3.7, S.z]); b.box(dark, 1.12, 0.18, 5.1, [101.3, S.deck + 3.75, S.z]); b.rod(zinc, [101.6, 5.4, S.z], [101.6, 6.9, S.z], 0.05, 8); b.box(dark, 0.06, 0.05, 0.9, [101.6, 6.6, S.z])
    b.box(white, 5.4, 2.0, 1.2, [107, S.deck + 1, S.z - 1.75]); b.box(blue, 1.7, 1.5, 1.2, [107.6, S.deck + 2.7, S.z - 1.75]); b.box(dark, 1.4, 0.2, 0.9, [107.6, S.deck + 3.5, S.z - 1.75])
    this.L.rail(b, [S.stern - 1.3, S.deck, S.z + S.half * 0.9], [S.stern - 0.05, S.deck, S.z + S.half * 0.84], 4, 0.4); b.cyl(zinc, 0.09, 0.5, [113.9, S.deck + 0.1, S.z + 2.1]); b.pipe(this.L.i.diesel, [[113.9, 1.9, -4.9], [112.6, 1.9, -5.2], [112.6, 0.06, -5.1], [103.4, 0.06, -5.1], [103.4, 0.06, -6.4]], 0.045, 0.2)
    // fuel tank, shaft, rudder
    b.box(zinc, 1.6, 1.5, 0.05, [103.35, 0.6, S.z - 0.6]); b.box(zinc, 0.05, 1.5, 1.2, [102.55, 0.6, S.z]); b.box(zinc, 0.05, 1.5, 1.2, [104.15, 0.6, S.z]); b.box(zinc, 1.6, 0.05, 1.2, [103.35, -0.1, S.z]); b.rod(zinc, [109.2, S.crank, S.z + 0.5], [113.02, S.crank - 0.1, S.z + 0.5], 0.09, 16); for (const x of [110.3, 111.9]) b.box(blue, 0.3, 0.44, 0.4, [x, 0.1, S.z + 0.5])
    b.box(red, 0.7, 1.7, 0.09, [S.stern + 0.35, -1.0, S.z]); b.flush(this.ship)
    this.L.face(1.5, 1.4, [103.35, 0.6, S.z + 0.56], ' if(P.y>1.04+.012*sin(P.x*7.+uT*1.6)) diffuseColor.rgb=vec3(.16,.19,.2); else diffuseColor.rgb=mix(vec3(.30,.14,.045),vec3(.42,.21,.08),fbm(vec3(P.x*2.,P.y*4.,uT*.1)));', false, true, this.ship)
    const p = new Batch(); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; p.put(new THREE.SphereGeometry(1, 12, 8).scale(0.05, 0.42, 0.17), this.L.i.brick, [0, Math.cos(a) * 0.42, Math.sin(a) * 0.42], [a, 0.5, 0]) } p.cyl(this.L.i.brick, [0.09, 0.14], 0.4, [0, 0, 0], [0, 0, H], 16); p.flush(this.prop); this.prop.position.set(S.stern - 0.4, -1.45, S.z); this.ship.add(this.prop)
    this.wake = this.L.mesh(new THREE.PlaneGeometry(13, 5.6).rotateX(-H), shade(new THREE.MeshStandardMaterial({ roughness: 0.8, transparent: true, depthWrite: false }), this.L.U, 'uniform float uT;', ' float k=1.-(P.x+6.5)/13.; float w=mix(2.7,1.9,k),e=1.-smoothstep(0.,.5,abs(abs(P.z)-w*.86)); float n=fbm(vec3(P.x*1.4-uT*2.,P.z*2.4,1.)); diffuseColor=vec4(.85,.92,.9,smoothstep(.42,.66,n+.12*e)*k*.8*step(abs(P.z),w));', true), [S.stern + 6.4, -0.3, S.z], this.ship); this.sea.add(this.ship)
  }
  private shipEngine() {
    const S = SHIP3, b = new Batch(), { dark, zinc, blue, red } = this.L.m, { steel } = this.L.i, cutm = this.L.cut, z = S.z + 0.5, x0 = S.cyl[0] - 0.52, x1 = S.cyl[4] + 0.52, w = x1 - x0, mid = (x0 + x1) / 2
    // frame: bedplate, columns between the cylinders, cylinder block with liners, covers with exhaust valves
    b.box(blue, w + 0.2, 0.2, 1.3, [mid, 0, z - 0.6]); b.box(dark, w, 2.7, 0.05, [mid, 1.35, z - 0.75]); b.box(cutm, w + 0.04, 0.09, 0.5, [mid, 1.66, z - 0.26])
    for (let i = 0; i <= 5; i++) { const x = x0 + 0.095 + i * 0.85 - (i === 5 ? 0.0 : 0); b.box(blue, 0.12, 1.55, 0.62, [Math.min(x1 - 0.06, x), 0.85, z - 0.34]) }
    for (const x of S.cyl) { b.put(halfTube(S.bore, S.bore + 0.055, 1.28, 28), steel, [x, S.top, z]); for (const s of [-1, 1]) { b.box(cutm, 0.055, 1.28, 0.012, [x + s * (S.bore + 0.0275), S.top - 0.64, z + 0.004]); b.box(zinc, 0.02, 1.0, 0.1, [x + s * 0.13, 1.1, z - 0.2]); b.put(new THREE.CylinderGeometry(0.014, 0.02, 0.26, 10), red, [x + s * 0.2, S.top + 0.05, z + 0.03], [0, 0, -s * 0.6]) } b.put(halfTube(0.1, S.bore + 0.055, 0.12, 28), zinc, [x, S.top + 0.12, z]); b.cyl(zinc, 0.08, 0.34, [x, S.top + 0.3, z - 0.02], undefined, 16); b.cyl(steel, 0.095, 0.03, [x, S.top + 0.0, z], undefined, 18); for (let i = 1; i < 8; i++) { const a = (i * Math.PI) / 8; b.box(dark, 0.05, 0.1, 0.03, [x + Math.cos(a) * (S.bore - 0.005), 2.38, z - Math.sin(a) * (S.bore - 0.005)], [0, H - a, 0]) } }
    b.cyl(zinc, 0.2, w, [mid, S.top + 0.42, z - 0.62], [0, 0, H], 22); for (const x of S.cyl) b.pipe(zinc, [[x, S.top + 0.24, z - 0.05], [x, S.top + 0.38, z - 0.3], [x, S.top + 0.42, z - 0.6]], 0.075, 0.12); b.pipe(this.L.i.diesel, [[104.2, 0.0, z + 0.05], [104.5, 0.0, z + 0.05], [104.5, S.top + 0.32, z + 0.05], [S.cyl[4] + 0.3, S.top + 0.32, z + 0.05]], 0.022, 0.08); for (const x of S.cyl) b.rod(this.L.i.diesel, [x - 0.3, S.top + 0.32, z + 0.05], [x - 0.27, S.top + 0.14, z + 0.04], 0.014, 6)
    b.box(zinc, 0.3, 0.3, 0.3, [104.42, 0.02, z - 0.1]); b.flush(this.ship)
    const sh = new Batch(); for (let i = 0; i <= 5; i++) sh.cyl(steel, 0.085, 0.2, [Math.min(x1, x0 + i * 0.85 + 0.06), S.crank, z], [0, 0, H], 18); sh.flush(this.ship)
    for (const x of S.cyl) {
      const p = new THREE.Group(), q = new Batch(); q.put(halfTube(0, S.bore - 0.006, 0.2), steel, [0, 0.2, 0]); q.box(cutm, S.bore * 2 - 0.02, 0.2, 0.012, [0, 0.1, 0.002]); for (const y of [0.155, 0.12, 0.085]) q.box(dark, S.bore * 2 - 0.004, 0.012, 0.016, [0, y, 0.004]); q.cyl(steel, 0.045, 1.0, [0, -0.5, 0], undefined, 14); q.box(dark, 0.24, 0.16, 0.16, [0, -1.02, 0.0]); q.flush(p, false); p.position.set(x, 0, z); this.ship.add(p); this.pistons.push(p)
      const g = new THREE.Group(), c = new Batch(); c.box(steel, 0.09, 1.0, 0.09, [0, 0.5, 0]); c.cyl(cutm, 0.085, 0.2, [0, 0, 0], [0, 0, H], 18); for (const s of [-1, 1]) c.box(dark, 0.08, 0.24, 0.24, [s * 0.16, 0, 0]); c.flush(g, false); g.position.set(x, 0, z); this.ship.add(g); this.rods.push(g)
      const f = this.L.mesh(new THREE.PlaneGeometry(S.bore * 2 - 0.02, 1).translate(0, -0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }), [x, S.top - 0.01, z + 0.003], this.ship); f.receiveShadow = false; this.fires.push(f)
    }
  }

  line(r: Route, g: THREE.BufferGeometry) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: r.colour, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 8; m.visible = false; this.lines[r.id] = m; this.root.add(m) }
  update(r: Route, u: number, t: number, x: number) {
    const jet = r.id === 'jet', dsl = r.id === 'diesel'; this.air.visible = jet; this.sea.visible = dsl; G.uJet.value = jet ? 1 : 0; this.L.swap(dsl)
    if (jet) { const o = planeAt(u); this.plane.position.set(PLANE[0] + o[0], PLANE[1] + o[1], PLANE[2]); this.plane.rotation.z = 0.2 * smooth(4.79, 4.86, u); this.spin.uRun.value = u < 3.9 ? 0 : 1; this.wheels.position.y = 1.6 * smooth(4.86, 4.94, u) }
    if (dsl) {
      const S = SHIP3, a = shipCrank(u, t); this.ship.position.set(cargoAt(u), Math.sin(t * 0.7) * 0.01, 0); this.hose.visible = u < 3.02; this.wake.visible = u > 4.14; (this.wake.material as THREE.Material).opacity = smooth(4.14, 4.3, u) * (1 - 0.8 * x); this.prop.rotation.x = a
      S.cyl.forEach((_, i) => {
        const w = (((a + [0, 3, 1, 4, 2][i] * 1.2566) % 6.2832) + 6.2832) % 6.2832, y = Math.cos(w) * S.stroke; this.rods[i].position.y = S.crank + y; this.rods[i].position.z = S.z + 0.5; this.pistons[i].position.y = S.crank + y + 2.02
        // two strokes: down burning, then fresh air through the ports at the bottom, up squeezing
        const crown = this.pistons[i].position.y + 0.2, f = this.fires[i], m = f.material as THREE.MeshBasicMaterial; f.scale.y = Math.max(0.01, S.top - 0.01 - crown); const down = w / Math.PI
        if (u > 3.44 && down < 0.72) { m.color.set(0xffd070).lerp(new THREE.Color(0xc7561c), Math.min(1, down * 1.5)); m.opacity = 0.95 - 0.6 * down } else if (down < 1.28) { m.color.set(0xbfe3f5); m.opacity = 0.45 } else { m.color.set(0xbfe3f5).lerp(new THREE.Color(0xf0b070), Math.max(0, down - 1.4) * 1.4); m.opacity = 0.45 + 0.3 * Math.max(0, down - 1.3) }
      })
    }
    for (const [id, l] of Object.entries(this.lines)) { (l.material as THREE.MeshBasicMaterial).opacity = 0.75 * x; l.visible = x > 0.01 && id === r.id }
  }
}
export type { V3 }
