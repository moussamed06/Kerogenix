// Data access (G4.5-0, revised architecture section 3): the only module that fetches data. It reads
// data/manifest.json, fetches the content-hashed export with a timeout, checks its SHA-256 against the
// manifest, validates the shape and returns labelled values. Components never fetch or parse.
import { CASING_VERSION, COMPLETION_VERSION, FIELD_VERSION, LOCATION_VERSION, BURIAL_F4_VERSION, BURIAL_VERSION, FAULT_LABEL, FAULTS_VERSION, GEOLOGY_VERSION, labelled, LOGS_F11B_VERSION, LOGS_F12_VERSION, LOGS_F14_VERSION, LOGS_F15D_VERSION, LOGS_F1C_VERSION, LOGS_F4_VERSION, LOGS_F5_VERSION, REGISTRY, SCENARIO_BANNER, SIM_MODEL_VERSION, SIM_SERIES_VERSION, SIMULATED_BANNER, SOURCE_ROCK_SCOPE, THICKNESS_VERSION, type Labelled, type PropertyId } from './meta'
import { shoe, topOf, type CasingDoc } from './casing'
import { COMPLETION_BASIS, PART_TEXT, type CompletionDoc } from './completion'
import { QUALIFIERS, WELL_IDS, type FieldDoc, type WellId } from './field'
import { BLOCK, FRAME, interpolatePath, type FaultTrace, type Grid, type Pick, type SceneData, type ThicknessGrid, type XYZ } from './scene'

export interface ManifestFile { path: string; sha256: string; bytes: number }
export interface Manifest { version: number; files: Record<string, ManifestFile> }

export const TIMEOUT_MS = 20000
/** Time allowed for a large file: the usual 20 s, plus the time its bytes take at 20 kB/s (the parts of the whole model load side by side, so each gets a share of the line). */
export const timeoutFor = (bytes: number): number => TIMEOUT_MS + bytes / 20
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

// ---- the seven wells and their history (G5) ------------------------------------------------------------------------------
/* eslint-disable @typescript-eslint/no-explicit-any */
/** Throws DataError unless the export holds the seven wells, a value or a gap for every month, and one fitted scenario. */
export function labelField(d: unknown): Labelled<FieldDoc> {
  const f = d as Record<string, any>, date = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
  const bad = (what: string): never => { throw new DataError(`field data: ${what}`) }
  if (!f || typeof f !== 'object' || f.version !== 1) bad('version')
  if (f.frame?.origin_e !== FRAME.originE || f.frame?.origin_n !== FRAME.originN) bad('frame')
  const n = f.months?.length
  if (!n || !f.months.every((m: unknown) => typeof m === 'string' && /^\d{4}-\d{2}$/.test(m)) || f.days?.length !== n || !f.days.every((v: unknown) => fin(v) && v >= 28 && v <= 31)) bad('months')
  if (!Array.isArray(f.wells) || f.wells.map((w: any) => w?.id).join() !== WELL_IDS.join()) bad('wells')
  for (const w of f.wells) {
    if ((w.role !== 'producer' && w.role !== 'injector') || ![w.entry, w.completed, w.plugged].every(date)) bad(`${w.id} role or dates`)
    if (!Array.isArray(w.points) || w.points.length < 2 || !w.points.every((p: unknown, i: number) => Array.isArray(p) && p.length === 4 && p.every(fin) && (i === 0 || p[3] > w.points[i - 1][3]))) bad(`${w.id} path`)
    if (!Array.isArray(w.picks) || !w.picks.every((p: any) => (p.surface === 'top' || p.surface === 'base') && [p.md_rkb_m, p.x, p.y, p.z].every(fin))) bad(`${w.id} picks`)
    if (!Array.isArray(w.tops) || !w.tops.length || !w.tops.every((t: any) => typeof t.name === 'string' && [t.md_rkb_m, t.tvdss_m].every(fin) && (t.qlf === null || t.qlf in QUALIFIERS))) bad(`${w.id} formation tops`)
    if (!Array.isArray(w.perforations) || !w.perforations.every((p: any) => fin(p.top_md_rkb_m) && (p.base_md_rkb_m === null || p.base_md_rkb_m > p.top_md_rkb_m))) bad(`${w.id} perforations`)
    const h = f.history?.[w.id]
    if (!h || !Object.values(h).every((s) => Array.isArray(s) && s.length === n && s.every((v) => v === null || fin(v)))) bad(`${w.id} history`)
  }
  if (!Array.isArray(f.regulator_by_year) || !f.regulator_by_year.length || !f.regulator_by_year.every((r: any) => [r.year, r.oil_file_sm3, r.oil_regulator_sm3, r.gas_file_sm3, r.gas_regulator_sm3].every(fin))) bad('regulator totals')
  const s = f.scenario
  if (!s || !WELL_IDS.includes(s.well) || ![s.qi_sm3_d, s.di_per_month, s.b, s.rms_ln, s.months_fitted].every(fin) || !Array.isArray(s.months) || s.months.length !== s.rate_sm3_d?.length || !s.rate_sm3_d.every(fin) || !s.months.includes(s.forecast_from)) bad('scenario')
  return labelled('field_wells', f as unknown as FieldDoc)
}
/* eslint-enable @typescript-eslint/no-explicit-any */
export async function loadField(opts: LoadOpts = {}): Promise<Labelled<FieldDoc>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const l = await fetchExport(await readManifest(ms, opts.signal), 'field', ms, opts.signal)
  checkVersion(l.file, FIELD_VERSION, 'wells and history')
  return labelField(parseJson(l.buf, 'wells and history'))
}

