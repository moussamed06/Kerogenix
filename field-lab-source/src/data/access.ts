// Data access (G4.5-0, revised architecture section 3): the only module that fetches data. It reads
// data/manifest.json, fetches the content-hashed export with a timeout, checks its SHA-256 against the
// manifest, validates the shape and returns labelled values. Components never fetch or parse.
import { BURIAL_F4_VERSION, BURIAL_VERSION, FAULT_LABEL, FAULTS_VERSION, GEOLOGY_VERSION, labelled, LOGS_F12_VERSION, LOGS_F4_VERSION, REGISTRY, SCENARIO_BANNER, SIM_GEOMETRY_VERSION, SIM_PILOT_VERSION, SIM_PRESSURE_VERSIONS, SIMULATED_BANNER, SOURCE_ROCK_SCOPE, THICKNESS_VERSION, type Labelled } from './meta'
import { BLOCK, FRAME, interpolatePath, type FaultTrace, type Grid, type Pick, type SceneData, type ThicknessGrid, type XYZ } from './scene'

export interface ManifestFile { path: string; sha256: string; bytes: number }
export interface Manifest { version: number; files: Record<string, ManifestFile> }

export const TIMEOUT_MS = 20000
const BASE = './data/'

export class DataError extends Error {}

/** Fetches a file and reads its whole body; the timeout covers both the response and the download. */
async function fetchBytes(url: string, ms: number, outer?: AbortSignal): Promise<ArrayBuffer> {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms)
  const stop = () => ac.abort(); outer?.addEventListener('abort', stop)
  try {
    const r = await fetch(url, { signal: ac.signal, cache: url.endsWith('manifest.json') ? 'no-cache' : 'default' })
    if (!r.ok) throw new DataError(`${url}: HTTP ${r.status}`)
    return await r.arrayBuffer()
  } catch (e) {
    if (ac.signal.aborted && !outer?.aborted) throw new DataError(`${url}: no answer within ${ms / 1000} s`)
    throw e
  } finally { clearTimeout(t); outer?.removeEventListener('abort', stop) }
}

export async function sha256Hex(buf: ArrayBuffer): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Checks a downloaded export against its manifest entry. Exported for tests. */
export async function verify(buf: ArrayBuffer, f: ManifestFile): Promise<void> {
  if (buf.byteLength !== f.bytes) throw new DataError(`${f.path}: ${buf.byteLength} bytes, manifest says ${f.bytes}`)
  if (!globalThis.crypto?.subtle) throw new DataError(`${f.path}: this page is not in a secure context, so the data cannot be checked`)
  const h = await sha256Hex(buf)
  if (h !== f.sha256) throw new DataError(`${f.path}: checksum does not match the manifest`)
}

// ---- shape validation ----------------------------------------------------------------------------------------
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
function fail(what: string): never { throw new DataError(`scene data: ${what}`) }
function grid(g: unknown, name: string): asserts g is Grid {
  const o = g as Grid
  if (!o || !Number.isInteger(o.rows) || !Number.isInteger(o.cols) || !Array.isArray(o.nodes) || o.nodes.length !== o.rows) fail(`${name} grid size`)
  for (const row of o.nodes) {
    if (!Array.isArray(row) || row.length !== o.cols) fail(`${name} grid row length`)
    for (const p of row) if (p !== null && !(Array.isArray(p) && p.length === 3 && p.every(fin))) fail(`${name} grid node`)
  }
}
/** Throws DataError unless the object has the shape the scene code relies on. */
export function validateScene(d: unknown): asserts d is SceneData {
  const s = d as SceneData
  if (!s || typeof s !== 'object') fail('not an object')
  if (s.version !== 1) fail(`version ${String(s.version)}`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.scene_date ?? '')) fail('scene date')
  if (!s.frame || !fin(s.frame.origin_e) || !fin(s.frame.origin_n)) fail('frame')
  if (!s.facilities || !fin(s.facilities.water_depth_m) || !fin(s.facilities.rkb_m)) fail('facilities')
  if (!s.well || !Array.isArray(s.well.points) || s.well.points.length < 2) fail('well path')
  let md = -Infinity
  for (const p of s.well.points) { if (!(Array.isArray(p) && p.length === 4 && p.every(fin)) || p[3] < md) fail('well path station'); md = p[3] }
  if (!s.picks || !Array.isArray(s.picks.picks)) fail('picks')
  for (const p of s.picks.picks) if (typeof p.surface !== 'string' || ![p.x, p.y, p.z, p.md_rkb_m, p.tvdss_m].every(fin)) fail('pick')
  grid(s.surface, 'surface'); grid(s.seabed, 'seabed')
}

// ---- the scene -----------------------------------------------------------------------------------------------
export interface LabelledScene {
  /** The whole validated export, for code that is not a data layer (frame, dates, placeholder load). */
  data: SceneData
  seabed: Labelled<Grid>
  surface: Labelled<Grid>
  well: Labelled<SceneData['well']>
  picks: Labelled<Pick[]>
}

export function labelScene(data: SceneData): LabelledScene {
  return {
    data,
    seabed: labelled('seabed', data.seabed),
    surface: labelled('top_hugin_surface', data.surface),
    well: labelled('well_tubes', data.well),
    picks: labelled('well_picks', data.picks.picks),
  }
}

type LoadOpts = { timeoutMs?: number; signal?: AbortSignal }
async function readManifest(ms: number, signal?: AbortSignal): Promise<Manifest> {
  try { return JSON.parse(new TextDecoder().decode(await fetchBytes(BASE + 'manifest.json', ms, signal))) } catch (e) { if (e instanceof DataError) throw e; throw new DataError('manifest is not valid JSON') }
}
function entry(man: Manifest, key: string): ManifestFile {
  const f = man?.files?.[key]
  if (!f || typeof f.path !== 'string' || !/^[\w.-]+$/.test(f.path) || typeof f.sha256 !== 'string' || !Number.isInteger(f.bytes)) throw new DataError(`manifest has no valid ${key} entry`)
  return f
}
/** Fetches one export named in the manifest and checks it against its entry. */
async function fetchExport(man: Manifest, key: string, ms: number, signal?: AbortSignal): Promise<{ buf: ArrayBuffer; file: ManifestFile }> {
  const file = entry(man, key)
  const buf = await fetchBytes(BASE + file.path, ms, signal)
  await verify(buf, file)
  return { buf, file }
}
function parseJson(buf: ArrayBuffer, what: string): unknown {
  try { return JSON.parse(new TextDecoder().decode(buf)) } catch { throw new DataError(`${what} is not valid JSON`) }
}
/** A versioned export must be the one this build knows: the manifest hash equals the constant in meta.ts and the file name carries it. */
export function checkVersion(f: ManifestFile, version: string, what: string): void {
  if ('sha256:' + f.sha256 !== version) throw new DataError(`${what}: manifest hash is not the version this app was built for`)
  if (!f.path.includes(f.sha256.slice(0, 16))) throw new DataError(`${what}: file name does not carry its content hash`)
}

