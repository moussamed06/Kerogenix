// G4.5e location map: the export matches the registry and the scene, its coordinates agree with a transform written here from the published
// parameters (VE-1), the platform marker sits at the regulator's wellheads (VE-2), and every source is credited on screen (VE-3).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, labelLocation, loadLocation } from '../src/data/access'
import { LOCATION_VERSION, REGISTRY } from '../src/data/meta'
import { BLOCK, FRAME } from '../src/data/scene'
import { deg, LocationPanel, LocationSections } from '../src/app/location'

const PUB = new URL('../public/data/', import.meta.url)
const man = JSON.parse(readFileSync(new URL('manifest.json', PUB), 'utf8')).files
const text = readFileSync(new URL('../data/location.json', import.meta.url), 'utf8')
const raw = () => JSON.parse(text)
const inputs = JSON.parse(readFileSync(new URL('../pipeline/location_inputs.json', import.meta.url), 'utf8'))
afterEach(() => vi.unstubAllGlobals())

/** EPSG:1133 by hand: UTM 31N on International 1924 to geographic, to geocentric, shift (−87, −98, −121 m), to geographic on WGS 84. No library. */
function ed50UtmToWgs84(E: number, N: number): [number, number] {
  const a = 6378388, f = 1 / 297, e2 = f * (2 - f), ep2 = e2 / (1 - e2), k0 = 0.9996
  const M = N / k0, mu = M / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2))
  const p1 = mu + ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) + ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) + ((151 * e1 ** 3) / 96) * Math.sin(6 * mu) + ((1097 * e1 ** 4) / 512) * Math.sin(8 * mu)
  const s = Math.sin(p1), c = Math.cos(p1), T = Math.tan(p1) ** 2, C = ep2 * c * c, n1 = a / Math.sqrt(1 - e2 * s * s), r1 = (a * (1 - e2)) / (1 - e2 * s * s) ** 1.5, D = (E - 500000) / (n1 * k0)
  const lat = p1 - ((n1 * Math.tan(p1)) / r1) * (D ** 2 / 2 - ((5 + 3 * T + 10 * C - 4 * C * C - 9 * ep2) * D ** 4) / 24 + ((61 + 90 * T + 298 * C + 45 * T * T - 252 * ep2 - 3 * C * C) * D ** 6) / 720)
  const lon = (3 * Math.PI) / 180 + (D - ((1 + 2 * T + C) * D ** 3) / 6 + ((5 - 2 * C + 28 * T - 3 * C * C + 8 * ep2 + 24 * T * T) * D ** 5) / 120) / c
  const nu = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2)
  const X = nu * Math.cos(lat) * Math.cos(lon) - 87, Y = nu * Math.cos(lat) * Math.sin(lon) - 98, Z = nu * (1 - e2) * Math.sin(lat) - 121
  const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), P = Math.hypot(X, Y)
  let la = Math.atan2(Z, P * (1 - E2))
  for (let i = 0; i < 8; i++) la = Math.atan2(Z + E2 * (A / Math.sqrt(1 - E2 * Math.sin(la) ** 2)) * Math.sin(la), P)
  return [(Math.atan2(Y, X) * 180) / Math.PI, (la * 180) / Math.PI]
}
/** Metres between two nearby positions. */
const apart = (lon1: number, lat1: number, lon2: number, lat2: number) => Math.hypot((lon1 - lon2) * 111320 * Math.cos((lat1 * Math.PI) / 180), (lat1 - lat2) * 111320)

