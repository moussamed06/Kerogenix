// G4.5b geology context panel: loaders validate both exports, the scenario banner is present, every section shows a source,
// and the left-out items are listed.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataError, labelBurial, labelGeology, loadGeology } from '../src/data/access'
import { BURIAL_F4_VERSION, BURIAL_VERSION, GEOLOGY_VERSION, REGISTRY, SCENARIO_BANNER, SOURCE_ROCK_SCOPE, swatchFor } from '../src/data/meta'
import { GeologyPanel, GeologySections, LEFT_OUT_SOURCE, STAGE_NOTE } from '../src/app/geology'
import { SimBanner } from '../src/app/SimBanner'

const PUB = new URL('../public/data/', import.meta.url), SRC = new URL('../data/', import.meta.url)
const manifest = readFileSync(new URL('manifest.json', PUB), 'utf8')
const man = JSON.parse(manifest).files
const geo = () => JSON.parse(readFileSync(new URL('geology_context.json', SRC), 'utf8'))
const bur = () => JSON.parse(readFileSync(new URL('burial_f12.json', SRC), 'utf8'))
const bur4 = () => JSON.parse(readFileSync(new URL('burial_f4.json', SRC), 'utf8'))
const clone = <T,>(o: T): T => JSON.parse(JSON.stringify(o))

afterEach(() => vi.unstubAllGlobals())
function serve(over: Record<string, string> = {}, man2: string = manifest) {
  vi.stubGlobal('fetch', vi.fn((u: string) => {
    const name = u.split('/').pop()!
    const body = name === 'manifest.json' ? man2 : over[name] ?? readFileSync(new URL(name, PUB))
    return Promise.resolve(new Response(body as BodyInit, { status: 200 }))
  }))
}
const sha = async (s: string) => Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).toString('hex')
async function remanifest(key: string, text: string) {
  const m = JSON.parse(manifest); m.files[key] = { ...m.files[key], sha256: await sha(text), bytes: new TextEncoder().encode(text).length }; return JSON.stringify(m)
}

describe('geology and burial exports', () => {
  it('are registered in the manifest and carry the versions in the registry', () => {
    expect('sha256:' + man.geology_context.sha256).toBe(GEOLOGY_VERSION)
    expect('sha256:' + man.burial_f12.sha256).toBe(BURIAL_VERSION)
    expect('sha256:' + man.burial_f4.sha256).toBe(BURIAL_F4_VERSION)
    expect(REGISTRY.burial_f4.class).toBe('computed'); expect(REGISTRY.burial_f4.kind).toBe('scenario'); expect(REGISTRY.burial_f4.datasetVersion).toBe(BURIAL_F4_VERSION)
    for (const id of ['geology_ages', 'plate_position', 'source_rock_regional'] as const) { expect(REGISTRY[id].class).toBe('interpreted'); expect(REGISTRY[id].datasetVersion).toBe(GEOLOGY_VERSION) }
    expect(REGISTRY.burial_f12.class).toBe('computed'); expect(REGISTRY.burial_f12.kind).toBe('scenario')
    expect(swatchFor(REGISTRY.burial_f12)).toBe('cls scenario')
  })
  it('load through the manifest and are labelled with the registry classes', async () => {
    serve()
    const { geology, burial, burialF4 } = await loadGeology()
    expect(burialF4.id).toBe('burial_f4'); expect(burialF4.value.well).toBe('NO 15/9-F-4'); expect(burial.value.path_kind).toBe('minimum burial (no erosion)')
    expect(geology.ages.meta.class).toBe('interpreted'); expect(geology.plate.meta.class).toBe('interpreted'); expect(geology.sourceRock.meta.class).toBe('interpreted')
    expect(burial.meta.class).toBe('computed'); expect(burial.value.banner).toBe(SCENARIO_BANNER)
    expect(geology.ages.value.units.length).toBe(14)
    expect(geology.plate.value.paleolatitude.map((p) => p.age_ma)).toEqual([0, 66, 100, 150, 165])
  })
  it('stop on a changed file (checksum) and on a version this build does not know', async () => {
    const t = JSON.stringify({ ...geo(), id: 'other' })
    serve({ [man.geology_context.path]: t })
    await expect(loadGeology()).rejects.toThrow(/bytes|checksum/)
    serve({ [man.geology_context.path]: t }, await remanifest('geology_context', t))
    await expect(loadGeology()).rejects.toThrow(DataError)
  })
})

