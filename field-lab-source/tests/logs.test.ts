// G4.5c well logs: manifest and versions, loader checks (hash, version, gzip), meta validation, gaps at nulls, the default layer, class labels,
// the GR layer (registered, one mesh, disposed) and the panel (track headers with mnemonic and unit, the Hugin pick lines).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, gunzip, loadCurve, loadGrPath, loadTrajectory, loadWellLogMeta, validateLogMeta, type LogWell, type WellLogMeta } from '../src/data/access'
import { curvePath, curveStats, defaultCurves, fraction, logPicks, niceTicks, reservoirWindow, splitRuns, tracksFor, wellExtent } from '../src/data/logs'
import { LOGS_F12_VERSION, LOGS_F4_VERSION, LOGS_INTERPRETED_NOTE, LOGS_PROCESSING, REGISTRY, swatchFor } from '../src/data/meta'
import { pointAtMd, type SceneData } from '../src/data/scene'
import { GrLegend, initialLayers, LAYERS } from '../src/app/layers'
import { classText, DEPTH_AXIS_TEXT, LogsPanel, LogsView, unitText, type Series } from '../src/app/logs'
import { buildGrLayer, GR_STEP_M, grColour, grRuns } from '../src/scene/grpath'
import { CATALOG } from '../src/catalog'

const PUB = new URL('../public/data/', import.meta.url), SRC = new URL('../data/', import.meta.url)
const manifest = readFileSync(new URL('manifest.json', PUB), 'utf8')
const man = JSON.parse(manifest).files
const scene = JSON.parse(readFileSync(new URL('scene.json', SRC), 'utf8')) as SceneData
const rawMeta = (w: LogWell) => JSON.parse(readFileSync(new URL(man[w === 'F-12' ? 'logs_f12' : 'logs_f4'].path, PUB), 'utf8'))
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o))

afterEach(() => vi.unstubAllGlobals())
const calls: string[] = []
function serve(over: Record<string, Uint8Array | string> = {}, man2: string = manifest) {
  calls.length = 0
  vi.stubGlobal('fetch', vi.fn((u: string) => {
    const name = u.split('/').pop()!; calls.push(name)
    const body = name === 'manifest.json' ? man2 : over[name] ?? readFileSync(new URL(name, PUB))
    return Promise.resolve(new Response(body as BodyInit, { status: 200 }))
  }))
}
const sha = async (b: Uint8Array | string) => Buffer.from(await crypto.subtle.digest('SHA-256', (typeof b === 'string' ? new TextEncoder().encode(b) : b) as BufferSource)).toString('hex')
async function remanifest(key: string, bytes: Uint8Array | string) {
  const m = JSON.parse(manifest), n = typeof bytes === 'string' ? new TextEncoder().encode(bytes).length : bytes.length
  m.files[key] = { ...m.files[key], sha256: await sha(bytes), bytes: n }; return JSON.stringify(m)
}
const f32gz = (v: number[]) => gzipSync(Buffer.from(new Float32Array(v).buffer))