export async function loadScene(opts: LoadOpts = {}): Promise<LabelledScene> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const { buf } = await fetchExport(man, 'scene', ms, opts.signal)
  const d = parseJson(buf, 'scene data')
  validateScene(d)
  return labelScene(d)
}

// ---- thickness (G4.5b) -----------------------------------------------------------------------------------------
interface ThicknessMeta {
  version: number; id: string; label: string; class: string
  frame: { E0: number; N0: number }; block: { x0: number; x1: number; z0: number; z1: number }
  layout: {
    file: string; bytes: number; sha256: string
    served: { file: string; encoding: string; bytes: number; sha256: string }
    endian: string; dtype: string; rows: number; cols: number; il0: number; xl0: number; order: string[]; nodata_code: number
    arrays: Record<'top' | 'base' | 'tvt', { byte_offset: number; offset: number; scale: number; max_error_m: number }>
    node_position: { x: number[]; z: number[] }
  }
}
function tfail(what: string): never { throw new DataError(`thickness data: ${what}`) }
const ARRAYS = ['top', 'base', 'tvt'] as const

/** Throws DataError unless the thickness meta has the shape and the identity this build expects. */
export function validateThicknessMeta(d: unknown): asserts d is ThicknessMeta {
  const m = d as ThicknessMeta
  if (!m || typeof m !== 'object') tfail('meta is not an object')
  if (m.version !== 1) tfail(`meta version ${String(m.version)}`)
  if (m.id !== 'hugin_thickness_gross') tfail('meta id')
  if (m.label !== REGISTRY.hugin_thickness_gross.name) tfail('meta label is not the registered TVT label')
  if (m.class !== 'Interpreted') tfail('meta class')
  if (m.frame?.E0 !== FRAME.originE || m.frame?.N0 !== FRAME.originN) tfail('meta frame')
  if (!m.block || (['x0', 'x1', 'z0', 'z1'] as const).some((k) => m.block[k] !== BLOCK[k])) tfail('meta block')
  const l = m.layout
  if (!l || l.endian !== 'little' || l.dtype !== 'uint16' || l.nodata_code !== 0) tfail('layout encoding')
  if (!Number.isInteger(l.rows) || !Number.isInteger(l.cols) || l.rows < 2 || l.cols < 2 || l.rows * l.cols > 4_000_000) tfail('layout size')
  const sv = l.served
  if (!sv || sv.encoding !== 'gzip' || typeof sv.file !== 'string' || typeof sv.sha256 !== 'string' || !Number.isInteger(sv.bytes) || typeof l.sha256 !== 'string') tfail('layout served file')
  if (!Number.isInteger(l.il0) || !Number.isInteger(l.xl0)) tfail('layout origin')
  if (!Array.isArray(l.order) || l.order.join() !== ARRAYS.join()) tfail('layout order')
  if (l.bytes !== 3 * l.rows * l.cols * 2) tfail('layout bytes')
  ARRAYS.forEach((k, i) => {
    const a = l.arrays?.[k]
    if (!a || !fin(a.offset) || !fin(a.scale) || a.scale <= 0 || !fin(a.max_error_m) || a.byte_offset !== i * l.rows * l.cols * 2) tfail(`layout array ${k}`)
  })
  for (const k of ['x', 'z'] as const) if (!Array.isArray(l.node_position?.[k]) || l.node_position[k].length !== 3 || !l.node_position[k].every(fin)) tfail(`node position ${k}`)
}

/** Decodes the three Uint16 arrays (little-endian, code 0 = no node, value = offset + (code - 1) * scale). Nothing is clipped or filled. */
export function decodeThickness(buf: ArrayBuffer, m: ThicknessMeta): ThicknessGrid {
  const { rows, cols, il0, xl0, arrays: A, node_position: np } = m.layout, n = rows * cols
  if (buf.byteLength !== m.layout.bytes) tfail(`${buf.byteLength} bytes, meta says ${m.layout.bytes}`)
  const dv = new DataView(buf)
  const out = {} as Record<(typeof ARRAYS)[number], Float32Array>
  for (const k of ARRAYS) {
    const a = A[k], f = new Float32Array(n)
    for (let i = 0; i < n; i++) { const c = dv.getUint16(a.byte_offset + i * 2, true); f[i] = c === 0 ? NaN : a.offset + (c - 1) * a.scale }
    out[k] = f
  }
  const x = new Float32Array(n), z = new Float32Array(n)
  let nodes = 0, negative = 0, min = Infinity, max = -Infinity
  const tol = ARRAYS.reduce((s, k) => s + A[k].max_error_m, 0) + 0.005 // TVT must equal Base - Top within the three quantisation errors
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, t = out.tvt[i], has = !Number.isNaN(t)
    if (has !== !Number.isNaN(out.top[i]) || has !== !Number.isNaN(out.base[i])) tfail(`node ${r},${c} is present in some arrays and not in others`)
    if (!has) continue
    if (Math.abs(t - (out.base[i] - out.top[i])) > tol) tfail(`node ${r},${c}: TVT is not Base minus Top`)
    nodes++; if (t < 0) negative++; if (t < min) min = t; if (t > max) max = t
    x[i] = np.x[0] + np.x[1] * r + np.x[2] * c; z[i] = np.z[0] + np.z[1] * r + np.z[2] * c
  }
  if (nodes === 0) tfail('no nodes')
  return { rows, cols, il0, xl0, x, z, top: out.top, base: out.base, tvt: out.tvt, nodes, negative, min, max }
}

