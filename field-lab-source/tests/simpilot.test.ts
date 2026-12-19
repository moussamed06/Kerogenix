// G4.5d simulation pilot: loaders and their refusals, face culling, the reserved colour scale, the banner, the model-versus-measurement charts, disposal (VD-12, VD-13, VX-3).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, decodeSimGeometry, decodeSimPressure, loadSimGeometry, loadSimPilotMeta, loadSimPressure, validateSimMeta, type SimGeometry, type SimPilotMeta } from '../src/data/access'
import { CLASSES, REGISTRY, SIM_GEOMETRY_VERSION, SIM_PILOT_VERSION, SIM_PRESSURE_VERSIONS, SIM_SCALE_STOPS, SIMULATED_BANNER, SWATCH } from '../src/data/meta'
import { SCALE_STOPS, NEGATIVE_COLOUR } from '../src/scene/thickness'
import { GR_STOPS } from '../src/scene/grpath'
import { buildSimLayer, buildWellLayer, kLayers, kWithMostCells, MATCH_TOL_M, selectFaces, simRange, simScaleBytes, wellAnchor, wellCentres, wellLabel } from '../src/scene/simpressure'
import { PilotBanner } from '../src/app/SimBanner'
import { SimChartsView } from '../src/app/simcharts'
import { initialLayers, initialSim, LAYERS, LayerControls, SimControls, SimLegend } from '../src/app/layers'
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
const metaJson = (): SimPilotMeta => JSON.parse(read(man.sim_pilot_meta.path).toString('utf8'))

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
    expect(selectFaces(g, 1).count).toBe(12)
    expect(selectFaces(g, 2).count).toBe(6)
    expect(selectFaces(g, 3).count).toBe(0)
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

describe('real chunk', () => {
  it('culls the internal faces of the 15,258 cells: 16,798 faces remain (all layers), 33,596 triangles', async () => {
    serve()
    const meta = await loadSimPilotMeta(), g = (await loadSimGeometry(meta)).value
    expect(g.cells).toBe(15258)
    const all = selectFaces(g, null)
    expect(all.count).toBe(16798)
    expect(all.count).toBeLessThan(g.cells * 6)
    expect(kLayers(g)).toHaveLength(63); expect(kLayers(g).reduce((n, l) => n + l.cells, 0)).toBe(15258)
    const k = kWithMostCells(g)
    expect(kLayers(g).find((l) => l.k === k)!.cells).toBe(Math.max(...kLayers(g).map((l) => l.cells)))
    expect(selectFaces(g, k).count).toBe(kLayers(g).find((l) => l.k === k)!.cells * 6)
  })
})

