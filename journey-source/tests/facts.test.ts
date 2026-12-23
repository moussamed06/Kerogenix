import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { BARREL, BEFORE, EMISSIONS, QUESTIONS, STRIP } from '../src/facts'
import { inside, path, PIPES, place } from '../src/ride'
import { ROUTES } from '../src/routes'
import { mixAt } from '../src/sound'
import { strings } from '../src/strings'

describe('figures beside the picture', () => {
  for (const r of Object.values(ROUTES)) it(`fit the ${r.id} route, and each has its source`, () => {
    for (const list of [STRIP[r.id].p, STRIP[r.id].t]) list.forEach((k, i) => { expect(k.to).toBeGreaterThan(k.from); expect(k.to).toBeLessThanOrEqual(r.n); if (i) expect(k.from).toBeGreaterThanOrEqual(list[i - 1].to); expect(Boolean(k.source) !== Boolean(k.air), k.where).toBe(true); if (k.lo !== undefined) expect(k.lo).toBeLessThanOrEqual(k.hi) })
    expect(EMISSIONS[r.id]).toHaveLength(r.n); expect(QUESTIONS[r.id]).toHaveLength(r.n); for (const e of EMISSIONS[r.id]) if (/\d/.test(e.text)) expect(e.source, e.text).toBeTruthy()
  })
  it('adds up', () => { expect(BARREL.parts.reduce((a, p) => a + p[1], 0)).toBeCloseTo(BARREL.total, 2); expect(BEFORE.oil.parts.reduce((a, p) => a + p[2], 0)).toBe(105); expect(Math.abs(BEFORE.gas.parts.reduce((a, p) => a + p[2], 0) - 100)).toBeLessThanOrEqual(1) })
  it('gives sounds between silence and full', () => { for (const r of Object.values(ROUTES)) for (let u = 0; u <= r.n; u += 0.05) for (const v of Object.values(mixAt(r.id, u))) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1.4) } })
})
describe('ride along', () => {
  for (const r of Object.values(ROUTES)) it(`turns smoothly on the ${r.id} route`, () => {
    PIPES[r.id].forEach(([a, b], i) => { expect(b).toBeGreaterThan(a); if (i) expect(a).toBeGreaterThanOrEqual(PIPES[r.id][i - 1][1]) })
    const p = path(r); for (const [a, b] of PIPES[r.id]) for (let i = Math.ceil(place(p, r, a)) - 10; i < place(p, r, b); i++) if (i > 0) { expect(p.up[i].length()).toBeCloseTo(1, 5); expect(p.up[i].angleTo(p.up[i - 1]), `up at ${i}`).toBeLessThan(0.5) }
    let last = 0; for (let s = 0; s < r.total; s += 1 / 30) { const { w } = inside(p, r, r.uAt(s)); expect(Math.abs(w - last)).toBeLessThan(0.16); last = w }
  })
})
describe('languages', () => {
  const all = strings(readFileSync('index.html', 'utf8'))
  it('finds the texts', () => { expect(all.length).toBeGreaterThan(400); for (const t of ['Pause', 'Options', 'Kick', 'Source rock', 'Close note']) expect(all).toContain(t) })
})