/** Gunzips with DecompressionStream (not HTTP Content-Encoding, which a static host may or may not apply). */
export async function gunzip(buf: ArrayBuffer, maxBytes: number, fail: (what: string) => never = tfail): Promise<ArrayBuffer> {
  if (typeof DecompressionStream === 'undefined') fail('this browser cannot decompress gzip (DecompressionStream is missing)')
  let out: ArrayBuffer
  try {
    const stream = new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
    const reader = stream.getReader(), parts: Uint8Array[] = []
    let n = 0
    for (;;) {
      const r = await reader.read()
      if (r.done) break
      n += r.value.byteLength
      if (n > maxBytes) { await reader.cancel().catch(() => {}); fail(`decompressed data is longer than the ${maxBytes} bytes the meta states`) }
      parts.push(r.value)
    }
    const u = new Uint8Array(n); let o = 0
    for (const p of parts) { u.set(p, o); o += p.byteLength }
    out = u.buffer
  } catch (e) { if (e instanceof DataError) throw e; fail('the gzip file could not be decompressed') }
  return out
}

export async function loadThickness(opts: LoadOpts = {}): Promise<Labelled<ThicknessGrid>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const [bin, meta] = await Promise.all([fetchExport(man, 'thickness', ms, opts.signal), fetchExport(man, 'thickness_meta', ms, opts.signal)])
  // the manifest hash is the hash of the served .gz (checked by fetchExport); the raw-bytes hash is in the meta
  checkVersion(bin.file, THICKNESS_VERSION, 'thickness')
  const m = parseJson(meta.buf, 'thickness meta')
  validateThicknessMeta(m)
  const sv = m.layout.served
  if (sv.sha256 !== bin.file.sha256 || sv.file !== bin.file.path || sv.bytes !== bin.file.bytes) tfail('meta describes a different file than the manifest names')
  const raw = await gunzip(bin.buf, m.layout.bytes)
  if (raw.byteLength !== m.layout.bytes) tfail(`decompressed to ${raw.byteLength} bytes, meta says ${m.layout.bytes}`)
  if (await sha256Hex(raw) !== m.layout.sha256) tfail('decompressed data does not match the checksum in the meta')
  return labelled('hugin_thickness_gross', decodeThickness(raw, m))
}

// ---- fault traces (G4.5b) ----------------------------------------------------------------------------------------
export interface LabelledFaults { top: Labelled<FaultTrace[]>; base: Labelled<FaultTrace[]>; label: string }
function ffail(what: string): never { throw new DataError(`fault data: ${what}`) }
const inBlock = (p: XYZ) => p[0] >= BLOCK.x0 - 1 && p[0] <= BLOCK.x1 + 1 && p[2] >= BLOCK.z0 - 1 && p[2] <= BLOCK.z1 + 1

function faultTraces(h: unknown, name: string): FaultTrace[] {
  const traces = (h as { traces?: unknown })?.traces
  if (!Array.isArray(traces) || traces.length === 0) ffail(`${name} has no traces`)
  return traces.map((t: Record<string, unknown>, i: number) => {
    if (typeof t.fault !== 'string' || !t.fault || typeof t.method !== 'string' || !t.method) ffail(`${name} trace ${i} name or method`)
    if (t.label !== FAULT_LABEL) ffail(`${name} trace ${i} label`)
    if (!Array.isArray(t.segments) || t.segments.length === 0) ffail(`${name} trace ${i} segments`)
    let points = 0
    for (const s of t.segments as unknown[]) {
      if (!Array.isArray(s) || s.length < 1) ffail(`${name} trace ${i} segment`)
      for (const p of s) {
        if (!(Array.isArray(p) && p.length === 3 && p.every(fin)) || !inBlock(p as XYZ)) ffail(`${name} trace ${i} point`)
        points++
      }
    }
    if (t.points !== points) ffail(`${name} trace ${i} point count`)
    return { fault: t.fault, method: t.method, segments: t.segments as XYZ[][] }
  })
}

/** Throws DataError unless the export is the fault-trace export this build expects; returns the labelled traces. */
export function labelFaults(d: unknown): LabelledFaults {
  const f = d as { version?: number; id?: string; label?: string; frame?: { E0?: number; N0?: number }; horizons?: Record<string, unknown> }
  if (!f || typeof f !== 'object') ffail('not an object')
  if (f.version !== 1) ffail(`version ${String(f.version)}`)
  if (f.id !== 'fault_traces') ffail('id')
  if (f.label !== FAULT_LABEL) ffail('label')
  if (f.frame?.E0 !== FRAME.originE || f.frame?.N0 !== FRAME.originN) ffail('frame')
  return {
    top: labelled('fault_traces_top_hugin', faultTraces(f.horizons?.top_hugin, 'top_hugin')),
    base: labelled('fault_traces_base_hugin', faultTraces(f.horizons?.base_hugin, 'base_hugin')),
    label: f.label,
  }
}

export async function loadFaults(opts: LoadOpts = {}): Promise<LabelledFaults> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const { buf, file } = await fetchExport(man, 'faults', ms, opts.signal)
  checkVersion(file, FAULTS_VERSION, 'faults')
  return labelFaults(parseJson(buf, 'fault data'))
}

// ---- geology context and F-12 burial scenario (G4.5b) ------------------------------------------------------------------
export interface AgeUnit { unit: string; published_age: string; approx_base_ma: number; approx_top_ma: number; note?: string }
export interface Geology {
  ages: { source: string[]; display: string; units: AgeUnit[]; left_out: { unit: string; reason: string }[] }
  plate: { source: string; point: string; display: string; paleolatitude: { age_ma: number; lat_deg_n: number }[] }
  sourceRock: { scope: string; source: string; measure_note: string; well_note: string; units: { unit: string; toc_wt_pct: number; hi: number; summary: string }[] }
  leftOut: { item: string; reason: string }[]
}
export interface LabelledGeology { ages: Labelled<Geology['ages']>; plate: Labelled<Geology['plate']>; sourceRock: Labelled<Geology['sourceRock']>; leftOut: Geology['leftOut'] }
export interface BurialStep { age_ma: number; column: { name: string; top_m: number; base_m: number }[] }
export interface Burial { banner: string; well: string; path_kind: string; method: string; assumptions: string[]; sources: string[]; steps: BurialStep[] }
export type BurialId = 'burial_f12' | 'burial_f4'
export const PLATE_AGES = [0, 66, 100, 150, 165] as const
export const TOP_HUGIN_UNIT = 'Hugin Fm'

function gfail(what: string): never { throw new DataError(`geology data: ${what}`) }
function bfail(what: string): never { throw new DataError(`burial data: ${what}`) }
const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0
const strs = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every(str)

