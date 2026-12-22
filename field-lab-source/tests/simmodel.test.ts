// G4.5d reservoir model: loaders and their refusals, face culling, the reserved colour scale, the banner, the model-versus-measurement charts, disposal (VD-12, VD-13, VX-3).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, decodeSimGeometry, decodeSimValues, loadSimGeometry, loadSimMeta, loadSimSeries, loadSimValues, SIM_PROPS, SIM_REG, simScopeBytes, simScopeCells, validateSimMeta, validateSimSeries, type SimGeometry, type SimMeta, type SimSeriesDoc } from '../src/data/access'
import { CLASSES, labelled, REGISTRY, SIM_MODEL_VERSION, SIM_SCALE_STOPS, SIM_SERIES_VERSION, SIMULATED_BANNER, SWATCH } from '../src/data/meta'
import { SCALE_STOPS, NEGATIVE_COLOUR } from '../src/scene/thickness'
import { GR_STOPS } from '../src/scene/grpath'
import { buildSimLayer, buildWellLayer, MATCH_TOL_M, resolveSlice, selectFaces, SIM_RANGES, simScaleBytes, simStats, sliceList, wellAnchor, wellCentres, wellLabel } from '../src/scene/simcells'
import { PilotBanner } from '../src/app/SimBanner'
import { SimChartsView } from '../src/app/simcharts'
import { initialLayers, initialSim, LAYERS, LayerControls, SimControls, SimLegend, simStepOf, type SimShown } from '../src/app/layers'
import { monthNumber, NOT_COMPARED_NOTE, runsPath, seriesRuns, seriesStat, SERIES, yRange } from '../src/data/simseries'
import { CATALOG } from '../src/catalog'

const PUB = new URL('../public/data/', import.meta.url)
const manifest = readFileSync(new URL('manifest.json', PUB), 'utf8')
const man = JSON.parse(manifest).files
const read = (name: string) => readFileSync(new URL(name, PUB))
afterEach(() => vi.unstubAllGlobals())
function serve(over: Record<string, Uint8Array | string> = {}, man2: string = manifest) {
  vi.stubGlobal('fetch', vi.fn((u: string) => {
    const name = u.split('/').pop()!
    return Promise.resolve(new Response((name === 'manifest.json' ? man2 : over[name] ?? read(name)) as BodyInit, { status: 200 }))
  }))
}
const metaJson = (): SimMeta => JSON.parse(read(man.sim_model_meta.path).toString('utf8'))
const seriesJson = (): SimSeriesDoc => JSON.parse(read(man.sim_series.path).toString('utf8'))
const fileOf = (stem: string, f: { sha256: string }) => `${stem}.${f.sha256.slice(0, 16)}.bin.gz`

// ---- synthetic chunk -------------------------------------------------------------------------------------------------
/** A 10 m cube cell (i, j, k): x east with i, z south with j, y = -depth with k. Eclipse corner order. */
function cube(i: number, j: number, k: number, dy = 0): number[] {
  const x0 = i * 10, x1 = x0 + 10, z0 = j * 10, z1 = z0 + 10, yt = -k * 10 + dy, yb = yt - 10
  return [x0, yt, z0, x1, yt, z0, x0, yt, z1, x1, yt, z1, x0, yb, z0, x1, yb, z0, x0, yb, z1, x1, yb, z1]
}
function chunk(cells: [number, number, number, number?][]): Pick<SimGeometry, 'cells' | 'corners' | 'ijk'> {
  return { cells: cells.length, corners: Float32Array.from(cells.flatMap(([i, j, k, dy]) => cube(i, j, k, dy ?? 0))), ijk: Uint8Array.from(cells.flatMap(([i, j, k]) => [i, j, k])) }
}

