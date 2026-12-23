import { describe, expect, it } from 'vitest'
import { BOTTOM, Kick, KICK_TAGS, KICK_U, pressureAt, room, shareAt, type Phase } from '../src/kick'
import { CREST, WELL, bitAt } from '../src/route'
import { NOTES } from '../src/notes'

const until = (k: Kick, p: Phase, each = () => {}) => { for (let i = 0; i < 8000 && k.phase !== p; i++) { k.step(0.05); each() } expect(k.phase).toBe(p) }
describe('the kick', () => {
  it('starts just after the bit has entered the reservoir', () => { expect(BOTTOM).toBeGreaterThan(-CREST); expect(BOTTOM).toBeLessThan(WELL.deep); expect(bitAt(KICK_U)).toBe(BOTTOM) })
  it('follows Boyle: half the pressure, twice the room, until little mud is left', () => { const y = 12, half = (y + 0.7) / 2 - 0.7; expect(pressureAt(half) / pressureAt(y)).toBeCloseTo(0.5, 6); expect(shareAt(half) / shareAt(y)).toBeCloseTo(2, 6); expect(shareAt(0)).toBeLessThan(0.9); expect(room(2, 6)).toBeGreaterThan(room(16, 20)) })
  it('waiting only makes it worse, up to a blowout', () => { const k = new Kick(); until(k, 'choose'); k.act('wait'); let g = k.gain, top = k.top; until(k, 'blowout', () => { expect(k.gain).toBeGreaterThanOrEqual(g); expect(k.top).toBeLessThanOrEqual(top); expect(k.closed).toBe(0); g = k.gain; top = k.top }); expect(k.gain).toBeCloseTo(1, 1) })
  it('shutting in goes in order: lift, stop the pumps, close; then no more gas comes in', () => {
    const k = new Kick(); until(k, 'choose'); k.act('shut'); let gas = 0
    until(k, 'kill', () => { if (k.pump < 1) expect(k.lift).toBe(1); if (k.closed > 0) expect(k.pump).toBe(0); if (k.closed === 1) { if (gas) expect(k.gain).toBe(gas); gas = k.gain; if (k.phase === 'shut') expect(k.flow).toBeCloseTo(0) } }); expect(k.pressure).toBeGreaterThan(0.2)
    until(k, 'heavy', () => expect(k.pressure).toBeGreaterThan(0)); until(k, 'safe'); expect(k.gain).toBe(0); expect(k.pressure).toBe(0)
  })
  it('a late shut-in means more pressure than an early one', () => { const at = (late: boolean) => { const k = new Kick(); until(k, 'choose'); if (late) { k.act('wait'); until(k, 'blowout') } k.act('shut'); for (let i = 0; i < 160; i++) k.step(0.05); return k.pressure }; expect(at(true)).toBeGreaterThan(at(false)) })
  it('never leaves a class waiting: the crew acts if nobody does', () => { const k = new Kick(); until(k, 'safe') })
  it('its words are short, without figures, and every label has a note', () => { const k = new Kick(), seen = new Set<string>(); until(k, 'choose', () => seen.add(k.text)); k.act('wait'); until(k, 'safe', () => seen.add(k.text)); seen.add(k.text); expect(seen.size).toBeGreaterThan(8); for (const t of seen) { expect(t.length).toBeLessThan(100); expect(t).not.toMatch(/\d/) } for (const t of KICK_TAGS) expect(NOTES[t.note!], t.text).toBeTruthy() })
})