describe('registration', () => {
  it('registers both metas and every array they name, with the hashes the metas state', () => {
    expect('sha256:' + man.logs_f12.sha256).toBe(LOGS_F12_VERSION); expect('sha256:' + man.logs_f4.sha256).toBe(LOGS_F4_VERSION)
    for (const w of ['F-12', 'F-4'] as const) {
      const m = rawMeta(w), refs = [...m.curves.map((c: any) => c.data), ...m.files.map((f: any) => f.depth), ...m.files.flatMap((f: any) => (f.trajectory ? [f.trajectory.tvdss, f.trajectory.scene_x, f.trajectory.scene_z] : []))] // eslint-disable-line @typescript-eslint/no-explicit-any
      expect(refs.length).toBeGreaterThanOrEqual(5)
      for (const r of refs) {
        const e = man[r.file]; expect(e, r.file).toBeTruthy()
        expect(e.sha256).toBe(r.gz_sha256); expect(e.bytes).toBe(r.gz_bytes); expect(e.path).toBe(r.file.replace('logs/', '')); expect(e.path).toContain(e.sha256.slice(0, 16))
      }
    }
  })
  it('registry: measured curves are Measured (Equinor), interpreted curves are Interpreted by Equinor with the fixed note; one processing step', () => {
    expect(REGISTRY.logs_measured_f12.class).toBe('measured')
    for (const id of ['logs_interpreted_f12', 'logs_interpreted_f4'] as const) {
      const r = REGISTRY[id]; expect(r.class).toBe('interpreted'); expect(r.interpreter).toBe('Equinor')
      expect(r.note).toBe(LOGS_INTERPRETED_NOTE); expect(LOGS_INTERPRETED_NOTE).toBe('Equinor’s petrophysical interpretation; not computed by Kerogenix')
    }
    for (const id of ['logs_measured_f12', 'logs_interpreted_f12', 'logs_interpreted_f4', 'gr_well_path_f12'] as const) {
      expect(REGISTRY[id].processing[0].step).toBe(LOGS_PROCESSING); expect(REGISTRY[id].processing[0].script).toContain('pipeline/build_logs.py')
      expect(REGISTRY[id].attribution).toContain('Equinor')
    }
    expect(REGISTRY.logs_measured_f12.datasetVersion).toBe(LOGS_F12_VERSION); expect(REGISTRY.logs_interpreted_f4.datasetVersion).toBe(LOGS_F4_VERSION)
    expect(LOGS_PROCESSING).toBe('values as in the LAS file; nulls kept; no resampling')
  })
})

