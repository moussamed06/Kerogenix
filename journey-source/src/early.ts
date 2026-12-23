// Stops 1 to 3 in detail: the ground, the rig, the well in section, the tubing and the Christmas tree.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bitAt, clamp01, CONTACT, CREST, holeAt, smooth, WELL, type V3 } from './route'
import { Batch, halfTube, rng, shade } from './kit'
import { KICK_U, LIFT, type Kick } from './kick'
import { groundMaterials, PERF_GLSL, U } from './ground'

/** Gas bubbles in the mud: more and larger ones where the pressure is lower. The same rule as in kick.ts. */
export const BUBBLES = `
const vec3 HEAVY=vec3(.30,.20,.13);
float cells(vec2 p,float s,float r){ p/=s; vec2 i=floor(p),f=fract(p)-.5; float a=h31(vec3(i,3.)),b=h31(vec3(i,8.)); return (1.-smoothstep(r*.8,r,length(f-(vec2(a,b)-.5)*(1.-2.*r)*.9)))*step(h31(vec3(i,5.)),.92); }
vec3 gassy(vec3 c,vec2 p){ float y=-p.y; if(uGas.y<=uGas.x||y<uGas.x-.25||y>uGas.y+.05) return c;
 float edge=smoothstep(uGas.x-.25,uGas.x+.35,y), k=min(.86,uGas.z*(uGas.w+uD.x)/(max(y,0.)+uGas.w)), r=.5*sqrt(k)*edge, up=uM*1.1;
 float a=max(cells(vec2(p.x+.02*sin(y*3.),p.y-up),.1,min(.47,r*1.25)),cells(vec2(p.x+.07,p.y-up*1.25),.17,min(.47,r*1.15)*smoothstep(.12,.3,k)));
 return mix(c,vec3(.93,.64,.30),a*.92); }
`

type Add = (m: THREE.MeshStandardMaterial) => THREE.MeshStandardMaterial
const FLOOR = 2.3, TOP = 13.4
/** Pipe sizes, in model units: inner and outer radius. */
const PIPE = [0.075, 0.12], COLLAR = [0.06, 0.2], CAS1 = [0.45, 0.5], CAS2 = [0.29, 0.335], TUB = [0.1, 0.145]

export class Early {
  root = new THREE.Group()
  private rig = new THREE.Group(); private block = new THREE.Group(); private bop = new THREE.Group(); private diverter = new THREE.Group(); private tree = new THREE.Group(); private line = new THREE.Group(); private head = new THREE.Group(); private bit = new THREE.Group(); private collars!: THREE.Mesh
  private wall1!: THREE.Mesh; private wall2!: THREE.Mesh; private floor1!: THREE.Mesh; private string!: THREE.Mesh; private joints!: THREE.InstancedMesh; private above!: THREE.Mesh; private aboveJoints!: THREE.InstancedMesh; private fluid!: THREE.Mesh; private plug!: THREE.Mesh
  private cas1!: THREE.Mesh; private cem1!: THREE.Mesh; private cas2!: THREE.Mesh; private cem2!: THREE.Mesh; private tub!: THREE.Mesh; private pack!: THREE.Group; private drops!: THREE.InstancedMesh; private seeds: number[][] = []
  private F = { uD: U.uD, uT: U.uT, uBit: { value: 0 }, uBase: { value: 0.6 }, uState: { value: new THREE.Vector4() }, uRise: { value: -30 }, uIn: { value: 0 }, uM: { value: 0 }, uPump: { value: 1 }, uGas: { value: new THREE.Vector4() }, uHeavy: { value: new THREE.Vector2() } }
  /** The side scene in which the reader is the driller, while it plays. */
  kick: Kick | null = null
  steel!: THREE.MeshStandardMaterial; m!: Record<'white' | 'blue' | 'dark' | 'zinc' | 'sand' | 'red' | 'rubber' | 'pipe' | 'concrete' | 'deck', THREE.MeshStandardMaterial>

