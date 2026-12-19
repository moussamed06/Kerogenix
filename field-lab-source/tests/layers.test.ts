// G4.5b display layers: loaders, decode, legend text, negative colour, disposal, no clipping (VB-5, VB-10, VB-12).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gunzipSync, gzipSync } from 'node:zlib'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, decodeThickness, loadFaults, loadThickness, labelFaults, validateThicknessMeta } from '../src/data/access'
import { FAULT_LABEL, NEGATIVE_BAND_NOTE, REGISTRY } from '../src/data/meta'
import { BLOCK } from '../src/data/scene'
import { FaultLegend, initialLayers, LayerControls, LAYERS, ThicknessLegend } from '../src/app/layers'
import { buildFaultLayer, buildThicknessLayer, negativeBytes, NEGATIVE_COLOUR, scaleBytes, scaleLut } from '../src/scene/thickness'
import { CATALOG } from '../src/catalog'

const PUB = new URL('../public/data/', import.meta.url), SRC = new URL('../data/', import.meta.url)
const manifest = readFileSync(new URL('manifest.json', PUB), 'utf8')
const man = JSON.parse(manifest).files
const read = (name: string) => readFileSync(new URL(name, PUB))
const checks = JSON.parse(readFileSync(new URL('thickness-checks.json', SRC), 'utf8'))

afterEach(() => vi.unstubAllGlobals())
/** Serves public/data, with optional replacements keyed by file name. */
function serve(over: Record<string, Uint8Array | string> = {}, man2: string = manifest) {
  vi.stubGlobal('fetch', vi.fn((u: string) => {
    const name = u.split('/').pop()!
    const body = name === 'manifest.json' ? man2 : over[name] ?? read(name)
    return Promise.resolve(new Response(body as BodyInit, { status: 200 }))
  }))
}
const sha = async (b: Uint8Array) => Buffer.from(await crypto.subtle.digest('SHA-256', b as BufferSource)).toString('hex')
/** A manifest whose entry for `key` describes replacement bytes (so the checksum passes and the content checks must catch it). */
async function remanifest(key: string, bytes: Uint8Array) {
  const m = JSON.parse(manifest); m.files[key] = { ...m.files[key], sha256: await sha(bytes), bytes: bytes.length }; return JSON.stringify(m)
}
/** The decompressed thickness bytes (the manifest names the .gz). */
const rawBin = () => gunzipSync(read(man.thickness.path))
const metaJson = () => JSON.parse(read(man.thickness_meta.path).toString('utf8'))
const faultsJson = () => JSON.parse(read(man.faults.path).toString('utf8'))
const te = (o: unknown) => new TextEncoder().encode(JSON.stringify(o))