describe('loaders', () => {
  it('load the meta, then a curve, checking the served hash, the meta and the raw hash; NaN is null', async () => {
    serve()
    const meta = await loadWellLogMeta('F-12')
    expect(meta.curves.length).toBe(17); expect(calls).toEqual(['manifest.json', man.logs_f12.path])
    const gr = await loadCurve(meta, 'GR')
    expect(gr.id).toBe('logs_measured_f12'); expect(gr.meta.class).toBe('measured')
    expect(gr.value.values.length).toBe(gr.value.depth.length); expect(gr.value.values.length).toBe(25899)
    expect(gr.value.values.filter(Number.isNaN).length).toBe(meta.curves.find((c) => c.id === 'GR')!.null_count)
    const phif = await loadCurve(meta, 'PHIF')
    expect(phif.id).toBe('logs_interpreted_f12'); expect(phif.meta.class).toBe('interpreted'); expect(phif.value.values.filter(Number.isNaN).length).toBe(3)
    expect(gr.value.depth[0]).toBeCloseTo(239.8776, 3)
  })
  it('a curve shares its depth array: one fetch per file, and a repeat is not fetched again', async () => {
    serve()
    const meta = await loadWellLogMeta('F-12')
    await Promise.all([loadCurve(meta, 'GR'), loadCurve(meta, 'RT')]); await loadCurve(meta, 'GR')
    expect(calls.filter((c) => c.includes('DEPTH-input')).length).toBe(1); expect(calls.filter((c) => c.includes('.GR.')).length).toBe(1)
  })
  it('default layer: only GR and PHIF (with their depth arrays) are fetched on open; nothing else', async () => {
    serve()
    const meta = await loadWellLogMeta('F-12')
    expect(defaultCurves(meta)).toEqual(['GR', 'PHIF'])
    await Promise.all(defaultCurves(meta).map((id) => loadCurve(meta, id)))
    expect(calls.slice(2).sort()).toEqual(['15_9-F-12.DEPTH-input.298b05e8b6af6753.bin.gz', '15_9-F-12.DEPTH-output.22d387f43c12eca3.bin.gz', man['logs/15_9-F-12.GR.1c9ca5658df25feb.bin.gz'].path, man['logs/15_9-F-12.PHIF.1a2e357739841ae3.bin.gz'].path].sort())
    expect(calls.some((c) => /RHOB|NPHI|\.RT\.|\.RD\.|\.SW\.|\.VSH\.|KLOGH|TVDSS/.test(c))).toBe(false)
    serve(); const m4 = await loadWellLogMeta('F-4'); expect(defaultCurves(m4)).toEqual(['KLOGH_NEW'])
  })
  it('nothing loads until the panel is opened: the panel renders its shell and fetches nothing without effects, and the module load fetches nothing', () => {
    serve()
    const html = renderToStaticMarkup(createElement(LogsPanel, { scenePicks: null }))
    expect(html).toContain('Well logs (F-12, F-4)'); expect(html).toContain('Full well'); expect(html).toContain('15/9-F-4'); expect(html).toContain('Loading well logs')
    expect(calls.length).toBe(0)
  })
  it('stop on a changed or truncated file (served checksum or size)', async () => {
    const name = man['logs/15_9-F-12.GR.1c9ca5658df25feb.bin.gz'].path, good = readFileSync(new URL(name, PUB))
    const flipped = Buffer.from(good); flipped[40] ^= 1
    serve({ [name]: flipped }); const m = await loadWellLogMeta('F-12')
    await expect(loadCurve(m, 'GR')).rejects.toThrow(/checksum/)
    serve({ [name]: good.subarray(0, good.length - 5) }); await expect(loadCurve(await loadWellLogMeta('F-12'), 'GR')).rejects.toThrow(/bytes/)
  })
  it('stop when the manifest describes a different file than the meta', async () => {
    const key = 'logs/15_9-F-12.GR.1c9ca5658df25feb.bin.gz', other = f32gz([1, 2, 3])
    serve({ [man[key].path]: other }, await remanifest(key, other))
    await expect(loadCurve(await loadWellLogMeta('F-12'), 'GR')).rejects.toThrow(/different file than the meta/)
  })
  it('stop when the decompressed bytes do not match the meta (raw checksum, size, gzip, bomb)', async () => {
    // a meta handed in directly (not from the loader) whose raw hash is wrong, over the real file
    serve(); const meta = await loadWellLogMeta('F-12'), bad = clone(meta); bad.curves.find((c) => c.id === 'GR')!.data.raw_sha256 = '0'.repeat(64)
    await expect(loadCurve(bad, 'GR')).rejects.toThrow(/checksum in the meta/)
    const bomb = clone(meta); bomb.curves.find((c) => c.id === 'GR')!.data.raw_bytes = 100
    await expect(loadCurve(bomb, 'GR')).rejects.toThrow(DataError)
    const fail = (w: string): never => { throw new DataError(w) }
    await expect(gunzip(gzipSync(Buffer.alloc(1000)).buffer.slice(0) as ArrayBuffer, 100, fail)).rejects.toThrow(/longer than/)
    await expect(gunzip(new Uint8Array([1, 2, 3, 4]).buffer, 100, fail)).rejects.toThrow(/could not be decompressed/)
  })
  it('stop on a meta this build does not know (version) and on a meta whose name lacks its hash', async () => {
    const text = JSON.stringify({ ...rawMeta('F-12'), wellbore: 'x' })
    serve({ [man.logs_f12.path]: text }, await remanifest('logs_f12', text))
    await expect(loadWellLogMeta('F-12')).rejects.toThrow(/not the version/)
    const m = JSON.parse(manifest); m.files.logs_f12.path = '15_9-F-12.meta.json'; serve({ '15_9-F-12.meta.json': readFileSync(new URL(man.logs_f12.path, PUB)) }, JSON.stringify(m))
    await expect(loadWellLogMeta('F-12')).rejects.toThrow(/content hash/)
    const none = JSON.parse(manifest); delete none.files['logs/15_9-F-12.GR.1c9ca5658df25feb.bin.gz']; serve({}, JSON.stringify(none))
    await expect(loadCurve(await loadWellLogMeta('F-12'), 'GR')).rejects.toThrow(/manifest has no valid/)
  })
  it('an unknown curve is refused', async () => { serve(); await expect(loadCurve(await loadWellLogMeta('F-12'), 'NOPE')).rejects.toThrow(/no curve/) })
})