describe('face culling (VD-12)', () => {
  it('a single cell has its six faces', () => { expect(selectFaces(chunk([[1, 1, 1]])).count).toBe(6) })
  it('two cells that share a face with the same four corners give 10 faces, not 12', () => {
    const f = selectFaces(chunk([[1, 1, 1], [2, 1, 1]]))
    expect(f.count).toBe(10)
  })
  it('the same holds along J and K', () => {
    expect(selectFaces(chunk([[1, 1, 1], [1, 2, 1]])).count).toBe(10)
    expect(selectFaces(chunk([[1, 1, 1], [1, 1, 2]])).count).toBe(10)
  })
  it('corners that differ by more than 1 mm keep both faces (a fault): 12', () => {
    expect(selectFaces(chunk([[1, 1, 1], [2, 1, 1, 0.5]])).count).toBe(12)
    expect(selectFaces(chunk([[1, 1, 1], [2, 1, 1, MATCH_TOL_M * 3]])).count).toBe(12)
  })
  it('corners within 1 mm are the same face', () => {
    expect(selectFaces(chunk([[1, 1, 1], [2, 1, 1, MATCH_TOL_M / 4]])).count).toBe(10)
  })
  it('a cell with a neighbour index but no cell in the file keeps all its faces; a gap is never filled', () => {
    expect(selectFaces(chunk([[1, 1, 1], [3, 1, 1]])).count).toBe(12)
    expect(selectFaces(chunk([[1, 1, 1], [1, 1, 3]])).count).toBe(12)
  })
  it('a single layer draws every face of its cells, even where they meet', () => {
    const g = chunk([[1, 1, 1], [2, 1, 1], [1, 1, 2]])
    expect(selectFaces(g, { axis: 2, index: 1 }).count).toBe(12)
    expect(selectFaces(g, { axis: 2, index: 2 }).count).toBe(6)
    expect(selectFaces(g, { axis: 2, index: 3 }).count).toBe(0)
    expect(selectFaces(g, { axis: 0, index: 1 }).count).toBe(12); expect(selectFaces(g, { axis: 0, index: 2 }).count).toBe(6); expect(selectFaces(g, { axis: 1, index: 1 }).count).toBe(18)
    expect(selectFaces(g, null).count).toBe(14)
  })
  it('triangles: two per face, non-indexed, six vertices per face', () => {
    const L = buildSimLayer(chunk([[1, 1, 1], [2, 1, 1]]) as SimGeometry, 1, null)
    expect(L.triangles).toBe(20); expect(L.geometry.index).toBeNull()
    expect(L.geometry.getAttribute('position').count).toBe(60); expect(L.geometry.getAttribute('color').count).toBe(60)
    L.dispose()
  })
  it('triangles face outwards (counter-clockwise seen from outside)', () => {
    const L = buildSimLayer(chunk([[1, 1, 1]]) as SimGeometry, 1, null), p = L.geometry.getAttribute('position').array as Float32Array
    const c = [15, -15, 15]
    for (let t = 0; t < 12; t++) {
      const a = [0, 1, 2].map((v) => [0, 1, 2].map((ax) => p[(t * 3 + v) * 3 + ax]))
      const u = a[1].map((v, i) => v - a[0][i]), w = a[2].map((v, i) => v - a[0][i])
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
      const m = [0, 1, 2].map((ax) => (a[0][ax] + a[1][ax] + a[2][ax]) / 3 - c[ax])
      expect(n[0] * m[0] + n[1] * m[1] + n[2] * m[2]).toBeGreaterThan(0)
    }
    L.dispose()
  })
  it('vertical exaggeration moves depth below the seabed reference only', () => {
    const g = chunk([[1, 1, 1]]) as SimGeometry
    for (let i = 1; i < g.corners.length; i += 3) g.corners[i] -= 3000
    const a = buildSimLayer(g, 1, null), b = buildSimLayer(g, 3, null)
    const ya = a.geometry.getAttribute('position').array as Float32Array, yb = b.geometry.getAttribute('position').array as Float32Array
    expect(yb[1]).toBeCloseTo(-91 + (ya[1] + 91) * 3, 1); expect(yb[0]).toBe(ya[0]); expect(yb[2]).toBe(ya[2])
    a.dispose(); b.dispose()
  })
})

