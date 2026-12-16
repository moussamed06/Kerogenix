// G3 criterion: the well and surface render in the G2-verified positions.
// Expected values come from the committed G1/G2 artefacts, never from the scene file itself.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { BLOCK, cropToBlock, exaggerate, FRAME, gridMesh, gridSampler, pointAtMd, toScene, type SceneData } from '../src/data/scene'

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const scene: SceneData = read('../public/data/scene.json')
const g1picks = read('../../docs/field-lab/g1/sample/well_picks.json').records as
  { well: string; surface: string; md_rkb_m: number; tvdss_m: number; easting: number; northing: number }[]
const g2 = read('../../docs/field-lab/g2/g2_wells.json') as
  { well: string; wellhead_reg: [number, number]; picks: Record<string, { obs: number; pick_tvdss: number; surface_tvdss: number }[]> }[]

const THREE_PICKS = ['Hugin Fm. VOLVE Top', 'Hugin Fm. VOLVE Base', 'Skagerrak Fm. Top']
const f12 = (s: string) => g1picks.find((p) => p.well === 'NO 15/9-F-12' && p.surface === s)!

describe('scene frame', () => {
  it('uses the G2 origin', () => {
    expect(scene.frame.origin_e).toBe(FRAME.originE)
    expect(scene.frame.origin_n).toBe(FRAME.originN)
    expect(scene.frame.crs).toBe('EPSG:23031')
  })
  it('places the regulator F-12 wellhead within 5 m of the origin', () => {
    const w = g2.find((r) => r.well === 'F-12')!
    const [x, , z] = toScene(w.wellhead_reg[0], w.wellhead_reg[1], 0)
    expect(Math.hypot(x, z)).toBeLessThan(5)
  })
  it('exaggeration is the identity at 1x and never moves the seabed reference', () => {
    expect(exaggerate(-2818.39, 1)).toBe(-2818.39)
    expect(exaggerate(-91, 4)).toBe(-91)
    expect(exaggerate(-191, 3)).toBe(-391)
  })
})

describe.each(THREE_PICKS)('F-12 pick %s', (surface) => {
  const g = f12(surface)
  const expected = toScene(g.easting, g.northing, g.tvdss_m)
  it('is drawn at the G2-verified position (within 1 cm)', () => {
    const p = scene.picks.picks.find((q) => q.surface === surface)!
    expect(Math.abs(p.x - expected[0])).toBeLessThan(0.01)
    expect(Math.abs(p.y - expected[1])).toBeLessThan(0.01)
    expect(Math.abs(p.z - expected[2])).toBeLessThan(0.01)
  })
  it('lies on the drawn well path (within 0.15 m)', () => {
    const q = pointAtMd(scene.well.points, g.md_rkb_m)
    expect(Math.hypot(q[0] - expected[0], q[1] - expected[1], q[2] - expected[2])).toBeLessThan(0.15)
  })
})

describe('Top Hugin surface', () => {
  it('matches the G2 tie at F-12 (surface within 0.5 m of the pick)', () => {
    const g = f12('Hugin Fm. VOLVE Top'); const [px, , pz] = toScene(g.easting, g.northing, g.tvdss_m)
    let best = Infinity, y = 0
    scene.surface.nodes.forEach((row) => row.forEach((n) => { if (n) { const d = Math.hypot(n[0] - px, n[2] - pz); if (d < best) { best = d; y = n[1] } } }))
    const tie = g2.find((r) => r.well === 'F-12')!.picks.hugin_top[0]
    expect(best).toBeLessThan(15)
    expect(Math.abs(-y - tie.surface_tvdss)).toBeLessThan(0.5)
  })
  it('builds a mesh only from complete grid cells', () => {
    const m = gridMesh(scene.surface, 1)
    expect(m.indices.length % 6).toBe(0)
    expect(m.indices.length).toBeGreaterThan(10000)
  })
})

describe('seabed', () => {
  it('reads about 91 m at the template (regulator water depth)', () => {
    expect(Math.abs(scene.seabed.check.template_cell_depth_m + 91)).toBeLessThan(1.5)
  })
})

describe('cut-away block', () => {
  it('crops the seabed mesh to triangles that meet the block', () => {
    const m = gridMesh(scene.seabed, 1), c = cropToBlock(m.positions, m.indices)
    expect(c.length).toBeGreaterThan(0); expect(c.length).toBeLessThan(m.indices.length / 5)
    for (let t = 0; t < c.length; t += 3) {
      const xs = [0, 1, 2].map((k) => m.positions[c[t + k] * 3]), zs = [0, 1, 2].map((k) => m.positions[c[t + k] * 3 + 2])
      expect(Math.max(...xs)).toBeGreaterThanOrEqual(BLOCK.x0); expect(Math.min(...xs)).toBeLessThanOrEqual(BLOCK.x1)
      expect(Math.max(...zs)).toBeGreaterThanOrEqual(BLOCK.z0); expect(Math.min(...zs)).toBeLessThanOrEqual(BLOCK.z1)
    }
  })
  const edge = (f: (x: number, z: number) => number | null) => {
    const miss: string[] = []
    for (let t = 0; t <= 1.0001; t += 1 / 240) {
      const x = BLOCK.x0 + t * (BLOCK.x1 - BLOCK.x0), z = BLOCK.z0 + t * (BLOCK.z1 - BLOCK.z0)
      for (const [px, pz] of [[x, BLOCK.z0], [x, BLOCK.z1], [BLOCK.x0, z], [BLOCK.x1, z], [x, z]]) if (f(px, pz) === null) miss.push(`${px},${pz}`)
    }
    return miss
  }
  it('sampler returns grid nodes within 0.25 m (node positions are rounded to 1 cm)', () => {
    const s = gridSampler(scene.surface); let n = 0
    scene.surface.nodes.forEach((row, r) => row.forEach((p, c) => {
      if (p && r < scene.surface.rows - 1 && c < scene.surface.cols - 1 && s(p[0], p[2]) !== null) { expect(Math.abs(s(p[0], p[2])! - p[1])).toBeLessThan(0.25); n++ }
    }))
    expect(n).toBeGreaterThan(5000)
  })
  it('Top Hugin covers every face of the block', () => expect(edge(gridSampler(scene.surface))).toEqual([]))
  it('seabed covers every face of the block', () => expect(edge(gridSampler(scene.seabed))).toEqual([]))
  it('Top Hugin at the F-12 pick is within 0.5 m of the G2 tie', () => {
    const g = f12('Hugin Fm. VOLVE Top'); const [px, , pz] = toScene(g.easting, g.northing, g.tvdss_m)
    const tie = g2.find((r) => r.well === 'F-12')!.picks.hugin_top[0]
    expect(Math.abs(-gridSampler(scene.surface)(px, pz)! - tie.surface_tvdss)).toBeLessThan(0.5)
  })
  it('contains the well, and its bottom lies below the deepest Top Hugin node', () => {
    for (const p of scene.well.points) { expect(p[0]).toBeGreaterThan(BLOCK.x0); expect(p[0]).toBeLessThan(BLOCK.x1); expect(p[2]).toBeGreaterThan(BLOCK.z0); expect(p[2]).toBeLessThan(BLOCK.z1); expect(p[1]).toBeGreaterThan(BLOCK.bottom) }
    let lo = 0; scene.surface.nodes.forEach((row) => row.forEach((p) => { if (p) lo = Math.min(lo, p[1]) }))
    expect(BLOCK.bottom).toBeLessThan(lo)
  })
})