describe('loadThickness', () => {
  it('loads, checks and labels the thickness export as Interpreted', async () => {
    serve()
    const t = await loadThickness()
    expect(t.id).toBe('hugin_thickness_gross')
    expect(t.meta.class).toBe('interpreted')
    expect(t.value.rows).toBe(233); expect(t.value.cols).toBe(233)
  })
  it('decodes to the recorded checks: node count, min, max and negative count', async () => {
    serve()
    const g = (await loadThickness()).value, s = checks.scene_block_stats
    expect(g.nodes).toBe(checks.export.nodes); expect(g.nodes).toBe(s.common_nodes)
    expect(g.negative).toBe(s.negative); expect(g.negative).toBe(1301)
    expect(Math.abs(g.min - s.min)).toBeLessThan(checks.quantisation_limit_m)
    expect(Math.abs(g.max - s.max)).toBeLessThan(checks.quantisation_limit_m)
    expect(g.min).toBeLessThan(0)  // the negative values are kept, not floored
  })
  it('decodes individual nodes with the documented formula, from an independent read of the bytes', async () => {
    serve()
    const g = (await loadThickness()).value, m = metaJson(), raw = rawBin()
    const u16 = (off: number, i: number) => raw.readUInt16LE(off + i * 2)
    let checked = 0
    for (const i of [0, 233 * 100 + 90, 233 * 116 + 116, 233 * 140 + 30, 233 * 232 + 232, 233 * 60 + 200]) {
      const ct = u16(m.layout.arrays.tvt.byte_offset, i)
      if (ct === 0) { expect(g.tvt[i]).toBeNaN(); continue }
      expect(g.tvt[i]).toBeCloseTo(m.layout.arrays.tvt.offset + (ct - 1) * m.layout.arrays.tvt.scale, 3)
      const cb = u16(m.layout.arrays.base.byte_offset, i), ctop = u16(m.layout.arrays.top.byte_offset, i)
      expect(g.base[i] - g.top[i]).toBeCloseTo(m.layout.arrays.base.offset + (cb - 1) * m.layout.arrays.base.scale - (m.layout.arrays.top.offset + (ctop - 1) * m.layout.arrays.top.scale), 3)
      expect(Math.abs(g.tvt[i] - (g.base[i] - g.top[i]))).toBeLessThan(0.01)
      checked++
    }
    expect(checked).toBeGreaterThanOrEqual(3)
    const lowest = g.tvt.indexOf(g.min); expect(g.tvt[lowest]).toBeLessThan(-68)
  })
  it('places every node inside the block (affine fit from the meta)', async () => {
    serve()
    const g = (await loadThickness()).value
    for (let i = 0; i < g.tvt.length; i++) if (!Number.isNaN(g.tvt[i])) {
      expect(g.x[i]).toBeGreaterThan(BLOCK.x0 - 20); expect(g.x[i]).toBeLessThan(BLOCK.x1 + 20)
      expect(g.z[i]).toBeGreaterThan(BLOCK.z0 - 20); expect(g.z[i]).toBeLessThan(BLOCK.z1 + 20)
    }
  })
  it('refuses a binary that does not match the manifest checksum', async () => {
    const b = new Uint8Array(read(man.thickness.path)); b[1000] ^= 1
    serve({ [man.thickness.path]: b })
    await expect(loadThickness()).rejects.toThrow(/checksum/)
  })
  it('ships only the deterministic gzip, hashed as served, with the raw SHA-256 and length in the meta', () => {
    const m = metaJson(), gz = read(man.thickness.path), raw = rawBin()
    expect(man.thickness.path).toBe(`thickness.${man.thickness.sha256.slice(0, 16)}.bin.gz`)
    expect(createHash('sha256').update(gz).digest('hex')).toBe(man.thickness.sha256)
    expect(m.layout.served).toMatchObject({ file: man.thickness.path, encoding: 'gzip', bytes: gz.length, sha256: man.thickness.sha256 })
    expect(createHash('sha256').update(raw).digest('hex')).toBe(m.layout.sha256)
    expect(m.layout.sha256.startsWith('f540a14bf0793da2')).toBe(true)
    expect(raw.length).toBe(m.layout.bytes); expect(raw.length).toBe(325734)
    expect(gz.length).toBeLessThan(300 * 1024)
    expect(gz.readUInt32LE(4)).toBe(0) // gzip header mtime is 0
    expect(readdirSync(PUB).filter((f) => /^thickness\..*\.bin$/.test(f))).toEqual([])
  })
  it('refuses a wrong raw checksum or length in the meta, and a meta naming a different served file', async () => {
    for (const [patch, re] of [
      [(m: any) => { m.layout.sha256 = '0'.repeat(64) }, /does not match the checksum in the meta/],
      [(m: any) => { m.layout.served.sha256 = '0'.repeat(64) }, /different file/],
      [(m: any) => { m.layout.served.file = 'thickness.0000000000000000.bin.gz' }, /different file/],
      [(m: any) => { delete m.layout.served }, /served file/],
    ] as [(m: any) => void, RegExp][]) {
      const m = metaJson(); patch(m); const b = te(m)
      serve({ [man.thickness_meta.path]: b }, await remanifest('thickness_meta', b))
      await expect(loadThickness()).rejects.toThrow(re)
    }
  })
  it('gunzip rejects non-gzip data and output longer than the meta states', async () => {
    const { gunzip } = await import('../src/data/access')
    const ab = (u: Uint8Array) => u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength) as ArrayBuffer
    await expect(gunzip(ab(new Uint8Array(100).fill(7)), 1000)).rejects.toThrow(/could not be decompressed/)
    await expect(gunzip(ab(new Uint8Array(gzipSync(new Uint8Array(5000)))), 1000)).rejects.toThrow(/longer than/)
    await expect(gunzip(ab(new Uint8Array(gzipSync(new Uint8Array(500)))), 1000)).resolves.toHaveProperty('byteLength', 500)
    const ok = await gunzip(ab(new Uint8Array(read(man.thickness.path))), 325734)
    expect(ok.byteLength).toBe(325734)
  })
  it('refuses a manifest hash that is not the version built into the app', async () => {
    const b = new Uint8Array(read(man.thickness.path)); b[10] ^= 1
    serve({ [man.thickness.path]: b }, await remanifest('thickness', b))
    await expect(loadThickness()).rejects.toThrow(/version this app was built for/)
  })
  it('refuses a missing manifest entry and a wrong label, version or size in the meta', async () => {
    serve({}, JSON.stringify({ version: 1, files: { scene: man.scene } }))
    await expect(loadThickness()).rejects.toThrow(/no valid thickness entry/)
    const bad: [string, (m: any) => void][] = [
      ['label', (m) => { m.label = 'thickness' }], ['version', (m) => { m.version = 2 }], ['class', (m) => { m.class = 'Computed' }],
      ['bytes', (m) => { m.layout.bytes -= 2 }], ['order', (m) => { m.layout.order = ['base', 'top', 'tvt'] }], ['block', (m) => { m.block.x0 = -1000 }],
      ['scale', (m) => { m.layout.arrays.tvt.scale = 0 }], ['endian', (m) => { m.layout.endian = 'big' }],
    ]
    for (const [what, f] of bad) { const m = metaJson(); f(m); expect(() => validateThicknessMeta(m), what).toThrow(DataError) }
  })
  it('refuses data where TVT is not Base minus Top, or a node is missing from one array', async () => {
    const m = metaJson(), raw = new Uint8Array(rawBin()), n = 233 * 233
    const v = new DataView(raw.buffer, raw.byteOffset, raw.byteLength)
    const i = 233 * 116 + 116
    const off = m.layout.arrays.tvt.byte_offset + i * 2
    v.setUint16(off, v.getUint16(off, true) + 500, true)
    expect(() => decodeThickness(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer, m)).toThrow(/not Base minus Top/)
    const raw2 = new Uint8Array(rawBin()), v2 = new DataView(raw2.buffer, raw2.byteOffset, raw2.byteLength)
    v2.setUint16(m.layout.arrays.base.byte_offset + i * 2, 0, true)
    expect(() => decodeThickness(raw2.buffer.slice(raw2.byteOffset, raw2.byteOffset + raw2.byteLength) as ArrayBuffer, m)).toThrow(/some arrays and not in others/)
    expect(n * 6).toBe(raw.length)
  })
})

