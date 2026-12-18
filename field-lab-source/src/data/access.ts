// Data access (G4.5-0, revised architecture section 3): the only module that fetches data. It reads
// data/manifest.json, fetches the content-hashed export with a timeout, checks its SHA-256 against the
// manifest, validates the shape and returns labelled values. Components never fetch or parse.
import { labelled, type Labelled } from './meta'
import type { Grid, Pick, SceneData } from './scene'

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

export async function loadScene(opts: { timeoutMs?: number; signal?: AbortSignal } = {}): Promise<LabelledScene> {
  const ms = opts.timeoutMs ?? TIMEOUT_MS
  let man: Manifest
  try { man = JSON.parse(new TextDecoder().decode(await fetchBytes(BASE + 'manifest.json', ms, opts.signal))) } catch (e) { if (e instanceof DataError) throw e; throw new DataError('manifest is not valid JSON') }
  const f = man?.files?.scene
  if (!f || typeof f.path !== 'string' || !/^[\w.-]+$/.test(f.path)) throw new DataError('manifest has no valid scene entry')
  const buf = await fetchBytes(BASE + f.path, ms, opts.signal)
  await verify(buf, f)
  let d: unknown
  try { d = JSON.parse(new TextDecoder().decode(buf)) } catch { throw new DataError('scene data is not valid JSON') }
  validateScene(d)
  return labelScene(d)
}
