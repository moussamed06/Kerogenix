// "Ride along": the camera travels inside the pipes, just behind the followed drop. In open vessels it steps out and stands close by.
import * as THREE from 'three'
import type { Route, RouteId } from './routes'
import type { V3 } from './route'

/** Stretches of each route that run inside a pipe or through the pores of the rock. Everything else is an open vessel or a wait. */
export const PIPES: Record<RouteId, [from: number, to: number, rock?: true][]> = {
  oil: [[2.365, 2.5, true], [2.57, 3.2], [3.79, 4.11], [4.17, 4.3], [4.42, 4.605], [4.93, 5.1], [5.19, 5.44], [5.765, 5.83], [5.97, 6.045], [6.21, 6.31], [6.62, 6.74], [6.94, 7.03], [7.09, 7.24], [7.82, 7.99], [8.24, 8.41]],
  gas: [[0.67, 1.15], [1.65, 2.15], [2.64, 3.0], [3.26, 3.385], [3.51, 3.65], [3.755, 3.87], [3.985, 4.19], [4.54, 4.74], [4.91, 6.12], [6.54, 7.21], [7.23, 7.36]],
  water: [[0.37, 0.55], [0.93, 1.12], [1.6, 1.78], [1.88, 2.42]],
  jet: [[0.52, 1.1], [1.85, 3.0], [3.06, 3.16], [3.38, 3.56], [3.96, 4.2]], diesel: [[0.5, 1.44], [1.9, 2.94], [3.2, 3.4]],
}
const STEP = 0.1, BEHIND = 1.15, AHEAD = 1.3
export interface Pose { pos: THREE.Vector3; look: THREE.Vector3; up: THREE.Vector3; drop: THREE.Vector3; w: number }
interface Path { p: THREE.Vector3[]; up: THREE.Vector3[]; len: Float64Array; spans: [number, number, boolean][] }