describe('loadFaults', () => {
  it('loads and labels Top and Base Hugin traces', async () => {
    serve()
    const f = await loadFaults()
    expect(f.label).toBe('Not all faults are mapped'); expect(FAULT_LABEL).toBe('Not all faults are mapped')
    expect(f.top.id).toBe('fault_traces_top_hugin'); expect(f.base.id).toBe('fault_traces_base_hugin')
    expect(f.top.meta.class).toBe('computed')
    expect(f.top.value.length).toBe(45); expect(f.base.value.length).toBe(46)
    expect(f.top.value[0].fault).toBeTruthy(); expect(f.top.value[0].method).toMatch(/Top Hugin/)
  })
  it('refuses data that is not the expected export', () => {
    const bad: [string, (f: any) => void][] = [
      ['version', (f) => { f.version = 2 }], ['label', (f) => { f.label = 'Faults' }], ['id', (f) => { f.id = 'x' }],
      ['trace label', (f) => { f.horizons.top_hugin.traces[0].label = 'x' }],
      ['point outside the block', (f) => { f.horizons.base_hugin.traces[0].segments[0][0][0] = 5000 }],
      ['point', (f) => { f.horizons.top_hugin.traces[0].segments[0][0] = [1, 'a', 3] }],
      ['count', (f) => { f.horizons.top_hugin.traces[0].points += 1 }],
      ['no traces', (f) => { f.horizons.base_hugin.traces = [] }],
    ]
    expect(() => labelFaults(faultsJson())).not.toThrow()
    for (const [what, f] of bad) { const j = faultsJson(); f(j); expect(() => labelFaults(j), what).toThrow(DataError) }
  })
  it('refuses a fault export that is not the version built into the app', async () => {
    const j = faultsJson(); j.sticks = 1; const b = te(j)
    serve({ [man.faults.path]: b }, await remanifest('faults', b))
    await expect(loadFaults()).rejects.toThrow(/version this app was built for/)
  })
})