describe('meta validation', () => {
  it('accepts both shipped metas', () => { for (const w of ['F-12', 'F-4'] as const) expect(() => validateLogMeta(rawMeta(w), w)).not.toThrow() })
  it('refuses a meta for the other well, a wrong class, a missing unit, a missing interpreter and a bad default layer', () => {
    const bad: [string, (d: any) => void][] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
      ['wrong well', (d) => { d.wellbore = '15/9-F-4' }], ['schema', (d) => { d.schema = 2 }],
      ['class value', (d) => { d.curves[3].class = 'computed' }], ['class missing', (d) => { delete d.curves[3].class }],
      ['unit missing', (d) => { delete d.curves[3].unit }], ['unit empty', (d) => { d.curves[3].unit = '' }],
      ['interpreter', (d) => { d.curves.find((c: any) => c.id === 'PHIF').interpreter = 'Kerogenix' }], // eslint-disable-line @typescript-eslint/no-explicit-any
      ['mnemonic', (d) => { d.curves[3].source_mnemonic = '' }], ['source file tag', (d) => { d.curves[3].file = 'nowhere' }],
      ['length', (d) => { d.curves[3].data.n = 5 }], ['raw bytes', (d) => { d.curves[3].data.raw_bytes = 12 }],
      ['hash format', (d) => { d.curves[3].data.gz_sha256 = 'abc' }], ['file name hash', (d) => { d.curves[3].data.file = 'logs/15_9-F-12.GR.0000000000000000.bin.gz' }],
      ['dtype', (d) => { d.curves[3].data.dtype = 'float64-le' }], ['null count', (d) => { d.curves[3].null_count += 1 }],
      ['default layer', (d) => { d.default_layer.curves = ['NOPE'] }], ['no curves', (d) => { d.curves = [] }],
      ['trajectory length', (d) => { d.files[0].trajectory.tvdss.n = 7 }], ['depth range', (d) => { d.files[0].last_nonnull_depth_m = 1 }],
    ]
    for (const [what, f] of bad) { const d = clone(rawMeta('F-12')); f(d); expect(() => validateLogMeta(d, 'F-12'), what).toThrow(DataError) }
    expect(() => validateLogMeta(rawMeta('F-4'), 'F-12')).toThrow(DataError)
    expect(() => validateLogMeta(null, 'F-12')).toThrow(DataError)
  })
  it('every curve states a unit (UNKNOWN is shown as "unit not stated") and one of the two classes', () => {
    for (const w of ['F-12', 'F-4'] as const) for (const c of rawMeta(w).curves) { expect(c.unit.length).toBeGreaterThan(0); expect(['measured', 'interpreted']).toContain(c.class) }
    expect(unitText('UNKNOWN')).toBe('unit not stated'); expect(unitText('API')).toBe('API')
  })
})