/** Throws DataError unless the export has the shape and fixed texts this build expects; returns the labelled sections. Nothing without a source is accepted. */
export function labelGeology(d: unknown): LabelledGeology {
  const g = d as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!g || typeof g !== 'object') gfail('not an object')
  if (g.id !== 'geology_context') gfail('id')
  if (g.class !== 'interpreted') gfail('class')
  const a = g.ages
  if (!a || !strs(a.source) || !str(a.display) || !Array.isArray(a.units) || a.units.length === 0) gfail('ages')
  for (const u of a.units) {
    if (u.note !== undefined && !str(u.note)) gfail(`age note ${String(u?.unit)}`)
    if (!str(u.unit) || !str(u.published_age) || !fin(u.approx_base_ma) || !fin(u.approx_top_ma) || u.approx_base_ma <= u.approx_top_ma || u.approx_top_ma < 0) gfail(`age row ${String(u?.unit)}`)
  }
  if (!Array.isArray(a.left_out) || a.left_out.length === 0 || !a.left_out.every((l: any) => str(l.unit) && str(l.reason))) gfail('left-out units') // eslint-disable-line @typescript-eslint/no-explicit-any
  const p = g.plate_position
  if (!p || !str(p.source) || !str(p.point) || !str(p.display) || !p.paleolatitude_deg_n) gfail('plate position')
  const lat = PLATE_AGES.map((age) => {
    const v = p.paleolatitude_deg_n[String(age)]
    if (!fin(v) || v < -90 || v > 90) gfail(`paleolatitude at ${age} Ma`)
    return { age_ma: age, lat_deg_n: v as number }
  })
  const r = g.source_rock
  if (!r || r.scope !== SOURCE_ROCK_SCOPE || !str(r.source) || !str(r.measure_note) || !str(r.well_note) || !Array.isArray(r.units) || r.units.length === 0) gfail('source rock')
  for (const u of r.units) if (!str(u.unit) || !fin(u.avg_restored_toc_wt_pct) || !fin(u.hi_mg_hc_per_g_toc) || typeof u.summary !== 'string') gfail(`source-rock row ${String(u?.unit)}`)
  if (!Array.isArray(g.left_out) || g.left_out.length === 0 || !g.left_out.every((l: any) => str(l.item) && str(l.reason))) gfail('left-out list') // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    ages: labelled('geology_ages', { source: a.source, display: a.display, units: a.units as AgeUnit[], left_out: a.left_out }),
    plate: labelled('plate_position', { source: p.source, point: p.point, display: p.display, paleolatitude: lat }),
    sourceRock: labelled('source_rock_regional', {
      scope: r.scope, source: r.source, measure_note: r.measure_note, well_note: r.well_note,
      units: r.units.map((u: any) => ({ unit: u.unit, toc_wt_pct: u.avg_restored_toc_wt_pct, hi: u.hi_mg_hc_per_g_toc, summary: u.summary })), // eslint-disable-line @typescript-eslint/no-explicit-any
    }),
    leftOut: g.left_out,
  }
}

/** Throws DataError unless the export is the burial scenario for the named well this build expects (banner, path kind, ordered steps, contiguous columns). */
export function labelBurial(d: unknown, id: BurialId = 'burial_f12'): Labelled<Burial> {
  const b = d as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!b || typeof b !== 'object') bfail('not an object')
  if (b.id !== id) bfail('id')
  if (b.class !== 'computed' || b.kind !== 'scenario') bfail('class or kind: a burial history must be a computed scenario')
  if (b.banner !== SCENARIO_BANNER) bfail('banner')
  if (!str(b.well) || !str(b.path_kind) || !str(b.method) || !strs(b.assumptions) || !strs(b.sources)) bfail('well, method, assumptions or sources')
  if (!Array.isArray(b.steps) || b.steps.length < 2) bfail('steps')
  let last = -Infinity, hugin = 0
  for (const s of b.steps) {
    if (!fin(s?.age_ma) || s.age_ma <= last || s.age_ma < 0) bfail('step ages must increase from 0')
    last = s.age_ma
    if (!Array.isArray(s.column)) bfail(`column at ${s.age_ma} Ma`)
    let edge = 0
    for (const c of s.column) {
      if (!str(c.name) || !fin(c.top_m) || !fin(c.base_m) || c.base_m < c.top_m) bfail(`layer at ${s.age_ma} Ma`)
      if (Math.abs(c.top_m - edge) > 0.25) bfail(`column at ${s.age_ma} Ma is not contiguous at ${c.name}`)
      edge = c.base_m
      if (c.name === TOP_HUGIN_UNIT) hugin++
    }
  }
  if (b.steps[0].age_ma !== 0) bfail('first step must be the present (0 Ma)')
  if (hugin < 2) bfail('no Top Hugin curve in the steps')
  return labelled(id, { banner: b.banner, well: b.well, path_kind: b.path_kind, method: b.method, assumptions: b.assumptions, sources: b.sources, steps: b.steps as BurialStep[] })
}

/** burial is the F-12 scenario, burialF4 the F-4 scenario (same schema). */
export interface GeologyBundle { geology: LabelledGeology; burial: Labelled<Burial>; burialF4: Labelled<Burial> }
export async function loadGeology(opts: LoadOpts = {}): Promise<GeologyBundle> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const [g, b, b4] = await Promise.all([fetchExport(man, 'geology_context', ms, opts.signal), fetchExport(man, 'burial_f12', ms, opts.signal), fetchExport(man, 'burial_f4', ms, opts.signal)])
  checkVersion(g.file, GEOLOGY_VERSION, 'geology context')
  checkVersion(b.file, BURIAL_VERSION, 'burial history (F-12)')
  checkVersion(b4.file, BURIAL_F4_VERSION, 'burial history (F-4)')
  return {
    geology: labelGeology(parseJson(g.buf, 'geology context')),
    burial: labelBurial(parseJson(b.buf, 'burial history (F-12)'), 'burial_f12'),
    burialF4: labelBurial(parseJson(b4.buf, 'burial history (F-4)'), 'burial_f4'),
  }
}