export function path(r: Route): Path {
  // places at even steps along the way, then rounded at the corners
  const n = Math.round(r.n * 1500), len = new Float64Array(n + 1), raw: THREE.Vector3[] = [new THREE.Vector3(...r.parcelAt(0))]; let last = raw[0].clone(), sum = 0, next = STEP
  for (let i = 1; i <= n; i++) { const q = new THREE.Vector3(...r.parcelAt((i / n) * r.n)), d = q.distanceTo(last); while (d > 1e-9 && sum + d >= next) { raw.push(last.clone().lerp(q, (next - sum) / d)); next += STEP } sum += d; len[i] = sum; last = q } raw.push(last)
  let p = raw; for (let k = 0; k < 3; k++) p = p.map((q, i) => { const w = Math.min(3, i, p.length - 1 - i), s = new THREE.Vector3(); for (let j = -w; j <= w; j++) s.add(p[i + j]); return s.divideScalar(2 * w + 1) })
  // which way is up: carried along the pipe without twisting, and turned back to the sky wherever the pipe is level
  const up: THREE.Vector3[] = [], sky = new THREE.Vector3(0, 1, 0); let v = new THREE.Vector3(0, 1, 0.001)
  p.forEach((q, i) => { const d = p[Math.min(p.length - 1, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(), level = 1 - Math.min(1, Math.abs(d.y) / 0.75); v = v.clone().addScaledVector(d, -v.dot(d)); if (v.lengthSq() < 1e-6) v.set(0, 0, 1); v.normalize().lerp(sky.clone().addScaledVector(d, -d.y), 0.12 * level).normalize(); up.push(v.clone()) })
  return { p, up, len, spans: PIPES[r.id].map(([a, b, rock]) => [a, b, Boolean(rock)]) }
}
const at = (l: THREE.Vector3[], k: number) => { const x = Math.max(0, Math.min(l.length - 1.001, k)), i = Math.floor(x); return l[i].clone().lerp(l[i + 1], x - i) }
/** Distance along the way at u, in steps. */
export const place = (a: Path, r: Route, u: number) => { const x = (u / r.n) * (a.len.length - 1), i = Math.min(a.len.length - 2, Math.floor(x)); return (a.len[i] + (x - i) * (a.len[i + 1] - a.len[i])) / STEP }
const TIME = 0.55 // seconds to step in or out
export function inside(a: Path, r: Route, u: number): { w: number; k: number } { const s = r.secondsAt(u); let w = 0, k = -1; a.spans.forEach(([from, to], i) => { const e = Math.min(s - r.secondsAt(from), r.secondsAt(to) - s), v = Math.max(0, Math.min(1, e / TIME + 0.15)); if (v > w) { w = v; k = i } }); return { w: w * w * (3 - 2 * w), k } }

export class Ride {
  root = new THREE.Group(); private paths = new Map<RouteId, { a: Path; tubes: THREE.Mesh[] }>()
  private U = { uT: { value: 0 }, uA: { value: 0 }, uDrop: { value: new THREE.Vector3() }, uCol: { value: new THREE.Color() } }
  private mat(rock: boolean, length: number) {
    return new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, uniforms: { ...this.U, uL: { value: length } }, vertexShader: 'varying vec2 vU; varying vec3 vP,vN; void main(){ vU=uv; vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
uniform float uT,uA,uL; uniform vec3 uDrop,uCol; varying vec2 vU; varying vec3 vP,vN;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float x=vU.x*uL,a=vU.y*16.; vec3 V=normalize(cameraPosition-vP); float d=distance(vP,uDrop),c=distance(vP,cameraPosition); float grain_=n(vec2(x*9.,mod(a,16.)*3.));
 vec3 base; ${rock ? 'float cell=n(vec2(x*3.4,a*.9))*.6+n(vec2(x*8.,a*2.2))*.4; float edge=smoothstep(.42,.5,cell)*(1.-smoothstep(.5,.6,cell)); base=mix(vec3(.50,.38,.22),vec3(.74,.62,.42),cell)*(1.-.55*edge)*(.56+.28*grain_);' : 'float ring=abs(fract(x/3.)-.5)*3.; float weld=1.-smoothstep(.03,.07,ring); base=vec3(.17,.21,.235)*(.75+.5*n(vec2(x*.9,a*1.5)))*(.85+.3*grain_); base=mix(base,vec3(.62,.64,.63)*(.7+.5*n(vec2(x*30.,a*5.))),weld*.8);'}
 float l=.1+1.35/(1.+5.*d*d); float spec=pow(max(dot(normalize(-vN),normalize(V+normalize(uDrop-vP))),0.),24.); vec3 col=base*(.25+l*mix(vec3(1.),pow(uCol,vec3(.6))*1.35,.88))+uCol*spec*${rock ? '.12' : '.5'}*l;
 float row=floor(a*3.),s=fract(x*.42-uT*(1.1+.8*h(vec2(row,3.)))+h(vec2(row,9.))); float streak=smoothstep(.0,.5,s)*(1.-smoothstep(.5,.56,s))*step(.5,h(vec2(row,floor(x*.42-uT*(1.1+.8*h(vec2(row,3.)))+h(vec2(row,9.))))))*(1.-smoothstep(.05,.42,abs(fract(a*3.)-.5))); col+=mix(uCol,vec3(1.),.25)*streak*.16*(.3+l);
 col*=smoothstep(.0,1.1,c)*.8+.2; col=mix(col,vec3(.012,.02,.025),smoothstep(3.,14.,c)); gl_FragColor=vec4(col,uA);
#include <colorspace_fragment>
}` })
  }
  private get(r: Route) {
    let o = this.paths.get(r.id); if (o) return o; const a = path(r), tubes = a.spans.map(([from, to, rock]) => {
      const i0 = Math.max(0, Math.floor(place(a, r, from) - (BEHIND + 0.5) / STEP)), i1 = Math.min(a.p.length - 1, Math.ceil(place(a, r, to) + 6 / STEP)), pts: THREE.Vector3[] = []; for (let i = i0; i < i1; i += 3) pts.push(a.p[i]); pts.push(a.p[i1]); const L = (i1 - i0) * STEP
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.min(900, Math.ceil(L * 4)), rock ? 0.2 : 0.34, 22), this.mat(rock, L)); m.frustumCulled = false; m.renderOrder = 7; m.onBeforeRender = (g) => { g.clearDepth() } /* the pipe hides the world outside it, whatever is nearer */; m.visible = false; this.root.add(m); return m
    }); o = { a, tubes }; this.paths.set(r.id, o); return o
  }
  hide() { this.root.visible = false }
  /** Where the camera stands at u; also shows the piece of pipe around it. `k` is how far the view is switched on. */
  pose(r: Route, u: number, t: number, k: number): Pose {
    const { a, tubes } = this.get(r), { w, k: i } = inside(a, r, u), s = place(a, r, u), rock = i >= 0 && a.spans[i][2], back = rock ? 0.75 : BEHIND, drop = at(a.p, s)
    this.root.visible = true; tubes.forEach((m, j) => { m.visible = j === i && w * k > 0.02 }); this.U.uT.value = t; this.U.uA.value = Math.min(1, w * k * 1.4); this.U.uDrop.value.copy(drop); this.U.uCol.value.set(r.colour)
    const up = at(a.up, s - back / STEP), pos = at(a.p, s - back / STEP).addScaledVector(up, rock ? 0.05 : 0.1); return { pos, look: at(a.p, s + AHEAD / STEP), up, drop, w }
  }
}
export type { V3 }