// ---- casing (M2b) --------------------------------------------------------------------------------------------------------
/** Throws DataError unless the export holds the seven wells, each with strings that get narrower and deeper as this build expects. */
export function validateCasing(d: unknown): asserts d is CasingDoc {
  const c = d as CasingDoc, bad = (t: string): never => { throw new DataError(`casing data: ${t}`) }, basis = ['logged', 'reported', 'theoretical']
  if (!c || c.version !== 1 || !basis.every((b) => typeof c.basis?.[b as keyof CasingDoc['basis']] === 'string')) bad('header')
  if (!Array.isArray(c.wells) || c.wells.map((w) => w.id).join() !== WELL_IDS.join()) bad('wells')
  for (const w of c.wells) {
    if (!Array.isArray(w.strings) || w.strings.length < 4) bad(`${w.id} strings`)
    for (const s of w.strings) {
      const g = s.segments, at = `${w.id} ${s.name}`
      if (!['conductor', 'casing', 'liner', 'tie-back'].includes(s.kind) || typeof s.name !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date) || !['pipe list', 'report text'].includes(s.source)) bad(at)
      if (!Array.isArray(g) || !g.length || !g.every((x, i) => [x.od_in, x.top, x.base].every(fin) && x.base > x.top && (!i || (x.od_in < g[i - 1].od_in && x.top >= g[i - 1].base)))) bad(`${at} segments`)
      if (s.kind !== 'tie-back' && (!fin(s.hole_in) || s.hole_in <= g[g.length - 1].od_in || !fin(s.hole_base) || s.hole_base < shoe(s))) bad(`${at} hole`)
      if (s.cement && (!fin(s.cement.top) || s.cement.top >= shoe(s) || !basis.includes(s.cement.basis) || !s.cement.document)) bad(`${at} cement`)
      if (topOf(s) < 100) bad(`${at} top`)
    }
  }
}
export async function loadCasing(opts: LoadOpts = {}): Promise<Labelled<CasingDoc>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const l = await fetchExport(await readManifest(ms, opts.signal), 'casing', ms, opts.signal)
  checkVersion(l.file, CASING_VERSION, 'casing data')
  const d = parseJson(l.buf, 'casing data'); validateCasing(d)
  return labelled('casing_strings', d)
}