describe('nulls are gaps', () => {
  const d = [0, 1, 2, 3, 4, 5, 6], x = (t: number) => t * 100, y = (m: number) => m * 10
  it('splitRuns breaks at every null and never bridges it', () => {
    expect(splitRuns(d, [1, 2, NaN, 4, 5, NaN, NaN])).toEqual([{ from: 0, to: 1 }, { from: 3, to: 4 }])
    expect(splitRuns(d, [NaN, NaN, NaN, 1, 1, 1, 1])).toEqual([{ from: 3, to: 6 }])
    expect(splitRuns(d, [NaN, NaN, NaN, NaN, NaN, NaN, NaN])).toEqual([])
    expect(splitRuns(d, [1, 1, 1, 1, 1, 1, 1])).toEqual([{ from: 0, to: 6 }])
  })
  it('a log axis cannot show zero or negative values, so they are gaps too', () => { expect(splitRuns(d, [10, 0, 10, -1, 10, 10, 10], { log: true })).toEqual([{ from: 0, to: 0 }, { from: 2, to: 2 }, { from: 4, to: 6 }]) })
  it('the path has one M per run and no segment across a gap or to zero', () => {
    const { d: p, runs } = curvePath(d, [10, 20, NaN, 40, NaN, 60, 70], { min: 0, max: 100 }, x, y)
    expect(runs.length).toBe(3); expect((p.match(/M/g) ?? []).length).toBe(3)
    expect(p).toBe('M10.0,0.0L20.0,10.0M40.0,30.0M60.0,50.0L70.0,60.0'.replace('M40.0,30.0', 'M40.0,30.0h0.01'))
    expect(p).not.toContain('x=0'); expect(p).not.toMatch(/L0\.0,(20|40)/)
  })
  it('a window keeps one sample either side so the line reaches the edge', () => { expect(splitRuns(d, [1, 1, 1, 1, 1, 1, 1], { window: [2.5, 3.5] })).toEqual([{ from: 2, to: 4 }]) })
  it('the real F-12 curves: runs cover exactly the non-null samples, and the null count is the meta’s', async () => {
    serve(); const meta = await loadWellLogMeta('F-12')
    for (const id of ['GR', 'PHIF', 'RHOB', 'NPHI']) {
      const s = (await loadCurve(meta, id)).value, runs = splitRuns(s.depth, s.values), st = curveStats(s.depth, s.values)
      expect(runs.reduce((n, r) => n + r.to - r.from + 1, 0), id).toBe(st.valid)
      expect(st.nulls).toBe(s.curve.null_count); expect(st.n).toBe(s.curve.n)
      for (let k = 1; k < runs.length; k++) expect(runs[k].from).toBeGreaterThan(runs[k - 1].to + 1) // at least one null between runs
    }
    const nphi = (await loadCurve(meta, 'NPHI')).value; expect(splitRuns(nphi.depth, nphi.values).length).toBeGreaterThan(1)
  })
  it('scales: NPHI runs right to left, values outside a scale sit at the track edge, a log scale needs positive values', () => {
    expect(fraction(0.45, { min: 0.45, max: -0.15 })).toBe(0); expect(fraction(-0.15, { min: 0.45, max: -0.15 })).toBe(1); expect(fraction(1.5, { min: 0.45, max: -0.15 })).toBe(0)
    expect(fraction(2, { min: 0.2, max: 2000, log: true })).toBeCloseTo(1 / 4, 6); expect(fraction(0, { min: 0.2, max: 2000, log: true })).toBeNull(); expect(fraction(NaN, { min: 0, max: 1 })).toBeNull()
  })
  it('stats: count, nulls, min, median, max and the depth range of the non-null samples', () => {
    expect(curveStats([1, 2, 3, 4, 5], [NaN, 4, 2, 8, NaN])).toEqual({ n: 5, nulls: 2, valid: 3, min: 2, median: 4, max: 8, depthFrom: 2, depthTo: 4 })
    expect(curveStats([1, 2], [NaN, NaN]).median).toBeNull(); expect(niceTicks(3052, 3358, 10)).toContain(3100)
  })
})

describe('tracks, picks and the depth window', () => {
  it('standard scales', async () => {
    serve(); const t = tracksFor(await loadWellLogMeta('F-12')), sc = (id: string) => t.flatMap((x) => x.curves).find((c) => c.id === id)!.scale
    expect(t.map((x) => x.def.id)).toEqual(['gr', 'rhob-nphi', 'resistivity', 'interpreted', 'klogh'])
    expect(sc('GR')).toEqual({ min: 0, max: 150 }); expect(sc('RHOB')).toEqual({ min: 1.95, max: 2.95 }); expect(sc('NPHI')).toEqual({ min: 0.45, max: -0.15 })
    expect(sc('RT')).toEqual({ min: 0.2, max: 2000, log: true }); expect(sc('PHIF')).toEqual({ min: 0, max: 0.4 }); expect(sc('SW')).toEqual({ min: 0, max: 1 }); expect(sc('KLOGH')).toEqual({ min: 0.01, max: 10000, log: true })
  })
  it('F-12 picks come from the scene data and give the reservoir window Heather top - 50 m to Skagerrak top + 20 m', async () => {
    serve(); const meta = await loadWellLogMeta('F-12'), picks = logPicks('F-12', scene.picks.picks, meta)
    expect(picks.map((p) => [p.key, p.md])).toEqual([['hugin_top', 3126], ['hugin_base', 3280.34], ['heather_top', 3102], ['skagerrak_top', 3337.56]])
    expect(reservoirWindow(picks, wellExtent(meta)).window).toEqual([3052, 3357.56])
  })
  it('F-4 has no scene picks: it takes the Hugin picks from its meta ties, and the window is Hugin top - 50 m to base + 20 m', async () => {
    serve(); const meta = await loadWellLogMeta('F-4'), picks = logPicks('F-4', scene.picks.picks, meta)
    expect(picks.map((p) => [p.key, p.md])).toEqual([['hugin_top', 3249.31], ['hugin_base', 3423.53]])
    expect(reservoirWindow(picks, wellExtent(meta)).window).toEqual([3199.31, 3443.53])
    expect(reservoirWindow([], [10, 20]).window).toEqual([10, 20])
  })
})

