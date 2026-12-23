// The Volve example data: the files the Field Lab already publishes, read in place through its manifest (ADR-E1).
// Every file is checked against the SHA-256 in the manifest before it is used.
import { tx } from '../core/i18n'
import type { Curve, DataClass, Dataset } from '../core/dataset'
import { nearest } from '../core/dataset'
import { FAMILIES, family } from '../core/families'
export const VOLVE_CREDIT = tx`Contains data from the Volve field dataset, made available by Equinor and the former Volve licence partners under the Equinor Open Data Licence. Adapted by Kerogenix.`
export const VOLVE_WELLS = [
  { id: 'F-12', key: 'logs_f12' }, { id: 'F-14', key: 'logs_f14' }, { id: 'F-11 B', key: 'logs_f11b' }, { id: 'F-15 D', key: 'logs_f15d' },
  { id: 'F-1 C', key: 'logs_f1c' }, { id: 'F-4', key: 'logs_f4' }, { id: 'F-5', key: 'logs_f5' },
] as const
export type VolveWell = (typeof VOLVE_WELLS)[number]['id']
interface Entry { path: string; sha256: string; bytes: number }
interface MetaCurve { id: string; unit: string; class: string; file: string; n: number; interpreter: string | null; data: { file: string } }
interface LogMeta { wellbore: string; curves: MetaCurve[]; files: { tag?: string; id?: string; depth?: { file: string }; [k: string]: unknown }[] }
interface FieldJson { wells: { id: string; name: string; points: [number, number, number, number][]; tops: { name: string; md_rkb_m: number }[] }[]; months: string[]; days: number[]; history: Record<string, Record<string, (number | null)[]>> }
/** The root of the site: the page stands in engineering/ or, translated, in fr/engineering/ and so on. */
const SITE = typeof document === 'undefined' ? 'http://localhost/' : new URL(document.documentElement.getAttribute('data-root') ?? '../', document.baseURI)
export type Get = (path: string) => Promise<ArrayBuffer>
export const browserGet: Get = async (p) => { const r = await fetch(new URL(`field-lab/data/${p}`, SITE), { signal: AbortSignal.timeout(60000), cache: p === 'manifest.json' ? 'no-cache' : 'default' }); if (!r.ok) throw new Error(tx`${p}: the server answered ${r.status}`); return r.arrayBuffer() }
const hex = async (b: ArrayBuffer) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('')
const gunzip = (b: ArrayBuffer) => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()

const describe = (id: string) => { const f = family({ id }); return id === 'KLOGH_NEW' ? tx`Permeability, a second version in the source file` : f ? FAMILIES[f].what : '' }