// ---- completion (M2c) ----------------------------------------------------------------------------------------------------
/** Throws DataError unless the export holds the seven wells, each with its tubing, a safety valve, a packer and dated perforations below the tubing. */
export function validateCompletion(d: unknown): asserts d is CompletionDoc {
  const c = d as CompletionDoc, bad = (t: string): never => { throw new DataError(`completion data: ${t}`) }, date = /^\d{4}-\d{2}-\d{2}$/
  if (!c || c.version !== 1 || !COMPLETION_BASIS.every((b) => typeof c.basis?.[b] === 'string')) bad('header')
  if (!Array.isArray(c.wells) || c.wells.map((w) => w.id).join() !== WELL_IDS.join()) bad('wells')
  for (const w of c.wells) {
    const t = w.tubing, sourced = (s: { basis: string; document?: string; report?: string }) => (COMPLETION_BASIS as readonly string[]).includes(s.basis) && !!(s.document || s.report)
    if (!t || !fin(t.od_in) || !fin(t.end) || !date.test(t.landed) || !sourced(t)) bad(`${w.id} tubing`)
    if (!Array.isArray(w.parts) || !['valve', 'packer'].every((k) => w.parts.some((p) => p.kind === k))) bad(`${w.id} parts`)
    if (!w.parts.every((p, i) => p.kind in PART_TEXT && fin(p.top) && fin(p.base) && p.base >= p.top && p.base <= t.end && (!i || p.top >= w.parts[i - 1].top) && sourced(p))) bad(`${w.id} parts`)
    if (!Array.isArray(w.shots) || !w.shots.length || !w.shots.every((s, i) => fin(s.top) && fin(s.base) && s.base > s.top && s.top > t.end && (!i || s.top >= w.shots[i - 1].top) && date.test(s.date) && s.date >= t.landed && !!s.report && Array.isArray(s.records) && s.records.length > 0)) bad(`${w.id} perforations`)
    if (!Array.isArray(w.barriers) || !w.barriers.every((b) => ['plug', 'straddle'].includes(b.kind) && fin(b.top) && fin(b.base) && b.base >= b.top && b.top > t.end && date.test(b.date))) bad(`${w.id} plugs`)
    if (!Array.isArray(w.notes)) bad(`${w.id} notes`)
  }
}
export async function loadCompletion(opts: LoadOpts = {}): Promise<Labelled<CompletionDoc>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const l = await fetchExport(await readManifest(ms, opts.signal), 'completion', ms, opts.signal)
  checkVersion(l.file, COMPLETION_VERSION, 'completion data')
  const d = parseJson(l.buf, 'completion data'); validateCompletion(d)
  return labelled('completion_parts', d)
}

// ---- location map (G4.5e) ------------------------------------------------------------------------------------------------
type XY = [number, number]
interface Coord { e: number; n: number; lon: number; lat: number }
interface CoastPoint { km: number; lon: number; lat: number; map: XY }
export interface LocationMap {
  window_km: [number, number, number, number]
  /** Rings of land, km in WGS 84 / UTM 31N. */
  land: XY[][]
  template: Coord & { map: XY }
  block: { corners: (Coord & { id: string })[] }
  /** Rings in the scene frame: metres east (x) and south (z) of the template. */
  field: { name: string; status: string; updated: string; page: string; rings: XY[][] }
  coast: { norway: CoastPoint; united_kingdom: CoastPoint }
  check: { transform: string; wellheads: number; max_offset_m: number }
}