// ---- well logs (G4.5c) ---------------------------------------------------------------------------------------------------
// data/logs/<well>.meta.<hash16>.json names every array of a wellbore (curves, and the depth of each source file) with its served-.gz and raw hashes.
// There are no trajectory arrays: the position of a sample is interpolated from the scene's F-12 well points (interpolatePath); the meta carries check points to test that against.
// Nothing loads until a panel or layer asks: the meta first, then each curve on demand. The manifest hash of an array is the SHA-256 of the .gz (the
// thickness convention); the raw Float32 bytes are checked against the meta's raw_sha256 after gunzip. NaN is a null sample.
export type LogWell = 'F-12' | 'F-4'
export const LOG_WELLS: readonly LogWell[] = ['F-12', 'F-4']
const LOG_KEY: Record<LogWell, { key: string; version: string; id: string; wellbore: string; wellId: string }> = {
  'F-12': { key: 'logs_f12', version: LOGS_F12_VERSION, id: 'logs_15_9-F-12', wellbore: '15/9-F-12', wellId: '15_9-F-12' },
  'F-4': { key: 'logs_f4', version: LOGS_F4_VERSION, id: 'logs_15_9-F-4', wellbore: '15/9-F-4', wellId: '15_9-F-4' },
}
export interface LogArrayRef { file: string; n: number; gz_bytes: number; gz_sha256: string; raw_bytes: number; raw_sha256: string; dtype: string; encoding: string }
/** A trailing run of identical values in a measured curve that the pipeline took for padding and set to null (it is not in the exported array). */
export interface LogFill { value: number; n_samples: number; from_md_m: number; to_md_m: number; rule: string }
export interface LogCurveMeta {
  id: string; alias: string; source_mnemonic: string; unit: string; class: 'measured' | 'interpreted'; interpreter?: string; file: string
  n: number; null_count: number; valid_count: number; depth_range_m: [number, number]; source_description: string; step_header_m?: number; data: LogArrayRef
  fill_nulled: LogFill | null
}
/** Where the pipeline's path is checked, not the path itself: rows of [md_rkb_m, tvdss_m, scene_x_m, scene_z_m] (check_columns) inside the surveyed MD range. */
export interface LogTrajectoryMeta { status: string; surveyed_md_range_m?: [number, number]; check_points?: [number, number, number, number][]; check_columns?: string[]; note?: string }
export interface LogFileMeta {
  tag: string; kind: string; depth: LogArrayRef; first_nonnull_depth_m: number; last_nonnull_depth_m: number
  trajectory: LogTrajectoryMeta
  datum?: { status?: string; value_m?: number }
  tie?: { status?: string; first?: { pick: string; pick_md_rkb_m: number }; last?: { pick: string; pick_md_rkb_m: number } }
}
export interface WellLogMeta {
  well: LogWell; id: string; wellbore: string; depth: string; attribution: string; licence: string
  curves: LogCurveMeta[]; files: LogFileMeta[]; /** The curves that load first. The size budget of the default load states (VC-11) is not in the meta (it counts the meta's own gzip size): it is in data/logs-checks.json, wellbores[].default_layer.budget. */
  default_layer: { curves: string[]; note?: string }
}
function lfail(what: string): never { throw new DataError(`well log data: ${what}`) }
const CHECK_COLUMNS = ['md_rkb_m', 'tvdss_m', 'scene_x_m', 'scene_z_m']
/** The trajectory block: a status, and where a survey exists the surveyed MD range and check rows of four finite numbers inside it. No array references. */
function trajectoryMeta(t: unknown, tag: string): asserts t is LogTrajectoryMeta {
  const x = t as Record<string, unknown>
  if (!x || typeof x !== 'object' || !str(x.status)) lfail(`trajectory of ${tag}`)
  if (x.check_points === undefined) { if (x.surveyed_md_range_m !== undefined) lfail(`trajectory of ${tag} has a range but no check points`); return } // no survey in the G1 sample
  const r = x.surveyed_md_range_m as number[]
  if (!Array.isArray(r) || r.length !== 2 || !r.every(fin) || !(r[1] > r[0])) lfail(`surveyed range of ${tag}`)
  if (!Array.isArray(x.check_columns) || x.check_columns.join() !== CHECK_COLUMNS.join()) lfail(`check columns of ${tag}`)
  const pts = x.check_points
  if (!Array.isArray(pts) || pts.length === 0) lfail(`check points of ${tag}`)
  for (const row of pts) if (!Array.isArray(row) || row.length !== 4 || !row.every(fin) || row[0] < r[0] || row[0] > r[1]) lfail(`a check point of ${tag}`)
}
function fillMeta(c: Record<string, any>) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const f = c.fill_nulled
  if (f === null) return
  if (!f || typeof f !== 'object' || !fin(f.value) || !Number.isInteger(f.n_samples) || f.n_samples < 1 || !fin(f.from_md_m) || !fin(f.to_md_m) || f.to_md_m < f.from_md_m || !str(f.rule)) lfail(`fill of ${c.id}`)
  if (f.n_samples > c.null_count) lfail(`fill of ${c.id} is larger than its null count`) // the fill is nulled, so it is counted among the nulls
  if (c.class !== 'measured') lfail(`fill of ${c.id}: only measured curves are checked for fill`)
}
const HEX64 = /^[0-9a-f]{64}$/
function arrayRef(a: unknown, what: string): asserts a is LogArrayRef {
  const r = a as LogArrayRef
  if (!r || typeof r !== 'object') lfail(`${what} array reference`)
  if (r.dtype !== 'float32-le' || r.encoding !== 'gzip') lfail(`${what} encoding`)
  if (typeof r.file !== 'string' || !/^logs\/[\w.-]+\.bin\.gz$/.test(r.file)) lfail(`${what} file name`)
  if (typeof r.gz_sha256 !== 'string' || !HEX64.test(r.gz_sha256) || typeof r.raw_sha256 !== 'string' || !HEX64.test(r.raw_sha256)) lfail(`${what} checksums`)
  if (!r.file.includes(r.gz_sha256.slice(0, 16))) lfail(`${what} file name does not carry its content hash`)
  if (!Number.isInteger(r.n) || r.n < 1 || !Number.isInteger(r.raw_bytes) || r.raw_bytes !== 4 * r.n || !Number.isInteger(r.gz_bytes) || r.gz_bytes < 1) lfail(`${what} sizes`)
}
/** Throws DataError unless the meta has the shape this build relies on: class values, a unit on every curve, hashes, sizes, file references. Returns the typed meta. */
export function validateLogMeta(d: unknown, well: LogWell): WellLogMeta {
  const m = d as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  const k = LOG_KEY[well]
  if (!m || typeof m !== 'object') lfail('meta is not an object')
  if (m.schema !== 1) lfail(`meta schema ${String(m.schema)}`)
  if (m.id !== k.id || m.well_id !== k.wellId || m.wellbore !== k.wellbore) lfail('meta is not the one for this well')
  if (!str(m.depth) || !str(m.attribution) || !str(m.licence)) lfail('meta depth, attribution or licence text')
  if (!Array.isArray(m.files) || m.files.length === 0) lfail('meta files')
  const tags = new Set<string>()
  for (const f of m.files) {
    if (!f || !str(f.tag) || tags.has(f.tag)) lfail('meta file tag')
    tags.add(f.tag)
    arrayRef(f.depth, `depth of ${f.tag}`)
    if (!fin(f.first_nonnull_depth_m) || !fin(f.last_nonnull_depth_m) || f.last_nonnull_depth_m < f.first_nonnull_depth_m) lfail(`depth range of ${f.tag}`)
    trajectoryMeta(f.trajectory, f.tag)
  }
  if (!Array.isArray(m.curves) || m.curves.length === 0) lfail('meta curves')
  const ids = new Set<string>()
  for (const c of m.curves) {
    if (!c || !str(c.id) || ids.has(c.id)) lfail('curve id')
    ids.add(c.id)
    if (c.class !== 'measured' && c.class !== 'interpreted') lfail(`class of ${c.id}`)
    if (c.class === 'interpreted' && c.interpreter !== 'Equinor') lfail(`interpreter of ${c.id}`)
    if (!str(c.unit)) lfail(`unit of ${c.id}`) // UNKNOWN is a stated absence, an empty unit is not
    if (!str(c.source_mnemonic) || !str(c.alias)) lfail(`mnemonic of ${c.id}`)
    const f = m.files.find((x: LogFileMeta) => x.tag === c.file)
    if (!f) lfail(`${c.id} names a source file the meta does not list`)
    arrayRef(c.data, c.id)
    if (c.data.n !== f.depth.n || c.n !== c.data.n) lfail(`${c.id} is not as long as its depth`)
    if (!Number.isInteger(c.null_count) || !Number.isInteger(c.valid_count) || c.null_count < 0 || c.null_count + c.valid_count !== c.n) lfail(`null count of ${c.id}`)
    if (!Array.isArray(c.depth_range_m) || c.depth_range_m.length !== 2 || !c.depth_range_m.every(fin) || c.depth_range_m[1] < c.depth_range_m[0]) lfail(`depth range of ${c.id}`)
    fillMeta(c)
  }
  const dl = m.default_layer
  if (!dl || !Array.isArray(dl.curves) || dl.curves.length === 0 || !dl.curves.every((i: string) => ids.has(i))) lfail('default layer')
  return { well, id: m.id, wellbore: m.wellbore, depth: m.depth, attribution: m.attribution, licence: m.licence, curves: m.curves, files: m.files, default_layer: { curves: dl.curves, ...(dl.note ? { note: dl.note } : {}) } }
}