describe('legend and layer controls', () => {
  it('thickness legend states the exact label, class, processing note, negative count and the F3 note', async () => {
    serve()
    const html = renderToStaticMarkup(createElement(ThicknessLegend, { grid: await loadThickness() }))
    expect(html).toContain('true vertical thickness (TVT), gross; not stratigraphic thickness')
    expect(html).toContain('Interpreted')
    expect(html).toContain(REGISTRY.hugin_thickness_gross.processing[0].step)
    expect(html).toContain('computed by Kerogenix')
    expect(html).toContain('1,301 of 36,875 nodes')
    expect(html).toContain('horizons cross near fault F3 (Equinor interpretation)'); expect(NEGATIVE_BAND_NOTE).toBe('horizons cross near fault F3 (Equinor interpretation)')
    expect(html).toContain(NEGATIVE_COLOUR)
    expect(html).toContain('Smallest value \u221268.5 m')   // U+2212, not a hyphen-minus
    expect(html).not.toMatch(/-\d/)
  })
  it('fault legend states the label and the class from the registry', async () => {
    serve()
    const html = renderToStaticMarkup(createElement(FaultLegend, { faults: await loadFaults() }))
    expect(html).toContain('Not all faults are mapped'); expect(html).toContain('Computed by Kerogenix')
  })
  it('layers are off by default and switch on from ?layers=', () => {
    expect(LAYERS.every((l) => !l.defaultOn)).toBe(true)
    expect(initialLayers('')).toEqual({ thickness: false, faults: false, gr: false, sim: false })
    expect(initialLayers('?layers=thickness')).toEqual({ thickness: true, faults: false, gr: false, sim: false })
    expect(initialLayers('?layers=faults,thickness')).toEqual({ thickness: true, faults: true, gr: false, sim: false })
  })
  it('controls are real checkboxes with labels (keyboard reachable)', () => {
    const idle = { status: 'idle' } as const
    const html = renderToStaticMarkup(createElement(LayerControls, { on: { thickness: false, faults: false, gr: false, sim: false }, set: () => {}, status: { thickness: idle, faults: idle, gr: idle, sim: idle } }))
    expect(html.match(/<input type="checkbox"/g)?.length).toBe(4)
    expect(html).toContain('Thickness map on Top Hugin (TVT)'); expect(html).toContain('Fault traces')
  })
  it('both layers have inspector entries whose class comes from the registry', () => {
    expect(CATALOG.thickness.cls).toBe('interpreted'); expect(CATALOG.thickness.name).toBe(REGISTRY.hugin_thickness_gross.name)
    expect(CATALOG.faults.cls).toBe('computed'); expect(CATALOG.faults.what).toContain('Not all faults are mapped')
  })
})

describe('colour scale', () => {
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  it('the negative colour is not part of the scale (nor near any colour in it)', () => {
    const neg = negativeBytes(), lut = scaleLut()
    let nearest = Infinity
    for (let i = 0; i < lut.length; i += 4) nearest = Math.min(nearest, dist(neg, [lut[i], lut[i + 1], lut[i + 2]]))
    expect(nearest).toBeGreaterThan(90)
  })
  it('the scale runs dark to light, every step distinct, and ends at its last stop', () => {
    const l = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    const pts = [0, 0.25, 0.5, 0.75, 1].map(scaleBytes)
    for (let i = 1; i < pts.length; i++) expect(l(pts[i])).toBeGreaterThan(l(pts[i - 1]))
    expect(scaleBytes(1)).toEqual([0xfd, 0xe7, 0x25])
  })
})

