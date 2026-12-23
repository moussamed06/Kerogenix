// EDUCATIONAL two-phase (oil and water) reservoir model on a flat grid of square-cornered cells, one layer.
// Finite volumes; IMPES: pressure is solved for the end of the step, saturations follow from the flows. The masses of oil
// and water are the stored quantities and move only by flows between cells and wells, so they are conserved to rounding.
// Pressure is found by Newton steps on the volume balance: oil + water must fill the pore space of every cell.
// Not included: gas, gravity, capillary pressure, layers, wellbore storage. Invalid below the bubble point: the run says so.
import { tx } from '../core/i18n'
import { DARCY } from './ipr'
import { dfw, type Kr, kro, krw } from './bl'
import { register } from '../core/registry'

export interface Phase { b: number; c: number; mu: number } // formation volume factor at pref, compressibility 1/bar, viscosity
export interface Well { name: string; kind: 'prod' | 'inj'; i: number; j: number; rw: number; skin: number; rate: number; bhp: number; from?: number }
export interface GridIn {
  nx: number; ny: number; dx: number; dy: number; h: number; phi: number
  perm: Float64Array | number[]; kr: Kr; oil: Phase; water: Phase; cf: number; pref: number
  p0: number; sw0: number; pb: number; wells: Well[]; days: number; every: number
}
export interface Step { t: number; qo: number; qw: number; qi: number; np: number; wp: number; wi: number; p: number; pmin: number; bhp: number[]; wqo: number[]; wqw: number[] }
export interface GridOut { steps: Step[]; sw: Float32Array[]; pr: Float32Array[]; ooip: number; pv: number; nsteps: number; errO: number; errW: number; belowPb: number | null; /** first time a producer itself is below the bubble point */ gasAtWell: number | null; swRange: [number, number]; ms: number }
export const LIMITS = { cells: 3600, minN: 1, steps: 60000 }

export function problems(g: GridIn): string[] {
  const e: string[] = [], need = (ok: boolean, t: string) => { if (!ok) e.push(t) }, pos = (v: number, lo: number, hi: number, t: string) => need(v >= lo && v <= hi, tx`${t} must be between ${lo} and ${hi}.`)
  need(Number.isInteger(g.nx) && Number.isInteger(g.ny) && g.nx >= 1 && g.ny >= 1 && g.nx * g.ny <= LIMITS.cells && g.nx * g.ny >= 2, tx`The grid can have 2 to ${LIMITS.cells} cells.`)
  pos(g.dx, 0.01, 1000, tx`Cell length (m)`); pos(g.dy, 0.01, 1000, tx`Cell width (m)`); pos(g.h, 0.01, 500, tx`Thickness (m)`); pos(g.phi, 0.01, 0.5, tx`Porosity`)
  need(g.perm.length === g.nx * g.ny, tx`Permeability is missing for some cells.`); need([...g.perm].every((k) => k > 0 && k <= 1e5), tx`Permeability must be above 0 and at most 100,000 mD.`)
  pos(g.kr.swc, 0, 0.8, tx`Connate water`); pos(g.kr.sor, 0, 0.8, tx`Residual oil`); need(1 - g.kr.swc - g.kr.sor > 0.05, tx`Connate water and residual oil leave no room for flow.`)
  pos(g.kr.nw, 1, 8, tx`Corey exponent of water`); pos(g.kr.no, 1, 8, tx`Corey exponent of oil`); pos(g.kr.krw, 0.001, 1, tx`End point of water`); pos(g.kr.kro, 0.001, 1, tx`End point of oil`)
  pos(g.oil.b, 0.5, 5, tx`Formation volume factor of oil`); pos(g.oil.c, 1e-8, 0.01, tx`Compressibility of oil (1/bar)`); pos(g.oil.mu, 0.05, 10000, tx`Viscosity of oil (mPa·s)`)
  pos(g.water.b, 0.5, 5, tx`Formation volume factor of water`); pos(g.water.c, 1e-8, 0.01, tx`Compressibility of water (1/bar)`); pos(g.water.mu, 0.05, 10000, tx`Viscosity of water (mPa·s)`)
  pos(g.cf, 0, 0.01, tx`Pore compressibility (1/bar)`); pos(g.p0, 1, 2000, tx`Initial pressure (bar)`); pos(g.sw0, g.kr.swc, 1, tx`Initial water saturation`); need(g.p0 >= g.pb, tx`The reservoir starts below the bubble point: free gas would be present, which this model does not have.`)
  pos(g.days, 0.0001, 40000, tx`Duration (days)`); need(g.every > 0 && g.days / g.every <= 1000, tx`Too many report times.`)
  need(g.wells.length > 0 && g.wells.length <= 40, tx`Place 1 to 40 wells.`)
  const at = new Set<number>()
  for (const w of g.wells) {
    need(Number.isInteger(w.i) && Number.isInteger(w.j) && w.i >= 0 && w.i < g.nx && w.j >= 0 && w.j < g.ny, tx`${w.name} lies outside the grid.`)
    if (at.has(w.j * g.nx + w.i)) e.push(tx`${w.name} shares a cell with another well.`); at.add(w.j * g.nx + w.i)
    need(w.rate >= 0 && w.rate <= 1e5 && w.bhp > 0 && w.bhp <= 2000, tx`${w.name}: rate or pressure limit out of range.`)
    need(w.rw > 0 && 0.14 * Math.hypot(g.dx, g.dy) > w.rw, tx`${w.name}: the cell is too small for the well radius.`); need(w.skin >= -5 && w.skin <= 100 && Math.log((0.14 * Math.hypot(g.dx, g.dy)) / w.rw) + w.skin > 0.1, tx`${w.name}: skin too negative for this cell size.`)
    need(w.kind === 'inj' ? w.bhp > g.p0 : w.bhp < g.p0, w.kind === 'inj' ? tx`${w.name}: the pressure limit of an injector must be above the reservoir pressure.` : tx`${w.name}: the pressure limit of a producer must be below the reservoir pressure.`)
  }
  return e
}
/** 1 / B: B = Bref / (1 + x + x²/2), x = c (p − pref). The same law as PVTW and PVCDO in Eclipse and OPM. */
const invB = (q: Phase, p: number, pr: number) => { const x = q.c * (p - pr); return (1 + x + (x * x) / 2) / q.b }
const pore = (cf: number, p: number, pr: number) => { const x = cf * (p - pr); return 1 + x + (x * x) / 2 }