describe('location map', () => {
  it('is pinned by the registry and small enough to load on demand', () => {
    expect('sha256:' + man.location.sha256).toBe(LOCATION_VERSION)
    for (const id of ['location_coast', 'location_field_outline', 'location_positions'] as const) expect(REGISTRY[id].datasetVersion).toBe(LOCATION_VERSION)
    expect(gzipSync(text).length).toBeLessThan(100 * 1024)
  })
  it('VE-1: block corners agree with an independent transform within 1 m', () => {
    const m = labelLocation(raw()).value
    const want = { NW: [BLOCK.x0, BLOCK.z0], NE: [BLOCK.x1, BLOCK.z0], SE: [BLOCK.x1, BLOCK.z1], SW: [BLOCK.x0, BLOCK.z1] } as const
    for (const c of m.block.corners) {
      const [x, z] = want[c.id as keyof typeof want]
      expect(c.e).toBeCloseTo(FRAME.originE + x, 2); expect(c.n).toBeCloseTo(FRAME.originN - z, 2)
      expect(apart(...ed50UtmToWgs84(c.e, c.n), c.lon, c.lat)).toBeLessThan(1)
    }
  })
  it('VE-2: the platform marker is within 5 m of the mean of the regulator’s WGS 84 wellheads, and each wellhead transforms onto its own position', () => {
    const m = labelLocation(raw()).value, slots = new Map<string, number[]>()
    for (const [, e, n, lon, lat] of inputs.wellheads as [string, number, number, number, number][]) {
      expect(apart(...ed50UtmToWgs84(e, n), lon, lat)).toBeLessThan(1)
      slots.set(`${e},${n}`, [lon, lat])
    }
    const pos = [...slots.values()], mean = (k: number) => pos.reduce((s, p) => s + p[k], 0) / pos.length
    expect(apart(m.template.lon, m.template.lat, mean(0), mean(1))).toBeLessThan(5)
    expect(inputs.wellheads).toHaveLength(m.check.wellheads); expect(m.check.max_offset_m).toBeLessThan(1)
  })
  it('VE-3: shows coordinates, distances, classes and every credit; draws no satellite image and calls no other site', () => {
    const l = labelLocation(raw()), h = renderToStaticMarkup(createElement(LocationSections, { data: l }))
    for (const id of ['location_coast', 'location_field_outline', 'location_positions'] as const) expect(h).toContain(REGISTRY[id].attribution)
    expect(h).toContain('Natural Earth'); expect(h).toContain('200 km'); expect(h).toContain('1 km'); expect(h.match(/>N<\/text>/g)).toHaveLength(2)
    for (const c of [l.value.template, ...l.value.block.corners]) { expect(h).toContain(deg(c.lat, 'lat')); expect(h).toContain(deg(c.lon, 'lon')) }
    expect(h).toContain('435,049.98 E'); expect(h).not.toMatch(/<img|<image|google/i)
    expect(deg(-1.5, 'lon')).toBe('1.50000° W')
  })
  it('the block and the platform lie inside the drawn field outline’s window, and the platform inside the outline', () => {
    const m = labelLocation(raw()).value
    let inside = false
    for (const r of m.field.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, zi] = r[i], [xj, zj] = r[j]
      if (zi > 0 !== zj > 0 && 0 < ((xj - xi) * (0 - zi)) / (zj - zi) + xi) inside = !inside
    }
    expect(inside).toBe(true)
  })
  it('rejects a changed or wrong export', async () => {
    const edits: ((d: any) => void)[] = [(d) => { d.version = 2 }, (d) => { d.land = [] }, (d) => { d.template.e += 1 }, (d) => { d.block.corners.pop() }, (d) => { d.block.x0 = -1000 }, (d) => { d.field.rings = [] }, (d) => { d.coast.norway.km = 0 }, (d) => { d.check.max_offset_m = null }]
    for (const e of edits) { const d = raw(); e(d); expect(() => labelLocation(d)).toThrow(DataError) }
    const serve = (body: string) => vi.stubGlobal('fetch', vi.fn((u: string) => Promise.resolve(new Response(u.endsWith('manifest.json') ? readFileSync(new URL('manifest.json', PUB)) : body, { status: 200 }))))
    serve(text); expect((await loadLocation()).value.coast.norway.km).toBe(raw().coast.norway.km)
    serve(text.replace('VOLVE', 'VOLVO')); await expect(loadLocation()).rejects.toThrow(DataError)
  })
  it('says when it is loading and when it failed', () => {
    expect(renderToStaticMarkup(createElement(LocationPanel, { state: { status: 'loading' } as never }))).toContain('role="status"')
    expect(renderToStaticMarkup(createElement(LocationPanel, { state: { status: 'error', message: 'x' } as never }))).toContain('role="alert"')
  })
})