describe('loaders (VD-12: every mismatch throws)', () => {
  it('load the meta, the geometry and each report step, labelled Simulated', async () => {
    serve()
    const meta = await loadSimPilotMeta()
    expect(meta.class).toBe('simulated'); expect(meta.banner).toBe(SIMULATED_BANNER)
    const g = await loadSimGeometry(meta)
    expect(g.meta.class).toBe('simulated'); expect(g.value.corners.length).toBe(15258 * 24); expect(g.value.ijk.length).toBe(15258 * 3)
    for (const s of meta.steps) {
      const p = await loadSimPressure(meta, s.seq)
      expect(p.meta.class).toBe('simulated'); expect(p.value.length).toBe(15258)
      const f = meta.files[`pilot-pressure-${String(s.seq).padStart(3, '0')}`]
      expect(Math.min(...p.value)).toBeCloseTo(f.min!, 2); expect(Math.max(...p.value)).toBeCloseTo(f.max!, 2)
    }
  })
  it('corners are in scene metres: the grid origin is added back, y is negative depth', async () => {
    serve()
    const meta = await loadSimPilotMeta(), g = (await loadSimGeometry(meta)).value
    let x0 = Infinity, x1 = -Infinity, y1 = -Infinity, y0 = Infinity
    for (let i = 0; i < g.corners.length; i += 3) { x0 = Math.min(x0, g.corners[i]); x1 = Math.max(x1, g.corners[i]); y0 = Math.min(y0, g.corners[i + 1]); y1 = Math.max(y1, g.corners[i + 1]) }
    expect(x0).toBeCloseTo(-206.37, 1); expect(x1).toBeCloseTo(1117.79, 1); expect(y0).toBeCloseTo(-3259.9, 1); expect(y1).toBeCloseTo(-2797.34, 1)
  })
  it('the version constants equal the manifest hashes, and the registry entries carry the meta version', () => {
    expect(SIM_PILOT_VERSION).toBe('sha256:' + man.sim_pilot_meta.sha256)
    expect(SIM_GEOMETRY_VERSION).toBe('sha256:' + man['sim/pilot-geometry'].sha256)
    for (const [seq, v] of Object.entries(SIM_PRESSURE_VERSIONS)) expect(v).toBe('sha256:' + man[`sim/pilot-pressure-${seq.padStart(3, '0')}`].sha256)
    for (const id of ['sim_pressure_pilot', 'sim_series_model', 'sim_series_measured'] as const) expect(REGISTRY[id].datasetVersion).toBe(SIM_PILOT_VERSION)
  })
  it('refuses a changed byte in the geometry file (checksum)', async () => {
    const bad = new Uint8Array(read(man['sim/pilot-geometry'].path)); bad[1000] ^= 1
    serve({ [man['sim/pilot-geometry'].path]: bad })
    const meta = await loadSimPilotMeta()
    await expect(loadSimGeometry(meta)).rejects.toThrow(/checksum/)
  })
  it('refuses a changed byte in a pressure file', async () => {
    const bad = new Uint8Array(read(man['sim/pilot-pressure-333'].path)); bad[500] ^= 1
    serve({ [man['sim/pilot-pressure-333'].path]: bad })
    const meta = await loadSimPilotMeta()
    await expect(loadSimPressure(meta, 333)).rejects.toThrow(DataError)
  })
  it('refuses a meta that is not the version this build knows', async () => {
    const m = metaJson(); m.grid.origin[0] += 1
    const bytes = new TextEncoder().encode(JSON.stringify(m))
    const sha = Buffer.from(await crypto.subtle.digest('SHA-256', bytes)).toString('hex')
    const mm = JSON.parse(manifest); mm.files.sim_pilot_meta = { ...mm.files.sim_pilot_meta, sha256: sha, bytes: bytes.length }
    serve({ [man.sim_pilot_meta.path]: bytes }, JSON.stringify(mm))
    await expect(loadSimPilotMeta()).rejects.toThrow(/not the version/)
  })
  it('refuses a report step the meta does not have', async () => {
    serve()
    const meta = await loadSimPilotMeta()
    await expect(loadSimPressure(meta, 12)).rejects.toThrow(/no pressure file/)
  })
  it('validateSimMeta refuses a class other than simulated, a changed banner, a wrong cell count and a missing file', () => {
    const ok = (f: (m: any) => void) => { const m = metaJson(); f(m); return () => validateSimMeta(m) }
    expect(() => validateSimMeta(metaJson())).not.toThrow()
    expect(ok((m) => { m.class = 'measured' })).toThrow(/not simulated/)
    expect(ok((m) => { m.banner = 'Model output' })).toThrow(/banner/)
    expect(ok((m) => { m.files['pilot-geometry'].cells = 15257 })).toThrow(/geometry raw size/)
    expect(ok((m) => { delete m.files['pilot-pressure-177'] })).toThrow(/pressure file entry/)
    expect(ok((m) => { m.files['pilot-pressure-177'].raw_bytes = 4 })).toThrow(/size or checksum/)
    expect(ok((m) => { m.grid.dims = [108, 100] })).toThrow(/grid dims/)
    expect(ok((m) => { m.series.wells['P-F-12'][3].model_wct = 'x' })).toThrow(/not a number/)
  })
  it('decode refuses a wrong length, an index outside the grid, a non-finite number and values outside the stated range', () => {
    const meta = metaJson(), n = 15258
    expect(() => decodeSimGeometry(new ArrayBuffer(n * 99 - 1), meta)).toThrow(/bytes/)
    const raw = new ArrayBuffer(n * 99); new DataView(raw).setFloat32(0, NaN, true)
    expect(() => decodeSimGeometry(raw, meta)).toThrow(/finite/)
    const raw2 = new ArrayBuffer(n * 99); expect(() => decodeSimGeometry(raw2, meta)).toThrow(/outside the grid/) // ijk all zero
    expect(() => decodeSimPressure(new ArrayBuffer(n * 4 - 4), meta, 333)).toThrow(/bytes/)
    expect(() => decodeSimPressure(new ArrayBuffer(n * 4), meta, 333)).toThrow(/the meta says/)
    const nan = new ArrayBuffer(n * 4); new DataView(nan).setFloat32(8, Infinity, true)
    expect(() => decodeSimPressure(nan, meta, 333)).toThrow(/finite/)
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
  it('one range for all steps: lowest minimum and highest maximum, rounded outward to 5 bar', () => {
    const m = metaJson()
    expect(simRange(m)).toEqual({ min: 270, max: 415 })
    expect(simRange({ steps: [{ seq: 1, date: 'x' }], files: { 'pilot-pressure-001': { min: 280, max: 300 } } } as never)).toEqual({ min: 280, max: 300 })
  })
  it('colours follow pressure on the fixed range: low is dark, high is light, equal values equal colours; a step change rewrites the same buffer', () => {
    const L = buildSimLayer(chunk([[1, 1, 1], [3, 1, 1]]) as SimGeometry, 1, null), a = L.geometry.getAttribute('color')
    L.setPressure([270, 415], { min: 270, max: 415 })
    const arr = a.array as Float32Array, sum = (o: number) => arr[o] + arr[o + 1] + arr[o + 2]
    const top = (cell: number) => (cell * 36 + 4 * 6) * 3 // face 4 is the top face; 6 vertices a face
    expect(sum(top(0))).toBeLessThan(sum(top(1)))
    const before = a.array
    L.setPressure([415, 270], { min: 270, max: 415 })
    expect(L.geometry.getAttribute('color')).toBe(a); expect(a.array).toBe(before); expect(sum(top(0))).toBeGreaterThan(sum(top(1)))
    L.dispose()
  })
})

describe('layer lifecycle (VX-3)', () => {
  it('dispose() frees the geometry and material of the cell layer and of the well lines', () => {
    const g = chunk([[1, 1, 1]]) as SimGeometry, L = buildSimLayer(g, 1, null)
    const spies = [vi.spyOn(L.geometry, 'dispose'), vi.spyOn(L.material, 'dispose')]
    L.dispose(); for (const s of spies) expect(s).toHaveBeenCalledTimes(1)
    const W = buildWellLayer([{ name: 'P-F-12', wellbore: '15/9-F-12', centres: [[[0, -10, 0], [0, -20, 0]]] }], 1)
    expect(W.segments).toBe(1)
    const w = [vi.spyOn(W.geometry, 'dispose'), vi.spyOn(W.material, 'dispose')]
    W.dispose(); for (const s of w) expect(s).toHaveBeenCalledTimes(1)
  })
  it('the React wrappers go through useLayer (replaced or unmounted layers are disposed) and the app mounts the layer only while it is on', () => {
    const src = readFileSync(new URL('../src/scene/Layers.tsx', import.meta.url), 'utf8')
    expect(src).toMatch(/useLayer\(\(\) => \{ const l = buildSimLayer\(geometry\.value, ve, k\)[^]*\[geometry, ve, k\]\)/)
    expect(src).toMatch(/useLayer\(\(\) => buildWellLayer\(wells, ve\), \[wells, ve\]\)/)
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8')
    expect(app).toMatch(/layers\.sim && simGeo && simData\.shown/)
  })
  it('well lines: the completion cells in the file, in the order listed; a cell that is not in the file is left out and breaks the line', () => {
    const g = chunk([[1, 1, 1], [1, 1, 2], [1, 1, 4]])
    const w = wellCentres({ wells: { 'P-F-12': { wellbore: '15/9-F-12', completion_cells: [[1, 1, 1], [1, 1, 2], [1, 1, 3], [1, 1, 4]] } } }, g)
    expect(w[0].centres.map((r) => r.length)).toEqual([2, 1])
    expect(wellLabel(w[0])).toBe('P-F-12 (15/9-F-12)')
    expect(wellAnchor(w[0])![1]).toBeCloseTo(-15, 5)
  })
  it('the three real wells have centres in the file and a label with the wellbore', async () => {
    serve()
    const meta = await loadSimPilotMeta(), g = (await loadSimGeometry(meta)).value, w = wellCentres(meta, g)
    expect(w.map(wellLabel).sort()).toEqual(['I-F-4 (15/9-F-4)', 'P-F-12 (15/9-F-12)', 'P-F-14 (15/9-F-14)'])
    const at = new Set(Array.from({ length: g.cells }, (_, c) => g.ijk.slice(c * 3, c * 3 + 3).join(',')))
    for (const x of w) {
      let last = '', n = 0
      for (const c of [...meta.wells[x.name].completion_cells].sort((a, b) => a[2] - b[2])) { const k = c.join(','); if (at.has(k) && k !== last) n++; last = at.has(k) ? k : '' }
      expect(x.centres.flat().length, x.name).toBe(n)
      expect(n, x.name).toBeGreaterThan(30)
    }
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
  it('the legend, the controls-free chart view and the overlay carry it', async () => {
    const m = meta()
    expect(renderToStaticMarkup(createElement(SimLegend, { meta: m, seq: 333, k: null, faces: null }))).toContain(SIMULATED_BANNER)
    expect(renderToStaticMarkup(createElement(SimChartsView, { meta: m }))).toContain(SIMULATED_BANNER)
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8')
    expect(app).toMatch(/layers\.sim && simM && <div className=\{'fl-simov'[^]*<PilotBanner meta=\{simM\} \/>/)
  })
})

describe('legend and controls', () => {
  it('the legend states the property, unit, fixed range, step date, class and what is not drawn', () => {
    const html = renderToStaticMarkup(createElement(SimLegend, { meta: metaJson(), seq: 177, k: null, faces: null }))
    for (const t of ['Oil-phase pressure (bar)', '270 bar', '415 bar', 'Report step 177, 2012-08-07', 'Simulated (operator’s model)', 'pinch-outs', 'same scale is used for all three steps']) expect(html, t).toContain(t)
    expect(renderToStaticMarkup(createElement(SimLegend, { meta: metaJson(), seq: 0, k: 21, faces: null }))).toContain('Layer K 21')
  })
  it('step selector: three radio buttons with date and report number; layer selector offers "All layers" except on the phone', () => {
    const m = metaJson(), layers = [{ k: 1, cells: 5 }, { k: 2, cells: 7 }]
    const html = renderToStaticMarkup(createElement(SimControls, { meta: m, step: 333, onStep: () => {}, layers, k: null, onK: () => {}, phone: false, loading: false }))
    expect(html.match(/type="radio"/g)).toHaveLength(3)
    for (const t of ['2007-12-31 (report 0)', '2012-08-07 (report 177)', '2016-08-06 (report 333)', 'All layers', 'K 1 (5 cells)']) expect(html, t).toContain(t)
    const ph = renderToStaticMarkup(createElement(SimControls, { meta: m, step: 333, onStep: () => {}, layers, k: 2, onK: () => {}, phone: true, loading: false }))
    expect(ph).not.toContain('All layers'); expect(ph).toContain('one layer at a time')
  })
  it('the layer is off by default and URL parameters set it up', () => {
    expect(LAYERS.find((l) => l.id === 'sim')!.defaultOn).toBe(false)
    expect(initialLayers('')).toMatchObject({ sim: false }); expect(initialLayers('?sim=1')).toMatchObject({ sim: true }); expect(initialLayers('?layers=sim')).toMatchObject({ sim: true })
    expect(initialSim('')).toEqual({ step: 333, k: null })
    expect(initialSim('?simstep=177&simk=10')).toEqual({ step: 177, k: 10 })
    expect(initialSim('?simstep=5&simk=0')).toEqual({ step: 333, k: null })
    const idle = { status: 'idle' } as const
    const html = renderToStaticMarkup(createElement(LayerControls, { on: initialLayers('?sim=1'), set: () => {}, status: { thickness: idle, faults: idle, gr: idle, sim: idle }, extra: { sim: createElement('i', { id: 'x' }) } }))
    expect(html).toContain('Model pressure (pilot)'); expect(html).toContain('id="x"')
  })
  it('the inspector entry takes its class from the registry', () => {
    expect(CATALOG.simpilot.cls).toBe('simulated'); expect(CATALOG.simpilot.what).toContain('not a measurement')
  })
  it('registry: the model lines are simulated, the measured lines are measured, the pilot cells are simulated and operator model', () => {
    expect(REGISTRY.sim_pressure_pilot.class).toBe('simulated'); expect(REGISTRY.sim_series_model.class).toBe('simulated'); expect(REGISTRY.sim_series_measured.class).toBe('measured')
    expect(REGISTRY.sim_pressure_pilot).toMatchObject({ model: 'operator', units: 'bar', reportStep: 'report steps 0, 177, 333 (2007-12-31, 2012-08-07, 2016-08-06)' })
    expect(REGISTRY.sim_pressure_pilot.processing[0].step).toBe('Equinor’s Eclipse 100 run as delivered; read by this project’s own readers (pipeline/eclbin.py, simgrid.py); not re-run or adjusted')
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
    const m = metaJson(), r = m.series.wells['P-F-12']
    expect(r).toHaveLength(107); expect(seriesStat(r, 'meas_bhp_bar').n).toBe(33); expect(seriesStat(r, 'model_bhp_bar').n).toBe(102)
    const runs = seriesRuns(r, 'meas_bhp_bar'); expect(runs.reduce((n, x) => n + x.length, 0)).toBe(33)
    for (const run of runs) for (const p of run) expect(p.v).toBeGreaterThan(0)
  })
  it('y ranges: water cut is fixed 0 to 1; gas-oil ratio starts at 0; pressure follows the data', () => {
    const r = metaJson().series.wells['P-F-14']
    expect(yRange(SERIES[0], r)).toEqual([0, 1]); expect(yRange(SERIES[1], r)[0]).toBe(0)
    const [lo, hi] = yRange(SERIES[2], r); expect(lo).toBeGreaterThan(0); expect(hi).toBeGreaterThan(lo)
  })
  it('the view: two wells, three charts each, the legend says which line is which with the class, the note about oil rate, no value of zero invented', () => {
    const html = renderToStaticMarkup(createElement(SimChartsView, { meta: metaJson() }))
    expect(html.match(/data-chart="/g)).toHaveLength(6)
    for (const t of ['P-F-12 (15/9-F-12)', 'P-F-14 (15/9-F-14)', 'Dashed line: model', 'Solid line: measured', 'Simulated (operator’s model)', 'Measured', NOT_COMPARED_NOTE, 'Water cut (fraction)', 'Gas-oil ratio (Sm3/Sm3)', 'Bottom-hole pressure (bar)', 'never drawn to zero']) expect(html, t).toContain(t)
    expect(html).toContain('class="crv sim"'); expect(html).toContain('class="crv meas"')
  })
})