describe('validation', () => {
  it('accepts the shipped files', () => { expect(() => labelGeology(geo())).not.toThrow(); expect(() => labelBurial(bur())).not.toThrow(); expect(() => labelBurial(bur4(), 'burial_f4')).not.toThrow() })
  it('burial: a file for the other well, or without path_kind, is refused', () => {
    expect(() => labelBurial(bur4())).toThrow(DataError); expect(() => labelBurial(bur(), 'burial_f4')).toThrow(DataError)
    const d = clone(bur()); delete d.path_kind; expect(() => labelBurial(d)).toThrow(DataError)
  })
  it('burial: wrong banner, class, kind, step order or a broken column is refused', () => {
    const bad: ((d: any) => void)[] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
      (d) => { d.banner = 'Volve data' }, (d) => { d.class = 'measured' }, (d) => { d.kind = 'derived' },
      (d) => { d.steps[2].age_ma = 1 }, (d) => { d.steps[1].column[1].top_m += 5 }, (d) => { d.assumptions = [] }, (d) => { d.sources = [''] },
      (d) => { d.steps = d.steps.map((s: any) => ({ ...s, column: s.column.filter((c: any) => c.name !== 'Hugin Fm') })) }, // eslint-disable-line @typescript-eslint/no-explicit-any
    ]
    for (const f of bad) { const d = clone(bur()); f(d); expect(() => labelBurial(d)).toThrow(DataError) }
  })
  it('geology: a missing source, a changed scope label, a missing plate age or a missing left-out list is refused', () => {
    const bad: ((d: any) => void)[] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
      (d) => { d.ages.source = [] }, (d) => { d.plate_position.source = '' }, (d) => { d.source_rock.source = ' ' }, (d) => { d.source_rock.scope = 'Volve' },
      (d) => { delete d.plate_position.paleolatitude_deg_n['100'] }, (d) => { d.plate_position.paleolatitude_deg_n['66'] = 120 },
      (d) => { d.ages.units[0].approx_base_ma = 0 }, (d) => { d.ages.left_out = [] }, (d) => { d.left_out = [] }, (d) => { d.class = 'measured' },
    ]
    for (const f of bad) { const d = clone(geo()); f(d); expect(() => labelGeology(d)).toThrow(DataError) }
  })
})

