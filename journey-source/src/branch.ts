// The gas and water routes in detail: treatment towers, cold box, compressor, pipeline, city gate, kitchen; water cleaning and the injection well.
// Built with the same tools as stops 4 to 9: vessels cut along the page, what is inside painted on the cut face.
import * as THREE from 'three'
import type { Late } from './late'
import { GLSL } from './late'
import { arch, CREST, CONTACT, RACK_Z, rackPosts, smooth, type V3 } from './route'
import { Batch, halfTube, shade } from './kit'
import { U as G } from './ground'
import { AMINE, BOX, BURNER, DEMETH, EXPANDER, GLYCOL, HOUSE, LINE, MAIN, PIG, REGEN, REGULATOR, SHAFT_Y, STAGES, TURBINE, Z } from './gas'
import { CYCLONE, FLOAT, INJECTOR, PUMP } from './water'
import type { Route, RouteId } from './routes'

const H = Math.PI / 2
/** Gas is never drawn as a solid colour: only specks that drift with it. */
const GASGL = `
const vec3 GAS=vec3(.86,.62,.30), LEAN=vec3(.20,.42,.50), RICH=vec3(.22,.13,.07);
float specks(vec2 p,float r){ return max(dots(p,r),dots(p*1.7+5.3,r*.8)); }
float seg(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
`
/** Discards what lies outside a closed upright or lying vessel: half length, radius, head depth. */
const inside = (along: string, across: string, half: number, r: number, head: number) => ` { float a=abs(${along}),e=a>${half.toFixed(3)}?(a-${half.toFixed(3)})/${head.toFixed(3)}:0.; float o=(${across})/${r.toFixed(3)}; if(o*o+e*e>1.) discard; }`

export class Branch {
  root = new THREE.Group(); lines: Partial<Record<RouteId, THREE.Mesh>> = {}
  private wheel = new THREE.Group(); private shaft = new THREE.Group(); private pig = new THREE.Group(); private fans: THREE.Group[] = []; private flares: THREE.Mesh[] = []; private flames!: THREE.InstancedMesh; private steam: THREE.Mesh[] = []; private flameM!: THREE.MeshBasicMaterial; private spread!: THREE.Mesh; private pumpWheel = new THREE.Group(); private plug = new THREE.Group()
  private U = { uT: G.uT, uOn: { value: 0 } }

  constructor(private L: Late) {
    this.header(); this.amine(); this.glycol(); this.cold(); this.compressor(); this.turbine(); this.cooler(); this.pipeline(); this.gate(); this.street(); this.house(); this.stove(); this.waterPlant(); this.injector()
  }
  private zone(b: Batch) { b.flush(this.root) }
  private face(w: number, h: number, p: V3, body: string, clear = false) { return this.L.face(w, h, p, body, clear, false, this.root, GASGL) }
  private trays(b: Batch, x: number, r: number, ys: number[], z: number) { ys.forEach((y, i) => { b.put(new THREE.CylinderGeometry(r - 0.02, r - 0.02, 0.05, 32, 1, false, H, Math.PI), this.L.i.steel, [x, y, z]); const s = i % 2 ? 1 : -1; b.box(this.L.i.steel, 0.035, 0.3, 0.02, [x + s * (r - 0.24), y - 0.12, z + 0.012]) }) }
  private skirt(b: Batch, x: number, r: number, h: number, z = Z) { b.cyl(this.L.m.blue, [r, r + 0.04], h, [x, h / 2, z], undefined, 32); b.cyl(this.L.m.concrete, r + 0.3, 0.12, [x, 0.06, z], undefined, 32) }