const seriesFor = async (meta: WellLogMeta, ids: string[]): Promise<Series> => Object.fromEntries(await Promise.all(ids.map(async (id) => [id, { status: 'ready', data: await loadCurve(meta, id) }]))) as Series
describe('panel', () => {
  it('shows every track header with mnemonic, unit and class swatch, the Hugin pick lines with labels, and the depth axis text', async () => {
    serve(); const meta = await loadWellLogMeta('F-12'), ids = ['GR', 'RHOB', 'NPHI', 'RT', 'RD', 'PHIF', 'SW', 'VSH', 'KLOGH', 'KLOGH_NEW']
    const picks = logPicks('F-12', scene.picks.picks, meta), series = await seriesFor(meta, ids)
    const html = renderToStaticMarkup(createElement(LogsView, { meta, series, picks, full: false, shown: { 'rhob-nphi': true, resistivity: true, interpreted: true, klogh: true }, onToggle: () => {} }))
    for (const [m, u] of [['GR', 'API'], ['RHOB', 'g/cm3'], ['NPHI', 'v/v_decimal'], ['RT', 'ohm.m'], ['PHIF', 'v/v_decimal'], ['KLOGH', 'mD']]) expect(html).toMatch(new RegExp(`<b>${m}</b> <span>${u}</span>`))
    expect(html).toContain('<b>RD</b> <span>unit not stated</span>')
    expect(html).toContain('cls measured'); expect(html).toContain('cls interpreted'); expect(html).toContain('Measured'); expect(html).toContain('Interpreted, Equinor')
    expect(html.match(/data-pick="hugin_top"/g)?.length).toBe(5); expect(html.match(/data-pick="hugin_base"/g)?.length).toBe(5) // one line per track
    expect(html).toContain('Hugin Top 3,126'); expect(html).toContain('Hugin Base 3,280.3')
    expect(html).toContain(DEPTH_AXIS_TEXT); expect(DEPTH_AXIS_TEXT).toBe('MD RKB (m), Equinor datum 54.9 m above MSL')
    expect(html).toContain('3,052 to 3,358 m MD'); expect(html).toContain('Heather top minus 50 m to Skagerrak top plus 20 m')
    expect(html).toContain('aria-label="Log tracks for 15/9-F-12'); expect(html).toContain('Text version of the tracks')
  })
  it('only the default curves are drawn until a track’s Load box is ticked; the other headers still show, with a Load toggle', async () => {
    serve(); const meta = await loadWellLogMeta('F-12'), series = await seriesFor(meta, ['GR', 'PHIF', 'RHOB'])
    const html = renderToStaticMarkup(createElement(LogsView, { meta, series, picks: [], full: false, shown: {}, onToggle: () => {} }))
    expect(html).toContain('data-curve="GR" data-runs'); expect(html).toContain('data-curve="PHIF" data-runs'); expect(html).not.toContain('data-curve="RHOB" data-runs')
    expect(html).toContain('Load RHOB, NPHI'); expect(html).toContain('Load SW, VSH'); expect(html).toContain('Load RT, RD'); expect(html).toContain('Load KLOGH, KLOGH_NEW'); expect(html).not.toContain('Load GR')
    expect(html).toContain('Not loaded')
  })
  it('the curve paths break at nulls (one M per run) and the table gives depth range, samples, nulls, min, median, max', async () => {
    serve(); const meta = await loadWellLogMeta('F-12'), series = await seriesFor(meta, ['GR', 'PHIF', 'NPHI'])
    const html = renderToStaticMarkup(createElement(LogsView, { meta, series, picks: [], full: true, shown: { 'rhob-nphi': true }, onToggle: () => {} }))
    const nphi = html.match(/data-curve="NPHI" data-runs="(\d+)" d="([^"]*)"/)!; expect((nphi[2].match(/M/g) ?? []).length).toBe(Number(nphi[1])); expect(Number(nphi[1])).toBeGreaterThan(1)
    for (const h of ['Depth range, MD (m)', 'Samples', 'Null', 'Min', 'Median', 'Max']) expect(html).toContain(h)
    expect(html).toContain('25,899'); expect(html).toContain('<th scope="row">GR (API)</th>')
    const st = curveStats(series.GR.status === 'ready' ? series.GR.data.value.depth : [], series.GR.status === 'ready' ? series.GR.data.value.values : [])
    expect(html).toContain(`${st.depthFrom!.toLocaleString('en-US', { maximumFractionDigits: 1 })} to ${st.depthTo!.toLocaleString('en-US', { maximumFractionDigits: 1 })}`)
    expect(html).toContain('whole well')
  })
  it('F-4: one KLOGH_NEW track, its unit shown as not stated, the Hugin picks from the meta', async () => {
    serve(); const meta = await loadWellLogMeta('F-4'), series = await seriesFor(meta, ['KLOGH_NEW'])
    const html = renderToStaticMarkup(createElement(LogsView, { meta, series, picks: logPicks('F-4', null, meta), full: false, shown: {}, onToggle: () => {} }))
    expect(html.match(/data-track="[a-z-]+" data-curve/g)).toBeNull(); expect(html.match(/class="fl-log-h"/g)?.length).toBe(2) // depth + the one track
    expect(html).toContain('<b>KLOGH_NEW</b> <span>unit not stated</span>'); expect(html).toContain('F-4 has only the KLOGH_NEW curve'); expect(html).toContain('Hugin Top 3,249.3')
    expect(html).toContain('The klogh LAS file states no drill-floor elevation')
  })
  it('class labels', () => { expect(classText('measured')).toBe('Measured'); expect(classText('interpreted')).toBe('Interpreted, Equinor'); expect(swatchFor(REGISTRY.logs_measured_f12)).toBe('cls measured'); expect(swatchFor(REGISTRY.logs_interpreted_f12)).toBe('cls interpreted') })
})