const manifests = new WeakMap<WellLogMeta, Manifest>()
type Cache = { arrays: Map<string, Promise<Float32Array>> }
const caches = new WeakMap<WellLogMeta, Cache>()

export async function loadWellLogMeta(well: LogWell, opts: LoadOpts = {}): Promise<WellLogMeta> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS, k = LOG_KEY[well]
  if (!k) throw new DataError(`well log data: no logs for ${String(well)}`)
  const man = await readManifest(ms, opts.signal)
  const { buf, file } = await fetchExport(man, k.key, ms, opts.signal)
  checkVersion(file, k.version, `well logs ${k.wellbore}`)
  const meta = validateLogMeta(parseJson(buf, `well log meta ${k.wellbore}`), well)
  manifests.set(meta, man); caches.set(meta, { arrays: new Map() })
  return meta
}

/** Fetches, checks (served hash against the manifest and the meta; raw hash after gunzip) and decodes one Float32 LE array. NaN is null. Shared reads are fetched once. */
function loadArray(meta: WellLogMeta, ref: LogArrayRef, opts: LoadOpts): Promise<Float32Array> {
  const cache = caches.get(meta) ?? { arrays: new Map() }; caches.set(meta, cache)
  const hit = cache.arrays.get(ref.file); if (hit) return hit
  const p = (async () => {
    const ms = opts.timeoutMs ?? TIMEOUT_MS
    const man = manifests.get(meta) ?? await readManifest(ms, opts.signal); manifests.set(meta, man)
    const { buf, file } = await fetchExport(man, ref.file, ms, opts.signal)
    if (file.sha256 !== ref.gz_sha256 || file.bytes !== ref.gz_bytes) lfail(`${ref.file}: the manifest describes a different file than the meta`)
    const raw = await gunzip(buf, ref.raw_bytes, lfail)
    if (raw.byteLength !== ref.raw_bytes) lfail(`${ref.file}: decompressed to ${raw.byteLength} bytes, meta says ${ref.raw_bytes}`)
    if (await sha256Hex(raw) !== ref.raw_sha256) lfail(`${ref.file}: decompressed data does not match the checksum in the meta`)
    const dv = new DataView(raw), out = new Float32Array(ref.n)
    for (let i = 0; i < ref.n; i++) out[i] = dv.getFloat32(i * 4, true)
    return out
  })()
  cache.arrays.set(ref.file, p)
  p.catch(() => { if (cache.arrays.get(ref.file) === p) cache.arrays.delete(ref.file) }) // a failed read is tried again next time
  return p
}

/** One curve with its depth: depth (MD RKB, m) and values have the same length; NaN is a null sample. */
export interface LogSeries { well: LogWell; curve: LogCurveMeta; depth: Float32Array; values: Float32Array }
/** The registry entry that gives a curve's class: measured curves and interpreted curves are filed separately, per well. */
export function logRegId(well: LogWell, cls: LogCurveMeta['class']): 'logs_measured_f12' | 'logs_interpreted_f12' | 'logs_interpreted_f4' {
  if (cls === 'measured') { if (well !== 'F-12') lfail('F-4 has no measured curves'); return 'logs_measured_f12' }
  return well === 'F-12' ? 'logs_interpreted_f12' : 'logs_interpreted_f4'
}
export async function loadCurve(meta: WellLogMeta, curveId: string, opts: LoadOpts = {}): Promise<Labelled<LogSeries>> {
  const curve = meta.curves.find((c) => c.id === curveId)
  if (!curve) throw new DataError(`well log data: ${meta.wellbore} has no curve ${curveId}`)
  const file = meta.files.find((f) => f.tag === curve.file)!
  const [values, depth] = await Promise.all([loadArray(meta, curve.data, opts), loadArray(meta, file.depth, opts)])
  return labelled(logRegId(meta.well, curve.class), { well: meta.well, curve, depth, values })
}

/** Everything the 3D GR layer draws: the F-12 GR curve and the path under each of its samples. The path is interpolated from the scene's well points (the same survey
 *  stations as the pipeline, linear in MD), so no trajectory arrays are fetched. NaN is no position (outside the surveyed range) or no value. */
