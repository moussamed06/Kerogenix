// Isolated physics prototype (ADR-002). SYNTHETIC scenario, not Volve data.
// "Pipe-deck drop": N casing joints fall onto a deck and settle. It exercises the cases a Kerogenix
// physics scene would hit: long thin bodies, stacking, friction, many contacts.
//
// Assumptions block (data class: synthetic, plan section 4):
//   joint: 7 in (177.8 mm) OD casing, 29 lb/ft (about 43.2 kg/m), 12.0 m long (Range 3 class)
//   friction 0.4 and restitution 0.1: assumed values, not measured
//   gravity 9.81 m/s^2, fixed step 1/60 s, seeded layout
export const ASSUMPTIONS = { od_m: 0.1778, kg_per_m: 43.2, length_m: 12.0, friction: 0.4, restitution: 0.1, g: 9.81, dt: 1 / 60 }

export function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) }

/** Body start poses: racks of at most 5 layers x 10 joints (a realistic pipe-deck stack), racks 14 m apart in x.
 *  Joints lie along x, 0.45 m apart in z, layers 0.6 m apart in y, slight seeded yaw.
 *  (A first version piled up to 40 layers in one stack; every Rapier build crushed through the deck: see docs/field-lab/physics/physics-simulation-architecture.md.) */
export const PER_LAYER = 10, MAX_LAYERS = 5
export function layout(n, seed = 42) {
  const r = rng(seed), perRack = PER_LAYER * MAX_LAYERS, racks = Math.ceil(n / perRack), out = []
  for (let i = 0; i < n; i++) {
    const rack = Math.floor(i / perRack), j = i % perRack, layer = Math.floor(j / PER_LAYER), k = j % PER_LAYER
    out.push({ x: (rack - (racks - 1) / 2) * 14 + (r() - 0.5) * 0.4, y: 1.0 + layer * 0.6, z: (k - PER_LAYER / 2) * 0.45 + (layer % 2) * 0.2, yaw: (r() - 0.5) * 0.3 })
  }
  return out
}

/** FNV-1a over the exact float64 bits of every body's position and rotation: equal hashes mean bit-identical states. */
export function hashState(f64) {
  const b = new Uint8Array(f64.buffer, f64.byteOffset, f64.byteLength); let h = 0x811c9dc5
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0 }
  return h.toString(16).padStart(8, '0')
}

const q = (a) => { const s = [...a].sort((x, y) => x - y); return (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))] }

/** Runs `steps` fixed steps and reports timing, settling and the state hash. */
export async function run(adapter, n, steps = 600, now = () => performance.now()) {
  const t0 = now(); const w = await adapter.create(n, layout(n)); const createMs = now() - t0
  const dts = []
  for (let i = 0; i < steps; i++) { const a = now(); w.step(); dts.push(now() - a) }
  const st = w.state(), qq = q(dts)
  const res = { engine: adapter.name, bodies: n, steps, create_ms: +createMs.toFixed(2), step_p50_ms: +qq(0.5).toFixed(3), step_p95_ms: +qq(0.95).toFixed(3),
    max_speed_end: +w.maxSpeed().toFixed(4), min_y_end: +w.minY().toFixed(4), hash: hashState(st) }
  w.dispose(); return res
}