/** Throws DataError unless the export is the location map this build expects, around the same origin and block as the scene. */
export function labelLocation(d: unknown): Labelled<LocationMap> {
  const m = d as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  const bad = (what: string): never => { throw new DataError(`location data: ${what}`) }
  const xy = (p: unknown): p is XY => Array.isArray(p) && p.length === 2 && p.every(fin)
  const rings = (r: unknown) => Array.isArray(r) && r.length > 0 && r.every((q) => Array.isArray(q) && q.length >= 3 && q.every(xy))
  const coord = (c: any) => c && [c.e, c.n, c.lon, c.lat].every(fin) && Math.abs(c.lat) <= 90 && Math.abs(c.lon) <= 180 // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!m || typeof m !== 'object' || m.version !== 1) bad('version')
  if (!Array.isArray(m.window_km) || m.window_km.length !== 4 || !m.window_km.every(fin) || !rings(m.land)) bad('coastline')
  if (!coord(m.template) || !xy(m.template.map) || m.template.e !== FRAME.originE || m.template.n !== FRAME.originN) bad('template position')
  const c = m.block?.corners
  if (!Array.isArray(c) || c.length !== 4 || !c.every((q) => coord(q) && str(q.id))) bad('block corners')
  for (const k of ['x0', 'x1', 'z0', 'z1'] as const) if (m.block[k] !== BLOCK[k]) bad('block differs from the scene')
  if (!str(m.field?.name) || !str(m.field.updated) || !str(m.field.page) || !rings(m.field.rings)) bad('field outline')
  for (const k of ['norway', 'united_kingdom']) if (!fin(m.coast?.[k]?.km) || m.coast[k].km <= 0 || !xy(m.coast[k].map)) bad(`distance to ${k}`)
  if (!str(m.check?.transform) || !fin(m.check.wellheads) || !fin(m.check.max_offset_m)) bad('check')
  return labelled('location_positions', m as unknown as LocationMap)
}
export async function loadLocation(opts: LoadOpts = {}): Promise<Labelled<LocationMap>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const l = await fetchExport(await readManifest(ms, opts.signal), 'location', ms, opts.signal)
  checkVersion(l.file, LOCATION_VERSION, 'location map')
  return labelLocation(parseJson(l.buf, 'location map'))
}