export interface GrPathData { series: Labelled<LogSeries>; input: { depth: Float32Array; gr: Float32Array; tvdss: Float64Array; x: Float64Array; z: Float64Array } }
/** Largest difference (m) allowed between the browser's interpolation and the pipeline's check points: the two differ by 6.3 mm at most. */
export const PATH_CHECK_TOL_M = 0.02
/** Throws unless the well points of the scene reproduce the pipeline's check points of one log file (the scene and the logs must come from the same survey). */
export function checkPathAgainstMeta(points: SceneData['well']['points'], file: LogFileMeta): void {
  const cp = file.trajectory.check_points
  if (!cp?.length) lfail(`${file.tag} has no check points: the path cannot be verified`)
  const p = interpolatePath(points, cp.map((r) => r[0]))
  cp.forEach((r, i) => { if (!(Math.abs(p.tvdss[i] - r[1]) <= PATH_CHECK_TOL_M && Math.abs(p.x[i] - r[2]) <= PATH_CHECK_TOL_M && Math.abs(p.z[i] - r[3]) <= PATH_CHECK_TOL_M)) lfail(`the scene well path does not match the log path check point at ${r[0]} m MD`) })
}
/** `scene`: the scene data the app already holds (its F-12 well points); without it the scene export is loaded here. */
export async function loadGrPath(opts: LoadOpts & { scene?: SceneData } = {}): Promise<GrPathData> {
  const meta = await loadWellLogMeta('F-12', opts)
  const [series, scene] = await Promise.all([loadCurve(meta, 'GR', opts), opts.scene ? Promise.resolve(opts.scene) : loadScene(opts).then((l) => l.data)])
  const file = meta.files.find((f) => f.tag === series.value.curve.file)
  if (!file) lfail('the GR curve names a source file the meta does not list')
  checkPathAgainstMeta(scene.well.points, file)
  const pos = interpolatePath(scene.well.points, series.value.depth)
  return { series, input: { depth: series.value.depth, gr: series.value.values, tvdss: pos.tvdss, x: pos.x, z: pos.z } }
}

// ---- simulation pilot (G4.5d) --------------------------------------------------------------------------------------
// Equinor's Eclipse model output for 15,258 active cells around P-F-12, P-F-14 and I-F-4 (class simulated). The meta names the geometry file and one pressure file per
// report step; every file is checked against the manifest (served .gz hash) and against the meta (length, raw SHA-256). Any mismatch throws: nothing is drawn from a file that failed.
export interface SimStep { seq: number; date: string }
export interface SimSeriesRow { month: string; model_wct?: number | null; model_gor?: number | null; model_bhp_bar?: number | null; meas_wct?: number | null; meas_gor?: number | null; meas_bhp_bar?: number | null }
export interface SimWell { wellbore: string; completion_cells: [number, number, number][] }
export interface SimFileMeta { file: string; raw_bytes: number; raw_sha256: string; gz_bytes: number; cells?: number; layout?: string; report_step?: number; date?: string; unit?: string; min?: number; max?: number }
export interface SimPilotMeta {
  id: 'sim_pilot'; class: 'simulated'; model: 'operator'; banner: string
  grid: { origin: [number, number, number]; dims: [number, number, number]; frame: string; crs: string; active_cells: number }
  property: { name: string; label: string; unit: string }
  steps: SimStep[]
  wells: Record<string, SimWell>
  files: Record<string, SimFileMeta>
  series: { note: string; wells: Record<string, SimSeriesRow[]> }
  source: { case: string; licence: string; producer: string }
}
/** Decoded geometry: corners in scene metres (the grid origin added back; y = -depth, unexaggerated), 8 per cell, Eclipse corner order; ijk are the 1-based indices. */
export interface SimGeometry { cells: number; corners: Float32Array; ijk: Uint8Array }
function sfail(what: string): never { throw new DataError(`simulation data: ${what}`) }
const SIM_KEY = (k: string) => 'sim/' + k
const SIM_FILE_RE = /^[\w.-]+\.bin\.gz$/

/** Throws DataError unless the pilot meta has the shape and the identity this build expects (class simulated, the fixed banner, three report steps with their files). */
export function validateSimMeta(d: unknown): SimPilotMeta {
  const m = d as SimPilotMeta
  if (!m || typeof m !== 'object') sfail('meta is not an object')
  if (m.class !== 'simulated') sfail(`meta class is "${String(m.class)}", not simulated`)
  if (m.model !== 'operator') sfail('meta model is not the operator’s')
  if (m.id !== 'sim_pilot') sfail('meta id')
  if (m.banner !== SIMULATED_BANNER) sfail('meta banner is not the fixed simulation banner')
  const g = m.grid
  if (!g || !Array.isArray(g.origin) || g.origin.length !== 3 || !g.origin.every(fin)) sfail('grid origin')
  if (!Array.isArray(g.dims) || g.dims.length !== 3 || !g.dims.every((v) => Number.isInteger(v) && v > 0 && v < 256)) sfail('grid dims')
  if (!m.property || m.property.unit !== 'bar' || typeof m.property.label !== 'string' || !m.property.label) sfail('property')
  if (!Array.isArray(m.steps) || m.steps.length === 0 || !m.steps.every((x) => Number.isInteger(x.seq) && /^\d{4}-\d{2}-\d{2}$/.test(x.date))) sfail('steps')
  const geo = m.files?.['pilot-geometry']
  if (!geo || !Number.isInteger(geo.cells) || geo.cells! <= 0 || !SIM_FILE_RE.test(geo.file) || !Number.isInteger(geo.raw_bytes) || !/^[0-9a-f]{64}$/.test(geo.raw_sha256)) sfail('geometry file entry')
  if (geo.raw_bytes !== geo.cells! * 99) sfail(`geometry raw size ${geo.raw_bytes} is not 99 bytes for each of ${geo.cells} cells`)
  for (const st of m.steps) {
    const f = m.files[`pilot-pressure-${String(st.seq).padStart(3, '0')}`]
    if (!f || !SIM_FILE_RE.test(f.file) || f.report_step !== st.seq || f.date !== st.date || !fin(f.min) || !fin(f.max) || f.min! > f.max!) sfail(`pressure file entry for report step ${st.seq}`)
    if (f.raw_bytes !== geo.cells! * 4 || !/^[0-9a-f]{64}$/.test(f.raw_sha256)) sfail(`pressure file entry for report step ${st.seq}: size or checksum`)
  }
  const w = m.wells
  if (!w || !Object.keys(w).length || !Object.values(w).every((x) => typeof x.wellbore === 'string' && Array.isArray(x.completion_cells) && x.completion_cells.every((c) => Array.isArray(c) && c.length === 3 && c.every(Number.isInteger)))) sfail('wells')
  if (!m.series || typeof m.series.note !== 'string' || !m.series.wells || !Object.values(m.series.wells).every((r) => Array.isArray(r) && r.every((x) => /^\d{4}-\d{2}$/.test(x.month)))) sfail('series')
  for (const r of Object.values(m.series.wells)) for (const x of r) for (const [k, v] of Object.entries(x)) if (k !== 'month' && v != null && !fin(v)) sfail(`series value ${k} is not a number`)
  if (REGISTRY.sim_pressure_pilot.class !== 'simulated') sfail('registry entry is not simulated')
  return m
}

