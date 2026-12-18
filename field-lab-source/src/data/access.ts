// Data access (G4.5-0, revised architecture section 3): the only module that fetches data. It reads
// data/manifest.json, fetches the content-hashed export with a timeout, checks its SHA-256 against the
// manifest, validates the shape and returns labelled values. Components never fetch or parse.
import { FAULT_LABEL, FAULTS_VERSION, labelled, REGISTRY, THICKNESS_VERSION, type Labelled } from './meta'
import { BLOCK, FRAME, type FaultTrace, type Grid, type Pick, type SceneData, type ThicknessGrid, type XYZ } from './scene'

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
    file: string; bytes: number; sha256: string; endian: string; dtype: string; rows: number; cols: number; il0: number; xl0: number; order: string[]; nodata_code: number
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

export async function loadThickness(opts: LoadOpts = {}): Promise<Labelled<ThicknessGrid>> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  const man = await readManifest(ms, opts.signal)
  const [bin, meta] = await Promise.all([fetchExport(man, 'thickness', ms, opts.signal), fetchExport(man, 'thickness_meta', ms, opts.signal)])
  checkVersion(bin.file, THICKNESS_VERSION, 'thickness')
  const m = parseJson(meta.buf, 'thickness meta')
  validateThicknessMeta(m)
  if (m.layout.sha256 !== bin.file.sha256 || m.layout.file !== bin.file.path) tfail('meta describes a different binary than the manifest names')
  return labelled('hugin_thickness_gross', decodeThickness(bin.buf, m))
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