describe('the real model', () => {
  it('parts: every active cell once; the scopes add up to 15,258, 90,303 and 183,545 cells', async () => {
    serve()
    const meta = await loadSimMeta()
    expect([0, 1, 2].map((s) => simScopeCells(meta, s))).toEqual([15258, 90303, 183545])
    const g = (await loadSimGeometry(meta, 2)).value, seen = new Set<number>()
    for (let c = 0; c < g.cells; c++) seen.add((g.ijk[c * 3] * 256 + g.ijk[c * 3 + 1]) * 256 + g.ijk[c * 3 + 2])
    expect(g.cells).toBe(183545); expect(seen.size).toBe(183545)
  })
  it('outside faces: 16,798 around the wells, 144,830 for the whole model; within the desktop budget, and over the 300,000 of the lower settings once the scene is added', async () => {
    serve()
    const meta = await loadSimMeta()
    expect(selectFaces((await loadSimGeometry(meta, 0)).value).count).toBe(16798)
    const whole = (await loadSimGeometry(meta, 2)).value, all = selectFaces(whole).count
    expect(all).toBe(144830); expect(all * 2).toBeLessThan(600_000 - 110_000)
    expect(all * 2).toBeGreaterThan(300_000 - 110_000) // so the app shows a slice there
    for (const axis of [0, 1, 2] as const) expect(Math.max(...sliceList(whole, axis).map((l) => l.cells)) * 12, `axis ${axis}`).toBeLessThan(190_000)
  })
  it('a slice list counts every cell once, and a request with no cells falls back to the slice with the most', async () => {
    serve()
    const g = (await loadSimGeometry(await loadSimMeta(), 0)).value
    for (const axis of [0, 1, 2] as const) expect(sliceList(g, axis).reduce((n, l) => n + l.cells, 0)).toBe(15258)
    const l = sliceList(g, 2); expect(l).toHaveLength(63)
    expect(resolveSlice(g, { axis: 2, index: 21 })).toEqual({ axis: 2, index: 21 })
    const most = resolveSlice(g, { axis: 0, index: 1 }); expect(sliceList(g, 0).find((x) => x.index === most.index)!.cells).toBe(Math.max(...sliceList(g, 0).map((x) => x.cells)))
  })
})