// ---- well logs (G4.5c) ---------------------------------------------------------------------------------------------------
// data/logs/<well>.meta.<hash16>.json names every array of a wellbore (curves, and the depth of each source file) with its served-.gz and raw hashes.
// There are no trajectory arrays: the position of a sample is interpolated from the scene's F-12 well points (interpolatePath); the meta carries check points to test that against.
// Nothing loads until a panel or layer asks: the meta first, then each curve on demand. The manifest hash of an array is the SHA-256 of the .gz (the
// thickness convention); the raw Float32 bytes are checked against the meta's raw_sha256 after gunzip. NaN is a null sample.
export type LogWell = WellId
export const LOG_WELLS: readonly LogWell[] = WELL_IDS
const LOG_KEY: Record<LogWell, { key: string; version: string; id: string; wellbore: string; wellId: string }> = {
  'F-12': { key: 'logs_f12', version: LOGS_F12_VERSION, id: 'logs_15_9-F-12', wellbore: '15/9-F-12', wellId: '15_9-F-12' },
  'F-4': { key: 'logs_f4', version: LOGS_F4_VERSION, id: 'logs_15_9-F-4', wellbore: '15/9-F-4', wellId: '15_9-F-4' },
  'F-14': { key: 'logs_f14', version: LOGS_F14_VERSION, id: 'logs_15_9-F-14', wellbore: '15/9-F-14', wellId: '15_9-F-14' },
  'F-11 B': { key: 'logs_f11b', version: LOGS_F11B_VERSION, id: 'logs_15_9-F-11_B', wellbore: '15/9-F-11 B', wellId: '15_9-F-11_B' },
  'F-15 D': { key: 'logs_f15d', version: LOGS_F15D_VERSION, id: 'logs_15_9-F-15_D', wellbore: '15/9-F-15 D', wellId: '15_9-F-15_D' },
  'F-1 C': { key: 'logs_f1c', version: LOGS_F1C_VERSION, id: 'logs_15_9-F-1_C', wellbore: '15/9-F-1 C', wellId: '15_9-F-1_C' },
  'F-5': { key: 'logs_f5', version: LOGS_F5_VERSION, id: 'logs_15_9-F-5', wellbore: '15/9-F-5', wellId: '15_9-F-5' },
}
export interface LogArrayRef { file: string; n: number; gz_bytes: number; gz_sha256: string; raw_bytes: number; raw_sha256: string; dtype: string; encoding: string }
/** A trailing run of identical values in a measured curve that the pipeline took for padding and set to null (it is not in the exported array). */
export interface LogFill { value: number; n_samples: number; from_md_m: number; to_md_m: number; rule: string }
export interface LogCurveMeta {
  id: string; alias: string; source_mnemonic: string; unit: string; class: 'measured' | 'interpreted'; interpreter?: string; file: string
  n: number; null_count: number; valid_count: number; depth_range_m: [number, number]; source_description: string; step_header_m?: number; data: LogArrayRef
  /** Padding the pipeline set to null: one tail (LAS files), or a list of runs (DLIS files, M2d). */
  fill_nulled: LogFill | LogFill[] | null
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
  if (Array.isArray(f)) {
    if (f.length === 0) lfail(`fill of ${c.id}: an empty list`)
    for (const x of f) fillRun(x, c)
    if (f.reduce((a, x) => a + x.n_samples, 0) > c.null_count) lfail(`fill of ${c.id} is larger than its null count`)
    return
  }
  fillRun(f, c)
  if (c.class !== 'measured') lfail(`fill of ${c.id}: in a LAS file only measured curves are checked for fill`)
}
function fillRun(f: Record<string, any>, c: Record<string, any>) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!f || typeof f !== 'object' || !fin(f.value) || !Number.isInteger(f.n_samples) || f.n_samples < 1 || !fin(f.from_md_m) || !fin(f.to_md_m) || f.to_md_m < f.from_md_m || !str(f.rule)) lfail(`fill of ${c.id}`)
  if (f.n_samples > c.null_count) lfail(`fill of ${c.id} is larger than its null count`) // the fill is nulled, so it is counted among the nulls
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
export function logRegId(well: LogWell, cls: LogCurveMeta['class']): PropertyId {
  const id = `logs_${cls}_${LOG_KEY[well].key.replace('logs_', '')}`
  if (!(id in REGISTRY)) lfail(`${well} has no ${cls} curves`)
  return id as PropertyId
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

// ---- simulation model (G4.5d) --------------------------------------------------------------------------------------
// Equinor's Eclipse model output for every active cell (class simulated). The meta (pinned by SIM_MODEL_VERSION) names, with SHA-256 and size, every geometry file and one file per
// property, report step and part. Parts: 0 the cells around F-12, F-14 and F-4, 1 the rest of the scene block, 2 the rest of the model. A scope n is parts 0 to n, in that order.
// Any mismatch throws: nothing is drawn from a file that failed.
export interface SimStep { seq: number; date: string }
export interface SimWell { wellbore: string; completion_cells: [number, number, number][] }
export const SIM_PROPS = ['PRESSURE', 'SWAT', 'SGAS'] as const
export type SimProp = (typeof SIM_PROPS)[number]
export const SIM_REG = { PRESSURE: 'sim_pressure', SWAT: 'sim_swat', SGAS: 'sim_sgas' } as const satisfies Record<SimProp, PropertyId>
interface SimFile { sha256: string; gz_bytes: number }
export interface SimPart { id: string; scope: string; cells: number; geometry: (SimFile & { stem: string; cells: number })[] }
interface SimSource { case: string; licence: string; producer: string }
export interface SimMeta {
  id: 'sim_model'; class: 'simulated'; model: 'operator'; banner: string
  grid: { origin: [number, number, number]; dims: [number, number, number]; frame: string; crs: string; active_cells: number }
  steps: SimStep[]
  parts: SimPart[]
  /** steps[i][p]: the file of report step i and part p. */
  properties: Record<SimProp, { label: string; unit: string; stem: string; steps: (SimFile & { min: number; max: number })[][] }>
  wells: Record<string, SimWell>
  source: SimSource
}
export interface SimSeriesRow { month: string; model_wct?: number | null; model_gor?: number | null; model_bhp_bar?: number | null; meas_wct?: number | null; meas_gor?: number | null; meas_bhp_bar?: number | null }
export interface SimSeriesDoc { id: 'sim_series'; class: 'simulated'; model: 'operator'; banner: string; note: string; source: SimSource; wells: Record<string, { wellbore: string; ref_depth_m: number | null; rows: SimSeriesRow[] }> }
/** Decoded geometry: corners in scene metres (the grid origin added back; y = -depth, unexaggerated), 8 per cell, Eclipse corner order; ijk are the 1-based indices. */
export interface SimGeometry { cells: number; corners: Float32Array; ijk: Uint8Array }
function sfail(what: string): never { throw new DataError(`simulation data: ${what}`) }
const isSimFile = (f: SimFile | undefined): f is SimFile => !!f && /^[0-9a-f]{64}$/.test(f.sha256) && Number.isInteger(f.gz_bytes) && f.gz_bytes > 0

function checkSimHead(m: { class: string; model: string; banner: string } | null, what: string): void {
  if (!m || typeof m !== 'object') sfail(`${what} is not an object`)
  if (m.class !== 'simulated') sfail(`${what} class is "${String(m.class)}", not simulated`)
  if (m.model !== 'operator') sfail(`${what} model is not the operator’s`)
  if (m.banner !== SIMULATED_BANNER) sfail(`${what} banner is not the fixed simulation banner`)
}
/** Throws DataError unless the model meta has the shape and the identity this build expects. */
export function validateSimMeta(d: unknown): SimMeta {
  const m = d as SimMeta
  checkSimHead(m, 'meta')
  if (m.id !== 'sim_model') sfail('meta id')
  const g = m.grid
  if (!g || !Array.isArray(g.origin) || g.origin.length !== 3 || !g.origin.every(fin)) sfail('grid origin')
  if (!Array.isArray(g.dims) || g.dims.length !== 3 || !g.dims.every((v) => Number.isInteger(v) && v > 0 && v < 256)) sfail('grid dims')
  if (!Array.isArray(m.steps) || !m.steps.length || !m.steps.every((x, i) => Number.isInteger(x.seq) && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && (!i || x.seq > m.steps[i - 1].seq))) sfail('steps')
  if (!Array.isArray(m.parts) || m.parts.length !== 3) sfail('parts')
  for (const p of m.parts) {
    if (typeof p.scope !== 'string' || !Array.isArray(p.geometry) || !p.geometry.length || !p.geometry.every((f) => isSimFile(f) && /^[\w-]+$/.test(f.stem) && Number.isInteger(f.cells) && f.cells > 0)) sfail(`part ${p.id}: geometry entries`)
    if (p.geometry.reduce((n, f) => n + f.cells, 0) !== p.cells) sfail(`part ${p.id}: the geometry files do not hold its ${p.cells} cells`)
  }
  if (m.parts.reduce((n, p) => n + p.cells, 0) !== g.active_cells) sfail('the parts do not add up to the active cells')
  for (const id of SIM_PROPS) {
    const p = m.properties?.[id]
    if (!p || !p.label || !p.unit || !/^\w+$/.test(p.stem) || !Array.isArray(p.steps) || p.steps.length !== m.steps.length) sfail(`property ${id}`)
    if (p.unit !== REGISTRY[SIM_REG[id]].units) sfail(`property ${id}: unit ${p.unit} is not the registry’s`)
    p.steps.forEach((r, i) => { if (!Array.isArray(r) || r.length !== m.parts.length || !r.every((f) => isSimFile(f) && fin(f.min) && fin(f.max) && f.min <= f.max)) sfail(`property ${id}: file entries of report step ${m.steps[i].seq}`) })
  }
  const w = m.wells
  if (!w || !Object.keys(w).length || !Object.values(w).every((x) => typeof x.wellbore === 'string' && Array.isArray(x.completion_cells) && x.completion_cells.every((c) => Array.isArray(c) && c.length === 3 && c.every(Number.isInteger)))) sfail('wells')
  return m
}
export function validateSimSeries(d: unknown): SimSeriesDoc {
  const m = d as SimSeriesDoc
  checkSimHead(m, 'series')
  if (m.id !== 'sim_series' || typeof m.note !== 'string') sfail('series id')
  if (!m.wells || !Object.keys(m.wells).length || !Object.values(m.wells).every((w) => typeof w.wellbore === 'string' && Array.isArray(w.rows) && w.rows.every((x) => /^\d{4}-\d{2}$/.test(x.month)))) sfail('series')
  for (const w of Object.values(m.wells)) for (const x of w.rows) for (const [k, v] of Object.entries(x)) if (k !== 'month' && v != null && !fin(v)) sfail(`series value ${k} is not a number`)
  return m
}

export async function loadSimMeta(opts: LoadOpts = {}): Promise<SimMeta> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const { buf, file } = await fetchExport(await readManifest(ms, opts.signal), 'sim_model_meta', ms, opts.signal)
  checkVersion(file, SIM_MODEL_VERSION, 'simulation model meta')
  return validateSimMeta(parseJson(buf, 'simulation model meta'))
}
export async function loadSimSeries(opts: LoadOpts = {}): Promise<SimSeriesDoc> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const { buf, file } = await fetchExport(await readManifest(ms, opts.signal), 'sim_series', ms, opts.signal)
  checkVersion(file, SIM_SERIES_VERSION, 'simulation series')
  return validateSimSeries(parseJson(buf, 'simulation series'))
}