export function run(g: GridIn, progress?: (f: number) => void): GridOut {
  const bad = problems(g); if (bad.length) throw new Error(bad.join(' '))
  const t0 = performance.now(), { nx, ny, dx, dy, h, kr, oil, water, pref } = g, n = nx * ny, K = g.perm, F = () => new Float64Array(n)
  const pv0 = dx * dy * h * g.phi, TX = F(), TY = F()
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i; if (i < nx - 1) TX[c] = (DARCY * h * dy * 2 * K[c] * K[c + 1]) / (K[c] + K[c + 1]) / dx; if (j < ny - 1) TY[c] = (DARCY * h * dx * 2 * K[c] * K[c + nx]) / (K[c] + K[c + nx]) / dy }
  const r0 = 0.14 * Math.hypot(dx, dy), W = g.wells.map((w) => { const c = w.j * nx + w.i; return { ...w, c, wi: (2 * Math.PI * DARCY * K[c] * h) / (Math.log(r0 / w.rw) + w.skin), mode: 'rate' as 'rate' | 'bhp', now: w.bhp, qo: 0, qw: 0, on: (w.from ?? 0) <= 0 } })
  const p = F().fill(g.p0), sw = F().fill(g.sw0), mw = F(), mo = F(), pn = F(), mwn = F(), mon = F()
  for (let c = 0; c < n; c++) { const V = pv0 * pore(g.cf, p[c], pref); mw[c] = V * sw[c] * invB(water, p[c], pref); mo[c] = V * (1 - sw[c]) * invB(oil, p[c], pref) }
  const sum = (a: Float64Array) => { let s = 0; for (const v of a) s += v; return s }, O0 = sum(mo), W0 = sum(mw)
  // mobility times 1/B, and the upstream value on each face
  const lw = F(), lo = F(), wx = F(), ox = F(), wy = F(), oy = F(), diag = F(), ax = F(), ay = F(), rhs = F(), dp = F(), rr = F(), zz = F(), dd = F(), qv = F(), pre = F(), thru = F(), po = F()
  po.set(p); let dt0 = 1
  let slope = 0; for (let i = 1; i < 400; i++) slope = Math.max(slope, dfw(kr, water.mu, oil.mu, kr.swc + ((1 - kr.swc - kr.sor) * i) / 400))
  // ax[c] couples c with c + 1 and is 0 at the end of a row; ay[c] couples c with c + nx. So no row tests are needed.
  /** Conjugate gradients with a modified incomplete Cholesky preconditioner, to an absolute residual `tol` (volume). */
  const solve = (tol: number): boolean => {
    for (let c = 0; c < n; c++) { let v = diag[c]; if (c) v -= (ax[c - 1] * (ax[c - 1] + 0.95 * ay[c - 1])) / pre[c - 1]; if (c >= nx) v -= (ay[c - nx] * (ay[c - nx] + 0.95 * ax[c - nx])) / pre[c - nx]; pre[c] = v }
    const prec = () => { zz[0] = rr[0] / pre[0]; for (let c = 1; c < n; c++) { let v = rr[c] + ax[c - 1] * zz[c - 1]; if (c >= nx) v += ay[c - nx] * zz[c - nx]; zz[c] = v / pre[c] } for (let c = n - 2; c >= 0; c--) { let v = ax[c] * zz[c + 1]; if (c + nx < n) v += ay[c] * zz[c + nx]; zz[c] += v / pre[c] } }
    dp.fill(0); let nb = 0; for (let c = 0; c < n; c++) { rr[c] = rhs[c]; nb = Math.max(nb, Math.abs(rhs[c])) } if (nb === 0) return true
    const stop = Math.max(tol, 1e-3 * nb); prec(); dd.set(zz); let rz = 0; for (let c = 0; c < n; c++) rz += rr[c] * zz[c]
    for (let k = 0; k < 2000; k++) {
      let dq = 0; for (let c = 0; c < n; c++) { let v = diag[c] * dd[c]; if (c) v -= ax[c - 1] * dd[c - 1]; if (c + 1 < n) v -= ax[c] * dd[c + 1]; if (c >= nx) v -= ay[c - nx] * dd[c - nx]; if (c + nx < n) v -= ay[c] * dd[c + nx]; qv[c] = v; dq += v * dd[c] }
      const a = rz / dq; let e = 0; for (let c = 0; c < n; c++) { dp[c] += a * dd[c]; const r = rr[c] - a * qv[c]; rr[c] = r; if (r > e) e = r; else if (-r > e) e = -r }
      if (e <= stop) return true
      prec(); let r2 = 0; for (let c = 0; c < n; c++) r2 += rr[c] * zz[c]; const b = r2 / rz; rz = r2; for (let c = 0; c < n; c++) dd[c] = zz[c] + b * dd[c]
    }
    return false
  }
  /** One step of length dt from (p, mw, mo) to (pn, mwn, mon). False when it has to be repeated with a shorter step. */
  const step = (dt: number): boolean => {
    for (let c = 0; c < n; c++) { lw[c] = (krw(kr, sw[c]) / water.mu) * invB(water, p[c], pref); lo[c] = (kro(kr, sw[c]) / oil.mu) * invB(oil, p[c], pref) }
    for (let c = 0; c < n; c++) { if ((c + 1) % nx) { const u = p[c] >= p[c + 1] ? c : c + 1; wx[c] = TX[c] * lw[u]; ox[c] = TX[c] * lo[u] } if (c + nx < n) { const u = p[c] >= p[c + nx] ? c : c + nx; wy[c] = TY[c] * lw[u]; oy[c] = TY[c] * lo[u] } }
    // a rate the well cannot reach from the present pressure starts at the pressure limit
    for (const w of W) if (w.on && w.mode === 'rate') { const inj = w.kind === 'inj', M = inj ? (krw(kr, sw[w.c]) / water.mu + kro(kr, sw[w.c]) / oil.mu) * invB(water, p[w.c], pref) : lw[w.c] + lo[w.c]; if (w.rate > w.wi * M * Math.max(0, inj ? w.bhp - p[w.c] : p[w.c] - w.bhp)) w.mode = 'bhp' }
    for (let sweep = 0; sweep < 8; sweep++) {
      if (sweep === 0) { const f = Math.min(2, dt / dt0); for (let c = 0; c < n; c++) pn[c] = p[c] + f * (p[c] - po[c]) } let done = false
      for (let it = 0; it < 25 && !done; it++) {
        flows(dt); let worst = 0
        for (let c = 0; c < n; c++) { const V = pv0 * pore(g.cf, pn[c], pref); rhs[c] = mwn[c] / invB(water, pn[c], pref) + mon[c] / invB(oil, pn[c], pref) - V; worst = Math.max(worst, Math.abs(rhs[c]) / V) }
        if (worst < 1e-8) { done = true; break }
        // symmetric approximation of the derivative; the volume balance itself is evaluated exactly
        for (let c = 0; c < n; c++) { const s = Math.min(1, Math.max(0, (mwn[c] / invB(water, pn[c], pref)) / pv0)); diag[c] = pv0 * (g.cf + s * water.c + (1 - s) * oil.c); ax[c] = dt * (wx[c] * water.b + ox[c] * oil.b); ay[c] = dt * (wy[c] * water.b + oy[c] * oil.b) }
        for (let c = 0; c < n; c++) { if ((c + 1) % nx) { diag[c] += ax[c]; diag[c + 1] += ax[c] } if (c + nx < n) { diag[c] += ay[c]; diag[c + nx] += ay[c] } }
        for (const w of W) if (w.on && w.mode === 'bhp') diag[w.c] += dt * w.wi * (w.kind === 'inj' ? (krw(kr, sw[w.c]) / water.mu + kro(kr, sw[w.c]) / oil.mu) : lw[w.c] * water.b + lo[w.c] * oil.b)
        if (!solve(1e-10 * pv0)) return false; for (let c = 0; c < n; c++) pn[c] += dp[c]
      }
      if (!done) return false
      // well limits: a rate well that would need too much pressure becomes a pressure well, and the other way round
      let changed = false
      for (const w of W) { if (!w.on) continue; const inj = w.kind === 'inj'
        if (w.mode === 'rate') { const M = inj ? (krw(kr, sw[w.c]) / water.mu + kro(kr, sw[w.c]) / oil.mu) * invB(water, pn[w.c], pref) : lw[w.c] + lo[w.c]; w.now = inj ? pn[w.c] + w.rate / (w.wi * M) : pn[w.c] - w.rate / (w.wi * M); if (inj ? w.now > w.bhp + 1e-9 : w.now < w.bhp - 1e-9) { w.mode = 'bhp'; w.now = w.bhp; changed = true } }
        else { w.now = w.bhp; if (Math.abs(w.qo) + Math.abs(w.qw) > w.rate * (1 + 1e-9)) { w.mode = 'rate'; changed = true } } }
      if (!changed) break
      if (sweep === 7) return false
    }
    // stability: no more than the saturation wave may leave a cell in one step
    thru.fill(0); for (let c = 0; c < n; c++) { if ((c + 1) % nx) { const f = Math.abs(pn[c] - pn[c + 1]) * (wx[c] * water.b + ox[c] * oil.b); thru[pn[c] >= pn[c + 1] ? c : c + 1] += f } if (c + nx < n) { const f = Math.abs(pn[c] - pn[c + nx]) * (wy[c] * water.b + oy[c] * oil.b); thru[pn[c] >= pn[c + nx] ? c : c + nx] += f } }
    for (const w of W) if (w.on && w.kind === 'prod') thru[w.c] += Math.abs(w.qo) * oil.b + Math.abs(w.qw) * water.b
    let q = 0; for (const v of thru) q = Math.max(q, v); cfl = q > 0 ? (0.9 * pv0) / (q * slope) : Infinity
    return dt <= cfl * 1.05
  }
  let cfl = Infinity
  /** Masses at the end of the step for the pressures pn. */
  const flows = (dt: number) => {
    mwn.set(mw); mon.set(mo)
    for (let c = 0; c < n; c++) { if ((c + 1) % nx) { const d = dt * (pn[c] - pn[c + 1]), a = d * wx[c], b = d * ox[c]; mwn[c] -= a; mwn[c + 1] += a; mon[c] -= b; mon[c + 1] += b } if (c + nx < n) { const d = dt * (pn[c] - pn[c + nx]), a = d * wy[c], b = d * oy[c]; mwn[c] -= a; mwn[c + nx] += a; mon[c] -= b; mon[c + nx] += b } }
    for (const w of W) {
      if (!w.on) { w.qo = w.qw = 0; continue }
      if (w.kind === 'inj') { w.qo = 0; w.qw = -(w.mode === 'rate' ? w.rate : Math.max(0, w.wi * (krw(kr, sw[w.c]) / water.mu + kro(kr, sw[w.c]) / oil.mu) * invB(water, pn[w.c], pref) * (w.bhp - pn[w.c]))) }
      else if (w.mode === 'rate') { const m = lw[w.c] + lo[w.c]; w.qw = (w.rate * lw[w.c]) / m; w.qo = (w.rate * lo[w.c]) / m }
      else { const d = Math.max(0, pn[w.c] - w.bhp) * w.wi; w.qw = d * lw[w.c]; w.qo = d * lo[w.c] }
      mwn[w.c] -= dt * w.qw; mon[w.c] -= dt * w.qo
    }
  }
  const out: GridOut = { steps: [], sw: [], pr: [], ooip: O0, pv: pv0 * n, nsteps: 0, errO: 0, errW: 0, belowPb: null, gasAtWell: null, swRange: [g.sw0, g.sw0], ms: 0 }
  let t = 0, np = 0, wp = 0, wi = 0, dt = Math.min(g.every, 1) / 4, next = 0
  const save = () => { let a = 0, m = Infinity, V = 0; for (let c = 0; c < n; c++) { const v = pv0 * pore(g.cf, p[c], pref); a += p[c] * v; V += v; m = Math.min(m, p[c]) } let qo = 0, qw = 0, qi = 0; for (const w of W) { if (w.kind === 'inj') qi -= w.qw; else { qo += w.qo; qw += w.qw } } out.steps.push({ t, qo, qw, qi, np, wp, wi, p: a / V, pmin: m, bhp: W.map((w) => (w.on ? w.now : NaN)), wqo: W.map((w) => w.qo), wqw: W.map((w) => w.qw) }); out.sw.push(Float32Array.from(sw)); out.pr.push(Float32Array.from(p)) }
  save(); next = g.every
  const starts = [...new Set(W.map((w) => w.from ?? 0).filter((v) => v > 0 && v < g.days))].sort((a, b) => a - b)
  while (t < g.days * (1 - 1e-12)) {
    const ev = starts.find((s) => s > t * (1 + 1e-12)) ?? Infinity, stop = Math.min(next, g.days, ev), left = stop - t; let d = left <= dt ? left : left < 2 * dt ? left / 2 : dt, tries = 0
    while (!step(d)) { d = Math.min(d / 2, cfl < d ? cfl * 0.95 : d); if (++tries > 40) throw new Error(tx`The model could not take a stable step at day ${t.toFixed(1)}. Check the rates and the permeability.`) }
    po.set(p); dt0 = d; p.set(pn); mw.set(mwn); mo.set(mon); t = d === left ? stop : t + d; if (++out.nsteps > LIMITS.steps) throw new Error(tx`This case needs too many time steps. Use larger cells, lower rates or a shorter time.`)
    for (let c = 0; c < n; c++) { const s = mw[c] / invB(water, p[c], pref) / (pv0 * pore(g.cf, p[c], pref)); sw[c] = s; if (s < out.swRange[0]) out.swRange[0] = s; if (s > out.swRange[1]) out.swRange[1] = s; if (out.belowPb === null && p[c] < g.pb) out.belowPb = t }
    if (out.gasAtWell === null && W.some((w) => w.on && w.kind === 'prod' && w.qo > 0 && w.now < g.pb)) out.gasAtWell = t
    for (const w of W) if (w.kind === 'inj') wi -= w.qw * d; else { np += w.qo * d; wp += w.qw * d }
    dt = Math.min(1.5 * Math.max(d, dt === d ? d : Math.min(dt, d * 2)), cfl, g.every)
    if (t >= next * (1 - 1e-12) || t >= g.days * (1 - 1e-12)) { save(); next += g.every; progress?.(t / g.days) }
    if (ev !== Infinity && t >= ev * (1 - 1e-12)) { for (const w of W) if (!w.on && (w.from ?? 0) <= t * (1 + 1e-12)) w.on = true; po.set(p); dt = Math.min(dt, 0.25) }
  }
  out.errO = Math.abs(sum(mo) + np - O0) / O0; out.errW = Math.abs(sum(mw) + wp - wi - W0) / Math.max(W0, wi, 1e-9); out.ms = performance.now() - t0
  return out
}
register({ id: 'grid.impes', name: tx`Educational flow model: oil and water on a flat grid`, equation: tx`∂(φ Sα/Bα)/∂t = ∇·(k krα/(μα Bα) ∇p) + qα for oil and water, So + Sw = 1; finite volumes, pressure implicit and saturation explicit (IMPES), upstream weighting; wells: q = WI (p − pwf), r0 = 0.14 √(Δx² + Δy²)`, inputs: [{ sym: 'k', name: tx`permeability`, kind: 'perm', lo: 0.1, hi: 20000 }, { sym: 'φ', name: tx`porosity`, kind: 'fraction', lo: 0.01, hi: 0.5 }], output: tx`pressure, saturation, rates`, cls: 'simulated', reference: tx`Aziz and Settari (1979), Petroleum Reservoir Simulation; well model: Peaceman (1978), SPE J. 18, 183`, limits: tx`One layer, no gas, no gravity, no capillary pressure, even porosity. The front is smeared over a few cells, more on a coarse grid. Not valid below the bubble point.`, status: 'approximation' })