describe('loaders (VD-12: every mismatch throws)', () => {
  const geo0 = () => { const f = metaJson().parts[0].geometry[0]; return fileOf(f.stem, f) }
  const p333 = () => { const m = metaJson(); return fileOf('pressure-wells-333', m.properties.PRESSURE.steps[28][0]) }
  it('load the meta, the geometry and each property, labelled Simulated, within the range the meta states', async () => {
    serve()
    const meta = await loadSimMeta()
    expect(meta.class).toBe('simulated'); expect(meta.banner).toBe(SIMULATED_BANNER); expect(meta.steps).toHaveLength(29)
    expect((await loadSimGeometry(meta, 0)).meta.class).toBe('simulated')
    for (const prop of SIM_PROPS) for (const s of [0, 14, 28]) {
      const v = await loadSimValues(meta, prop, meta.steps[s].seq, 0), f = meta.properties[prop].steps[s][0], st = simStats(v.value, SIM_RANGES[prop])
      expect(v.meta).toBe(REGISTRY[SIM_REG[prop]]); expect(v.meta.class).toBe('simulated'); expect(v.value.length).toBe(15258)
      expect(st.min).toBeCloseTo(f.min, 2); expect(st.max).toBeCloseTo(f.max, 2)
    }
  })
  it('the values of a wider scope begin with those of the narrower one, as its cells do', async () => {
    serve()
    const meta = await loadSimMeta(), a = (await loadSimValues(meta, 'SWAT', 177, 0)).value, b = (await loadSimValues(meta, 'SWAT', 177, 2)).value
    expect(b.length).toBe(183545); expect(b.slice(0, a.length)).toEqual(a)
    const ga = (await loadSimGeometry(meta, 0)).value, gb = (await loadSimGeometry(meta, 2)).value
    expect(gb.ijk.slice(0, ga.ijk.length)).toEqual(ga.ijk)
  })
  it('fetches each file once, and asks again after a failure', async () => {
    serve()
    const meta = await loadSimMeta(), calls = () => (fetch as unknown as { mock: { calls: unknown[] } }).mock.calls.length
    const n0 = calls(); await Promise.all([loadSimValues(meta, 'PRESSURE', 0, 0), loadSimValues(meta, 'PRESSURE', 0, 0)]); expect(calls()).toBe(n0 + 1)
    serve({ [p333()]: new Uint8Array(3) }); await expect(loadSimValues(meta, 'PRESSURE', 333, 0)).rejects.toThrow(DataError)
    serve(); await expect(loadSimValues(meta, 'PRESSURE', 333, 0)).resolves.toBeTruthy()
  })
  it('corners are in scene metres: the grid origin is added back, y is negative depth', async () => {
    serve()
    const g = (await loadSimGeometry(await loadSimMeta(), 0)).value
    let x0 = Infinity, x1 = -Infinity, y1 = -Infinity, y0 = Infinity
    for (let i = 0; i < g.corners.length; i += 3) { x0 = Math.min(x0, g.corners[i]); x1 = Math.max(x1, g.corners[i]); y0 = Math.min(y0, g.corners[i + 1]); y1 = Math.max(y1, g.corners[i + 1]) }
    expect(x0).toBeCloseTo(-206.37, 1); expect(x1).toBeCloseTo(1117.79, 1); expect(y0).toBeCloseTo(-3259.9, 1); expect(y1).toBeCloseTo(-2797.34, 1)
  })
  it('the version constants equal the manifest hashes, and the registry entries carry them', () => {
    expect(SIM_MODEL_VERSION).toBe('sha256:' + man.sim_model_meta.sha256); expect(SIM_SERIES_VERSION).toBe('sha256:' + man.sim_series.sha256)
    for (const id of ['sim_grid', 'sim_pressure', 'sim_swat', 'sim_sgas'] as const) expect(REGISTRY[id].datasetVersion).toBe(SIM_MODEL_VERSION)
    for (const id of ['sim_series_model', 'sim_series_measured'] as const) expect(REGISTRY[id].datasetVersion).toBe(SIM_SERIES_VERSION)
  })
  it('budgets (G45d-D3): each geometry file at most 3 MB and each property file at most 1 MB, compressed', () => {
    const m = metaJson()
    for (const p of m.parts) for (const f of p.geometry) expect(f.gz_bytes, f.stem).toBeLessThanOrEqual(3_000_000)
    for (const p of SIM_PROPS) for (const r of m.properties[p].steps) for (const f of r) expect(f.gz_bytes).toBeLessThanOrEqual(1_000_000)
    expect(simScopeBytes(m, 2)).toBe(m.parts.flatMap((p) => p.geometry).reduce((n, f) => n + f.gz_bytes, 0))
  })
  it('refuses a changed byte in a geometry file or a property file', async () => {
    const bad = (name: string) => { const b = new Uint8Array(read(name)); b[1000] ^= 1; return { [name]: b } }
    serve({ ...bad(geo0()), ...bad(p333()) })
    const meta = await loadSimMeta()
    await expect(loadSimGeometry(meta, 0)).rejects.toThrow(/checksum/)
    await expect(loadSimValues(meta, 'PRESSURE', 333, 0)).rejects.toThrow(/checksum/)
  })
  it('refuses a meta that is not the version this build knows', async () => {
    const m = metaJson(); m.grid.origin[0] += 1
    const bytes = new TextEncoder().encode(JSON.stringify(m))
    const sha = Buffer.from(await crypto.subtle.digest('SHA-256', bytes)).toString('hex')
    const mm = JSON.parse(manifest); mm.files.sim_model_meta = { ...mm.files.sim_model_meta, sha256: sha, bytes: bytes.length }
    serve({ [man.sim_model_meta.path]: bytes }, JSON.stringify(mm))
    await expect(loadSimMeta()).rejects.toThrow(/not the version/)
  })
  it('refuses a report step or a scope the meta does not have', async () => {
    serve()
    const meta = await loadSimMeta()
    await expect(loadSimValues(meta, 'PRESSURE', 12, 0)).rejects.toThrow(/no PRESSURE file/)
    await expect(loadSimGeometry(meta, 3)).rejects.toThrow(/no scope/)
  })
  it('validation refuses a class other than simulated, a changed banner, a wrong cell count, a missing file entry and a wrong unit', () => {
    const ok = (f: (m: any) => void) => { const m = metaJson(); f(m); return () => validateSimMeta(m) }
    expect(() => validateSimMeta(metaJson())).not.toThrow(); expect(() => validateSimSeries(seriesJson())).not.toThrow()
    expect(ok((m) => { m.class = 'measured' })).toThrow(/not simulated/)
    expect(ok((m) => { m.banner = 'Model output' })).toThrow(/banner/)
    expect(ok((m) => { m.parts[0].cells = 15257 })).toThrow(/do not hold/)
    expect(ok((m) => { m.parts[0].cells--; m.parts[0].geometry[0].cells-- })).toThrow(/active cells/)
    expect(ok((m) => { m.properties.SWAT.steps[3].pop() })).toThrow(/SWAT/)
    expect(ok((m) => { m.properties.PRESSURE.steps[3][1].sha256 = 'x' })).toThrow(/PRESSURE/)
    expect(ok((m) => { m.properties.PRESSURE.unit = 'psi' })).toThrow(/unit/)
    expect(ok((m) => { m.grid.dims = [108, 100] })).toThrow(/grid dims/)
    const s = seriesJson() as any; s.wells['P-F-12'].rows[3].model_wct = 'x'; expect(() => validateSimSeries(s)).toThrow(/not a number/)
    const s2 = seriesJson() as any; s2.banner = ''; expect(() => validateSimSeries(s2)).toThrow(/banner/)
  })
  it('decode refuses a wrong length, an index outside the grid, a non-finite number and values outside the stated range', () => {
    const g = metaJson().grid, n = 10
    expect(() => decodeSimGeometry(new ArrayBuffer(n * 99 - 1), n, g)).toThrow(/bytes/)
    const raw = new ArrayBuffer(n * 99); new DataView(raw).setFloat32(0, NaN, true)
    expect(() => decodeSimGeometry(raw, n, g)).toThrow(/finite/)
    expect(() => decodeSimGeometry(new ArrayBuffer(n * 99), n, g)).toThrow(/outside the grid/) // ijk all zero
    expect(() => decodeSimValues(new ArrayBuffer(n * 4 - 4), n, { min: 0, max: 0 })).toThrow(/bytes/)
    expect(() => decodeSimValues(new ArrayBuffer(n * 4), n, { min: 1, max: 2 })).toThrow(/the meta says/)
    const nan = new ArrayBuffer(n * 4); new DataView(nan).setFloat32(8, Infinity, true)
    expect(() => decodeSimValues(nan, n, { min: 0, max: 0 })).toThrow(/finite/)
  })
})

