// G4.5-0 (D-CI1): the CI regression comparison, on fixed fixtures (tests/fixtures/bench).
import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const fx = (f: string) => fileURLToPath(new URL(`fixtures/bench/${f}.json`, import.meta.url))
const run = (base: string[], now: string | string[]) => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('../scripts/bench-compare.mjs', import.meta.url)), '--base', base.map(fx).join(','), '--new', [now].flat().map(fx).join(',')], { encoding: 'utf8' })
  return { code: r.status, out: r.stdout }
}

describe('bench-compare', () => {
  it('passes a build within 15%', () => expect(run(['b1', 'b2'], 'new_ok').code).toBe(0))
  it('fails a regression', () => { const r = run(['b1', 'b2'], 'new_reg'); expect(r.code).toBe(1); expect(r.out).toMatch(/regression/) })
  it('fails when the settings differ', () => { const r = run(['b1', 'b2'], 'new_proto'); expect(r.code).toBe(1); expect(r.out).toMatch(/protocol mismatch/) })
  it('fails when a build runs a different in-page protocol', () => { const r = run(['b1', 'b2'], 'new_page'); expect(r.code).toBe(1); expect(r.out).toMatch(/page=plan-7-v2/) })
  it('fails when the two baseline runs drift more than 10%', () => { const r = run(['b1', 'b2_drift'], 'new_ok'); expect(r.code).toBe(1); expect(r.out).toMatch(/baseline drift/) })
  it('warns, without claiming no regression, when the new build is capped', () => { const r = run(['b1', 'b2'], 'new_cap'); expect(r.code).toBe(0); expect(r.out).toMatch(/new build at the 60 fps cap/) })
  // G45-0-CI2: three interleaved runs per build, medians compared.
  it('passes when one of three new runs is slow (median decides)', () => { const r = run(['b1', 'b2', 'b1'], ['new_ok', 'new_reg', 'new_ok']); expect(r.code).toBe(0); expect(r.out).toMatch(/"new_runs_ms":\[/) })
  it('fails when two of three new runs regress', () => { const r = run(['b1', 'b2', 'b1'], ['new_reg', 'new_ok', 'new_reg']); expect(r.code).toBe(1); expect(r.out).toMatch(/regression/) })
  it('fails when any of three baseline runs drifts', () => { const r = run(['b1', 'b2', 'b2_drift'], ['new_ok', 'new_ok', 'new_ok']); expect(r.code).toBe(1); expect(r.out).toMatch(/baseline drift/) })
  it('warns when both baselines are capped', () => { const r = run(['b1cap', 'b2cap'], 'new_ok'); expect(r.code).toBe(0); expect(r.out).toMatch(/inconclusive/i) })
})
