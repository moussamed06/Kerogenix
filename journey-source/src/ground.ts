// The sliced ground as one solid: layers, beds, grains, contact, borehole and perforations are all computed from the position in the shader.
import * as THREE from 'three'
import { CREST, RES_THICK, WELL } from './route'
import { LINE, MAIN } from './gas'
import { JETLINE } from './fuels'
import { INJECTOR } from './water'
import { shade } from './kit'
import { CELL, GAP, GRAIN_GLSL } from './pore'

const f = (n: number) => { const s = String(n); return /[.e]/.test(s) ? s : s + '.' }
const col = (h: number) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})` }
export const U = { uD: { value: new THREE.Vector2() }, uPore: { value: 0 }, uPerf: { value: 0 }, uFlow: { value: 0 }, uT: { value: 0 }, uOWC: { value: CREST }, uExtra: { value: 0 }, uJet: { value: 0 } }
export const PERF_GLSL = `
uniform float uPerf;
/** Depth into a perforation tunnel: 0 outside, 1 on its axis. The tunnels open one after the other. */
float tunnel(vec3 P){ if(uPerf<=0.) return 0.; float o=0.; ${WELL.perfs.map((d, i) => `{ float k=clamp(uPerf*${WELL.perfs.length}.-${i}.,0.,1.); float l=.3+(${f(WELL.reach)}-.3)*k; float r=.085*sqrt(clamp(1.-(abs(P.x)-.28)/(l-.27),0.,1.)); if(k>0.&&r>0.) o=max(o,1.-abs(P.y+${f(d)})/r); }`).join(' ')} return max(o,0.); }
`
const HEAD = `${PERF_GLSL}${GRAIN_GLSL}
uniform vec2 uD; uniform float uPore,uFlow,uT,uOWC,uExtra,uJet;
float ar(float x){ return -5.632*(1.-exp(-x*x/256.)); }
float landY(float x){ return x<78.?0.: x<86.?-(x-78.)*.75: x<128.?-6.: x<134.?x-134.:0.; }
float bore(float y){ return y>-min(uD.x,${f(WELL.shoe)})?${f(WELL.r1)}: y>-uD.x?${f(WELL.r2)}:0.; }
/** The second well and the buried gas pipes: open in the rock, so that their own models can sit there. */
bool buried(vec3 P,float a,float b,float y,float r){ return (P.x<a&&P.x>b&&length(vec2(P.y-y,P.z))<r)||(P.y>y&&min(length(vec2(P.x-a,P.z)),length(vec2(P.x-b,P.z)))<r); }
bool jet(vec3 P){ float a=${f(JETLINE.a)},y=${f(JETLINE.y)}; return uJet>.5&&P.z>-1.&&((P.x<a&&P.x>${f(JETLINE.b)}&&length(vec2(P.y-y,P.z))<${f(JETLINE.r)})||(P.y>y&&P.y<${f(JETLINE.top)}&&length(vec2(P.x-a,P.z))<${f(JETLINE.r)})); }
bool extra(vec3 P){ if(uExtra<.5||P.z<-1.||P.x>-11.) return false; if(P.x>-13.) return P.y>-${f(INJECTOR.deep)}&&length(vec2(P.x-(${f(INJECTOR.x)}),P.z))<(P.y>-${f(INJECTOR.shoe)}?${f(INJECTOR.r1)}:${f(INJECTOR.r2)}); return buried(P,${f(LINE.a)},${f(LINE.b)},${f(LINE.y)},${f(LINE.r)})||buried(P,${f(MAIN.a)},${f(MAIN.b)},${f(MAIN.y)},${f(MAIN.r)}); }
`
const layers = `
 float fw=length(fwidth(P)),A=ar(P.x),dep=landY(P.x)-P.y, wob=(vn(vec3(P.x*.32,P.y*.5,P.z*.32))-.5);
 float s=P.y-A*smoothstep(0.,19.,-P.y)+wob*.28, big=vn(vec3(P.x*.05,s*1.15,3.1)), lam=vn(vec3(P.x*.22+wob,s*8.,P.z*.22)), fin=vn(vec3(P.x*1.3,s*26.,P.z*1.3)), g=fbm(P*5.); g=mix(g,fbm(P*31.),.38*(1.-smoothstep(.006,.03,fw)));
 float near1=1.-smoothstep(.02,.09,fw), nearF=1.-smoothstep(.004,.02,fw);
 float cap=${f(CREST + 2.6)}+A, res=${f(CREST)}+A, low=${f(CREST - RES_THICK)}+A, src=${f(CREST - 7.6)}+A, y=P.y+wob*.1;
 vec3 c; float rel=0.;
 if(dep<.03+.02*wob){ // the desert floor
   float dune=vn(vec3(P.x*.12,1.7,P.z*.12)), rip=sin((P.z*1.1+P.x*.35+3.*vn(vec3(P.xz*.5,2.)))*9.);
   c=mix(${col(0xd8c39b)},${col(0xe6d6b4)},dune)*(.93+.12*g); c=mix(c,${col(0xb99f78)},smoothstep(.62,.8,vn(vec3(P.xz*.4,9.)))*.4); rel=(rip*.006+g*.05)*near1; if(P.x>78.&&P.x<134.) c*=.7;
 } else if(dep<.5+.12*wob){ c=mix(${col(0xcdb588)},${col(0xb89c70)},smoothstep(0.,.5,dep))*(.86+.25*g); rel=g*.05*near1;
 } else if(y>-12.){ c=mix(${col(0xb59b78)},${col(0x97805f)},smoothstep(.35,.65,big)); c=mix(c,${col(0x7f7364)},smoothstep(.62,.7,vn(vec3(P.x*.03,s*.8,8.)))*.7);
   float aq=smoothstep(-4.55,-4.45,s)*(1.-smoothstep(-2.75,-2.65,s)); c=mix(c,${col(0xa9b0a4)},aq*.62); c*=.84+.2*lam*near1+.1*g+.12*(1.-near1); rel=(lam*.05+g*.035)*near1;
 } else if(y>cap){ c=mix(${col(0xc2ad8b)},${col(0xa48b69)},smoothstep(.3,.7,big)); c=mix(c,${col(0x8b8377)},smoothstep(.6,.72,vn(vec3(P.x*.03,s*.9,5.)))*.75); c*=.86+.2*lam*near1+.08*g; rel=(lam*.05+g*.03)*near1;
 } else if(y>res){ c=mix(${col(0x5d686e)},${col(0x495359)},lam)*(.86+.2*fin*nearF+.14*g); rel=(lam*.028+fin*.012)*near1; // tight shale: fine, even layers
 } else if(y>low){ // sandstone: oil above the contact, water below it
   float cross=vn(vec3((P.x+s*2.2)*.7,s*5.,P.z*.7)); c=${col(0xd9bf8c)}*(.84+.18*cross*near1+.16*g); rel=(cross*.03+g*.04)*near1; float oil=smoothstep(uOWC-.05,uOWC+.05,P.y+wob*.04);
   vec3 wet=mix(${col(0xc3c8c6)},${col(0x8f8176)},oil); c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),mix(.45,.3,oil)); c*=wet*mix(1.35,1.5,oil);
   if(uPore>0.){ vec2 q=grain(P.xy); float px=fw/${f(CELL)}, d=q.x-${f(GAP)}, k=smoothstep(-px,px,d), film=smoothstep(-px,px,d+.028);
     vec3 rock=mix(${col(0xe3cfa2)},${col(0xc7a673)},fract(q.y*7.3)); rock=mix(rock,${col(0xd8d3c8)},step(.72,q.y)); rock=mix(rock,${col(0xb58a6b)},step(q.y,.1)); rock*=.8+.34*fbm(P*22.+q.y*40.);
     float way=length(vec2(abs(P.x)-1.45,P.y+22.8)), pulse=.5+.5*sin(way*16.+uT*3.4); vec3 fl=mix(${col(0x7fa9b8)},${col(0x3a2114)}*(1.+uFlow*1.1*pulse),oil);
     vec3 pc=mix(mix(fl,${col(0x9cc4d2)},film),rock*mix(.62,1.,smoothstep(0.,.16,d)),k); float dome=sqrt(clamp(d/.34,0.,1.));
     c=mix(c,pc,uPore); rel=mix(rel,dome*k*.055+k*.004*fbm(P*30.),uPore); rgh=mix(1.,mix(.3,1.,k),uPore); }
 } else if(y>src){ c=mix(${col(0xa89a84)},${col(0x8d8170)},big)*(.86+.2*lam*near1+.1*g); rel=(lam*.045+g*.03)*near1;
 } else { c=mix(${col(0x3b3436)},${col(0x282325)},lam)*(.8+.5*fin*nearF+.2*g); c=mix(c,${col(0x5e4a38)},smoothstep(.74,.86,vn(vec3(P.x*2.2,s*22.,P.z*2.)))*near1*.8); rel=(lam*.03+fin*.014)*near1; }
 float ed=min(min(abs(y-cap),abs(y-res)),min(abs(y-low),abs(y-src))); if(dep>.6) c*=mix(1.,.72,(1.-smoothstep(.0,.03+fw,ed)));