describe('colour scale reserved for the simulated class', () => {
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  it('no stop of the simulated scale is a stop of a measured or interpreted scale, and none is near one', () => {
    const others = [...SCALE_STOPS, ...GR_STOPS, NEGATIVE_COLOUR]
    for (const s of SIM_SCALE_STOPS) { expect(others, s).not.toContain(s); for (const o of others) expect(dist(hex(s), hex(o)), `${s} vs ${o}`).toBeGreaterThan(40) }
  })
  it('the scale runs dark to light and is sampled the same way as the legend', () => {
    const l = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    const pts = [0, 0.25, 0.5, 0.75, 1].map(simScaleBytes)
    for (let i = 1; i < pts.length; i++) expect(l(pts[i])).toBeGreaterThan(l(pts[i - 1]))
    expect(simScaleBytes(0)).toEqual(hex(SIM_SCALE_STOPS[0])); expect(simScaleBytes(1)).toEqual(hex(SIM_SCALE_STOPS.at(-1)!))
  })
  it('the class look of simulated is its own', () => {
    expect(SWATCH.simulated).not.toBe(SWATCH.measured)
    expect(new Set(CLASSES.map((c) => SWATCH[c])).size).toBe(CLASSES.length)
  })
  it('one fixed range per property; what lies outside it is counted, and it is a small share', async () => {
    expect(simStats([249, 250, 300, 450, 451, 500], SIM_RANGES.PRESSURE)).toEqual({ min: 249, max: 500, below: 1, above: 2 })
    serve()
    const meta = await loadSimMeta()
    for (const prop of SIM_PROPS) for (const s of [0, 177, 333]) { const v = (await loadSimValues(meta, prop, s, 2)).value, st = simStats(v, SIM_RANGES[prop]); expect((st.below + st.above) / v.length, `${prop} ${s}`).toBeLessThan(0.001) }
  })
  it('colours follow pressure on the fixed range: low is dark, high is light, equal values equal colours; a step change rewrites the same buffer', () => {
    const L = buildSimLayer(chunk([[1, 1, 1], [3, 1, 1]]) as SimGeometry, 1, null), a = L.geometry.getAttribute('color')
    L.setValues([270, 415], { min: 270, max: 415 })
    const arr = a.array as Float32Array, sum = (o: number) => arr[o] + arr[o + 1] + arr[o + 2]
    const top = (cell: number) => (cell * 36 + 4 * 6) * 3 // face 4 is the top face; 6 vertices a face
    expect(sum(top(0))).toBeLessThan(sum(top(1)))
    const before = a.array
    L.setValues([415, 270], { min: 270, max: 415 })
    expect(L.geometry.getAttribute('color')).toBe(a); expect(a.array).toBe(before); expect(sum(top(0))).toBeGreaterThan(sum(top(1)))
    L.dispose()
  })
})