export class Volve {
  private man?: Promise<Record<string, Entry>>
  constructor(private get: Get = browserGet) {}
  private manifest() { return (this.man ??= this.get('manifest.json').then((b) => (JSON.parse(new TextDecoder().decode(b)) as { files: Record<string, Entry> }).files).catch((e) => { this.man = undefined; throw e })) }
  private async file(key: string): Promise<ArrayBuffer> {
    const e = (await this.manifest())[key]; if (!e) throw new Error(tx`The Field Lab data has no file "${key}".`)
    const b = await this.get(e.path); if ((await hex(b)) !== e.sha256) throw new Error(tx`${e.path}: the checksum does not match the manifest.`)
    return b
  }
  private async json<T>(key: string): Promise<T> { return JSON.parse(new TextDecoder().decode(await this.file(key))) as T }
  private async floats(file: string): Promise<Float32Array> {
    const raw = await gunzip(await this.file(file)), v = new DataView(raw), o = new Float32Array(raw.byteLength / 4)
    for (let i = 0; i < o.length; i++) o[i] = v.getFloat32(4 * i, true)
    return o
  }
  /** Logs of one well on the depth samples of its measured file. Interpreted curves come from another file and are matched by depth, never interpolated. */
  async logs(id: VolveWell): Promise<Dataset> {
    const w = VOLVE_WELLS.find((x) => x.id === id)!, [m, f] = await Promise.all([this.json<LogMeta>(w.key), this.json<FieldJson>('field')])
    const depthOf = async (tag: string) => { const names = Object.keys(await this.manifest()); const stem = m.curves[0].data.file.replace(/^logs\//, '').split(`.${m.curves[0].id}.`)[0]; const k = names.find((n) => n.startsWith(`logs/${stem}.DEPTH-${tag}.`)); if (!k) throw new Error(`no depth for ${tag}`); return this.floats(k) }
    const tags = [...new Set(m.curves.map((c) => c.file))], depths = new Map(await Promise.all(tags.map(async (t) => [t, Float64Array.from(await depthOf(t))] as const)))
    const x = depths.get('input')!
    const want = m.curves.filter((c) => !['BS', 'ROP', 'ROP5_RM', 'BVW', 'CARB_FLAG', 'COAL_FLAG', 'SAND_FLAG'].includes(c.id))
    const curves: Curve[] = await Promise.all(want.map(async (c) => {
      const y = Float64Array.from(await this.floats(c.data.file)), d = depths.get(c.file)!
      return { id: c.id, unit: c.unit === 'UNKNOWN' ? '' : c.unit, desc: describe(c.id), cls: c.class as DataClass, data: c.file === 'input' ? y : nearest(d, y, x, 0.08), ...(c.interpreter ? { method: tx`Interpreted by ${c.interpreter}` } : {}) }
    }))
    const well = f.wells.find((q) => q.id === id)
    return {
      id: `volve-${id}`, name: `Volve ${m.wellbore}`, kind: 'log', indexKind: 'depth', index: { id: 'DEPTH', unit: 'm', desc: tx`Measured depth from the drill floor (RKB)`, cls: 'measured', data: x }, curves,
      source: tx`Kerogenix Field Lab export of the Volve logs`, credit: VOLVE_CREDIT, meta: { WELL: m.wellbore, FLD: 'Volve' },
      notes: [tx`Interpreted curves come from a separate file; each value was matched to the nearest log depth within 8 cm.`],
      tops: [...new Map((well?.tops ?? []).map((t) => [`${t.name}|${t.md_rkb_m}`, { name: t.name, md: t.md_rkb_m }])).values()].sort((a, b) => a.md - b.md),
      ...(well ? { path: well.points.map((p) => [p[3], -p[1]] as [number, number]) } : {}),
    }
  }
  /** Monthly production of one well as average daily rates (month volume / calendar days). */
  async production(id: VolveWell): Promise<Dataset> {
    const f = await this.json<FieldJson>('field'), h = f.history[id], start = `${f.months[0]}-01`, t0 = Date.parse(start) / 864e5
    const t = Float64Array.from(f.months, (m) => Date.parse(`${m}-01`) / 864e5 - t0)
    const make = (key: string, cid: string, unit: string, desc: string, rate: boolean): Curve | undefined => { const v = h[key]; if (!v || v.every((q) => q === null)) return undefined; return { id: cid, unit, desc, cls: 'measured', data: Float64Array.from(v, (q, i) => (q === null ? NaN : rate ? q / f.days[i] : q)) } }
    const curves = [make('oil', 'OIL', 'Sm3/d', tx`Oil, average rate of the month (allocated)`, true), make('water', 'WATER', 'Sm3/d', tx`Water, average rate of the month (allocated)`, true), make('gas', 'GAS', 'Sm3/d', tx`Gas, average rate of the month (allocated)`, true), make('wi', 'WI', 'Sm3/d', tx`Water injected, average rate of the month`, true), make('bhp', 'BHP', 'bar', tx`Down-hole pressure, average of the month`, false), make('whp', 'WHP', 'bar', tx`Wellhead pressure, average of the month`, false), make('on_h', 'ON_H', 'h', tx`Hours on stream in the month`, false)].filter((c): c is Curve => !!c)
    return { id: `volve-prod-${id}`, name: tx`Volve ${id}, monthly production`, kind: 'production', indexKind: 'time', index: { id: 'MONTH', unit: 'days', desc: tx`Days since ${start}`, cls: 'measured', data: t }, start, curves, source: tx`Kerogenix Field Lab export of the Volve production file`, credit: VOLVE_CREDIT, meta: { WELL: id, FLD: 'Volve' }, notes: [tx`A month without a record is missing, not zero.`] }
  }
}