const simManifests = new WeakMap<SimPilotMeta, Manifest>()
type SimCache = { geometry?: Promise<Labelled<SimGeometry>>; pressure: Map<number, Promise<Labelled<Float32Array>>> }
const simCaches = new WeakMap<SimPilotMeta, SimCache>()
const simCache = (m: SimPilotMeta): SimCache => { let c = simCaches.get(m); if (!c) { c = { pressure: new Map() }; simCaches.set(m, c) } return c }

export async function loadSimPilotMeta(opts: LoadOpts = {}): Promise<SimPilotMeta> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const { buf, file } = await fetchExport(man, 'sim_pilot_meta', ms, opts.signal)
  checkVersion(file, SIM_PILOT_VERSION, 'simulation pilot meta')
  const meta = validateSimMeta(parseJson(buf, 'simulation pilot meta'))
  simManifests.set(meta, man); simCaches.set(meta, { pressure: new Map() })
  return meta
}

/** Fetches one data file named by the meta: served bytes against the manifest and the meta, then gunzip, length and raw SHA-256. */
async function simRaw(meta: SimPilotMeta, key: string, version: string, opts: LoadOpts): Promise<ArrayBuffer> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS, ref = meta.files[key]
  if (!ref) sfail(`the meta has no file entry ${key}`)
  const man = simManifests.get(meta) ?? await readManifest(ms, opts.signal); simManifests.set(meta, man)
  const { buf, file } = await fetchExport(man, SIM_KEY(key), ms, opts.signal)
  checkVersion(file, version, key)
  if (file.path !== ref.file || file.bytes !== ref.gz_bytes) sfail(`${key}: the manifest describes a different file than the meta`)
  const raw = await gunzip(buf, ref.raw_bytes, sfail)
  if (raw.byteLength !== ref.raw_bytes) sfail(`${key}: decompressed to ${raw.byteLength} bytes, meta says ${ref.raw_bytes}`)
  if (await sha256Hex(raw) !== ref.raw_sha256) sfail(`${key}: decompressed data does not match the checksum in the meta`)
  return raw
}

/** Decodes the geometry bytes: Float32 LE corners[m][8][3] minus the grid origin, then Uint8 ijk[m][3]. Exported for tests. */
export function decodeSimGeometry(raw: ArrayBuffer, meta: SimPilotMeta): SimGeometry {
  const n = meta.files['pilot-geometry'].cells!
  if (raw.byteLength !== n * 99) sfail(`geometry has ${raw.byteLength} bytes, ${n} cells need ${n * 99}`)
  const dv = new DataView(raw), corners = new Float32Array(n * 24), o = meta.grid.origin
  for (let i = 0; i < n * 24; i++) {
    const v = dv.getFloat32(i * 4, true)
    if (!Number.isFinite(v)) sfail('a corner is not a finite number')
    corners[i] = v + o[i % 3]
  }
  const ijk = new Uint8Array(raw.slice(n * 96, n * 99)), d = meta.grid.dims
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) if (ijk[i * 3 + a] < 1 || ijk[i * 3 + a] > d[a]) sfail(`cell ${i} has an index outside the grid`)
  return { cells: n, corners, ijk }
}
export async function loadSimGeometry(meta: SimPilotMeta, opts: LoadOpts = {}): Promise<Labelled<SimGeometry>> {
  const c = simCache(meta); if (c.geometry) return c.geometry
  const p = simRaw(meta, 'pilot-geometry', SIM_GEOMETRY_VERSION, opts).then((raw) => labelled('sim_pressure_pilot', decodeSimGeometry(raw, meta)))
  c.geometry = p; p.catch(() => { if (c.geometry === p) c.geometry = undefined })
  return p
}

/** Decodes one pressure file (Float32 LE, one value per geometry cell, bar) and checks it against the range the meta states. Exported for tests. */
export function decodeSimPressure(raw: ArrayBuffer, meta: SimPilotMeta, seq: number): Float32Array {
  const ref = meta.files[`pilot-pressure-${String(seq).padStart(3, '0')}`], n = meta.files['pilot-geometry'].cells!
  if (!ref) sfail(`the meta has no pressure file for report step ${seq}`)
  if (raw.byteLength !== n * 4) sfail(`pressure has ${raw.byteLength} bytes, ${n} cells need ${n * 4}`)
  const dv = new DataView(raw), out = new Float32Array(n)
  let lo = Infinity, hi = -Infinity
  for (let i = 0; i < n; i++) { const v = dv.getFloat32(i * 4, true); if (!Number.isFinite(v)) sfail(`pressure of cell ${i} is not a finite number`); out[i] = v; if (v < lo) lo = v; if (v > hi) hi = v }
  if (Math.abs(lo - ref.min!) > 0.001 || Math.abs(hi - ref.max!) > 0.001) sfail(`report step ${seq}: the values run ${lo} to ${hi} bar, the meta says ${ref.min} to ${ref.max}`)
  return out
}
export async function loadSimPressure(meta: SimPilotMeta, seq: number, opts: LoadOpts = {}): Promise<Labelled<Float32Array>> {
  const version = SIM_PRESSURE_VERSIONS[seq]
  if (!version || !meta.steps.some((s) => s.seq === seq)) sfail(`no pressure file for report step ${seq}`)
  const c = simCache(meta), hit = c.pressure.get(seq); if (hit) return hit
  const p = simRaw(meta, `pilot-pressure-${String(seq).padStart(3, '0')}`, version, opts).then((raw) => labelled('sim_pressure_pilot', decodeSimPressure(raw, meta, seq)))
  c.pressure.set(seq, p); p.catch(() => { if (c.pressure.get(seq) === p) c.pressure.delete(seq) })
  return p
}