describe('panel', () => {
  const html = async () => { serve(); const data = await loadGeology(); return renderToStaticMarkup(createElement(GeologySections, { data })) }
  it('shows the scenario banner next to the burial chart, with assumptions, sources and a text alternative', async () => {
    const h = await html()
    expect(h).toContain(SCENARIO_BANNER)
    expect(h.indexOf(SCENARIO_BANNER)).toBeLessThan(h.indexOf('<svg'))
    expect(h).toContain('role="img"'); expect(h).toContain('Top Hugin depth by age')
    for (const a of bur().assumptions) expect(h).toContain(a.replace(/&/g, '&amp;'))
    for (const s of bur().sources) expect(h).toContain(s.replace(/&/g, '&amp;'))
    expect(h).toContain('cls scenario')
  })
  it('shows both wells, each with its path kind in the caption and table heading, banner, assumptions and sources', async () => {
    const h = await html()
    expect(h).toContain('Burial history, wells NO 15/9-F-12 and F-4')
    expect((h.match(/<svg/g) ?? []).length).toBe(2)
    for (const [d, id] of [[bur(), 'burial_f12'], [bur4(), 'burial_f4']] as const) {
      const part = h.slice(h.indexOf(`data-well="${id}"`), h.indexOf('</figure>', h.indexOf(`data-well="${id}"`)))
      expect(part).toContain(d.well)
      expect(part).toContain(`Top Hugin depth by age, ${d.path_kind}`)
      expect(part).toMatch(new RegExp(`<caption>Top Hugin depth by age, ${d.path_kind.replace(/[()]/g, '\\$&')}`))
      expect(part).toContain(SCENARIO_BANNER)
      for (const a of d.assumptions) expect(h).toContain(a.replace(/&/g, '&amp;'))
      for (const s of d.sources) expect(h).toContain(s.replace(/&/g, '&amp;'))
    }
    expect(h).toContain('minimum burial (no erosion)')
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]); expect(new Set(ids).size).toBe(ids.length)
  })
  it('the burial banner cannot be rendered for a non-scenario value', () => {
    expect(renderToStaticMarkup(createElement(SimBanner, { meta: REGISTRY.burial_f12 }))).toContain(SCENARIO_BANNER)
    expect(() => renderToStaticMarkup(createElement(SimBanner, { meta: REGISTRY.seabed }))).toThrow()
  })
  it('every displayed section has a source line', async () => {
    const parts = (await html()).split('<section class="fl-geo-s" data-section="').slice(1)
    expect(parts.map((p) => p.slice(0, p.indexOf('"')))).toEqual(['burial', 'ages', 'plate', 'source-rock', 'left-out'])
    for (const p of parts) {
      const m = /class="[^"]*fl-src[^"]*">(.*?)<\/(p|ul)>/s.exec(p)
      expect(m, p.slice(0, 12)).toBeTruthy()
      expect(m![1].replace(/<[^>]+>/g, '').trim().length).toBeGreaterThan(15)
    }
  })
  it('shows the ages with the stage-level note, the plate table, the regional label and every left-out item', async () => {
    const h = await html(), g = geo()
    expect(h).toContain(STAGE_NOTE)
    for (const u of g.ages.units) { expect(h).toContain(u.unit); expect(h).toContain(u.published_age) }
    expect(h).toContain('Skagerrak Fm'); expect(h).toContain(g.ages.left_out[0].reason)
    for (const [age, lat] of Object.entries(g.plate_position.paleolatitude_deg_n)) expect(h).toContain(`<th scope="row">${age}</th><td>${(lat as number).toFixed(1)}</td>`)
    expect(h).toContain(g.plate_position.display.replace(/&/g, '&amp;')); expect(h).toContain('palaeomagnetic')
    expect(h).toContain(g.plate_position.source.replace(/&/g, '&amp;'))
    expect(h).toContain(SOURCE_ROCK_SCOPE)
    for (const u of g.source_rock.units) { expect(h).toContain(u.unit); expect(h).toContain(`<td>${u.avg_restored_toc_wt_pct}</td>`) }
    expect(h).toContain('Restored TOC (wt %)'); expect(h).toContain(g.source_rock.measure_note); expect(h).toContain(g.source_rock.well_note)
    for (const u of g.ages.units) if (u.note) expect(h).toContain(u.note)
    expect((h.match(/fl-unit-note/g) ?? []).length).toBe(g.ages.units.filter((u: any) => u.note).length) // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(h).toContain('Left out, and why')
    for (const l of g.left_out) { expect(h).toContain(l.item); expect(h).toContain(l.reason) }
    expect(h).toContain(LEFT_OUT_SOURCE)
    expect(h).not.toMatch(/longitude: -?\d/i)
  })
  it('the chart draws Top Hugin and the other tops as dashed lines, old on the left', async () => {
    const h = await html()
    expect(h).toContain('class="hugin"'); expect((h.match(/class="other"/g) ?? []).length).toBe(17) // other unit tops in the two charts: 8 at F-12 (Draupne is absent there) and 9 at F-4
    expect(h).toContain('Age (Ma, old on the left)')
  })
  it('shows loading and error states without a chart', () => {
    expect(renderToStaticMarkup(createElement(GeologyPanel, { state: { status: 'loading' } }))).toContain('Loading')
    const e = renderToStaticMarkup(createElement(GeologyPanel, { state: { status: 'error', message: 'x' } }))
    expect(e).toContain('did not load'); expect(e).not.toContain('<svg')
  })
})
