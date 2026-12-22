// G4.5-0 governance (D-G3a/b/c): the registry is the single source of classes; registry.json is generated from it.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import * as META from '../src/data/meta'
import { CLASSES, derive, FAULTS_VERSION, THICKNESS_VERSION, labelled, lowest, REGISTRY, registryJson, siteSourcesJson, SCENE_VERSION, SWATCH, type Meta } from '../src/data/meta'
import { CATALOG } from '../src/catalog'

const REG_PATH = new URL('../../docs/field-lab/registry.json', import.meta.url)
const SITE_PATH = new URL('../../data/field-lab.json', import.meta.url)
const entries = Object.entries(REGISTRY) as [string, Meta][]

describe('registry', () => {
  it('registry.json is generated from REGISTRY (run `npm run registry` after a change)', () => {
    const asOf = process.env.UPDATE_REGISTRY ? new Date().toISOString().slice(0, 10) : JSON.parse(readFileSync(REG_PATH, 'utf8')).as_of
    const want = JSON.stringify(registryJson(asOf), null, 1) + '\n'
    if (process.env.UPDATE_REGISTRY) writeFileSync(REG_PATH, want)
    expect(readFileSync(REG_PATH, 'utf8')).toBe(want)
    const site = JSON.stringify(siteSourcesJson(asOf), null, 1) + '\n'
    if (process.env.UPDATE_REGISTRY) writeFileSync(SITE_PATH, site)
    expect(readFileSync(SITE_PATH, 'utf8')).toBe(site)
  })
  it('the pinned data versions are the files that are served', () => {
    const served = readFileSync(new URL('../public/data/manifest.json', import.meta.url), 'utf8')
    for (const [k, v] of Object.entries(META)) if (k.endsWith('_VERSION')) expect(served.includes(String(v).replace('sha256:', '')), k).toBe(true)
  })
  it('every inspector object has a registry entry and takes its class from it', () => {
    for (const e of Object.values(CATALOG)) {
      expect(REGISTRY[e.reg], e.id).toBeTruthy()
      expect(e.cls).toBe(REGISTRY[e.reg].class)
    }
  })
  it('keeps every registry v1 id, mapped to the five classes', () => {
    const v1 = JSON.parse(readFileSync(new URL('../../docs/field-lab/g2/registry.json', import.meta.url), 'utf8'))
    const map: Record<string, string> = { measured: 'measured', interpreted: 'interpreted', reconstructed: 'computed', synthetic: 'computed', 'visual encoding': 'illustrative' }
    for (const o of [...v1.datasets, ...v1.objects]) {
      const m = (REGISTRY as Record<string, Meta>)[o.id]
      expect(m, o.id).toBeTruthy()
      expect(m.legacyClass, o.id).toBe(o.class)
      // the seabed is the one documented correction (schema section 5): v1 said reconstructed, now computed
      expect(m.class, o.id).toBe(map[o.class])
    }
  })
  it('files the Arps forecast as computed, kind scenario (D-G3b), with its own look', () => {
    const a = REGISTRY.arps_forecast
    expect(a.class).toBe('computed'); expect(a.kind).toBe('scenario')
  })
  it('the seabed is computed geometry from measured bathymetry', () => {
    expect(REGISTRY.seabed.class).toBe('computed'); expect(REGISTRY.bathymetry.class).toBe('measured')
    expect(CATALOG.seabed.cls).toBe('computed')
  })
  it('every inferred unit carries its evidence; every simulated value names a report step', () => {
    for (const [id, m] of entries) {
      if (m.unitStatus === 'inferred') expect(m.unitEvidence?.length ?? 0, id).toBeGreaterThan(20)
      if (m.class === 'simulated') expect(m.reportStep, id).toBeTruthy()
    }
  })
  it('values shown from the scene export carry its exact content hash', () => {
    const man = JSON.parse(readFileSync(new URL('../public/data/manifest.json', import.meta.url), 'utf8'))
    expect(SCENE_VERSION).toBe('sha256:' + man.files.scene.sha256)
    for (const e of Object.values(CATALOG)) expect(REGISTRY[e.reg].datasetVersion, e.id).not.toBe('not-exported')
  })
  it('class looks never collide, and simulated never looks like measured', () => {
    const v = Object.values(SWATCH)
    expect(new Set(v).size).toBe(v.length)
    expect(SWATCH.simulated).not.toBe(SWATCH.measured)
    const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
    for (const k of [...CLASSES, 'scenario']) expect(css, k).toContain(`.cls.${k} {`)
  })
})

describe('G4.5b exports', () => {
  it('thickness and fault versions equal the manifest hashes', () => {
    const man = JSON.parse(readFileSync(new URL('../public/data/manifest.json', import.meta.url), 'utf8'))
    expect(THICKNESS_VERSION).toBe('sha256:' + man.files.thickness.sha256)
    expect(FAULTS_VERSION).toBe('sha256:' + man.files.faults.sha256)
    for (const id of ['hugin_thickness_gross', 'base_hugin_surface'] as const) expect(REGISTRY[id].datasetVersion).toBe(THICKNESS_VERSION)
    for (const id of ['fault_traces_top_hugin', 'fault_traces_base_hugin'] as const) expect(REGISTRY[id].datasetVersion).toBe(FAULTS_VERSION)
  })
  it('thickness is Interpreted (inheritance rule), labelled as gross TVT, with its processing note', () => {
    const t = REGISTRY.hugin_thickness_gross
    expect(t.class).toBe('interpreted')
    expect(t.name).toBe('true vertical thickness (TVT), gross; not stratigraphic thickness')
    expect(t.processing[0].step).toContain('computed by Kerogenix')
  })
})

describe('inheritance', () => {
  it('lowest() ranks measured > interpreted > computed > simulated > illustrative', () => {
    expect(lowest(['measured', 'interpreted'])).toBe('interpreted')
    expect(lowest(['computed', 'simulated', 'measured'])).toBe('simulated')
    expect(lowest(['measured'])).toBe('measured')
  })
  it('derive() accepts a correctly filed result and refuses one filed above its inputs', () => {
    const q = labelled('production_daily', [10, 20])
    expect(derive('water_cut', (v) => v[0] / (v[0] + v[1]), q).value).toBeCloseTo(1 / 3)
    // a measured input cannot produce an interpreted-filed value through plain arithmetic
    expect(() => derive('well_picks', (v) => v, q)).toThrow(/filed as interpreted/)
  })
  it('derive() refuses a value filed above its inputs (an interpreted input cannot give a measured water cut)', () => {
    const picks = labelled('well_picks', [1, 2])
    expect(() => derive('water_cut', (v) => v[0], picks)).toThrow(/filed as measured but its inputs give interpreted/)
  })
  it('labelled() refuses an id that is not registered', () => {
    expect(() => labelled('nope' as never, 1)).toThrow(/no registry entry/)
  })
})

describe('data enters only through the access module', () => {
  it('no other source file fetches', () => {
    const walk = (d: URL): string[] => readdirSync(d, { withFileTypes: true }).flatMap((f) =>
      f.isDirectory() ? walk(new URL(f.name + '/', d)) : /\.tsx?$/.test(f.name) ? [new URL(f.name, d).pathname] : [])
    const offenders = walk(new URL('../src/', import.meta.url)).filter((p) => !p.endsWith('/data/access.ts') && /\bfetch\s*\(|XMLHttpRequest/.test(readFileSync(p, 'utf8')))
    expect(offenders).toEqual([])
  })
})