describe('layer lifecycle (VX-3)', () => {
  it('dispose() frees the geometry and material of the cell layer and of the well dots', () => {
    const g = chunk([[1, 1, 1]]) as SimGeometry, L = buildSimLayer(g, 1, null)
    const spies = [vi.spyOn(L.geometry, 'dispose'), vi.spyOn(L.material, 'dispose')]
    L.dispose(); for (const s of spies) expect(s).toHaveBeenCalledTimes(1)
    const W = buildWellLayer([{ name: 'P-F-12', wellbore: '15/9-F-12', centres: [[0, -10, 0], [0, -20, 0]] }], 1)
    expect(W.points).toBe(2)
    const w = [vi.spyOn(W.geometry, 'dispose'), vi.spyOn(W.material, 'dispose')]
    W.dispose(); for (const s of w) expect(s).toHaveBeenCalledTimes(1)
  })
  it('the React wrappers go through useLayer (replaced or unmounted layers are disposed) and the app mounts the layer only while it is on', () => {
    const src = readFileSync(new URL('../src/scene/Layers.tsx', import.meta.url), 'utf8')
    expect(src).toMatch(/useLayer\(\(\) => buildSimLayer\(geometry\.value, ve, slice\), \[geometry, ve, slice\?\.axis, slice\?\.index\]\)/)
    expect(src).toMatch(/useLayer\(\(\) => buildWellLayer\(wells, ve\), \[wells, ve\]\)/)
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8')
    expect(app).toMatch(/\{layers\.sim && simShown && <>\s*<SimCellLayer/)
  })
  it('well dots: the centres of the listed cells that are loaded; a cell that is not loaded is left out', () => {
    const g = chunk([[1, 1, 1], [1, 1, 2], [1, 1, 4]])
    const w = wellCentres({ wells: { 'P-F-12': { wellbore: '15/9-F-12', completion_cells: [[1, 1, 1], [1, 1, 2], [1, 1, 3], [1, 1, 4]] } } }, g)
    expect(w[0].centres).toHaveLength(3); expect(wellLabel(w[0])).toBe('P-F-12 (15/9-F-12)'); expect(wellAnchor(w[0])![1]).toBeCloseTo(-15, 5)
    expect(wellAnchor({ centres: [] } as never)).toBeNull()
  })
  it('the ten real wells: three have cells in the smallest scope, all have cells in the whole model', async () => {
    serve()
    const meta = await loadSimMeta(), whole = wellCentres(meta, (await loadSimGeometry(meta, 2)).value)
    expect(whole).toHaveLength(10); for (const w of whole) expect(w.centres.length, w.name).toBeGreaterThan(10)
    const near = wellCentres(meta, (await loadSimGeometry(meta, 0)).value)
    for (const n of ['P-F-12', 'P-F-14', 'I-F-4']) expect(near.find((w) => w.name === n)!.centres.length).toBe(whole.find((w) => w.name === n)!.centres.length)
  })
})

describe('banner (VD-13)', () => {
  const meta = () => metaJson()
  it('renders meta.banner verbatim for every combination of props, and has no prop that can hide it', () => {
    const extras: Record<string, unknown>[] = [{}, { hidden: true }, { hide: true, show: false }, { className: 'sr-only' }, { style: { display: 'none' }, hidden: true }, { banner: '', visible: false }, { children: 'x', dismissible: true, onClose: () => {} }]
    for (const e of extras) {
      const html = renderToStaticMarkup(createElement(PilotBanner as never, { meta: meta(), ...e }))
      expect(html).toContain(SIMULATED_BANNER); expect(html).toContain('role="note"'); expect(html).not.toContain('hidden'); expect(html).not.toContain('display:none')
    }
    const m = { ...meta(), banner: 'Any text the meta carries' }
    expect(renderToStaticMarkup(createElement(PilotBanner, { meta: m }))).toContain('Any text the meta carries')
  })
  it('the legend, the chart view and the overlay carry it', () => {
    expect(legend()).toContain(SIMULATED_BANNER)
    expect(renderToStaticMarkup(createElement(SimChartsView, { meta: seriesJson() }))).toContain(SIMULATED_BANNER)
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8')
    expect(app).toMatch(/layers\.sim && simM && <div className=\{'fl-simov'[^]*<PilotBanner meta=\{simM\} \/>/)
  })
})

const shown = (over: Partial<SimShown> = {}, values = [270, 300]): SimShown => ({ prop: 'PRESSURE', scope: 0, seq: 177, geometry: labelled('sim_grid', chunk([[1, 1, 1], [2, 1, 2]]) as SimGeometry), values: labelled('sim_pressure', Float32Array.from(values)), ...over })
const legend = (s = shown(), slice: { axis: 0 | 1 | 2; index: number } | null = null) => renderToStaticMarkup(createElement(SimLegend, { meta: metaJson(), shown: s, slice, sceneDate: '2014-06-30' }))
describe('legend and controls', () => {
  it('the legend states the property, unit, fixed range, model date apart from the scene date, class and what is not drawn', () => {
    const html = legend()
    for (const t of ['Oil-phase pressure (bar)', '250', '450 bar', 'Model date 2012-08-07', 'report step 177', 'scene date, 2014-06-30', 'Simulated (operator’s model)', 'pinch-outs', 'All are inside the colour scale', 'not Top Hugin']) expect(html, t).toContain(t)
    expect(legend(shown(), { axis: 2, index: 21 })).toContain('Layer K 21')
  })
  it('the legend counts what is outside the scale and says when a saturation is not physical', () => {
    expect(legend(shown({}, [100, 600]))).toContain('1 below and 1 above the colour scale')
    const s = legend(shown({ prop: 'SWAT' }, [-0.018, 1.049]))
    expect(s).toContain('\u22120.018 to 1.049'); expect(s).toContain('not corrected'); expect(legend(shown({ prop: 'SWAT' }, [0.2, 1]))).not.toContain('not corrected')
  })
  const controls = (o: object) => renderToStaticMarkup(createElement(SimControls, { meta: metaJson(), view: initialSim(''), set: () => {}, shown: shown(), slice: null, sliceOnly: false, loading: false, failed: false, retry: () => {}, ...o }))
  it('controls: property, cells with size, a date slider that reads as a date, slices; slice only when asked', () => {
    const html = controls({})
    for (const t of ['Water saturation', 'Gas saturation', 'Whole model (183,545 cells', 'type="range"', 'max="28"', 'aria-valuetext="2016-08-06, report 333"', 'Play dates', 'All cells (outside faces)']) expect(html, t).toContain(t)
    const s = controls({ sliceOnly: true, slice: { axis: 2, index: 2 } })
    expect(s).not.toContain('All cells (outside faces)'); expect(s).toContain('One slice at a time'); expect(s).toContain('2 (1 cells)')
  })
  it('the layer is off by default and URL parameters set it up', () => {
    expect(LAYERS.find((l) => l.id === 'sim')!.defaultOn).toBe(false)
    expect(initialLayers('')).toMatchObject({ sim: false }); expect(initialLayers('?sim=1')).toMatchObject({ sim: true }); expect(initialLayers('?layers=sim')).toMatchObject({ sim: true })
    expect(initialSim('')).toEqual({ prop: 'PRESSURE', scope: 0, step: 333, axis: null, index: null })
    expect(initialSim('?simprop=SWAT&simscope=2&simstep=177&simk=10')).toEqual({ prop: 'SWAT', scope: 2, step: 177, axis: 2, index: 10 })
    expect(initialSim('?simj=40')).toMatchObject({ axis: 1, index: 40 }); expect(initialSim('?simprop=x&simscope=9&simk=0')).toEqual(initialSim(''))
    expect(simStepOf(metaJson(), 5)).toBe(333); expect(simStepOf(metaJson(), 0)).toBe(0)
    const idle = { status: 'idle' } as const
    const html = renderToStaticMarkup(createElement(LayerControls, { on: initialLayers('?sim=1'), set: () => {}, status: { thickness: idle, faults: idle, gr: idle, sim: idle }, extra: { sim: createElement('i', { id: 'x' }) } }))
    expect(html).toContain('Reservoir model (simulated)'); expect(html).toContain('id="x"')
  })
  it('the inspector entry and the registry: model values are simulated (operator’s model), the measured lines measured', () => {
    expect(CATALOG.simmodel.cls).toBe('simulated'); expect(CATALOG.simmodel.what).toContain('not a measurement')
    for (const id of ['sim_grid', 'sim_pressure', 'sim_swat', 'sim_sgas', 'sim_series_model'] as const) expect(REGISTRY[id]).toMatchObject({ class: 'simulated', model: 'operator' })
    expect(REGISTRY.sim_series_measured.class).toBe('measured')
    expect(REGISTRY.sim_pressure.processing[0].step).toContain('not re-run or adjusted')
  })
})

describe('model versus measured charts: gaps (never drawn to zero)', () => {
  const rows = [
    { month: '2010-01', model_wct: 0.1, meas_wct: 0.1 }, { month: '2010-02', model_wct: 0.2, meas_wct: null }, { month: '2010-03', model_wct: 0.3 },
    { month: '2010-04', model_wct: 0.4, meas_wct: 0.4 }, { month: '2010-06', model_wct: 0.6, meas_wct: 0.6 }, { month: '2010-07', model_wct: 0.7, meas_wct: 0.7 },
  ]
  it('a missing value ends a run; so does a missing month', () => {
    expect(seriesRuns(rows, 'model_wct').map((r) => r.length)).toEqual([4, 2])
    expect(seriesRuns(rows, 'meas_wct').map((r) => r.length)).toEqual([1, 1, 2])
  })
  it('the path has one move per run, and a single month is a dot, not a line to zero', () => {
    const p = runsPath(seriesRuns(rows, 'meas_wct'), (m) => m - monthNumber('2010-01'), (v) => v * 10)
    expect(p.d.match(/M/g)).toHaveLength(1); expect(p.dots).toHaveLength(2)
    expect(p.d).not.toMatch(/ 0\.0(L|$)/)
    expect(runsPath([], (m) => m, (v) => v)).toEqual({ d: '', dots: [] })
  })
  it('the real series: P-F-12 has 33 measured pressure months of 107 and the runs break at the gaps', () => {
    const r = seriesJson().wells['P-F-12'].rows
    expect(r).toHaveLength(107); expect(seriesStat(r, 'meas_bhp_bar').n).toBe(33); expect(seriesStat(r, 'model_bhp_bar').n).toBe(102)
    const runs = seriesRuns(r, 'meas_bhp_bar'); expect(runs.reduce((n, x) => n + x.length, 0)).toBe(33)
    for (const run of runs) for (const p of run) expect(p.v).toBeGreaterThan(0)
  })
  it('y ranges: water cut is fixed 0 to 1; gas-oil ratio starts at 0; pressure follows the data', () => {
    const r = seriesJson().wells['P-F-14'].rows
    expect(yRange(SERIES[0], r)).toEqual([0, 1]); expect(yRange(SERIES[1], r)[0]).toBe(0)
    const [lo, hi] = yRange(SERIES[2], r); expect(lo).toBeGreaterThan(0); expect(hi).toBeGreaterThan(lo)
  })
  it('the view: five wells, three charts each, the legend says which line is which with the class, the note about oil rate, no value of zero invented', () => {
    const html = renderToStaticMarkup(createElement(SimChartsView, { meta: seriesJson() }))
    expect(html.match(/data-chart="/g)).toHaveLength(15)
    for (const t of ['P-F-12 (15/9-F-12)', 'P-F-1C (15/9-F-1 C)', 'at 2,705 m', 'P-F-14 (15/9-F-14)', 'Dashed line: model', 'Solid line: measured', 'Simulated (operator’s model)', 'Measured', NOT_COMPARED_NOTE, 'Water cut (fraction)', 'Gas-oil ratio (Sm3/Sm3)', 'Bottom-hole pressure (bar)', 'never drawn to zero']) expect(html, t).toContain(t)
    expect(html).toContain('class="crv sim"'); expect(html).toContain('class="crv meas"')
  })
})