`
const TUNNEL = `
 float tn=tunnel(P); if(tn>0.){ c=mix(${col(0x3a2a20)},${col(0x5a3014)}*(1.+.5*sin(abs(P.x)*14.+uT*5.)),uFlow)*(.5+.5*tn); rel=-sqrt(1.-(1.-tn)*(1.-tn))*.08; rgh=mix(1.,.3,uFlow); }`
/** Loose soil put back over the pipes. */
const TRENCH = ` if(uExtra>.5&&dep>.03){ float in1=step(${f(LINE.b)}-.5,P.x)*step(P.x,${f(LINE.a)}+.5)*smoothstep(${f(LINE.y)}-.54,${f(LINE.y)}-.44,P.y), in2=step(${f(MAIN.b)}-.4,P.x)*step(P.x,${f(MAIN.a)}+.4)*smoothstep(${f(MAIN.y)}-.38,${f(MAIN.y)}-.28,P.y); float k=max(in1,in2); c=mix(c,${col(0xc9b189)}*(.7+.45*fbm(P*7.)),k*.8); rel+=k*.01*vn(P*16.)*near1; }`
/** The ground with the borehole taken out, and the lining of that hole. */
export function groundMaterials(): { rock: THREE.MeshStandardMaterial; wall: THREE.MeshStandardMaterial } {
  const mk = (cut: boolean) => shade(new THREE.MeshStandardMaterial({ roughness: 0.96, side: cut ? THREE.FrontSide : THREE.BackSide }), U, HEAD, `${cut ? ' if(P.z>-1.&&length(P.xz)<bore(P.y)) discard; if(extra(P)||jet(P)) discard; if(P.x>222.9&&P.x<229.2&&P.y<-.55&&P.y>-3.4&&P.z>-1.) discard;' : ''}${layers}${cut ? TRENCH + TUNNEL : ' c*=.62; rel+=.012*sin(P.y*34.);'} diffuseColor.rgb=c; hgt=rel;`)
  return { rock: mk(true), wall: mk(false) }
}