  constructor(private shell: Add) {
    const paint = (c: number, rough = 0.62, metal = 0.1) => shell(shade(new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }), {}, '', ' float n=fbm(P*2.6),e=fbm(P*11.); diffuseColor.rgb*=.86+.2*n; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.29,.2),smoothstep(.5,.75,n)*.22*smoothstep(3.,.0,P.y)); rgh=.8+.5*e;'))
    this.m = { white: paint(0xdfe1dc), blue: paint(0x4d6f80), dark: paint(0x39444b, 0.7), zinc: paint(0xa7adad, 0.5, 0.55), sand: paint(0xb9a988, 0.8), red: paint(0x8c4a40), rubber: paint(0x23272a, 0.9, 0), pipe: paint(0x6d7376, 0.42, 0.75), concrete: paint(0xb4aea2, 0.95, 0), deck: paint(0x6a7174, 0.8, 0.2) }
    this.steel = new THREE.MeshStandardMaterial({ color: 0xb9c0c3, roughness: 0.36, metalness: 0.75 })
    shade(this.steel, { uPerf: U.uPerf }, PERF_GLSL, ' float n=fbm(vec3(P.x*9.,P.y*1.2,P.z*9.)); diffuseColor.rgb*=.8+.3*n; float tn=tunnel(P); if(tn>0.&&abs(P.x)>.28&&abs(P.x)<.34){ diffuseColor.rgb=vec3(.02,.013,.008); rgh=2.5; } else rgh=.8+.5*n;')
    this.ground(); this.section(); this.rigging(); this.wellhead(); this.christmasTree(); this.migration(); this.desert()
  }
  private mesh(g: THREE.BufferGeometry, m: THREE.Material, at: THREE.Object3D = this.root) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; at.add(o); return o }

  // ---- ground --------------------------------------------------------------------------------------------------
  private ground() {
    const X0 = -152, X1 = 400, D = 34, land = (x: number) => (x < 78 ? 0 : x < 86 ? -(x - 78) * 0.75 : x < 128 ? -6 : x < 134 ? x - 134 : 0), { rock, wall } = groundMaterials(); this.shell(rock)
    const s = new THREE.Shape(); s.moveTo(X0, -36); s.lineTo(X0, 0); for (const x of [78, 86, 128, 134, X1]) s.lineTo(x, land(x)); s.lineTo(X1, -36); s.closePath()
    const g = this.mesh(new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }).translate(0, 0, -D), rock); g.castShadow = false
    const half = (r: number) => this.mesh(new THREE.CylinderGeometry(r, r, 1, 40, 1, true, Math.PI / 2, Math.PI).translate(0, -0.5, 0), wall)
    this.wall1 = half(WELL.r1); this.wall2 = half(WELL.r2)
    this.floor1 = this.mesh(new THREE.RingGeometry(0.01, WELL.r1, 32, 1, 0, Math.PI).rotateX(-Math.PI / 2), rockFloor())
    // the desert goes on behind the slice and fades into the haze
    const far = new THREE.PlaneGeometry(900, 420, 450, 84).rotateX(-Math.PI / 2).translate(115, 0, -D - 210), p = far.attributes.position
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = clamp01((-z - D) / 60), sea = smooth(77, 88 + 3 * Math.sin(z * 0.05), x) * (1 - smooth(126 + 3 * Math.sin(z * 0.07), 136, x)), dune = Math.max(0, Math.sin(x * 0.045 + Math.sin(z * 0.03) * 1.6) * Math.sin(z * 0.05 + x * 0.012)) * 7 + Math.max(0, Math.sin(x * 0.017 + 1) * Math.cos(z * 0.021)) * 13; p.setY(i, d * dune * (1 - sea) - 0.02 - sea * (z > -D - 8 ? 6 : 7)) }
    far.computeVertexNormals(); this.mesh(far, this.shell(shade(new THREE.MeshStandardMaterial({ color: 0xdcc9a3, roughness: 1 }), {}, '', ' float n=fbm(P*.35); diffuseColor.rgb*=.86+.25*n; hgt=.25*n*(1.-smoothstep(.05,.4,length(fwidth(P))));'))).castShadow = false
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(75, 420).rotateX(-Math.PI / 2).translate(107, -0.32, -D - 210), this.shell(new THREE.MeshStandardMaterial({ color: 0x5b949a, roughness: 0.35 }))); this.root.add(sea)
  }

  // ---- the well in section -------------------------------------------------------------------------------------
  private section() {
    const cement = shade(new THREE.MeshStandardMaterial({ color: 0xa9a9a4, roughness: 0.95 }), { uPerf: U.uPerf }, PERF_GLSL, ' float n=fbm(P*14.); diffuseColor.rgb*=.8+.34*n; hgt=n*.02; float tn=tunnel(P); if(tn>0.) diffuseColor.rgb=vec3(.03,.018,.01);')
    this.cas1 = this.mesh(halfTube(CAS1[0], CAS1[1], 1), this.steel); this.cem1 = this.mesh(halfTube(CAS1[1], WELL.r1, 1), cement)
    this.cas2 = this.mesh(halfTube(CAS2[0], CAS2[1], 1), this.steel); this.cem2 = this.mesh(halfTube(CAS2[1], WELL.r2, 1), cement); this.plug = this.mesh(halfTube(0.001, CAS2[0], 1), cement)
    this.string = this.mesh(halfTube(PIPE[0], PIPE[1], 1, 20), this.steel); this.tub = this.mesh(halfTube(TUB[0], TUB[1], 1, 20), this.steel)
    this.joints = new THREE.InstancedMesh(halfTube(PIPE[0], PIPE[1] + 0.035, 0.26, 18), this.steel, 12); this.joints.frustumCulled = false; this.root.add(this.joints)
    this.above = this.mesh(new THREE.CylinderGeometry(PIPE[1], PIPE[1], 1, 20).translate(0, 0.5, 0), this.steel); this.aboveJoints = new THREE.InstancedMesh(new THREE.CylinderGeometry(PIPE[1] + 0.035, PIPE[1] + 0.035, 0.26, 20), this.steel, 5); this.aboveJoints.frustumCulled = false; this.root.add(this.aboveJoints)
    this.collars = this.mesh(halfTube(COLLAR[0], COLLAR[1], 2.7, 20), this.steel)
    // rock bit: three cones with teeth, each on its own leg under a threaded body; one unit in radius
    const k = new Batch(), body = this.m.zinc, tooth = this.steel; k.cyl(this.m.dark, [0.4, 0.5], 0.3, [0, 1.35, 0]); k.cyl(body, [0.5, 0.86], 0.34, [0, 1.05, 0], undefined, 30)
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5, X = Math.cos(a), Z = Math.sin(a), axis = new THREE.Vector3(-X, -0.42, -Z).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis), teeth: THREE.BufferGeometry[] = []
      const cone = new THREE.LatheGeometry([[0, -0.36], [0.4, -0.36], [0.44, -0.2], [0.33, 0.06], [0.2, 0.26], [0, 0.34]].map((p) => new THREE.Vector2(p[0], p[1])), 26).toNonIndexed()
      for (const [y, r, n] of [[-0.24, 0.43, 15], [0.0, 0.34, 11], [0.22, 0.2, 7]] as const) for (let j = 0; j < n; j++) teeth.push(new THREE.CylinderGeometry(0.018, 0.06, 0.15, 4).toNonIndexed().rotateZ(-Math.PI / 2 + 0.35).translate(r + 0.05, y, 0).rotateY(((j + i * 0.3) / n) * Math.PI * 2))
      const put = (g: THREE.BufferGeometry, m: THREE.Material) => k.put(g.applyQuaternion(q).translate(X * 0.52, 0.5, Z * 0.52), m)
      put(cone, this.m.dark); put(mergeGeometries(teeth), tooth); k.put(new THREE.BoxGeometry(0.3, 0.8, 0.46), body, [X * 0.8, 0.72, Z * 0.8], [0, -a, 0]); k.cyl(this.m.dark, 0.09, 0.2, [Math.cos(a + 1.05) * 0.5, 0.84, Math.sin(a + 1.05) * 0.5])
    }
    k.flush(this.bit); this.bit.traverse((o) => { o.castShadow = false }); this.root.add(this.bit) // its shadow on the rock would read as a second cut
    // everything liquid in the hole, on one plane: mud, then well fluid, then oil
    const mud = shade(new THREE.MeshStandardMaterial({ roughness: 0.55 }), this.F, `
uniform vec2 uD,uHeavy; uniform float uT,uBit,uRise,uBase,uIn,uM,uPump; uniform vec4 uGas; // gas: top, foot, share at the bottom, height of the air
 uniform vec4 uState; // string in, casing 1 depth, casing 2 depth, tubing depth
float chev(float x,float y){ float v=fract(y*1.5-abs(x)*2.6); return smoothstep(.0,.04,v)*(1.-smoothstep(.1,.16,v)); }
${BUBBLES}`, `
 float ax=abs(P.x), wall=P.y>-min(uD.x,${WELL.shoe}.)?${WELL.r1}:${WELL.r2}; if(-P.y<uState.y) wall=${CAS1[0]}; if(-P.y<uState.z) wall=${CAS2[0]};
 if(ax>wall||-P.y>uD.x) discard;
 vec3 c=vec3(.115,.092,.066); float n=fbm(vec3(P.x*6.,P.y*3.,uT*.2));
 float below=P.y+uBit; bool col=below<uBase+2.7&&below>uBase; float ro=col?${COLLAR[1]}:${PIPE[1]}, ri=col?${COLLAR[0]}:${PIPE[0]};
 if(uState.x>.5&&P.y>-uBit){ if(ax<ri){ float a=chev(P.x*1.6,-(-P.y*1.-uM*1.3)); c=mix(c*1.15,vec3(.3,.5,.6),a*.8*uPump); if(-P.y<uHeavy.x*uD.x) c=mix(HEAVY,vec3(.3,.5,.6),a*.6*uPump); } else if(ax<ro&&below>uBase) discard;
   else { float mid=(ro+wall)*.5, a=chev(ax-mid,-P.y+uM*.55); c=mix(c,vec3(.34,.55,.66),a*.4*uPump*step(abs(ax-mid),(wall-ro)*.42)); vec2 q=vec2(P.x,P.y-uM*.55*.67)/.075, id=floor(q); vec2 h=vec2(h31(vec3(id,1.)),h31(vec3(id,7.))); float d=length((fract(q)-.5-(h-.5)*.5)*vec2(1.,1.35)); c=mix(c,mix(vec3(.5,.4,.27),vec3(.13,.15,.16),step(.55,h.y)),step(.5,h.x)*(1.-smoothstep(.2+.1*h.y,.26+.1*h.y,d))); if(uHeavy.y>0.&&-P.y>uD.x*(1.-uHeavy.y)) c=HEAVY*(.9+.3*fbm(vec3(P.x*9.,P.y*3.-uM,2.))); c=gassy(c,P.xy); } }
 if(uState.x>.5&&P.y<=-uBit) c=gassy(c,P.xy);
 if(uState.w>0.){ c=mix(c,vec3(.23,.3,.33),.8); if(ax<${TUB[1]}&&-P.y<uState.w){ if(ax>${TUB[0]}) discard; } bool inTub=ax<${TUB[0]}&&-P.y<uState.w, sump=-P.y>${WELL.packer}; float way=sump&&!inTub?smoothstep(-.06,.06,uIn*1.25-.12-fbm(vec3(P.x*7.,(P.y-uT*1.1)*1.6,3.)))*step(-23.92,P.y):step(P.y+.5*fbm(vec3(P.x*9.,uT*2.,5.)),uRise); if((inTub||sump)&&way>0.){ vec3 oil=vec3(.052,.024,.010)*(1.+1.1*fbm(vec3(P.x*22.,(P.y-uT*1.6)*4.,2.))); c=mix(c,oil,way); rgh=.5; } }
 else if(uState.z>${WELL.deep}.-.5) c=mix(c,vec3(.23,.3,.33),.6);
 diffuseColor.rgb=c*(.8+.4*n)*mix(1.,.72,smoothstep(.6,1.,ax/wall));`.replace(/24\.4\./g, '24.4'))
    this.fluid = this.mesh(new THREE.PlaneGeometry(2 * WELL.r1, WELL.deep + 0.2).translate(0, -(WELL.deep + 0.2) / 2, -0.012), mud); this.fluid.castShadow = false
    this.pack = new THREE.Group(); const pk = new Batch(); for (const [y, h, m] of [[0.1, 0.2, this.steel], [-0.1, 0.17, this.m.rubber], [-0.27, 0.05, this.steel], [-0.32, 0.17, this.m.rubber], [-0.49, 0.2, this.steel]] as const) pk.put(halfTube(TUB[1], m === this.steel ? CAS2[0] - 0.018 : CAS2[0], h, 20), m, [0, y, 0.004]); pk.flush(this.pack); this.root.add(this.pack)
  }

  // ---- the rig -------------------------------------------------------------------------------------------------
  private rigging() {
    const b = new Batch(), { white, blue, dark, zinc, sand, red, rubber, pipe, deck } = this.m, w = (y: number) => 1.15 - ((y - FLOOR) / (TOP - FLOOR)) * 0.78
    // derrick: four corner legs, girts and cross braces that get closer with height
    const ys = [FLOOR]; for (let i = 0; i < 9; i++) ys.push(ys[i] + 1.58 - i * 0.085); const k = (TOP - FLOOR) / (ys[9] - FLOOR); const Y = ys.map((y) => FLOOR + (y - FLOOR) * k)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.rod(white, [sx * w(FLOOR), FLOOR, sz * w(FLOOR)], [sx * w(TOP), TOP, sz * w(TOP)], 0.065, 8)
    for (let i = 0; i < 9; i++) { const a = w(Y[i]), c = w(Y[i + 1]), y0 = Y[i], y1 = Y[i + 1]; for (const s of [-1, 1]) { b.rod(white, [-c, y1, s * c], [c, y1, s * c], 0.035); b.rod(white, [s * c, y1, -c], [s * c, y1, c], 0.035); if (i > 0 || s < 0) { b.rod(white, [-a, y0, s * a], [c, y1, s * c], 0.028); b.rod(white, [a, y0, s * a], [-c, y1, s * c], 0.028) } if (i > 0 || s < 0) { b.rod(white, [s * a, y0, -a], [s * c, y1, c], 0.028); b.rod(white, [s * a, y0, a], [s * c, y1, -c], 0.028) } } }
    b.box(dark, 1.15, 0.14, 1.15, [0, TOP + 0.05, 0]); b.box(blue, 0.8, 0.3, 0.34, [0, TOP + 0.28, 0]); for (let i = 0; i < 4; i++) b.cyl(zinc, 0.2, 0.05, [-0.24 + i * 0.16, TOP + 0.42, 0], [0, 0, Math.PI / 2], 20); b.rod(red, [0, TOP + 0.4, 0], [0, TOP + 1.5, 0], 0.02)
    // racking board with stands of pipe leaning on it
    b.box(deck, 1.5, 0.06, 0.5, [0, 9.6, -w(9.6) - 0.1]); for (let i = 0; i < 5; i++) b.rod(zinc, [-0.6 + i * 0.3, 9.66, -w(9.6) + 0.1], [-0.6 + i * 0.3, 9.66, -0.12], 0.018)
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const s = i < 4 ? -1 : 1; b.rod(pipe, [s * (0.5 + (i % 4) * 0.12), FLOOR + 0.05, -0.78 + j * 0.16], [s * (0.34 + (i % 4) * 0.09), 10, -0.56 + j * 0.13], 0.045, 8) }
    // substructure and drill floor; the front edge reaches out over the cut so the well stays in view
    b.box(deck, 5.2, 0.2, 5.2, [0, FLOOR - 0.1, -1.3]); b.box(blue, 5.2, 0.22, 0.14, [0, FLOOR - 0.28, 1.22]); b.box(blue, 5.2, 0.22, 0.14, [0, FLOOR - 0.28, -0.6])
    for (const x of [-2.4, 2.4]) { b.box(blue, 0.2, 0.2, 3.4, [x, 0.1, -2.1]); b.box(blue, 0.2, 0.2, 5, [x, FLOOR - 0.3, -1.3]); for (const z of [-0.6, -2.1, -3.7]) b.box(blue, 0.18, FLOOR - 0.3, 0.18, [x, (FLOOR - 0.3) / 2, z]); b.rod(blue, [x, 0.2, -0.6], [x, FLOOR - 0.4, -2.1], 0.05); b.rod(blue, [x, 0.2, -3.7], [x, FLOOR - 0.4, -2.1], 0.05); b.rod(blue, [x, 0.9, -0.6], [x, FLOOR - 0.3, 1.1], 0.06) }
    const rail = (a: V3, c: V3, n: number) => { for (const h of [0.28, 0.55]) b.rod(sand, [a[0], a[1] + h, a[2]], [c[0], c[1] + h, c[2]], 0.018); for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t, z = a[2] + (c[2] - a[2]) * t; b.rod(sand, [x, y, z], [x, y + 0.55, z], 0.018) } }
    rail([-2.55, FLOOR, 1.25], [2.55, FLOOR, 1.25], 10); rail([-2.55, FLOOR, 1.25], [-2.55, FLOOR, -3.8], 9); rail([2.55, FLOOR, 1.25], [2.55, FLOOR, -1.4], 5); rail([2.55, FLOOR, -2.4], [2.55, FLOOR, -3.8], 3)
    b.box(sand, 1.5, 1.15, 1.3, [-1.7, FLOOR + 0.58, -3]); b.box(dark, 1.1, 0.5, 0.04, [-1.7, FLOOR + 0.72, -2.34]); b.box(white, 1.7, 0.08, 1.5, [-1.7, FLOOR + 1.2, -3]) // driller's cabin
    b.cyl(blue, 0.42, 1.3, [0.9, FLOOR + 0.5, -2.7], [0, 0, Math.PI / 2]); for (const x of [0.25, 1.55]) b.cyl(dark, 0.56, 0.08, [x, FLOOR + 0.56, -2.7], [0, 0, Math.PI / 2]); b.box(dark, 1.7, 0.2, 0.9, [0.9, FLOOR + 0.1, -2.7]) // drawworks
    b.rod(zinc, [0.6, FLOOR + 0.9, -2.6], [0.1, TOP + 0.4, -0.1], 0.012); b.cyl(dark, 0.42, 0.1, [0, FLOOR + 0.05, 0])
    // stairs, ramp, catwalk and pipe rack
    for (let i = 0; i < 11; i++) b.box(deck, 0.24, 0.04, 0.7, [2.75 + i * 0.22, FLOOR - 0.16 - i * 0.2, -1.9]); for (const z of [-1.54, -2.26]) { b.rod(blue, [2.6, FLOOR - 0.05, z], [5.1, 0.05, z], 0.05); b.rod(sand, [2.6, FLOOR + 0.5, z], [5.1, 0.6, z], 0.02) }
    b.box(deck, 6, 0.4, 0.8, [6.6, 0.3, -5.2]); b.rod(blue, [2.6, FLOOR - 0.1, -3.4], [4.2, 0.5, -5], 0.09); for (const z of [-6.4, -8.4]) b.box(blue, 5.6, 0.3, 0.16, [6.6, 0.35, z]); for (let i = 0; i < 13; i++) { b.cyl(pipe, 0.075, 5.2, [6.6, 0.58, -6 - i * 0.21], [0, 0, Math.PI / 2], 10); for (const s of [-1, 1]) b.cyl(zinc, 0.1, 0.18, [6.6 + s * 2.5, 0.58, -6 - i * 0.21], [0, 0, Math.PI / 2], 10) }
    // mud: shakers over the tanks, pumps, standpipe and hose; the return line falls from the well to the shakers
    for (let i = 0; i < 3; i++) { const x = -5.4 - i * 3; b.box(sand, 2.8, 1.1, 2.1, [x, 0.65, -3.6]); b.box(blue, 2.9, 0.1, 2.2, [x, 1.2, -3.6]); b.box(rubber, 2.4, 0.04, 1.6, [x, 1.24, -3.6]); for (const s of [-1, 1]) b.box(sand, 0.08, 1.1, 0.06, [x + s * 0.9, 0.65, -2.53]) }
    for (const z of [-3.1, -4.1]) { b.box(red, 1.1, 0.34, 0.7, [-5, 1.58, z], [0, 0, 0.12]); b.box(zinc, 0.9, 0.04, 0.56, [-5.05, 1.78, z], [0, 0, 0.12]); b.cyl(dark, 0.13, 0.5, [-4.75, 1.92, z], [Math.PI / 2, 0, 0], 14) }
    b.pipe(zinc, [[-0.3, 1.62, -0.2], [-1.6, 1.6, -1.6], [-4.3, 1.55, -3.6]], 0.11, 0.4); rail([-4.1, 1.25, -2.5], [-12.7, 1.25, -2.5], 14)
    for (const z of [-7, -9]) { b.box(blue, 2.6, 0.7, 1.1, [-6.4, 0.5, z]); b.cyl(dark, 0.42, 0.3, [-5, 0.7, z], [0, 0, Math.PI / 2]); b.box(red, 0.9, 0.6, 0.8, [-8.3, 0.45, z]); for (let i = 0; i < 3; i++) b.cyl(zinc, 0.09, 0.6, [-8.3 + (i - 1) * 0.26, 0.95, z], undefined, 12) }
    b.pipe(pipe, [[-7.9, 0.7, -7.5], [-3.2, 0.3, -6.4], [-3.2, 0.3, -1.35], [-1.35, 0.3, -1.35], [-1.32, 7, -1.05]], 0.07, 0.3)
    for (let i = 0; i < 3; i++) { b.box(i === 1 ? white : sand, 3.2, 1.35, 1.5, [-13 + i * 4, 0.75, -12.5]); b.cyl(dark, 0.09, 0.6, [-12 + i * 4, 1.7, -12.5]) } for (const x of [9, 11.4]) { b.cyl(white, 0.8, 2.6, [x, 2.3, -9], undefined, 28); b.put(new THREE.ConeGeometry(0.8, 0.9, 28).rotateX(Math.PI), white, [x, 0.6, -9]); for (let i = 0; i < 4; i++) b.rod(dark, [x + 0.6 * (i & 1 ? 1 : -1), 0, -9 + 0.6 * (i & 2 ? 1 : -1)], [x + 0.6 * (i & 1 ? 1 : -1), 1.6, -9 + 0.6 * (i & 2 ? 1 : -1)], 0.05) }
    b.flush(this.rig)
    // travelling block, hook and top drive ride together
    const t = new Batch(); t.box(red, 0.42, 0.62, 0.24, [0, 1.75, 0]); for (let i = 0; i < 3; i++) t.cyl(zinc, 0.24, 0.05, [-0.1 + i * 0.1, 1.95, 0], [0, 0, Math.PI / 2], 20); t.cyl(dark, 0.09, 0.4, [0, 1.3, 0]); t.box(blue, 0.62, 0.8, 0.5, [0, 0.75, 0]); t.cyl(dark, 0.2, 0.3, [0, 0.22, 0]); for (const s of [-1, 1]) t.rod(zinc, [s * 0.36, 1.1, 0], [s * 0.2, 0, 0], 0.03); t.pipe(rubber, [[0.1, 1.15, 0.2], [0.1, 1.5, 0.45], [-0.75, 1.1, 0.3], [-0.95, -0.7, -0.4], [-1.05, 0.2, -0.75]], 0.05, 0.5); t.flush(this.block)
    this.rig.add(this.block); this.root.add(this.rig)
    const line = new Batch(); for (const x of [-0.18, -0.06, 0.06, 0.18]) line.rod(this.m.zinc, [x, 0, 0], [x, 1, 0], 0.012); const L = new THREE.Group(); line.flush(L, false); L.name = 'lines'; this.rig.add(L)
  }
  private wellhead() {
    const { zinc, dark, red, blue, pipe, concrete } = this.m, d = new Batch(); d.cyl(zinc, 0.68, 0.7, [0, 0.35, 0], undefined, 36); d.flange(zinc, dark, 0.8, 0.1, [0, 0.72, 0]); d.cyl(dark, 0.5, 0.86, [0, 1.2, 0], undefined, 32); d.flush(this.diverter)
    const h = new Batch(); h.box(concrete, 2, 0.08, 0.9, [0, 0.04, -0.5]); h.cyl(zinc, 0.44, 0.3, [0, 0.15, 0], undefined, 32); h.flange(zinc, dark, 0.56, 0.09, [0, 0.32, 0]); h.cyl(zinc, 0.12, 0.7, [0.6, 0.17, 0], [0, 0, Math.PI / 2], 16); h.flange(zinc, dark, 0.2, 0.06, [0.93, 0.17, 0], 'x'); h.put(new THREE.TorusGeometry(0.13, 0.02, 8, 20), red, [0.75, 0.17, 0.2]); h.flush(this.head)
    // blowout preventer stack: two rams with their side cylinders, then the annular preventer
    const p = new Batch(); for (const y of [0.55, 0.92]) { p.box(red, 0.86, 0.26, 0.7, [0, y, 0]); for (const s of [-1, 1]) { p.cyl(red, 0.15, 0.62, [s * 0.72, y, 0], [0, 0, Math.PI / 2], 20); p.cyl(dark, 0.17, 0.08, [s * 1.04, y, 0], [0, 0, Math.PI / 2], 20); p.rod(zinc, [s * 1.05, y, 0], [s * 1.35, y, 0], 0.035, 8) } p.flange(zinc, dark, 0.44, 0.07, [0, y + 0.18, 0]) } p.cyl(red, [0.4, 0.5], 0.4, [0, 1.34, 0], undefined, 32); p.flange(zinc, dark, 0.46, 0.07, [0, 1.56, 0]); p.cyl(dark, 0.26, 0.5, [0, 1.85, 0], undefined, 24)
    p.pipe(blue, [[0.4, 0.73, 0.1], [1.3, 0.73, 0.1], [1.6, 0.73, -1], [1.6, 0.4, -3]], 0.05); p.pipe(pipe, [[-0.4, 0.73, 0.1], [-1.3, 0.73, 0.1], [-1.6, 0.73, -1], [-1.6, 0.4, -3]], 0.05); p.flush(this.bop)
    this.root.add(this.diverter, this.head, this.bop)
  }
  private christmasTree() {
    const { zinc, dark, red, pipe, blue } = this.m, b = new Batch(), body = blue
    const wheel = (p: V3, axis: 'z' | 'y', r = 0.17) => { const rot: V3 = axis === 'y' ? [Math.PI / 2, 0, 0] : [0, 0, 0]; b.put(new THREE.TorusGeometry(r, 0.02, 8, 26), red, p, rot); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI, c = Math.cos(a) * r, s = Math.sin(a) * r; b.rod(red, axis === 'z' ? [p[0] - c, p[1] - s, p[2]] : [p[0] - c, p[1], p[2] - s], axis === 'z' ? [p[0] + c, p[1] + s, p[2]] : [p[0] + c, p[1], p[2] + s], 0.011) } }
    /** Gate valve on an upright or a level run, with its handwheel toward the reader. */
    const valve = (p: V3, run: 'y' | 'x') => { b.box(body, 0.4, 0.34, 0.36, p); for (const s of [-1, 1]) b.flange(zinc, dark, 0.22, 0.05, run === 'y' ? [p[0], p[1] + s * 0.21, p[2]] : [p[0] + s * 0.24, p[1], p[2]], run); b.cyl(body, 0.13, 0.2, [p[0], p[1], p[2] + 0.27], [Math.PI / 2, 0, 0], 18); b.cyl(zinc, 0.03, 0.22, [p[0], p[1], p[2] + 0.44], [Math.PI / 2, 0, 0], 10); wheel([p[0], p[1], p[2] + 0.54], 'z') }
    b.cyl(zinc, 0.3, 0.22, [0, 0.47, 0], undefined, 30); b.flange(zinc, dark, 0.34, 0.06, [0, 0.58, 0])
    valve([0, 0.83, 0], 'y'); valve([0, 1.25, 0], 'y') // lower and upper master valves
    b.box(body, 0.42, 0.34, 0.42, [0, 1.62, 0]); valve([0, 2.02, 0], 'y'); b.cyl(zinc, [0.09, 0.16], 0.16, [0, 2.33, 0], undefined, 20); b.cyl(dark, 0.06, 0.1, [0, 2.45, 0]) // cross, swab valve, cap
    b.cyl(zinc, 0.025, 0.16, [0.08, 2.5, 0]); b.cyl(this.m.white, 0.075, 0.05, [0.08, 2.62, 0.02], [Math.PI / 2, 0, 0], 20)
    valve([0.56, 1.62, 0], 'x'); valve([-0.56, 1.62, 0], 'x'); b.flange(zinc, dark, 0.2, 0.05, [-0.86, 1.62, 0], 'x') // wing valves; the left one is blind
    b.cyl(pipe, 0.1, 0.34, [0.95, 1.62, 0], [0, 0, Math.PI / 2], 18)
    b.box(red, 0.34, 0.36, 0.34, [1.24, 1.5, 0]); b.flange(zinc, dark, 0.2, 0.05, [1.05, 1.62, 0], 'x'); b.cyl(red, 0.11, 0.24, [1.24, 1.78, 0], undefined, 18); b.cyl(zinc, 0.025, 0.18, [1.24, 1.95, 0]); wheel([1.24, 2.04, 0], 'y', 0.13); b.flange(zinc, dark, 0.2, 0.05, [1.24, 1.29, 0]) // choke
    b.flush(this.tree); this.root.add(this.tree, this.line)
    // the flowline and the fence come once the rig has left
    b.pipe(pipe, [[1.24, 1.26, 0], [1.24, 0.45, 0], [2.4, 0.45, -0.6], [12.6, 0.45, -2.6], [12.6, 2.9, -2.6], [14.2, 2.9, -2.6]], 0.11, 0.3, 18); for (let x = 3.2; x < 12.4; x += 1.8) b.box(this.m.concrete, 0.24, 0.34, 0.44, [x, 0.17, -0.6 - ((x - 2.4) / 10.2) * 2])
    b.flush(this.line)
    const f = new Batch(), post = (x: number, z: number) => f.rod(this.m.zinc, [x, 0, z], [x, 1, z], 0.025); for (let i = 0; i <= 8; i++) { post(-4 + i, -5) } for (let i = 1; i <= 4; i++) { post(-4, -5 + i); post(4, -5 + i) } for (const h of [0.35, 0.65, 0.95]) { f.rod(this.m.zinc, [-4, h, -5], [4, h, -5], 0.01); f.rod(this.m.zinc, [-4, h, -5], [-4, h, -1], 0.01); f.rod(this.m.zinc, [4, h, -5], [4, h, -1], 0.01) } f.flush(this.line)
  }

  // ---- the oil that fills the trap, and the desert's stones ----------------------------------------------------
  private migration() {
    const r = rng(11), g = new THREE.SphereGeometry(1, 10, 8); this.drops = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0x7a451f, roughness: 0.3 }), 220); this.drops.frustumCulled = false; this.root.add(this.drops)
    for (let i = 0; i < 220; i++) this.seeds.push([(r() * 2 - 1) * 14, r(), r(), r()])
  }
  private desert() {
    const r = rng(5), m = this.shell(shade(new THREE.MeshStandardMaterial({ color: 0xab9271, roughness: 1 }), {}, '', ' float n=fbm(P*4.); diffuseColor.rgb*=.75+.45*n; hgt=n*.05;')), o = new THREE.Matrix4(), q = new THREE.Quaternion(), rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), m, 620), g = rocks.geometry.attributes.position
    for (let i = 0; i < g.count; i++) { const k = 0.82 + 0.3 * Math.abs(Math.sin(g.getX(i) * 7.1 + g.getY(i) * 5.3 + g.getZ(i) * 9.7)); g.setXYZ(i, g.getX(i) * k, g.getY(i) * k * 0.7, g.getZ(i) * k) } rocks.geometry.computeVertexNormals()
    for (let i = 0; i < 620; i++) { let x = 0, z = 0; do { x = i < 420 ? -58 + r() * 134 : -150 + r() * 92; z = -0.6 - r() * 33 } while ((x > -16 && x < 14 && z > -14) || (x > 0 && z > -9.6) || (x < -12 && z > -12.6 && (x > -59 || x < -101)) || (x < -83 && x > -96 && z < -9 && z > -18) || (x < -106 && z > -20)); const s = 0.05 + 0.34 * r() ** 4; o.compose(new THREE.Vector3(x, s * 0.2, z), q.setFromEuler(new THREE.Euler(r() * 0.5, r() * 6, r() * 0.5)), new THREE.Vector3(s * (1 + r()), s, s)); rocks.setMatrixAt(i, o) }
    rocks.castShadow = rocks.receiveShadow = true; this.root.add(rocks)
  }

  update(u: number, t: number) {
    const k = this.kick; if (k) u = KICK_U; this.F.uM.value = k ? k.mud : t; this.F.uPump.value = k ? k.pump : 1; if (k) { this.F.uGas.value.set(k.top, k.foot, 0.1, 0.7); this.F.uHeavy.value.set(k.down, k.up) } else { this.F.uGas.value.set(0, 0, 0, 1); this.F.uHeavy.value.set(0, 0) }
    this.root.visible = true; U.uT.value = t
    const bit = bitAt(u) - (k ? LIFT * k.lift : 0), D = holeAt(u), M = new THREE.Matrix4(), len = (o: THREE.Object3D, top: number, bottom: number) => { const h = bottom - top; o.visible = h > 0.01; o.scale.y = Math.max(0.001, h); o.position.y = -top }
    U.uD.value.set(D, 0); U.uPore.value = Math.max(smooth(0.63, 0.74, u) * (1 - smooth(1.03, 1.06, u)), smooth(2.12, 2.2, u) * (1 - smooth(2.6, 2.66, u))); U.uPerf.value = clamp01((u - 2.235) / 0.06); U.uFlow.value = smooth(2.34, 2.4, u); U.uOWC.value = CREST + 0.2 + (CONTACT - CREST - 0.2) * smooth(0.42, 0.66, u)
    len(this.wall1, 0, Math.min(D, WELL.shoe)); len(this.wall2, WELL.shoe, D); this.floor1.visible = D > 0; this.floor1.position.y = -D; this.floor1.scale.setScalar(D > WELL.shoe + 0.01 ? WELL.r2 / WELL.r1 : 1)
    // casing goes in from the top; cement comes up around it from the bottom
    const c1 = WELL.shoe * smooth(1.33, 1.355, u), k1 = smooth(1.35, 1.385, u), c2 = WELL.deep * smooth(1.805, 1.845, u), k2 = smooth(1.845, 1.9, u), tb = WELL.tail * smooth(1.9, 1.94, u)
    len(this.cas1, 0, c1); len(this.cem1, WELL.shoe * (1 - k1), k1 > 0 ? WELL.shoe : 0); len(this.cas2, 0, c2); len(this.cem2, WELL.deep - (WELL.deep - 5.6) * k2, k2 > 0 ? WELL.deep : 0); len(this.tub, 0, tb); len(this.plug, WELL.deep - 0.38 * smooth(1.85, 1.885, u), u > 1.85 ? WELL.deep : 0)
    this.pack.visible = tb > 1; this.pack.position.y = -(tb - (WELL.tail - WELL.packer))
    // string, bit and the parts in the derrick
    const on = u > 1 && u < 1.812, r = D > WELL.shoe + 0.01 || u > 1.4 ? WELL.r2 : WELL.r1, drill = (u > 1.13 && u < 1.305) || (u > 1.48 && u < 1.755), y = -bit
    this.bit.visible = on; this.bit.scale.set(r * 0.96, r * 0.96, r * 0.96); this.bit.position.y = y; this.bit.rotation.y = drill && !(k && k.lift > 0) ? -t * 3 : 0.4
    const base = y + r * 1.42, topY = base + 2.7; this.collars.position.y = topY; this.collars.visible = on && y < 0; this.collars.scale.y = Math.min(1, Math.max(0.01, (Math.min(0, topY) - base) / 2.7)); if (topY > 0) this.collars.position.y = 0
    len(this.string, 0, on ? Math.max(0, -topY) : 0)
    let n = 0; for (let j = 0; j < 12; j++) { const Yj = topY + j * 2.05; if (Yj < -0.3) { this.joints.setMatrixAt(n++, M.makeTranslation(0, Yj + 0.26, 0.003)) } } this.joints.count = n; this.joints.visible = on && n > 0; this.joints.instanceMatrix.needsUpdate = true
    const run = on ? bit : u < 1.36 ? c1 : u < 1.86 ? c2 : tb, phase = ((run / 6.15) % 1 + 1) % 1, saw = phase < 0.9 ? 1 - phase / 0.9 : (phase - 0.9) / 0.1, by = FLOOR + 0.9 + 6.6 * saw * saw * (3 - 2 * saw)
    this.block.position.y = by; const L = this.rig.getObjectByName('lines')!; L.position.y = by + 2.05; L.scale.y = TOP + 0.3 - by - 2.05
    const going = on ? PIPE[1] : u > 1.33 && u < 1.356 ? CAS1[1] : u > 1.8 && u < 1.846 ? CAS2[1] : u > 1.895 && u < 1.975 ? TUB[1] : 0
    this.above.visible = going > 0; const foot = on ? Math.max(0, base) : 0; this.above.scale.set(going / PIPE[1] || 1, Math.max(0.01, by - foot), going / PIPE[1] || 1); this.above.position.y = foot
    n = 0; if (on) for (let j = 0; j < 16; j++) { const Yj = topY + j * 2.05; if (Yj > FLOOR && Yj < by && n < 5) this.aboveJoints.setMatrixAt(n++, M.makeTranslation(0, Yj + 0.13, 0)) } this.aboveJoints.count = n; this.aboveJoints.visible = n > 0; this.aboveJoints.instanceMatrix.needsUpdate = true
    this.F.uBit.value = bit; this.F.uBase.value = r * 1.42; this.F.uState.value.set(on ? 1 : 0, c1, c2, tb); this.F.uRise.value = u < 2.44 ? -40 : -21.4 + 22 * smooth(2.44, 2.78, u); this.F.uIn.value = smooth(2.34, 2.52, u); this.fluid.visible = D > 0
    // surface: first the diverter, after the first casing the blowout preventer, then the tree; then the rig leaves
    const bopOn = smooth(1.375, 1.4, u), off = smooth(1.95, 1.975, u), treeOn = smooth(1.98, 2.02, u), gone = smooth(2.05, 2.16, u)
    this.diverter.visible = u > 1.02 && u < 1.35; this.head.visible = u > 1.35; this.bop.visible = bopOn > 0 && off < 1 && !k; this.bop.position.set(-3.2 * (1 - bopOn) - 3.2 * off, 0.12 * Math.sin(Math.PI * Math.max(bopOn % 1, off % 1)), -1.6 * (1 - bopOn) - 1.6 * off); this.tree.visible = treeOn > 0; this.tree.position.y = 0
    this.tree.children.forEach((o) => { o.position.z = -3 * (1 - treeOn) })
    const lineOn = smooth(2.1, 2.16, u); this.line.visible = lineOn > 0; this.line.position.z = -9 * (1 - lineOn)
    this.rig.visible = u > 0.9 && gone < 1; this.rig.position.set(-46 * gone, 0, -8 * gone)
    // droplets leave the source rock, rise through the layers above it and gather under the cap rock
    const go = u > 0.26 && u < 0.7; this.drops.visible = go
    if (go) { this.seeds.forEach(([x0, a, b, c], i) => { const k = clamp01((u - 0.28 - a * 0.16) / 0.2), a0 = arch0(x0), from = CREST - 7.8 - b * 4 + a0, x1 = x0 * (0.25 + 0.55 * c), to = CREST - 0.3 - 2.6 * b + arch0(x1), low = CREST - 3.6 + a0, m1 = clamp01(k / 0.6), m2 = clamp01((k - 0.6) / 0.4); const X = x0 + (x1 - x0) * m2 + 0.12 * Math.sin(m1 * 9 + i), Yy = m1 < 1 ? from + (low - from) * m1 : low + (to - low) * m2, s = 0.075 * (0.7 + 0.6 * c) * smooth(0, 0.12, k) * (1 - smooth(0.9, 1, k)); this.drops.setMatrixAt(i, M.makeScale(s, s * 1.15, s).setPosition(X, Yy, 0.04)) }); this.drops.instanceMatrix.needsUpdate = true }
  }
}
const arch0 = (x: number) => -5.632 * (1 - Math.exp((-x * x) / 256))
function rockFloor() { return new THREE.MeshStandardMaterial({ color: 0x6d5d49, roughness: 1 }) }