/** Fetches one file named by the meta: served bytes against the size and SHA-256 in the meta, then gunzip to exactly the expected length. */
async function simRaw(stem: string, f: SimFile, rawBytes: number, opts: LoadOpts): Promise<ArrayBuffer> {
  const path = `${stem}.${f.sha256.slice(0, 16)}.bin.gz`
  const buf = await fetchBytes(BASE + path, opts.timeoutMs ?? timeoutFor(f.gz_bytes), opts.signal)
  await verify(buf, { path, sha256: f.sha256, bytes: f.gz_bytes })
  const raw = await gunzip(buf, rawBytes, sfail)
  if (raw.byteLength !== rawBytes) sfail(`${stem}: decompressed to ${raw.byteLength} bytes, expected ${rawBytes}`)
  return raw
}
/** Decodes geometry bytes: Float32 LE corners[m][8][3] minus the grid origin, then Uint8 ijk[m][3]. Exported for tests. */
export function decodeSimGeometry(raw: ArrayBuffer, n: number, grid: SimMeta['grid']): SimGeometry {
  if (raw.byteLength !== n * 99) sfail(`geometry has ${raw.byteLength} bytes, ${n} cells need ${n * 99}`)
  const dv = new DataView(raw), corners = new Float32Array(n * 24), o = grid.origin
  for (let i = 0; i < n * 24; i++) {
    const v = dv.getFloat32(i * 4, true)
    if (!Number.isFinite(v)) sfail('a corner is not a finite number')
    corners[i] = v + o[i % 3]
  }
  const ijk = new Uint8Array(raw.slice(n * 96, n * 99)), d = grid.dims
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) if (ijk[i * 3 + a] < 1 || ijk[i * 3 + a] > d[a]) sfail(`cell ${i} has an index outside the grid`)
  return { cells: n, corners, ijk }
}
/** Decodes property bytes (Float32 LE, one value per cell) and checks them against the range the meta states. Exported for tests. */
export function decodeSimValues(raw: ArrayBuffer, n: number, f: { min: number; max: number }): Float32Array {
  if (raw.byteLength !== n * 4) sfail(`property has ${raw.byteLength} bytes, ${n} cells need ${n * 4}`)
  const dv = new DataView(raw), out = new Float32Array(n)
  let lo = Infinity, hi = -Infinity
  for (let i = 0; i < n; i++) { const v = dv.getFloat32(i * 4, true); if (!Number.isFinite(v)) sfail(`the value of cell ${i} is not a finite number`); out[i] = v; if (v < lo) lo = v; if (v > hi) hi = v }
  if (Math.abs(lo - f.min) > 0.001 || Math.abs(hi - f.max) > 0.001) sfail(`the values run ${lo} to ${hi}, the meta says ${f.min} to ${f.max}`)
  return out
}

