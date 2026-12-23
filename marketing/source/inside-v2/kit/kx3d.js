// Kerogenix v2 films: the soft 3D look ("Pixar-like" toy diorama, no faces).
// Warm key light with soft shadows, cool rim light, sky/ground fill, ACES tone mapping,
// clay materials with high roughness, rounded edges everywhere, one glossy orange for oil.
// Usage (ES module):  import { stage, M, rbox, cyl, ball, seek } from './assets/kit/kx3d.js';
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
export { THREE };

export const COL = {
  ink: '#111111', orange: '#FF5600', blue: '#0007CB', paper: '#F4EEE3', sky: '#F2E4CC', sand: '#EADFCB',
  soil: '#C99A6B', aq: '#D8C3A0', clay: '#B9805A', shale: '#6E6A78', lime: '#CFC2A4', seal: '#4A4556', res: '#D9B27A',
  water: '#8E95CF', gas: '#ECE6EE', steel: '#5A5A60', steelLight: '#9A98A0', cement: '#9C978E', grass: '#B8B27A', white: '#FBF7EF', co2: '#B9BED6'
};

// renderer + scene + camera + lights. canvas: a <canvas> 1080 x 1920.
export function stage(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(1080, 1920, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure ?? 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg ?? COL.sky);
  if (o.fog !== false) scene.fog = new THREE.Fog(o.bg ?? COL.sky, o.fogNear ?? 40, o.fogFar ?? 120);
  const cam = new THREE.PerspectiveCamera(o.fov ?? 32, 1080 / 1920, 0.1, 400);
  const hemi = new THREE.HemisphereLight('#fff3df', '#7a6f80', o.fill ?? 1.0); scene.add(hemi);
  const key = new THREE.DirectionalLight('#ffd7a3', o.key ?? 2.4);
  key.position.set(-8, 14, 10); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  const sc = o.shadowSize ?? 16; Object.assign(key.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: 0.5, far: 80 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 5; scene.add(key); scene.add(key.target);
  const rim = new THREE.DirectionalLight('#aab4ff', o.rim ?? 1.1); rim.position.set(9, 6, -10); scene.add(rim);
  return { r, scene, cam, key, rim, hemi, render: () => r.render(scene, cam) };
}

// materials: clay (matte), plastic (satin), gloss (oil), glass-free water (satin blue)
export const M = {
  clay: (c, rough = 0.78) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0 }),
  satin: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.05 }),
  metal: (c = COL.steelLight) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.38, metalness: 0.55 }),
  oil: () => new THREE.MeshPhysicalMaterial({ color: COL.orange, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.4 }),
  soft: (c, opacity = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, transparent: true, opacity, depthWrite: false }),
};

const shadowy = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
export function rbox(w, h, d, color, r = 0.12, mat) { const rr = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); return shadowy(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, rr), mat ?? M.clay(color))); }
export function cyl(rt, rb, h, color, seg = 48, mat) { return shadowy(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1), mat ?? M.clay(color))); }
export function ball(r, color, mat) { return shadowy(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat ?? M.clay(color))); }
// a capsule-shaped tube (pipes), from a to b
export function tube(points, radius, color, mat) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.05);
  return shadowy(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, radius, 20, false), mat ?? M.satin(color)));
}
// an oil drop (teardrop) of height h
export function drop(h = 1, mat) {
  const pts = []; for (let k = 0; k <= 32; k++) { const u = k / 32, y = -Math.cos(u * Math.PI); const rad = Math.sin(u * Math.PI) * (u > 0.5 ? 1 : Math.pow(u / 0.5, 1.6)); pts.push(new THREE.Vector2(rad * 0.5 * h, y * 0.5 * h)); }
  const g = new THREE.LatheGeometry(pts, 48); return shadowy(new THREE.Mesh(g, mat ?? M.oil()));
}
// a big soft ground that catches shadows
export function ground(scene, color = COL.sand, size = 400, y = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), M.clay(color, 0.95)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
}
// text drawn on a canvas, as a texture for a plane (labels painted on 3D objects)
export function label(text, o = {}) {
  const w = o.w ?? 1024, h = o.h ?? 256, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = o.color ?? COL.ink; g.font = o.font ?? `700 ${Math.round(h * 0.42)}px "Kx Inter", Inter, sans-serif`; g.textBaseline = 'middle'; g.textAlign = o.align ?? 'center';
  String(text).split('\n').forEach((ln, k, a) => g.fillText(ln, o.align === 'left' ? 40 : w / 2, h / 2 + (k - (a.length - 1) / 2) * h * 0.5));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// smooth helpers
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = u => (u = clamp(u), u * u * (3 - 2 * u));            // smoothstep
export const easeOut = u => 1 - Math.pow(1 - clamp(u), 3);
export const easeInOut = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const backOut = (u, s = 1.7) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };
export const seg = (t, t0, t1) => clamp((t - t0) / (t1 - t0));          // 0..1 progress of t across [t0, t1]
// a squash-and-stretch bounce: returns [scaleY, scaleXZ] for a landing at t0 (cartoon feel)
export function squash(t, t0, amt = 0.25, d = 0.35) { const u = (t - t0) / d; if (u < 0 || u > 1) return [1, 1]; const s = amt * Math.sin(u * Math.PI * 2.2) * Math.exp(-3 * u); return [1 - s, 1 + s * 0.5]; }
// camera path through keyframes [[t, [x,y,z], [lx,ly,lz]], ...], eased between keys
export function camPath(cam, keys, t) {
  let k = 0; while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
  const a = keys[k], b = keys[Math.min(k + 1, keys.length - 1)], u = easeInOut(seg(t, a[0], b[0]));
  cam.position.set(lerp(a[1][0], b[1][0], u), lerp(a[1][1], b[1][1], u), lerp(a[1][2], b[1][2], u));
  cam.lookAt(lerp(a[2][0], b[2][0], u), lerp(a[2][1], b[2][1], u), lerp(a[2][2], b[2][2], u));
}
// bind a render(t) function to the HyperFrames seek event; draws frame 0 at once
export function seek(renderAt) { window.addEventListener('hf-seek', e => renderAt(e.detail.time)); renderAt(0); }