  // ---- gas, stop 1: the pipe rack and the flare ----------------------------------------------------------------
  private header() {
    const b = new Batch(), { pipe, blue, concrete, dark, zinc, red } = this.L.m
    b.pipe(pipe, [[18, 4.3, RACK_Z], [-18.6, 4.3, RACK_Z], [-18.6, 4.3, Z], [-18.6, 2, Z], [-20.0, 2, Z]], 0.13, 0.35, 18); for (const x of [8, -6]) b.flange(zinc, dark, 0.22, 0.07, [x, 4.3, RACK_Z], 'x')
    for (const x of rackPosts) { for (const s of [-0.7, 0.7]) b.box(blue, 0.12, 4.1, 0.12, [x, 2.05, RACK_Z + s]); b.box(blue, 0.12, 0.14, 1.7, [x, 4.1, RACK_Z]); b.box(blue, 0.1, 0.1, 1.4, [x, 2.4, RACK_Z]); b.box(concrete, 0.5, 0.14, 1.9, [x, 0.07, RACK_Z]) }
    // the flare: a tall pipe, held by wires, with a drum at its foot
    const F: V3 = [-13, 0, -24]; b.cyl(zinc, 0.13, 9.4, [F[0], 4.7, F[2]], undefined, 16); b.cyl(red, 0.18, 0.6, [F[0], 9.2, F[2]], undefined, 16); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; for (const h of [5, 8.2]) b.rod(dark, [F[0], h, F[2]], [F[0] + Math.cos(a) * 4, 0, F[2] + Math.sin(a) * 4], 0.014, 4) } b.put(new THREE.CapsuleGeometry(0.5, 1.8, 6, 20).rotateZ(H), this.L.m.white, [F[0] + 2.6, 0.9, F[2]]); b.pipe(pipe, [[F[0] + 1.4, 0.9, F[2]], [F[0], 0.9, F[2]]], 0.1); b.pipe(pipe, [[F[0] + 3.8, 0.9, F[2]], [F[0] + 5, 0.9, F[2]], [F[0] + 5, 0.9, RACK_Z - 0.5], [F[0] + 5, 2.6, RACK_Z - 0.5], [F[0] + 5, 4.3, RACK_Z - 0.5], [F[0] + 5, 4.3, RACK_Z]], 0.09, 0.3); this.L.valve(b, [F[0] + 5, 0.9, -15], 0.1); this.zone(b)
    this.flares.push(this.burn(0.3, 1.5, [F[0], 9.6, F[2]], 0xf08a24, false), this.burn(0.17, 0.9, [F[0], 9.6, F[2]], 0xffd890, false))
  }
  private burn(r: number, h: number, p: V3, c: number, add = true) { const m = this.L.mesh(new THREE.SphereGeometry(r, 16, 12).scale(1, h / r / 2, 1).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: add ? 0.72 : 0.9, depthWrite: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }), p, this.root); m.receiveShadow = false; return m }

  // ---- gas, stop 2: amine tower and regenerator ----------------------------------------------------------------
  private amine() {
    const b = new Batch(), { white, pipe, zinc, dark, blue, concrete } = this.L.m, { dark: iron } = this.L.i, x = AMINE, R = REGEN, lean = blue
    b.vessel(white, this.L.cut, 0.92, 6, 0.06, 0.4, [x, 4.7, Z]); this.skirt(b, x, 0.8, 1.4); this.trays(b, x, 0.86, [2.7, 3.4, 4.1, 4.8, 5.5, 6.2, 6.9], Z); b.put(new THREE.CylinderGeometry(0.84, 0.84, 0.2, 30, 1, false, H, Math.PI), iron, [x, 7.6, Z])
    b.vessel(white, this.L.cut, 0.62, 4.4, 0.05, 0.3, [R, 3.7, Z]); this.skirt(b, R, 0.54, 1.3); this.trays(b, R, 0.57, [2.4, 3, 3.6, 4.2, 4.8, 5.4], Z)
    b.pipe(pipe, [[x, 8.08, Z], [x, 8.9, Z], [-27.4, 8.9, Z], [-27.4, 1.9, Z], [-28.2, 1.9, Z]], 0.13, 0.35, 18)
    b.pipe(this.L.i.brick, [[x, 1.3, Z], [x, 0.6, Z - 0.1], [-22.7, 0.6, Z - 0.1], [-22.7, 5.7, Z - 0.1], [R + 0.6, 5.7, Z - 0.05]], 0.07, 0.2) // rich amine to the regenerator
    b.pipe(lean, [[R, 1.2, Z - 0.1], [R, 0.35, Z - 0.9], [-22.3, 0.35, Z - 0.9], [-22.3, 7.1, Z - 0.6], [x - 0.88, 7.1, Z - 0.1]], 0.07, 0.2); b.cyl(blue, 0.24, 0.4, [-23.4, 0.4, Z - 0.9], [0, 0, H], 20); b.cyl(white, 0.2, 0.6, [-23.4, 0.4, Z - 1.4], [H, 0, 0], 20) // clean amine back, with its pump
    b.put(new THREE.CapsuleGeometry(0.42, 1.0, 6, 22).rotateZ(H), white, [-26, 1.1, Z - 1.3]); for (const s of [-0.4, 0.4]) b.box(blue, 0.12, 0.6, 0.6, [-26 + s, 0.4, Z - 1.3]); b.pipe(pipe, [[-26, 1.5, Z - 1.3], [-26, 2.1, Z - 1], [R - 0.6, 2.1, Z - 0.1]], 0.08, 0.2); b.pipe(pipe, [[-25.6, 1.0, Z - 1.2], [R - 0.1, 1.0, Z - 0.4]], 0.06) // kettle that boils it
    b.pipe(pipe, [[R, 6.15, Z - 0.05], [R, 6.8, Z - 0.1], [R, 6.8, -8], [R, 0.5, -8.4], [R, 0.5, -16.6]], 0.08, 0.25); b.box(concrete, 5, 0.1, 3.4, [R, 0.05, -18]); b.put(new THREE.CapsuleGeometry(0.7, 2, 6, 22).rotateZ(H), white, [R, 1.2, -17.4]); for (const s of [-0.8, 0.8]) b.box(blue, 0.16, 0.7, 0.9, [R + s, 0.4, -17.4]); b.cyl(zinc, 0.2, 4.6, [R + 1.9, 2.3, -18.6], undefined, 20); b.pipe(pipe, [[R + 0.6, 1.8, -17.4], [R + 0.6, 2.3, -17.4], [R + 1.9, 2.3, -18.4]], 0.1, 0.2); this.L.ladder(b, x + 1.0, Z - 0.75, 0, 7.6); b.flange(zinc, dark, 0.24, 0.07, [-19.9, 2, Z], 'x'); this.zone(b)
    this.face(1.8, 6.9, [x, 4.7, Z + 0.005], inside('P.y-4.7', `P.x+${-x}.`, 3, 0.86, 0.34) + `
 float x=P.x+${-x}.,y=P.y,k=(y-2.7)/.7,f=fract(k)*.7; bool tr=y>2.72&&y<7.2; float row=floor(k),side=mod(row,2.)*2.-1.; float amt=clamp((y-2.)/5.,0.,1.); vec3 liq=mix(RICH,LEAN,amt); float n=fbm(vec3(x*5.,y*5.-uT*.3,uT*.3)); float gap=.24;
 float fall=tr?1.-smoothstep(.05,.1,abs(x+side*.74)):0.; bool pad=abs(y-7.6)<.1; vec3 c;
 if(y<1.65+.015*sin(x*9.+uT*3.)) c=RICH*(.8+.6*n);
 else if(tr&&f<.17+.02*sin(x*22.+uT*5.+row)&&abs(x)<.84){ c=liq*(.75+.5*n); c=mix(c,GAS*1.1,dots(vec2(x*13.,(y*13.-uT*3.)),.3)); }
 else if(fall>.4) c=liq*(1.+.5*sin(y*26.+uT*12.));
 else if(pad){ float w=max(step(.72,fract((x+y)*11.)),step(.72,fract((x-y)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); }
 else { float s=specks(vec2(x*6.+.3*sin(y*4.),y*6.-uT*1.8),.13); if(s<.4) discard; c=GAS*.9; }
 diffuseColor.rgb=c;`)
    this.face(1.2, 5, [R, 3.7, Z + 0.005], inside('P.y-3.7', `P.x+${-R}`, 2.2, 0.57, 0.25) + `
 float x=P.x+${-R},y=P.y,k=(y-2.4)/.6,f=fract(k)*.6; bool tr=y>2.42&&y<5.7; float row=floor(k),side=mod(row,2.)*2.-1.; vec3 liq=mix(LEAN,RICH,clamp((y-2.)/3.6,0.,1.)); float n=fbm(vec3(x*6.,y*6.,uT*.5)),fall=tr?1.-smoothstep(.04,.08,abs(x+side*.46)):0.; vec3 c;
 if(y<2.0+.03*sin(x*14.+uT*7.)){ c=LEAN*(.8+.6*n); c=mix(c,vec3(.75,.8,.8),dots(vec2(x*12.,y*12.-uT*4.),.28)); } else if(tr&&f<.14+.02*sin(x*24.+uT*6.)) c=mix(liq*(.75+.5*n),vec3(.7,.72,.7),dots(vec2(x*13.,y*13.-uT*3.),.25)); else if(fall>.4) c=liq*1.2; else { if(specks(vec2(x*7.,y*7.-uT*2.4),.12)<.4) discard; c=vec3(.52,.5,.46); }
 diffuseColor.rgb=c;`)
  }

  // ---- gas, stop 3: glycol tower -------------------------------------------------------------------------------
  private glycol() {
    const b = new Batch(), { white, pipe, blue, zinc, dark, concrete } = this.L.m, { dark: iron, steel } = this.L.i, x = GLYCOL
    b.vessel(white, this.L.cut, 0.78, 5.6, 0.055, 0.36, [x, 4.4, Z]); this.skirt(b, x, 0.68, 1.35); b.put(new THREE.CylinderGeometry(0.7, 0.7, 0.18, 28, 1, false, H, Math.PI), iron, [x, 6.95, Z]); b.put(new THREE.CylinderGeometry(0.71, 0.71, 0.05, 28, 1, false, H, Math.PI), steel, [x, 2.75, Z])
    b.rod(steel, [x - 0.7, 6.4, Z + 0.02], [x + 0.6, 6.4, Z + 0.02], 0.035, 10); for (let i = 0; i < 6; i++) b.rod(steel, [x - 0.55 + i * 0.22, 6.4, Z + 0.02], [x - 0.55 + i * 0.22, 6.28, Z + 0.02], 0.02, 6)
    b.pipe(pipe, [[x, 7.55, Z], [x, 8.3, Z], [-34.9, 8.3, Z], [-34.9, 5.1, Z]], 0.13, 0.35, 18)
    // heater: a drum with a fire tube in it, a short column on top where the steam leaves
    const X = -31.6, zz = -4.8; b.put(new THREE.CapsuleGeometry(0.5, 1.8, 6, 24).rotateZ(H), white, [X, 1.2, zz]); for (const s of [-0.7, 0.7]) b.box(blue, 0.14, 0.6, 0.8, [X + s, 0.4, zz]); b.box(concrete, 3.2, 0.1, 1.6, [X, 0.05, zz]); b.cyl(white, 0.2, 1.2, [X + 0.6, 2.2, zz], undefined, 20); b.cyl(zinc, 0.23, 0.05, [X + 0.6, 2.8, zz], undefined, 20); b.cyl(dark, 0.12, 2.4, [X - 1.0, 2.6, zz], undefined, 16)
    b.pipe(pipe, [[x + 0.1, 1.45, Z - 0.1], [x, 0.4, Z - 0.6], [-30.4, 0.4, Z - 0.9], [-30.4, 2.6, zz], [X + 0.4, 2.6, zz]], 0.06, 0.2); b.pipe(blue, [[X - 0.6, 0.75, zz], [X - 0.6, 0.35, Z - 1.2], [-30.05, 0.35, Z - 1.2], [-30.05, 6.4, Z - 0.6], [x - 0.75, 6.4, Z - 0.05]], 0.06, 0.2); this.zone(b)
    for (let i = 0; i < 3; i++) { const m = this.L.mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: 0xf4f6f6, transparent: true, opacity: 0.3, depthWrite: false }), [X + 0.6, 2.9, zz], this.root); m.receiveShadow = false; this.steam.push(m) }
    this.face(1.5, 6.4, [x, 4.4, Z + 0.005], inside('P.y-4.4', `P.x+${-x}.`, 2.8, 0.72, 0.3) + `
 float x=P.x+${-x}.,y=P.y,n=fbm(vec3(x*5.,y*5.,uT*.3)); vec3 c; bool pad=abs(y-6.95)<.09;
 if(y<1.6+.012*sin(x*10.+uT*3.)) c=vec3(.13,.20,.15)*(.9+.6*n);
 else if(y>2.78&&y<6.05){ float fy=y/.42,row=floor(fy),d=mod(row,2.)*2.-1.; float w=fract((x*d+y*.9)*7.); vec3 sheet=mix(vec3(.30,.33,.34),vec3(.66,.69,.69),smoothstep(.25,.5,w)*(1.-smoothstep(.62,.9,w))); sheet*=mix(.5,1.,smoothstep(.0,.05,fract(fy))); float wet=smoothstep(.45,.75,vn(vec3(x*9.,y*3.+uT*1.6,2.))); c=mix(sheet,vec3(.20,.34,.24),wet*.75); c=mix(c,GAS,.9*specks(vec2(x*7.,y*7.-uT*1.8),.11)); }
 else if(pad){ float w=max(step(.72,fract((x+y)*11.)),step(.72,fract((x-y)*11.))); c=mix(vec3(.16,.18,.19),vec3(.62,.66,.67),w); }
 else if(y>6.05&&y<6.3&&dots(vec2(x*12.,y*12.+uT*5.),.2)>.4) c=vec3(.20,.36,.26);
 else { if(specks(vec2(x*6.,y*6.-uT*1.8),.13)<.4) discard; c=GAS*.9; }
 diffuseColor.rgb=c;`)
  }

  // ---- gas, stop 4: cold box, expander, demethaniser -----------------------------------------------------------
  private cold() {
    const b = new Batch(), { white, pipe, blue, zinc, dark, concrete, sand } = this.L.m, { steel, dark: iron, lpg } = this.L.i, D = DEMETH, E = EXPANDER
    // the box: insulated walls around a block of thin metal plates
    b.box(white, 2.2, 4.6, 0.08, [BOX, 3, Z - 1.1]); for (const s of [-1, 1]) { b.box(white, 0.16, 4.6, 1.1, [BOX + s * 1.02, 3, Z - 0.55]); b.box(this.L.cut, 0.16, 4.6, 0.01, [BOX + s * 1.02, 3, Z + 0.004]) } for (const y of [0.78, 5.22]) { b.box(white, 2.2, 0.16, 1.1, [BOX, y, Z - 0.55]); b.box(this.L.cut, 2.2, 0.16, 0.01, [BOX, y, Z + 0.006]) } for (const s of [-0.8, 0.8]) b.box(blue, 0.16, 0.7, 1, [BOX + s, 0.35, Z - 0.6]); b.box(concrete, 2.8, 0.1, 1.9, [BOX, 0.05, Z - 0.6]); b.box(iron, 1.88, 4.28, 0.05, [BOX, 3, Z - 0.4])
    b.pipe(pipe, [[-34.9, 0.9, Z - 0.05], [-34.9, 0.45, Z - 0.05], [-36.7, 0.45, Z - 0.02], [-36.7, 1.95, Z - 0.02], [-37.8, 1.95, Z - 0.02]], 0.12, 0.25, 18); b.pipe(pipe, [[-37, 8.3, -4.4], [-37, 0.45, -4.4], [-35.9, 0.45, Z - 0.2], [-35.9, 0.9, Z - 0.1]], 0.12, 0.3, 18); b.pipe(pipe, [[-35.9, 5.1, Z - 0.05], [-35.9, 5.9, Z - 0.1], [-35.9, 5.9, -5], [-46.45, 5.9, -5], [-46.45, 5.9, Z], [-46.45, 3.1, Z]], 0.13, 0.35, 18); b.pipe(pipe, [[D, 7.7, Z], [D, 8.3, Z], [D, 8.3, -4.4], [-37, 8.3, -4.4], [-37, 8, -4.4]], 0.12, 0.3, 18)
    for (const x of [-39.4, -43.6]) { b.box(blue, 0.12, 5.7, 0.12, [x, 2.85, -5.3]); b.box(blue, 0.12, 0.12, 0.8, [x, 5.7, -5.1]) }
    // expander: the gas comes in at the rim, turns the wheel and leaves at the centre
    const ring = (r: number, g: number) => { const s = new THREE.Shape(); s.absarc(E[0], E[1], r, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(E[0], E[1], g, 0, Math.PI * 2, true); s.holes.push(h); return s }
    b.put(new THREE.ExtrudeGeometry(ring(0.72, 0.58), { depth: 0.5, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.5), blue, [0, 0, Z]); b.put(new THREE.ShapeGeometry(ring(0.72, 0.58), 40), this.L.cut, [0, 0, Z + 0.004]); b.cyl(blue, 0.72, 0.06, [E[0], E[1], Z - 0.5], [H, 0, 0], 40); b.cyl(dark, 0.3, 0.5, [E[0], E[1], Z - 0.8], [H, 0, 0], 24); b.cyl(blue, 0.6, 0.5, [E[0], E[1], Z - 1.3], [H, 0, 0], 32); b.box(concrete, 1.7, 0.6, 1.7, [E[0], 0.3, Z - 0.8]); b.box(dark, 0.8, 0.3, 1.2, [E[0], 0.72, Z - 0.8])
    b.pipe(pipe, [[E[0], E[1], Z + 0.32], [E[0], E[1], -1.7], [-39.9, E[1], -1.7], [-39.9, E[1], Z], [-39.9, 5.6, Z], [D + 0.78, 5.6, Z]], 0.1, 0.22, 18)
    const w = new Batch(); w.cyl(steel, 0.4, 0.04, [0, 0, -0.04], [H, 0, 0], 36); w.cyl(iron, 0.1, 0.12, [0, 0, 0], [H, 0, 0], 20); for (let i = 0; i < 9; i++) { let q: V3 | null = null; for (let k = 0; k <= 6; k++) { const t = k / 6, a = (i / 9) * Math.PI * 2 - t * 0.7, r = 0.11 + 0.28 * t, n: V3 = [Math.cos(a) * r, Math.sin(a) * r, 0.02]; if (q) w.rod(iron, q, n, 0.016, 6); q = n } } w.flush(this.wheel, false); this.wheel.position.set(E[0], E[1], Z + 0.04); this.root.add(this.wheel)
    b.vessel(white, this.L.cut, 0.82, 5.8, 0.06, 0.38, [D, 4.4, Z]); this.skirt(b, D, 0.72, 1.3); this.trays(b, D, 0.76, [2.5, 3.1, 3.7, 4.3, 4.9], Z)
    // the liquids go to tanks that hold them under pressure
    b.pipe(lpg, [[D, 1.12, Z - 0.05], [D, 0.5, Z - 0.3], [D, 0.5, -7.6], [D, 0.9, -8]], 0.08, 0.25); for (const z of [-8.6, -10.4]) { b.put(new THREE.CapsuleGeometry(0.72, 4.4, 8, 28).rotateZ(H), white, [-42.6, 1.4, z]); for (const s of [-1.7, 1.7]) b.box(concrete, 0.36, 0.9, 1.2, [-42.6 + s, 0.45, z]) } b.box(sand, 0.3, 0.3, 0.3, [-42.6, 2.2, -8.6]); b.flange(zinc, dark, 0.22, 0.06, [-34.9, 5.5, Z]); this.zone(b)
    this.face(1.88, 4.28, [BOX, 3, Z + 0.006], `
 float x=P.x+${-BOX},y=P.y,r=fract(x*6.4),warm=step(0.,x); float t=clamp((y-.9)/4.2,0.,1.); float plate=smoothstep(.04,.1,abs(r-.5)); float dir=warm>.5?1.:-1.; float z=abs(fract(y*3.+x*2.*dir)-.5);
 vec3 cold=vec3(.30,.44,.50),hot=vec3(.50,.36,.21); vec3 c=mix(cold,hot,mix(t*.8,t,warm))*(.55+.35*smoothstep(.1,.3,z)); c=mix(vec3(.62,.65,.66),c,plate); if(abs(x)<.03) c=vec3(.16,.18,.19); c=mix(c,GAS*1.15,.95*specks(vec2(x*8.,y*8.+dir*uT*3.),.12)*plate); diffuseColor.rgb=c;`)
    this.face(1.16, 1.16, [E[0], E[1], Z + 0.006], ` vec2 q=P.xy-vec2(${E[0]},${E[1].toFixed(2)}); float r=length(q),a=atan(q.y,q.x); if(r>.58) discard; float sp=fbm(vec3(a*3.-uT*3.-r*6.,r*9.,1.)); diffuseColor.rgb=mix(vec3(.10,.13,.145),vec3(.20,.25,.27),sp); float k=dots(vec2((a*1.6-uT*1.8+r*3.)*3.,r*11.),.2); diffuseColor.rgb=mix(diffuseColor.rgb,GAS*mix(.75,1.1,r/.58),k);`)
    this.face(1.6, 6.6, [D, 4.4, Z + 0.005], inside('P.y-4.4', `P.x+${-D}`, 2.9, 0.76, 0.32) + `
 float x=P.x+${-D},y=P.y,k=(y-2.5)/.6,f=fract(k)*.6; bool tr=y>2.52&&y<5.45; float row=floor(k),side=mod(row,2.)*2.-1.; vec3 liq=vec3(.62,.46,.22); float n=fbm(vec3(x*5.,y*5.,uT*.3)),fall=tr?1.-smoothstep(.05,.09,abs(x+side*.64)):0.; vec3 c;
 if(y<2.05+.012*sin(x*9.+uT*3.)) c=liq*(.75+.5*n); else if(tr&&f<.13+.015*sin(x*20.+uT*5.)) c=mix(liq*(.7+.5*n),GAS*1.2,dots(vec2(x*13.,y*13.-uT*3.),.24)); else if(fall>.4) c=liq*1.1; else if(y<5.9&&dots(vec2(x*9.,y*9.+uT*4.),.17)>.4) c=liq; else { if(specks(vec2(x*6.,y*6.-uT*1.8),.13)<.4) discard; c=GAS; }
 diffuseColor.rgb=c;`)
  }

  // ---- gas, stop 5: compressor, turbine, cooler ----------------------------------------------------------------
  private compressor() {
    const b = new Batch(), { blue, pipe, zinc, dark, concrete } = this.L.m, { steel, dark: iron } = this.L.i, y = SHAFT_Y
    b.vessel(blue, this.L.cut, 1.24, 3.5, 0.13, 0.22, [-47.95, y, Z], true); for (const x of [-46.45, -49.4]) { b.cyl(blue, 0.24, 0.3, [x, y + 1.3, Z - 0.05], undefined, 24); b.flange(zinc, dark, 0.32, 0.08, [x, y + 1.44, Z - 0.05]) } b.box(concrete, 9.8, 0.36, 2.6, [-50.6, 0.18, Z - 0.7]); for (const x of [-46.9, -49]) b.box(dark, 0.4, 0.5, 1.4, [x, 0.6, Z - 0.7])
    b.pipe(pipe, [[-49.4, y + 1.44, Z], [-49.4, 4.9, Z], [-49.4, 4.9, -8.5], [-49.4, 3, -8.5], [-50.7, 3, -8.5]], 0.13, 0.35, 18); this.zone(b)
    const s = new Batch(); s.cyl(iron, 0.15, 8.3, [0, 0.85, 0], undefined, 24); for (const x of STAGES) { s.cyl(steel, [0.26, 0.17], 0.4, [0, -(x + 49.6) + 0.12, 0], undefined, 24); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.box(iron, 0.05, 0.34, 0.03, [Math.cos(a) * 0.24, -(x + 49.6) + 0.12, Math.sin(a) * 0.24], [0, -a, 0]) } } s.cyl(iron, 0.32, 0.12, [0, 0.9, 0], undefined, 24); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s.cyl(steel, 0.03, 0.2, [Math.cos(a) * 0.25, 0.9, Math.sin(a) * 0.25], undefined, 8) }
    s.flush(this.shaft, false); const hold = new THREE.Group(); hold.add(this.shaft); hold.rotation.z = H; hold.position.set(-49.6, y, Z); this.root.add(hold)
    // the way of the gas is drawn once and repeated for each wheel, above and below the shaft
    this.face(3.94, 2.22, [-47.95, y, Z + 0.006], inside('P.x+47.95', `P.y-${y}`, 1.75, 1.11, 0.12) + `
 float h=abs(P.y-${y}),x=P.x; float i=clamp(floor((${STAGES[0]}+.12-x)/.95),0.,2.),X=x-(${STAGES[0]}-.95*i); vec2 q=vec2(X,h); vec3 c=vec3(.20,.235,.25)*(.85+.3*fbm(vec3(x*3.,P.y*3.,1.))); float w=.085;
 float d=min(seg(q,vec2(.12,.42),vec2(-.02,.46)),seg(q,vec2(-.02,.46),vec2(-.1,.98))); if(i<1.5) d=min(d,min(seg(q,vec2(-.1,.98),vec2(-.42,.98)),min(seg(q,vec2(-.42,.98),vec2(-.5,.46)),seg(q,vec2(-.5,.46),vec2(-.85,.42))))); 
 if(x>-46.75) d=min(d,max(abs(x+46.45)-.2,.36-h)+w); if(x<-49.) d=min(d,max(abs(x+49.35)-.24,.6-h)+w); if(i>1.5) d=min(d,seg(q,vec2(-.1,.98),vec2(-.4,.95)));
 if(X<.16&&X>-.2&&h<.84&&h>.17){ float e=mix(.3,.84,smoothstep(.14,-.12,X)); if(h<e) c=mix(vec3(.50,.54,.55),vec3(.74,.77,.77),step(.5,fract(h*5.-uT*0.))); }
 if(d<w){ c=vec3(.07,.09,.10); if(X>-.16&&X<.16&&h<.86) c=mix(c,vec3(.40,.44,.45),step(.62,fract(h*9.+X*6.-uT*7.))); c=mix(c,GAS*1.2,specks(vec2(X*9.+uT*(h>.7?2.2:-1.),h*9.-uT*(X>-.25?3.:-3.)),.2)); } else c*=1.-.35*(1.-smoothstep(w,w+.03,d));
 if(h<.17) discard; diffuseColor.rgb=c; rgh=.8;`)
  }
  private turbine() {
    const b = new Batch(), { white, dark, zinc, blue } = this.L.m, y = SHAFT_Y, x = TURBINE
    b.vessel(white, this.L.cut, 1.02, 3.4, 0.08, 0.12, [x, y, Z], true); for (const s of [-1.1, 1.1]) b.box(dark, 0.3, 0.7, 1.4, [x + s, 0.6, Z - 0.7])
    b.box(zinc, 0.9, 0.9, 0.9, [-55.6, y, Z - 0.9]); b.box(zinc, 0.8, 2.6, 0.8, [-55.6, y + 1.7, Z - 1]); b.box(white, 2, 1.1, 1.8, [-55.6, y + 3.4, Z - 1.2]); for (let i = 0; i < 6; i++) b.box(blue, 1.84, 0.05, 0.04, [-55.6, y + 2.95 + i * 0.17, Z - 0.29]) // air filter house
    b.box(zinc, 0.6, 0.8, 0.7, [-51.75, y + 1.2, Z - 0.6]); b.cyl(zinc, 0.34, 3.6, [-51.75, y + 3.2, Z - 0.6], undefined, 26); b.cyl(dark, 0.37, 0.08, [-51.75, y + 5, Z - 0.6], undefined, 26); this.zone(b) // exhaust
    this.face(3.6, 1.88, [x, y, Z + 0.006], inside(`P.x+${-x}`, `P.y-${y}`, 1.7, 0.94, 0.06) + `
 float h=abs(P.y-${y}),x=-(P.x+${-x}); float hub=x>.5?mix(.36,.62,clamp((1.7-x)/1.1,0.,1.)):x<-.4?mix(.52,.34,clamp((-.4-x)/1.3,0.,1.)):.5,out_=x>.5?.86-.1*clamp((1.7-x)/1.1,0.,1.):x<-.4?.74+.16*clamp((-.4-x)/1.3,0.,1.):.88; vec3 c;
 if(h<.17) discard; if(h<hub) c=vec3(.46,.50,.51)*(.8+.3*fbm(vec3(x*5.,h*5.,1.))); else if(h>out_) c=vec3(.24,.28,.30);
 else if(x>.5){ float k=fract(x*6.4); c=k<.42?mix(vec3(.60,.64,.65),vec3(.36,.40,.42),step(.5,fract(h*8.+uT*6.*step(.5,fract(x*3.2))))):vec3(.09,.12,.14); }
 else if(x>-.4){ float n=fbm(vec3(x*4.+uT*3.,h*7.,uT*1.2)); c=mix(vec3(.12,.07,.04),vec3(1.4,.62,.13),smoothstep(.28,.62,n)*smoothstep(.5,.2,x)); c=mix(c,vec3(1.6,1.1,.5),smoothstep(.55,.8,n)*smoothstep(.45,.2,x)); if(abs(h-.7)>.15) c=mix(c,vec3(.42,.45,.46),step(.86,fract(x*7.))*.8); }
 else { float k=fract(x*5.); vec3 g=vec3(.62,.27,.07)*mix(1.,.35,clamp((-.4-x)/1.3,0.,1.)); c=k<.45?mix(vec3(.62,.60,.56),vec3(.40,.38,.35),step(.5,fract(h*8.-uT*6.*step(.5,fract(x*2.5))))):g; }
 diffuseColor.rgb=c;`)
  }
  private cooler() {
    const b = new Batch(), { white, blue, pipe, dark, concrete, zinc } = this.L.m; b.box(white, 5.8, 0.36, 2.6, [-53.5, 3, -8.5]); b.box(zinc, 5.6, 0.05, 2.4, [-53.5, 2.8, -8.5]); for (const x of [-56, -53.5, -51]) for (const z of [-7.4, -9.6]) b.box(blue, 0.14, 2.9, 0.14, [x, 1.45, z]); b.box(concrete, 6.4, 0.1, 3, [-53.5, 0.05, -8.5])
    for (const x of [-54.9, -52.1]) { b.put(new THREE.CylinderGeometry(1.08, 1.16, 0.36, 32, 1, true), blue, [x, 3.34, -8.5]); const f = new THREE.Group(), q = new Batch(); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; q.box(dark, 0.9, 0.03, 0.2, [Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52], [0.3, -a, 0]) } q.cyl(zinc, 0.14, 0.12, [0, 0, 0]); q.flush(f, false); f.position.set(x, 3.46, -8.5); this.root.add(f); this.fans.push(f) }
    b.pipe(pipe, [[-56.3, 3, -8.5], [-57.6, 3, -8.5], [-57.6, 0.5, -8.5], [-57.6, 0.5, -0.9], [-58.4, 0.5, -0.35], [LINE.a, 0.5, -0.3], [LINE.a, 0, -0.3]], 0.14, 0.35, 18); this.zone(b)
  }

  // ---- gas, stop 6: the buried pipeline ------------------------------------------------------------------------
  private buried(a: number, c: number, y: number, r: number, wall: number, m: THREE.Material, cut: THREE.Material, flow: string) {
    const b = new Batch(), n = a - c, tube = halfTube(r - wall, r, n).rotateZ(H).translate(a, y, 0); b.put(tube, m); for (const x of [a, c]) b.put(halfTube(r - wall, r, -y).translate(x, 0, 0), m)
    const at = 0.003; for (const s of [-1, 1]) { b.box(cut, n, wall, 0.004, [(a + c) / 2, y + s * (r - wall / 2), at]); for (const x of [a, c]) b.box(cut, wall, -y, 0.004, [x + s * (r - wall / 2), y / 2, at]) } b.flush(this.root, false)
    const body = ` vec3 c=vec3(.10,.115,.12); float k=specks(vec2(${flow}),.17); c=mix(c,GAS*1.15,k); diffuseColor.rgb=c;`
    this.face(n, 2 * (r - wall), [(a + c) / 2, y, -0.05], body); for (const x of [a, c]) this.face(2 * (r - wall), -y, [x, y / 2, -0.055], ` diffuseColor.rgb=mix(vec3(.10,.115,.12),GAS*1.15,specks(vec2(P.x*8.,P.y*8.${x === a ? '+' : '-'}uT*2.5),.17));`)
  }
  private pipeline() {
    const { steel } = this.L, { dark: iron, brick } = this.L.i, { zinc, dark, blue, concrete, red, white, sand, pipe } = this.L.m, { y, r, a, b: e } = LINE
    this.buried(a, e, y, r, 0.05, steel, this.L.cut, 'P.x*4.+uT*2.6,P.y*8.')
    const p = new Batch(); p.cyl(iron, 0.09, 0.6, [0, 0, 0], [0, 0, H], 16); for (const s of [-0.26, -0.12, 0.12, 0.26]) p.cyl(brick, r - 0.056, 0.05, [s, 0, 0], [0, 0, H], 28); p.flush(this.pig, false); this.pig.position.set(a, y, 0); this.root.add(this.pig)
    const b = new Batch(); // line valve: its body is below, its wheel stands above the ground inside a fence
    const V = -80; b.box(blue, 0.56, 0.86, 0.4, [V, y + 0.05, 0.08]); for (const s of [-1, 1]) b.box(zinc, 0.09, 0.84, 0.46, [V + s * 0.32, y, 0.06]); b.cyl(blue, 0.15, 0.9, [V, -0.4, 0.05], undefined, 18); b.cyl(zinc, 0.05, 0.9, [V, 0.4, 0], undefined, 12); this.L.wheel(b, [V, 0.86, 0], 'y', 0.3); b.box(concrete, 1.4, 0.06, 1.2, [V, 0.03, -0.7])
    const post = (x: number, z: number) => b.rod(zinc, [x, 0, z], [x, 1, z], 0.025); for (let i = 0; i <= 4; i++) post(V - 2 + i, -2.4); for (const x of [V - 2, V + 2]) post(x, -1.2); for (const h of [0.35, 0.65, 0.95]) { b.rod(zinc, [V - 2, h, -2.4], [V + 2, h, -2.4], 0.01); for (const s of [-2, 2]) b.rod(zinc, [V + s, h, -2.4], [V + s, h, -1.2], 0.01) }
    for (const x of [-64, -72, -88, -97]) { b.cyl(sand, 0.05, 1.1, [x, 0.55, -0.4], undefined, 10); b.box(red, 0.13, 0.22, 0.05, [x, 1.0, -0.4]) } // markers that say: pipeline here
    // branch to the power station: gas turbine hall, boiler, stack and the lines that take the electricity away
    b.pipe(pipe, [[-85.4, LINE.y, -0.2], [-85.4, LINE.y, -0.8], [-85.4, 0.45, -0.8], [-85.4, 0.45, -11.4]], 0.11, 0.25); this.L.valve(b, [-85.4, 0.45, -5], 0.12); b.box(white, 6.4, 2.6, 4.4, [-87.4, 1.3, -13.8]); b.box(blue, 6.5, 0.24, 4.5, [-87.4, 2.6, -13.8]); for (let i = 0; i < 3; i++) b.box(dark, 0.7, 0.5, 0.04, [-89.9 + i, 1.7, -11.58]); b.box(dark, 1, 1.5, 0.04, [-86.7, 0.75, -11.58]); b.box(zinc, 2.6, 3.6, 3, [-92, 1.8, -13.8]); for (let i = 0; i < 4; i++) b.box(blue, 2.7, 0.1, 3.1, [-92, 0.6 + i * 0.95, -13.8]); b.cyl(zinc, 0.42, 6, [-93.9, 3, -13.8], undefined, 26); b.cyl(red, 0.44, 0.3, [-93.9, 5.7, -13.8], undefined, 26); b.box(concrete, 12.4, 0.08, 7, [-89.4, 0.04, -13.8])
    const mast = (x: number, z: number) => { for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.rod(zinc, [x + i * 0.6, 0, z + j * 0.6], [x, 7.4, z], 0.035, 5); for (const h of [1.4, 2.9, 4.4]) { const w = 0.6 * (1 - h / 7.4); b.rod(zinc, [x - w, h, z + w], [x + w, h, z + w], 0.022, 4); b.rod(zinc, [x - w, h, z - w], [x + w, h, z - w], 0.022, 4); b.rod(zinc, [x - w, h, z - w], [x - w, h, z + w], 0.022, 4); b.rod(zinc, [x + w, h, z - w], [x + w, h, z + w], 0.022, 4) } for (const h of [5.2, 6.4]) b.rod(zinc, [x, h, z - 1.5], [x, h, z + 1.5], 0.04, 5) }
    const masts: [number, number][] = [[-91.4, -14.4], [-97, -17], [-108, -22], [-119, -27]]; for (const [x, z] of masts.slice(1)) mast(x, z); b.rod(zinc, [-91.4, 3.6, -14.4], [-91.4, 6.4, -14.4], 0.05, 8); for (const h of [5.2, 6.4]) b.rod(zinc, [-91.4, h, -15.9], [-91.4, h, -12.9], 0.04, 5); for (let i = 1; i < masts.length; i++) for (const h of [5.1, 6.3]) for (const s of [-1.4, 1.4]) { let q: V3 | null = null; for (let k = 0; k <= 8; k++) { const t = k / 8, n: V3 = [masts[i - 1][0] + (masts[i][0] - masts[i - 1][0]) * t, h - 2.4 * t * (1 - t), masts[i - 1][1] + (masts[i][1] - masts[i - 1][1]) * t + s]; if (q) b.rod(dark, q, n, 0.012, 4); q = n } } this.zone(b)
  }

  // ---- gas, stop 7: the city gate ------------------------------------------------------------------------------
  private gate() {
    const b = new Batch(), { pipe, zinc, dark, blue, white, concrete, sand, red } = this.L.m, { steel, dark: iron } = this.L.i, R = REGULATOR, y = R[1]
    b.pipe(pipe, [[LINE.b, 0, -0.3], [LINE.b, y, -0.3], [LINE.b, y, Z], [R[0] + 0.62, y, Z]], 0.15, 0.3, 18); b.pipe(pipe, [[R[0] - 0.62, y, Z], [MAIN.a, y, Z], [MAIN.a, y, -0.18], [MAIN.a, 0, -0.18]], 0.14, 0.3, 18); this.L.valve(b, [-104.2, y, Z], 0.14); this.L.valve(b, [-106.9, y, Z], 0.14); b.box(concrete, 8, 0.08, 4.6, [-106.4, 0.04, -3.4]); for (const x of [-104.2, -106.9, -108.6]) b.box(blue, 0.12, y - 0.1, 0.3, [x, (y - 0.1) / 2, Z])
    // regulator, cut open: body with a wall and a seat, a plug on a stem, a diaphragm and a spring
    b.vessel(blue, this.L.cut, 0.42, 0.7, 0.05, 0.14, [R[0], y, Z], true); b.flange(zinc, dark, 0.26, 0.06, [R[0] + 0.56, y, Z], 'x'); b.flange(zinc, dark, 0.26, 0.06, [R[0] - 0.56, y, Z], 'x')
    b.vessel(blue, this.L.cut, 0.5, 0.18, 0.04, 0.16, [R[0], y + 0.66, Z]); b.put(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 32, 1, false, H, Math.PI), zinc, [R[0], y + 0.66, Z]); b.put(halfTube(0.1, 0.14, 0.42, 20), blue, [R[0], y + 1.2, Z]); b.put(halfTube(0.05, 0.14, 0.2, 20), blue, [R[0], y + 0.56, Z]); b.cyl(red, 0.06, 0.12, [R[0], y + 1.24, Z], undefined, 14)
    const p = new Batch(); p.cyl(steel, 0.022, 0.72, [0, 0.3, 0.012], undefined, 10); p.cyl(steel, [0.13, 0.09], 0.07, [0, -0.055, 0.012], undefined, 24); p.put(new THREE.CylinderGeometry(0.44, 0.44, 0.025, 30, 1, false, H, Math.PI), this.L.m.rubber, [0, 0.66, 0]); p.box(this.L.i.brick, 0.88, 0.03, 0.01, [0, 0.66, 0.008]); p.cyl(steel, 0.17, 0.03, [0, 0.685, 0], undefined, 24); p.flush(this.plug, false); this.plug.position.set(R[0], y, Z); this.root.add(this.plug)
    for (let i = 0, q: V3 | null = null; i <= 72; i++) { const a = (i / 72) * Math.PI * 10, n: V3 = [R[0] + Math.cos(a) * 0.075, y + 0.72 + (i / 72) * 0.42, Z + Math.sin(a) * 0.075]; if (q) b.rod(iron, q, n, 0.014, 5); q = n }
    // odorant: a small tank, a drip line into the pipe
    b.cyl(white, 0.34, 1.2, [-107.8, 1.5, -3.5], undefined, 26); b.put(new THREE.SphereGeometry(0.34, 22, 8, 0, Math.PI * 2, 0, H), white, [-107.8, 2.1, -3.5]); for (let i = 0; i < 3; i++) { const a = i * 2.094; b.rod(blue, [-107.8 + Math.cos(a) * 0.3, 0, -3.5 + Math.sin(a) * 0.3], [-107.8 + Math.cos(a) * 0.3, 1, -3.5 + Math.sin(a) * 0.3], 0.035) } b.pipe(steel, [[-107.8, 0.9, -3.5], [-107.8, 0.7, -3.4], [-107.8, 0.7, -3], [-107.8, 1.7, -2.8], [-107.8, 1.7, Z], [-107.8, y + 0.1, Z]], 0.03, 0.1); b.box(sand, 0.2, 0.26, 0.2, [-107.8, 0.75, -3.1])
    b.box(sand, 2.4, 2, 1.8, [-104, 1, -6.4]); b.box(white, 2.7, 0.12, 2.1, [-104, 2.06, -6.4]); b.box(dark, 0.7, 1.5, 0.04, [-103.6, 0.76, -5.48]); for (const [m, n] of [[[-110.6, -8], [-102.2, -8]], [[-110.6, -8], [-110.6, -1]]] as [number[], number[]][]) this.L.rail(b, [m[0], 0, m[1]], [n[0], 0, n[1]], 8, 1); this.zone(b)
    this.face(1.0, 0.76, [R[0], y, Z + 0.005], inside(`P.x+${-R[0]}`, `P.y-${y}`, 0.35, 0.37, 0.1) + `
 float x=P.x+${-R[0]},h=P.y-${y}; bool wall_=(abs(h+.005)<.035&&abs(x)>.1&&abs(x)<.24)||(abs(x-.24)<.03&&h>-.03)||(abs(x+.24)<.03&&h<.02); if(wall_){ diffuseColor.rgb=vec3(.62,.60,.56); } else { bool up=x>.21||(h<0.&&x>-.21); vec2 v=up?vec2(x*9.+uT*3.,h*9.-(abs(x)<.12?uT*2.:0.)):vec2(x*9.+uT*3.,h*9.); float k=specks(v,up?.27:.13); diffuseColor.rgb=mix(vec3(.10,.12,.13),GAS*1.2,k); }`)
    this.face(0.9, 0.44, [R[0], y + 0.66, Z + 0.003], inside(`P.y-${(y + 0.66).toFixed(3)}`, `P.x+${-R[0]}`, 0.09, 0.46, 0.12) + ` diffuseColor.rgb=vec3(.12,.14,.15);`)
  }
  private street() {
    const { sand, white, blue, red, concrete, dark, zinc } = this.L.m, { brick } = this.L.i
    this.buried(MAIN.a, MAIN.b, MAIN.y, MAIN.r, 0.035, this.L.i.lpg, this.L.i.kero, 'P.x*7.+uT*3.2,P.y*13.')
    const b = new Batch(), house = (x: number, z: number, w: number, h: number, d: number, wall: THREE.Material, roof: THREE.Material) => { b.box(wall, w, h, d, [x, h / 2, z]); const s = new THREE.Shape([[-w / 2 - 0.25, 0], [w / 2 + 0.25, 0], [0, w * 0.34]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ExtrudeGeometry(s, { depth: d + 0.4, bevelEnabled: false }).translate(0, 0, -d / 2 - 0.2), roof, [x, h, z]); b.box(dark, 0.7, 1.4, 0.05, [x - w * 0.22, 0.7, z + d / 2 + 0.02]); for (const s2 of [0.12, 0.34]) b.box(dark, 0.62, 0.7, 0.05, [x + w * s2, 1.35, z + d / 2 + 0.02]); b.box(brick, 0.4, 1.3, 0.4, [x + w * 0.3, h + w * 0.26, z]) }
    house(-113.4, -8.4, 4.4, 2.5, 3.8, sand, red); house(-119.4, -8.8, 4.8, 2.6, 4, white, blue); house(-116, -17, 4.6, 2.6, 4, white, red); house(-124.6, -17.5, 5, 2.6, 4, sand, blue); house(-109.4, -17.5, 4.4, 2.5, 4, white, blue); house(-137, -9, 4.8, 2.6, 4, white, red)
    b.box(this.L.i.dark, 40, 0.03, 2.2, [-121, 0.015, -4.4]); for (let x = -140; x < -110.5; x += 2) b.box(white, 0.9, 0.035, 0.07, [x, 0.017, -4.4]); for (const x of [-111.5, -117.8]) { b.rod(zinc, [x, 0, -6], [x, 3.2, -6], 0.04, 8); b.rod(zinc, [x, 3.2, -6], [x, 3.3, -5.2], 0.03, 6); b.box(dark, 0.14, 0.05, 0.36, [x, 3.3, -5.1]) } b.box(concrete, 28, 0.06, 0.8, [-124, 0.03, -6.2]); this.zone(b)
  }

  // ---- gas, stop 8: the house, cut open like a doll's house, and the burner -------------------------------------
  private house() {
    const b = new Batch(), { white, sand, blue, red, zinc, dark, concrete, pipe } = this.L.m, { brick, steel } = this.L.i, { x0, x1 } = HOUSE, w = x1 - x0, xm = (x0 + x1) / 2, z0 = -1.95, z1 = -5.8, d = z0 - z1, zc = (z0 + z1) / 2, h = 2.7
    // lower the street behind the house: the rooms hide it
    b.box(concrete, w + 0.3, 0.14, d + 0.2, [xm, 0.07, zc]); b.box(sand, w - 0.3, 0.04, d - 0.2, [xm, 0.16, zc]); b.box(white, w, h, 0.16, [xm, h / 2 + 0.1, z1]); for (const x of [x0 + 0.08, x1 - 0.08]) { b.box(white, 0.16, h, d, [x, h / 2 + 0.1, zc]); b.box(this.L.cut, 0.16, h, 0.01, [x, h / 2 + 0.1, z0 + 0.006]) } b.box(white, w, 0.14, d, [xm, h + 0.14, zc]); b.box(this.L.cut, w, 0.14, 0.01, [xm, h + 0.14, z0 + 0.006])
    const s = new THREE.Shape([[-w / 2 - 0.35, 0], [0, 2], [w / 2 + 0.35, 0], [w / 2 + 0.1, 0], [0, 1.8], [-w / 2 - 0.1, 0]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ExtrudeGeometry(s, { depth: d + 0.4, bevelEnabled: false }).translate(0, 0, -d - 0.3), red, [xm, h + 0.2, z0]); const gable = new THREE.Shape([[-w / 2, 0], [0, 1.78], [w / 2, 0]].map((p) => new THREE.Vector2(p[0], p[1]))); b.put(new THREE.ShapeGeometry(gable), white, [xm, h + 0.2, z1 + 0.1])
    // kitchen: cupboards, hood, window, fridge; a table on the left
    b.box(blue, 1.7, 0.74, 0.7, [-125.2, 0.55, -2.36]); b.box(blue, 1.3, 0.74, 0.7, [-128.7, 0.55, -2.36]); for (const [x, l] of [[-125.2, 1.74], [-128.7, 1.34]]) b.box(concrete, l, 0.06, 0.76, [x, 0.95, -2.36]); for (const x of [-125.6, -124.8, -128.4, -129.0]) b.box(zinc, 0.2, 0.02, 0.03, [x, 0.8, -2.0]); b.box(zinc, 0.5, 0.03, 0.36, [-125.1, 0.985, -2.36]); b.pipe(steel, [[-125.1, 0.98, -2.6], [-125.1, 1.25, -2.6], [-125.1, 1.25, -2.42], [-125.1, 1.16, -2.42]], 0.018, 0.06, 8)
    b.put(new THREE.CylinderGeometry(0.16, 0.62, 0.42, 4, 1).rotateY(Math.PI / 4), zinc, [-127.2, 2.05, -2.5]); b.box(zinc, 0.26, 0.6, 0.26, [-127.2, 2.5, -2.5]); b.box(white, 0.8, 1.8, 0.7, [-130, 1.08, -2.5]); b.box(dark, 0.03, 0.4, 0.03, [-129.66, 1.3, -2.13]); b.box(this.L.i.water, 1.5, 0.8, 0.03, [-125.4, 1.75, z1 + 0.1]); for (const x of [-126.15, -125.4, -124.65]) b.box(white, 0.06, 0.86, 0.05, [x, 1.75, z1 + 0.12]); for (const y of [1.33, 2.17]) b.box(white, 1.56, 0.06, 0.05, [-125.4, y, z1 + 0.12])
    b.cyl(brick, 0.62, 0.05, [-130.4, 0.86, -4.4], undefined, 28); b.cyl(brick, 0.05, 0.7, [-130.4, 0.5, -4.4]); for (const x of [-131.4, -129.4]) { b.box(brick, 0.4, 0.05, 0.4, [x, 0.55, -4.4]); b.box(brick, 0.05, 0.5, 0.4, [x + (x < -130 ? -0.18 : 0.18), 0.8, -4.4]); b.box(brick, 0.3, 0.38, 0.05, [x, 0.36, -4.4]) } b.rod(dark, [-130.4, h + 0.1, -4.4], [-130.4, 1.9, -4.4], 0.01); b.cyl(sand, [0.07, 0.24], 0.2, [-130.4, 1.85, -4.4], undefined, 20)
    // service pipe, shut-off valve, small regulator and meter on the outside wall; then the pipe to the stove
    b.pipe(pipe, [[MAIN.b, 0, -0.18], [MAIN.b, 1.0, -0.18], [MAIN.b, 1.0, -1.2]], 0.07, 0.14); b.cyl(zinc, 0.15, 0.08, [MAIN.b, 1.02, -0.8], undefined, 20); b.cyl(zinc, 0.05, 0.12, [MAIN.b, 1.12, -0.8], undefined, 12); b.box(sand, 0.5, 0.46, 0.32, [MAIN.b, 0.98, -1.42]); b.box(dark, 0.32, 0.12, 0.02, [MAIN.b, 1.06, -1.25]); b.pipe(pipe, [[MAIN.b - 0.2, 1.0, -1.5], [-123.0, 1.0, -1.9], [-123.7, 1.0, -1.95], [-123.7, 0.34, -1.95], [-126.5, 0.34, -1.95], [-126.5, 0.86, -1.98], [-126.62, 0.86, -1.98]], 0.028, 0.08, 10); b.box(red, 0.1, 0.02, 0.03, [-124.1, 0.38, -1.95]); this.zone(b)
  }
  private stove() {
    const b = new Batch(), { white, dark, zinc } = this.L.m, { steel, dark: iron } = this.L.i, [X, Y, z] = BURNER, cut = this.L.cut
    // the stove is cut through the middle of its front burner
    b.box(white, 1.5, 0.82, 0.03, [X + 0.02, 0.57, z - 0.62]); for (const s of [-1, 1]) b.box(white, 0.03, 0.8, 0.62, [X + 0.02 + s * 0.74, 0.56, z - 0.31]); b.box(iron, 1.44, 0.03, 0.6, [X + 0.02, 0.72, z - 0.31]); b.box(dark, 1.44, 0.5, 0.02, [X + 0.02, 0.44, z - 0.06]); b.box(zinc, 1.2, 0.03, 0.03, [X + 0.02, 0.64, z - 0.03]); b.box(steel, 1.5, 0.02, 0.62, [X + 0.02, 0.955, z - 0.31]); b.box(cut, 0.55, 0.02, 0.006, [X + 0.48, 0.955, z + 0.002]); b.box(cut, 0.55, 0.02, 0.006, [X - 0.45, 0.955, z + 0.002])
    // jet, air gap, mixing tube, head with ports
    b.put(new THREE.CylinderGeometry(0.008, 0.024, 0.06, 14), this.L.i.kero, [X + 0.55, Y - 0.12, z + 0.01], [0, 0, H]); const tube = (r: number, w: number, L: number, p: V3) => b.put(halfTube(r, r + w, L, 18).rotateZ(-H), steel, p); tube(0.034, 0.008, 0.36, [X + 0.41, Y - 0.12, z]); b.put(new THREE.CylinderGeometry(0.045, 0.075, 0.07, 20, 1, true, H, Math.PI).rotateZ(-H).rotateX(0), steel, [X + 0.44, Y - 0.12, z])
    b.put(halfTube(0.04, 0.05, 0.12, 20), steel, [X, Y - 0.01, z]); b.put(halfTube(0.13, 0.142, 0.05, 30), iron, [X, Y + 0.025, z]); b.put(new THREE.CylinderGeometry(0.155, 0.15, 0.018, 34, 1, false, H, Math.PI), iron, [X, Y + 0.036, z]); b.put(new THREE.RingGeometry(0.05, 0.142, 30, 1, 0, Math.PI).rotateX(-H), iron, [X, Y - 0.024, z])
    for (const [a, w, y] of [[0, 0.31, Y + 0.036], [-0.096, 0.092, Y - 0.024], [0.096, 0.092, Y - 0.024]]) b.box(cut, w, 0.012, 0.004, [X + a, y, z + 0.003])
    // pan support and pan, cut open
    for (const a of [0.25, 1.1, 2.0, 2.9]) b.rod(iron, [X + Math.cos(a) * 0.32, Y + 0.115, z - Math.sin(a) * 0.32], [X + Math.cos(a) * 0.08, Y + 0.115, z - Math.sin(a) * 0.08], 0.01, 6); for (const a of [0.25, 1.1, 2.0, 2.9]) b.rod(iron, [X + Math.cos(a) * 0.32, Y - 0.01, z - Math.sin(a) * 0.32], [X + Math.cos(a) * 0.32, Y + 0.115, z - Math.sin(a) * 0.32], 0.01, 6)
    const py = Y + 0.13; b.put(halfTube(0.232, 0.242, 0.24, 36), steel, [X, py + 0.24, z]); b.put(new THREE.CylinderGeometry(0.242, 0.236, 0.014, 36, 1, false, H, Math.PI), steel, [X, py, z]); b.box(cut, 0.484, 0.014, 0.004, [X, py, z + 0.003]); b.rod(iron, [X - 0.24, py + 0.2, z - 0.02], [X - 0.56, py + 0.25, z - 0.06], 0.014, 8); this.zone(b)
    this.L.level(b, this.L.i.water, X - 0.23, X + 0.23, py + 0.17, z, 0.22); this.zone(b)
    this.face(0.464, 0.165, [X, py + 0.09, z + 0.003], ` float x=P.x+${-X},y=P.y-${py.toFixed(3)}; if(y>.168+.004*sin(x*60.+uT*6.)) discard; float b=dots(vec2(x*46.,y*46.-uT*4.),.3); diffuseColor.rgb=mix(WAT*(1.+.3*fbm(vec3(x*12.,y*14.-uT,1.))),vec3(.72,.86,.9),b*.8);`)
    this.face(0.6, 0.16, [X + 0.22, Y - 0.07, z + 0.005], `
 float x=P.x+${-X},y=P.y-${(Y - 0.12).toFixed(3)}; bool tb=abs(y)<.033&&x<.41&&x>-.036; bool riser=abs(x)<.038&&y>0.&&y<.1; bool hd=abs(x)<.128&&y>.1&&y<.146; float jet=x>=.41&&x<.52?1.-smoothstep(.2,1.,abs(y)/(.006+.022*(.52-x)/.11)):0.; float air=x>=.41&&x<.5?dots(vec2(x*60.,(abs(y)*60.+uT*4.)),.26)*step(abs(y),.09)*step(.02,abs(y)):0.;
 if(!(tb||riser||hd)){ if(jet<.3&&air<.4) discard; diffuseColor.rgb=jet>.3?GAS*1.5:vec3(.27,.66,.95); } else { vec2 v=tb&&!riser?vec2(x*46.+uT*6.,y*46.):riser?vec2(x*46.,y*46.-uT*5.):vec2(abs(x)*46.-uT*4.,y*46.); float g=dots(v,.3),a2=dots(v+vec2(2.3,5.1),.3); vec3 c=vec3(.07,.085,.095); c=mix(c,vec3(.27,.66,.95)*.8,a2); c=mix(c,GAS*1.3,g); diffuseColor.rgb=c; }`, true)
    // flames: a half ring of small cones, blue with a paler core
    this.flameM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }); this.flames = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10).translate(0, 0.8, 0), this.flameM, 34); this.flames.frustumCulled = false; for (let i = 0; i < 34; i++) this.flames.setColorAt(i, new THREE.Color(i % 2 ? 0x9fe0ff : 0x1f6dff)); this.root.add(this.flames)
  }

  // ---- water: hydrocyclone, flotation tank, pump ---------------------------------------------------------------
  private waterPlant() {
    const b = new Batch(), { white, blue, zinc, dark, pipe, concrete, deck, sand } = this.L.m, { water, crude, steel } = this.L.i, { x0, x1, y, z } = CYCLONE
    // cyclone: a wide chamber, then a long taper; back half drawn, the liquid on the cut face
    const prof: [number, number][] = [[x1, 0.11], [x0 - 2.2, 0.13], [x0 - 0.9, 0.32], [x0, 0.34]], half = (k: number) => new THREE.LatheGeometry(prof.map(([x, r]) => new THREE.Vector2(r + k, x)), 28, H, Math.PI).rotateZ(-H)
    b.put(half(0.05).scale(1, 1, 1), white, [0, y, z]); b.put(half(0), white, [0, y, z]); for (const s of [-1, 1]) { const sh = new THREE.Shape([...prof.map(([x, r]) => new THREE.Vector2(x, s * r)), ...[...prof].reverse().map(([x, r]) => new THREE.Vector2(x, s * (r + 0.05)))]); b.put(new THREE.ShapeGeometry(sh), this.L.cut, [0, y, z + 0.003]) } b.box(this.L.cut, 0.05, 0.3, 0.004, [x0 + 0.02, y + 0.23, z + 0.003]); b.box(this.L.cut, 0.05, 0.3, 0.004, [x0 + 0.02, y - 0.23, z + 0.003]); b.put(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 28, 1, false, H, Math.PI).rotateZ(H), white, [x0 + 0.02, y, z])
    for (const x of [x0 - 0.5, x1 + 0.5]) { b.box(blue, 0.12, y - 0.3, 0.3, [x, (y - 0.3) / 2, z - 0.3]); b.box(concrete, 0.4, 0.1, 0.7, [x, 0.05, z - 0.3]) }
    b.pipe(water, [[18.7, 0.4, z], [11.7, 0.4, z], [11.0, 0.4, z + 0.36], [11.0, y + 0.25, z + 0.36], [11.0, y + 0.25, z]], 0.1, 0.2, 16); b.pipe(crude, [[x0 + 0.05, y, z], [x0 + 0.5, y, z], [x0 + 0.5, 0.75, z - 0.6], [18.2, 0.75, z - 0.6], [18.2, 0.75, -8.4]], 0.05, 0.15) // oil goes back to the start of the plant
    const [fx, fy, fz] = FLOAT; b.pipe(water, [[x1, y, z], [6.4, y, z], [6.0, 1.9, fz], [5.2, 1.9, fz]], 0.1, 0.25, 16)
    b.vessel(white, this.L.cut, 0.92, 3, 0.06, 0.34, [fx, fy, fz], true); for (const s of [-1, 1]) { b.box(blue, 0.2, 0.5, 1.2, [fx + s, 0.48, fz - 0.6]); b.box(concrete, 0.5, 0.2, 1.5, [fx + s, 0.1, fz - 0.6]) } b.box(steel, 0.05, 1.35, 0.02, [fx - 0.95, fy - 0.205, fz + 0.012]); b.rod(steel, [fx - 0.6, fy - 0.62, fz + 0.02], [fx + 1.2, fy - 0.62, fz + 0.02], 0.035, 10); b.pipe(zinc, [[fx + 1.2, fy - 0.62, fz + 0.02], [fx + 1.9, fy - 0.62, fz - 0.2], [fx + 1.9, 3, fz - 1.2], [fx + 0.4, 3, fz - 0.9], [fx + 0.4, fy + 0.85, fz - 0.5]], 0.04, 0.12) // the gas goes round again
    b.pipe(crude, [[fx - 1.35, fy - 0.3, fz - 0.3], [fx - 1.35, 0.3, fz - 0.5], [fx - 1.35, 0.3, -9.4], [15.6, 0.3, -9.4]], 0.05, 0.2); b.pipe(water, [[2.78, fy - 0.85, fz], [2.78, 0.4, fz], [-3.0, 0.4, fz], [-3.5, 0.6, fz]], 0.1, 0.22, 16)
    // pump: several wheels in one barrel, driven by a motor
    const [px, py, pz] = PUMP; b.cyl(blue, 0.42, 1.3, [px - 0.1, py, pz], [0, 0, H], 30); for (let i = 0; i < 5; i++) b.cyl(zinc, 0.45, 0.05, [px - 0.6 + i * 0.25, py, pz], [0, 0, H], 30); b.cyl(blue, 0.18, 0.3, [px + 0.65, py, pz], [0, 0, H], 20); b.cyl(dark, 0.08, 0.6, [px - 0.95, py, pz - 0.0], [0, 0, H], 12); b.cyl(white, 0.4, 1.3, [px - 1.9, py + 0.02, pz], [0, 0, H], 28); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; b.box(white, 1.2, 0.04, 0.05, [px - 1.9, py + Math.sin(a) * 0.41, pz + Math.cos(a) * 0.41], [-a, 0, 0]) } b.box(concrete, 4.2, 0.2, 1.4, [px - 1, 0.1, pz]); b.pipe(water, [[px - 0.6, py + 0.35, pz], [px - 0.6, 1.2, pz], [px - 0.6, 1.2, pz + 0.9], [px - 0.6, 0.45, pz + 0.9], [px - 1.6, 0.45, pz + 0.9], [-9, 0.45, pz], [INJECTOR.x, 0.45, pz], [INJECTOR.x, 0.45, -3], [INJECTOR.x, 1.3, -3], [INJECTOR.x, 1.3, -0.3]], 0.09, 0.2, 14); this.L.valve(b, [-9.6, 0.45, pz], 0.12); void deck; void sand; void pipe; this.zone(b)
    this.face(x0 - x1, 0.7, [(x0 + x1) / 2, y, z + 0.005], `
 float x=P.x,h=P.y-${y},t=x-${x1}; float r=x<${(x0 - 2.2).toFixed(2)}?mix(.11,.13,(x-${x1})/1.6):x<${(x0 - 0.9).toFixed(2)}?mix(.13,.32,(x-${(x0 - 2.2).toFixed(2)})/1.3):mix(.32,.34,(x-${(x0 - 0.9).toFixed(2)})/.9); if(abs(h)>r) discard; float k=h/r; float core=.05+.05*smoothstep(8.4,10.8,x)+.012*sin(x*9.+uT*6.); float sw=fract((x*1.7+asin(clamp(k,-1.,1.))*.32/1.57)*1.6+uT*1.1); vec3 c=WAT*(.8+.55*smoothstep(.0,.25,sw)*(1.-smoothstep(.35,.7,sw))); c=mix(c,OIL*1.8,dots(vec2(x*9.+uT*2.,h*13.),.2)*smoothstep(8.6,10.6,x)); if(abs(h)<core&&x>8.1) c=OIL*(1.4+1.2*step(.6,fract(x*3.-uT*1.6))); diffuseColor.rgb=c;`)
    this.face(3.7, 1.8, [fx, fy, fz + 0.005], inside(`P.x-${fx}`, `P.y-${fy}`, 1.5, 0.86, 0.28) + `
 float x=P.x-${fx},h=P.y-${fy}; bool trough=x<-.95; float top=trough?-.2:.46+.012*sin(x*9.+uT*3.); if(h>top+.16||(trough&&h>top)){ if(!trough||x<-1.08+0.||h<.62) discard; }
 vec3 c; if(trough){ if(h>top) discard; c=OIL*(1.2+.8*fbm(vec3(x*7.,h*7.,uT*.3))); } else if(h>top-.05){ float f=vn(vec3(x*16.+uT*.8,h*16.,uT*.3)); if(h>top+.05+.09*vn(vec3(x*5.+uT*.6,1.,1.))) discard; c=mix(OIL*2.2,vec3(.46,.38,.28),f); } else { c=WAT*(.85+.35*fbm(vec3(x*2.+uT*.1,h*4.,1.))); float o=smoothstep(-1.,1.3,x); if(h>-.6){ c=mix(c,vec3(.72,.86,.88),.9*dots(vec2(x*11.,h*11.-uT*2.4),.2)); c=mix(c,OIL*1.6,dots(vec2(x*11.+.1,h*11.-uT*2.4+.12),.1+.03*o)*step(.25,h31(vec3(floor(x*11.),floor(h*11.-uT*2.4),4.)))); } c=mix(c,OIL*1.6,o*.9*dots(vec2(x*8.+uT*.6,h*8.),.14)); } diffuseColor.rgb=c;`)
  }
  private injector() {
    const { x, shoe, deep, packer, tail, r1, r2, perfs } = INJECTOR, g = new THREE.Group(); g.position.x = x; this.root.add(g)
    const cement = shade(new THREE.MeshStandardMaterial({ color: 0xa9a9a4, roughness: 0.95 }), {}, '', ' float n=fbm(P*14.); diffuseColor.rgb*=.8+.34*n; hgt=n*.02;'), st = this.L.steel, b = new Batch(), put = (ri: number, ro: number, top: number, bot: number, m: THREE.Material) => b.put(halfTube(ri, ro, bot - top), m, [0, -top, 0])
    put(0.45, 0.5, 0, shoe, st); put(0.5, r1, 0, shoe, cement); put(0.335, 0.45, 1.2, shoe, cement); put(0.29, 0.335, 0, deep, st); put(0.335, r2, shoe, deep, cement); put(0.001, 0.29, deep - 0.3, deep, cement); put(0.1, 0.145, 0, tail, st); for (const [y, h, m] of [[0, 0.2, st], [0.2, 0.17, this.L.m.rubber], [0.37, 0.06, st], [0.43, 0.17, this.L.m.rubber], [0.6, 0.2, st]] as const) b.put(halfTube(0.145, 0.288, h, 20), m, [0, -packer - y, 0.004]); b.flush(g, false)
    const liquid = shade(new THREE.MeshStandardMaterial({ roughness: 0.5 }), this.U, GLSL, ` float ax=abs(P.x+${-x}.),d=-P.y; if(ax>.29||d>${deep}.-.3) discard; bool tub=ax<.1&&d<${tail}; if(!tub&&ax<.145&&d<${tail}) discard; bool open_=d>${(packer + 0.8).toFixed(1)}; vec3 c=vec3(.10,.125,.135); if(tub||open_){ float v=fract((d-uT*1.5)*1.5+ax*2.4*(tub?1.6:.6)); c=WAT*(.75+.8*smoothstep(0.,.05,v)*(1.-smoothstep(.12,.3,v))); } diffuseColor.rgb=c;`); const f = this.L.mesh(new THREE.PlaneGeometry(0.62, deep).translate(0, -deep / 2, -0.012), liquid, [0, 0, 0], g); f.receiveShadow = false
    for (const d of perfs) for (const s of [-1, 1]) { const t = new THREE.Shape([[0.27, 0.075], [1.25, 0], [0.27, -0.075]].map((p) => new THREE.Vector2(p[0] * s, p[1]))); this.L.mesh(new THREE.ShapeGeometry(t), new THREE.MeshStandardMaterial({ color: 0x5a9fb8, roughness: 0.4, side: THREE.DoubleSide }), [0, -d, 0.006], g) }
    // wellhead with one wing: the water comes in from the side
    const h = new Batch(), { zinc, dark, blue, red, concrete } = this.L.m; h.box(concrete, 2, 0.08, 0.9, [0, 0.04, -0.5]); h.cyl(zinc, 0.44, 0.3, [0, 0.15, 0], undefined, 32); h.flange(zinc, dark, 0.5, 0.08, [0, 0.32, 0]); h.cyl(zinc, 0.28, 0.24, [0, 0.48, 0], undefined, 28); h.box(blue, 0.38, 0.32, 0.34, [0, 0.82, 0]); for (const y of [0.62, 1.03]) h.flange(zinc, dark, 0.22, 0.05, [0, y, 0]); h.box(blue, 0.38, 0.34, 0.38, [0, 1.28, 0]); h.box(blue, 0.38, 0.32, 0.34, [0, 1.72, 0]); h.flange(zinc, dark, 0.22, 0.05, [0, 1.5, 0]); h.flange(zinc, dark, 0.22, 0.05, [0, 1.94, 0]); h.cyl(zinc, [0.09, 0.15], 0.16, [0, 2.04, 0], undefined, 20); for (const y of [0.82, 1.72]) { h.cyl(blue, 0.12, 0.2, [0, y, 0.25], [H, 0, 0], 18); h.cyl(zinc, 0.03, 0.2, [0, y, 0.42], [H, 0, 0], 10); h.put(new THREE.TorusGeometry(0.17, 0.02, 8, 26), red, [0, y, 0.52]); for (const a of [0.4, 1.97]) h.rod(red, [-Math.cos(a) * 0.17, y - Math.sin(a) * 0.17, 0.52], [Math.cos(a) * 0.17, y + Math.sin(a) * 0.17, 0.52], 0.011) } h.flange(zinc, dark, 0.2, 0.05, [0, 1.3, -0.32], 'z'); h.flush(g)
    // the water spreads through the wet part of the sandstone; arrows show the push on the oil above it
    const ar = `float ar(float x){ return -5.632*(1.-exp(-x*x/256.)); }`; this.spread = this.L.mesh(new THREE.PlaneGeometry(14, 5), shade(new THREE.MeshStandardMaterial({ roughness: 0.8, transparent: true, depthWrite: false }), this.U, GLSL + 'uniform float uOn;' + ar, ` float top=min(${CONTACT.toFixed(2)},${CREST.toFixed(2)}+ar(P.x)),low=${(CREST - 3.6).toFixed(2)}+ar(P.x); if(P.y>top||P.y<low) discard; float d=length(vec2(P.x+${-x}.,(P.y+26.1)*1.6)); if(d<.5) discard; float w=.5+.5*sin(d*5.-uT*3.2); float k=uOn*(1.-smoothstep(uOn*9.,uOn*9.+1.2,d)); diffuseColor=vec4(.16,.50,.66,k*(.22+.5*pow(w,4.)));`), [-9.5, -25.6, 0.004], this.root)
    void arch
  }

  /** The thin lit lines of the X-ray view: one for each route. */
  line(r: Route, g: THREE.BufferGeometry) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: r.colour, transparent: true, opacity: 0, fog: false, toneMapped: false, depthWrite: false, depthTest: false })); m.frustumCulled = false; this.lines[r.id] = m; this.root.add(m) }

  /** All of this is built once the wells are there: in the oil story it stays away until the drilling is over. */
  update(r: Route, u: number, t: number, x: number) {
    const on = r.id !== 'oil' || u > 2.2; this.root.visible = on; G.uExtra.value = on ? 1 : 0; if (!on) return
    this.wheel.rotation.z = t * 7; this.shaft.rotation.y = t * 9; for (const f of this.fans) f.rotation.y = t * 7
    this.pig.position.x = r.id === 'gas' ? PIG(u) : LINE.a - 5; this.pig.visible = r.id === 'gas' && u > 4.97 && u < 5.95
    this.plug.position.y = REGULATOR[1] - 0.028 - 0.018 * Math.sin(t * 1.3)
    this.flares.forEach((f, i) => { f.scale.set(1 + 0.1 * Math.sin(t * 9 + i), 1 + 0.12 * Math.sin(t * 7 + i * 2) + 0.06 * Math.sin(t * 17), 1 + 0.1 * Math.cos(t * 8 + i)); f.rotation.z = 0.16 + 0.07 * Math.sin(t * 2.3) })
    this.steam.forEach((s, i) => { const k = (t * 0.35 + i / 3) % 1; s.position.y = 2.9 + 1.5 * k; s.position.x = -31 - 0.5 * k * k; s.scale.setScalar(0.5 + 1.6 * k); (s.material as THREE.MeshBasicMaterial).opacity = 0.34 * Math.sin(Math.PI * Math.min(1, k * 1.1)) * (1 - 0.5 * x) })
    // the flame lights when the gas arrives
    const lit = r.id === 'gas' ? smooth(7.54, 7.58, u) : 1, M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(); this.flames.visible = lit > 0
    if (lit > 0) { for (let i = 0; i < 17; i++) for (const k of [0, 1]) { const a = (i / 16) * Math.PI, f = lit * (1 + 0.13 * Math.sin(t * 13 + i * 2.1)), w = k ? 0.008 : 0.015, h = (k ? 0.022 : 0.042) * f, R = 0.152; this.flames.setMatrixAt(i * 2 + k, M.compose(new THREE.Vector3(BURNER[0] + Math.cos(a) * R, BURNER[1] + 0.012, BURNER[2] - Math.sin(a) * R + 0.004), q.setFromEuler(E.set(-Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)), new THREE.Vector3(w, h, w))) } this.flames.instanceMatrix.needsUpdate = true }
    this.U.uOn.value = r.id === 'water' ? smooth(2.46, 2.95, u) : 0.9; this.spread.visible = r.id === 'water' && u > 2.44
    for (const [id, l] of Object.entries(this.lines)) { (l.material as THREE.MeshBasicMaterial).opacity = 0.75 * x; l.visible = x > 0.01 && id === r.id }
  }
}