/** Property files kept in memory (one per property, report step and part); the least recently used is dropped first. */
export const SIM_VALUES_KEPT = 60
type SimCache = { parts: Map<number, Promise<SimGeometry>>; scopes: Map<number, Promise<Labelled<SimGeometry>>>; values: Map<string, Promise<Float32Array>> }
const simCaches = new WeakMap<SimMeta, SimCache>()
const simCache = (m: SimMeta): SimCache => { let c = simCaches.get(m); if (!c) { c = { parts: new Map(), scopes: new Map(), values: new Map() }; simCaches.set(m, c) } return c }
/** Returns the cached promise, or makes and keeps one; a promise that fails is dropped, so the next call tries again. */
function keep<K, T>(map: Map<K, Promise<T>>, k: K, make: () => Promise<T>, max = Infinity): Promise<T> {
  let p = map.get(k)
  if (p) { map.delete(k); map.set(k, p); return p }
  p = make(); map.set(k, p)
  p.catch(() => { if (map.get(k) === p) map.delete(k) })
  if (map.size > max) map.delete(map.keys().next().value as K)
  return p
}
function joinGeometry(g: SimGeometry[]): SimGeometry {
  if (g.length === 1) return g[0]
  const cells = g.reduce((n, x) => n + x.cells, 0), corners = new Float32Array(cells * 24), ijk = new Uint8Array(cells * 3)
  let at = 0
  for (const x of g) { corners.set(x.corners, at * 24); ijk.set(x.ijk, at * 3); at += x.cells }
  return { cells, corners, ijk }
}
const scopeParts = (meta: SimMeta, scope: number): number[] => { if (!meta.parts[scope]) sfail(`no scope ${scope}`); return meta.parts.slice(0, scope + 1).map((_, i) => i) }
// The files are shared through the cache, so a caller that goes away must not cancel them: opts.signal is not passed to the shared fetches.
/** Geometry of parts 0 to `scope`. */
export async function loadSimGeometry(meta: SimMeta, scope: number, opts: LoadOpts = {}): Promise<Labelled<SimGeometry>> {
  const c = simCache(meta), parts = scopeParts(meta, scope), o = { timeoutMs: opts.timeoutMs }
  const part = (i: number) => keep(c.parts, i, async () =>
    joinGeometry(await Promise.all(meta.parts[i].geometry.map(async (f) => decodeSimGeometry(await simRaw(f.stem, f, f.cells * 99, o), f.cells, meta.grid)))))
  return keep(c.scopes, scope, async () => labelled('sim_grid', joinGeometry(await Promise.all(parts.map(part)))), 1) // one joined scope is kept; the parts stay
}
/** Values of one property at one report step for the cells of loadSimGeometry(meta, scope), in the same order. */
export async function loadSimValues(meta: SimMeta, prop: SimProp, seq: number, scope: number, opts: LoadOpts = {}): Promise<Labelled<Float32Array>> {
  const c = simCache(meta), parts = scopeParts(meta, scope), P = meta.properties[prop], s = meta.steps.findIndex((x) => x.seq === seq)
  if (s < 0) sfail(`no ${prop} file for report step ${seq}`)
  const v = await Promise.all(parts.map((i) => keep(c.values, `${prop}-${i}-${seq}`, async () => {
    const f = P.steps[s][i], n = meta.parts[i].cells
    return decodeSimValues(await simRaw(`${P.stem}-${meta.parts[i].id}-${String(seq).padStart(3, '0')}`, f, n * 4, { timeoutMs: opts.timeoutMs }), n, f)
  }, SIM_VALUES_KEPT)))
  const out = new Float32Array(v.reduce((n, x) => n + x.length, 0)); let at = 0
  for (const x of v) { out.set(x, at); at += x.length }
  return labelled(SIM_REG[prop], out)
}
/** Bytes fetched for the geometry of a scope, for the scope selector. */
export const simScopeBytes = (meta: SimMeta, scope: number): number => scopeParts(meta, scope).reduce((n, i) => n + meta.parts[i].geometry.reduce((k, f) => k + f.gz_bytes, 0), 0)
export const simScopeCells = (meta: SimMeta, scope: number): number => scopeParts(meta, scope).reduce((n, i) => n + meta.parts[i].cells, 0)