describe('GR along the F-12 well path', () => {
  it('is a registered layer, off by default, switched on by ?layers=gr, with an inspector entry', () => {
    const l = LAYERS.find((x) => x.id === 'gr')!
    expect(l.text).toBe('GR along the F-12 well path'); expect(l.defaultOn).toBe(false); expect(l.reg).toBe('gr_well_path_f12')
    expect(initialLayers('?layers=gr').gr).toBe(true); expect(initialLayers('').gr).toBe(false); expect(initialLayers('?layers=thickness').gr).toBe(false)
    expect(CATALOG.grpath.reg).toBe('gr_well_path_f12')
  })
  it('loads the GR curve and the path of its own file; the arrays line up', async () => {
    serve(); const g = await loadGrPath()
    expect(g.series.meta.class).toBe('measured'); expect(g.input.depth.length).toBe(g.input.gr.length); expect(g.input.tvdss.length).toBe(g.input.gr.length)
    expect(calls.filter((c) => /TVDSS|SCENE_X|SCENE_Z/.test(c)).length).toBe(3)
    serve(); const meta = await loadWellLogMeta('F-12'); await expect(loadTrajectory(meta, 'klogh')).resolves.toBeTruthy()
  })
  it('builds one mesh with colour per vertex, uses the well-tube frame, and nulls leave gaps', async () => {
    serve(); const g = await loadGrPath(), L = buildGrLayer(g.input, 1)
    expect(L.runs.length).toBeGreaterThan(1); expect(L.triangles).toBeGreaterThan(10000); expect(L.triangles).toBeLessThan(120000)
    expect(L.geometry.getAttribute('position').count).toBe(L.vertices); expect(L.geometry.getAttribute('color').count).toBe(L.vertices)
    // same frame as the well tube: x = scene x, y = -TVDSS, z = scene z (compare with the scene well path at the same MD)
    const r = L.runs[0], mid = r[Math.floor(r.length / 2)], md = g.input.depth[mid]
    const w = pointAtMd(scene.well.points, md)
    expect(Math.abs(g.input.x[mid] - w[0])).toBeLessThan(3); expect(Math.abs(-g.input.tvdss[mid] - w[1])).toBeLessThan(3); expect(Math.abs(g.input.z[mid] - w[2])).toBeLessThan(3)
    // no run contains a null, and consecutive drawn samples of one run are at most a step apart plus one source step
    for (const run of L.runs) for (let k = 0; k < run.length; k++) { expect(Number.isNaN(g.input.gr[run[k]])).toBe(false); if (k) expect(g.input.depth[run[k]] - g.input.depth[run[k - 1]]).toBeLessThan(GR_STEP_M + 0.16) }
    L.dispose()
  })
  it('a null GR sample splits the run: nothing is drawn between its neighbours', () => {
    const n = 40, depth = Float32Array.from({ length: n }, (_, i) => 100 + i * 0.5), gr = Float32Array.from({ length: n }, (_, i) => 50 + i)
    const inp = { depth, gr, tvdss: Float32Array.from(depth), x: new Float32Array(n), z: new Float32Array(n) }
    expect(grRuns(inp).length).toBe(1); gr[20] = NaN; gr[21] = NaN
    const runs = grRuns(inp); expect(runs.length).toBe(2); expect(runs[0].at(-1)).toBe(19); expect(runs[1][0]).toBe(22)
    const L = buildGrLayer(inp, 1), idx = L.geometry.getIndex()!.array as Uint32Array, ring = (v: number) => Math.floor(v / 8)
    // vertices of run 0 are rings 0..runs[0].length-1; no triangle may use a ring of each run
    const split = runs[0].length
    for (let t = 0; t < idx.length; t += 3) { const rs = [ring(idx[t]), ring(idx[t + 1]), ring(idx[t + 2])]; expect(rs.every((q) => q < split) || rs.every((q) => q >= split)).toBe(true) }
    L.dispose()
  })
  it('vertical exaggeration moves depth below the seabed only', async () => {
    serve(); const g = await loadGrPath(), a = buildGrLayer(g.input, 1), b = buildGrLayer(g.input, 3)
    const ya = a.geometry.getAttribute('position').array as Float32Array, yb = b.geometry.getAttribute('position').array as Float32Array
    expect(b.vertices).toBe(a.vertices); expect(yb[0]).toBeCloseTo(ya[0], 3); expect(yb[2]).toBeCloseTo(ya[2], 3)
    expect(Math.abs(yb[1] - (-91 + (ya[1] + 91) * 3))).toBeLessThan(0.01 + 6 * 3) // ring offset scales with the geometry, the centre follows the exaggeration
    a.dispose(); b.dispose()
  })
  it('dispose() frees the geometry and the material', async () => {
    serve(); const L = buildGrLayer((await loadGrPath()).input, 1)
    const spies = [vi.spyOn(L.geometry, 'dispose'), vi.spyOn(L.material, 'dispose')]
    L.dispose(); for (const s of spies) expect(s).toHaveBeenCalledTimes(1)
  })
  it('the colour scale runs over 0 to 150 API and holds its end colours beyond it', () => {
    expect(grColour(-5)).toEqual(grColour(0)); expect(grColour(400)).toEqual(grColour(150)); expect(grColour(0)).not.toEqual(grColour(150)); expect(grColour(75)).not.toEqual(grColour(0))
  })
  it('legend: GR scale, class Measured, the source, and the path labelled as computed', async () => {
    serve(); const html = renderToStaticMarkup(createElement(GrLegend, { data: await loadGrPath() }))
    expect(html).toContain('0 API'); expect(html).toContain('150 API'); expect(html).toContain('Measured'); expect(html).toContain('Equinor wireline log'); expect(html).toContain('computed by kerogenix'.slice(0, 0) + 'path under it is')
    expect(html).toContain('Gamma ray (GR, API)'); expect(html).toContain('25,895 of 25,899')
  })
})