describe('layer geometry and disposal', () => {
  it('thickness mesh keeps every node: negatives are present in the vertex values, none removed or raised', async () => {
    serve()
    const g = (await loadThickness()).value, L = buildThicknessLayer(g, 1)
    const t = L.geometry.getAttribute('tvt').array as Float32Array
    expect(t.length).toBe(g.nodes)
    expect(t.filter((v) => v < 0).length).toBe(g.negative)
    expect(Math.min(...t)).toBeCloseTo(g.min, 5)
    expect(L.triangles).toBeGreaterThan(50000); expect(L.triangles).toBeLessThan(150000)
    L.dispose()
  })
  it('vertical exaggeration moves depth only below the seabed reference', async () => {
    serve()
    const g = (await loadThickness()).value, a = buildThicknessLayer(g, 1), b = buildThicknessLayer(g, 3)
    const ya = a.geometry.getAttribute('position').array as Float32Array, yb = b.geometry.getAttribute('position').array as Float32Array
    expect(yb[1]).toBeCloseTo(-91 + (ya[1] + 91) * 3, 2); expect(yb[0]).toBe(ya[0])
    a.dispose(); b.dispose()
  })
  it('dispose() frees the geometry, material and scale texture of the thickness layer', async () => {
    serve()
    const L = buildThicknessLayer((await loadThickness()).value, 1)
    const spies = [vi.spyOn(L.geometry, 'dispose'), vi.spyOn(L.material, 'dispose'), vi.spyOn(L.texture, 'dispose')]
    L.dispose()
    for (const s of spies) expect(s).toHaveBeenCalledTimes(1)
  })
  it('dispose() frees the geometry and material of a fault layer; segments map back to their trace', async () => {
    serve()
    const f = await loadFaults(), L = buildFaultLayer(f.top.value, 2, '#fff', 3)
    const segs = f.top.value.reduce((n, t) => n + t.segments.reduce((m, s) => m + s.length - 1, 0), 0)
    expect(L.owner.length).toBe(segs); expect(L.geometry.getAttribute('position').count).toBe(segs * 2)
    expect(f.top.value[L.owner[L.owner.length - 1]].fault).toBe(f.top.value[f.top.value.length - 1].fault)
    const spies = [vi.spyOn(L.geometry, 'dispose'), vi.spyOn(L.material, 'dispose')]
    L.dispose()
    for (const s of spies) expect(s).toHaveBeenCalledTimes(1)
  })
  it('the React wrappers build through useLayer, which disposes the old layer when it is replaced and on unmount', () => {
    const src = readFileSync(new URL('../src/scene/Layers.tsx', import.meta.url), 'utf8')
    expect(src).toMatch(/useEffect\(\(\) => \(\) => layer\.dispose\(\), \[layer\]\)/)
    expect(src).toMatch(/useLayer\(\(\) => buildThicknessLayer\(grid\.value, ve\), \[grid, ve\]\)/)
    expect(src).toMatch(/useLayer\(\(\) => buildFaultLayer\(traces\.value, ve,[^]*\[traces, ve, horizon\]\)/)
  })
  it('switching a layer off unmounts it in the app (conditional render), so its resources are freed', () => {
    const src = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8')
    expect(src).toMatch(/layers\.thickness && thick\.status === 'ready' && <ThicknessLayer/)
    expect(src).toMatch(/layers\.faults && faultData\.status === 'ready' && <>/)
  })
})

describe('no clipping of thickness anywhere in src (VB-5)', () => {
  const CLIP = /np\.clip|\.clip\(|\bclamp|Math\.max\(\s*0|np\.maximum\(\s*0|np\.fmax|np\.minimum\(\s*0|\bmax\(\s*0\s*,/
  it('no source line in a thickness file clips, clamps or floors', () => {
    const walk = (d: URL): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(new URL(f.name + '/', d)) : /\.tsx?$/.test(f.name) ? [new URL(f.name, d).pathname] : [])
    let seen = 0
    for (const p of walk(new URL('../src/', import.meta.url))) {
      const txt = readFileSync(p, 'utf8'); if (!/thickness|\btvt\b/i.test(txt)) continue
      seen++; txt.split('\n').forEach((ln, i) => expect(CLIP.test(ln), `${p}:${i + 1}: ${ln.trim()}`).toBe(false))
    }
    expect(seen).toBeGreaterThanOrEqual(5)
  })
})
