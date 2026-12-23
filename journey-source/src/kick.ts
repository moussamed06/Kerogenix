// A side scene while drilling: gas enters the well and the reader is the driller. Plain numbers here, so it can be tested.
// Depths are in model units below the ground. The well stands still at KICK_U of the oil route while this plays.
import { clamp01, holeAt, smooth, type Tag, type V3 } from './route'

export const KICK_U = 1.708
export const BOTTOM = holeAt(KICK_U)
export type Phase = 'enter' | 'choose' | 'wait' | 'blowout' | 'shut' | 'kill' | 'heavy' | 'safe'
export type Choice = 'shut' | 'wait' | 'again'
/** Share of gas in the mud at the bottom of the well, and the pressure of the open air as a length of mud. */
const AT_BOTTOM = 0.1, AIR = 0.7, MOST = 0.86
/** Pressure in the mud at a depth, against the pressure at the bottom: it falls evenly on the way up. */
export const pressureAt = (y: number) => (Math.max(0, y) + AIR) / (BOTTOM + AIR)
/** Boyle: at half the pressure the same gas takes twice the room. */
export const shareAt = (y: number) => Math.min(MOST, AT_BOTTOM / pressureAt(y))
/** Room taken by gas between two depths; the same amount of mud has left the well and stands in the tanks. */
export function room(top: number, foot: number): number { const n = 60, h = (foot - top) / n; if (h <= 0) return 0; let v = 0; for (let i = 0; i < n; i++) v += shareAt(top + (i + 0.5) * h) * h; return v }
const FULL = room(0, BOTTOM)

export class Kick {
  phase: Phase = 'enter'; t = 0
  /** Top and foot of the gas in the annulus. */
  top = BOTTOM; foot = BOTTOM
  /** 1 while the mud pumps run; 1 when the preventer has closed; how far the heavy mud has come: down the pipe, then up around it. */
  pump = 1; closed = 0; lift = 0; down = 0; up = 0
  mud = 0 // clock of the moving mud
  private late = 0

  /** What the reader may do now. */
  get choices(): Choice[] { return this.phase === 'choose' ? ['shut', 'wait'] : this.phase === 'wait' ? ['shut'] : this.phase === 'blowout' ? ['shut', 'again'] : this.phase === 'safe' ? ['again'] : [] }
  act(c: Choice) { if (!this.choices.includes(c)) return; if (c === 'again') Object.assign(this, new Kick()); else this.go(c === 'shut' ? 'shut' : 'wait') }
  private go(p: Phase) { this.phase = p; this.t = 0; if (p === 'shut') this.late = this.gain }
  /** Mud gained in the tanks, 0 to 1. */
  get gain() { return clamp01(room(this.top, this.foot) / FULL) }
  /** Flow out of the well, 0 to 1. Drilling as usual is 0.3. */
  get flow() { if (this.phase === 'blowout') return 1; if (this.phase === 'kill') return 0.2 + 0.25 * clamp01(1 - this.top / BOTTOM); if (this.phase === 'heavy') return 0.2; return (1 - this.closed) * (0.3 * this.pump + (this.phase === 'safe' ? 0 : 0.12 + 0.5 * this.gain) * smooth(0, 3, this.phase === 'enter' ? this.t : 9)) }
  /** Pressure under the closed preventer, 0 to 1. */
  get pressure() {
    const shut = 0.3 + 0.45 * this.late
    if (this.phase === 'shut') return shut * smooth(3.4, 6, this.t)
    if (this.phase === 'kill') return this.foot < BOTTOM - 0.01 ? 0.18 + (shut + 0.25 * (1 - this.top / BOTTOM) - 0.18) * clamp01(this.foot / 9) : shut + 0.25 * (1 - this.top / BOTTOM)
    return this.phase === 'heavy' ? 0.18 * (1 - this.up) : 0
  }
  step(dt: number) {
    this.t += dt; const t = this.t, climb = 0.95 + 2.2 * (1 - this.top / BOTTOM) ** 2
    if (this.closed < 1 || this.phase === 'kill' || this.phase === 'heavy') this.mud += dt * (this.phase === 'kill' || this.phase === 'heavy' ? 0.7 : 1) * (0.25 + 0.75 * this.pump)
    // nobody at the controls: after a while the crew does the right thing by itself
    if ((this.phase === 'choose' || this.phase === 'blowout') && t > 30) return this.act('shut')
    if (this.phase === 'enter') { this.top = Math.max(BOTTOM - 3.2, this.top - 0.36 * dt * smooth(1, 3, t)); if (t > 11) this.go('choose') }
    else if (this.phase === 'wait') { this.top = Math.max(0, this.top - climb * dt); if (this.top <= 0) this.go('blowout') }
    else if (this.phase === 'shut') { this.lift = Math.max(this.lift, smooth(0, 1.1, t)); this.pump = Math.min(this.pump, 1 - smooth(1.1, 2, t)); this.closed = Math.max(this.closed, smooth(2, 3.4, t)); if (this.closed < 1) this.top = Math.max(0, this.top - 0.3 * dt); if (t > 10.5) this.go('kill') }
    else if (this.phase === 'kill') { this.pump = smooth(0, 1, t) * 0.6; const v = 1.9 * smooth(0, 1.5, t); this.foot = Math.max(0, this.foot - v * dt); this.top = Math.max(0, this.top - v * 1.12 * dt); if (this.foot <= 0) this.go('heavy') }
    else if (this.phase === 'heavy') { this.down = clamp01(t / 4); this.up = clamp01((t - 4) / 5.5); if (t > 10.5) this.go('safe') }
    else if (this.phase === 'safe') { this.closed = 1 - smooth(1, 2.5, t); this.pump = Math.max(0.6, smooth(2, 3, t)); this.lift = 1 - smooth(3, 4, t) }
  }
  /** Reduced motion: go straight to the end of what is playing. */
  settle() { if (this.phase === 'choose' || this.phase === 'blowout') return; const p = this.phase; for (let i = 0; i < 900 && this.phase === p; i++) this.step(0.05) }
  get text(): string {
    const t = this.t
    switch (this.phase) {
      case 'enter': return t < 5.5 ? 'What if the mud were too light? Gas from the rock pushes into the well: a kick.' : 'The gas pushes mud out at the top, so the mud tanks rise. You are the driller now.'
      case 'choose': return 'More mud comes out than goes in. What do you do?'
      case 'wait': return this.top > BOTTOM * 0.5 ? 'The gas climbs. Less mud lies above it, so the pressure falls and the gas expands.' : 'It takes more and more room. The mud left in the well weighs less, so more gas comes in.'
      case 'blowout': return 'Gas reaches the rig floor: a blowout. One spark can light it. A real crew never waits.'
      case 'shut': return t < 4.6 ? 'You lift the bit, stop the pumps and close the preventer around the pipe.' : 'The flow stops. The gauges show how much harder the rock pushes than the mud.'
      case 'kill': return 'The gas is pumped out slowly through the choke, a valve that keeps pressure on the well.'
      case 'heavy': return 'Heavier mud then fills the well. Its weight alone holds the gas back again.'
      case 'safe': return 'The gauges read zero, so the well is safe. The preventer opens, and drilling can go on.'
    }
  }
  /** Where the camera stands. */
  get view(): { pos: V3; look: V3 } {
    const t = this.t, near = (y: number): { pos: V3; look: V3 } => ({ pos: [1.9, -y + 0.6, 7.6], look: [0, -y - 1.5, 0] }), top: { pos: V3; look: V3 } = { pos: [-1.6, 3.4, 13.5], look: [-2.3, 0.9, -1] }, bop: { pos: V3; look: V3 } = { pos: [1.4, 1.9, 6.2], look: [0.1, 0.7, 0] }
    if (this.phase === 'enter') return t < 5.5 ? near(BOTTOM - 1.2) : top
    if (this.phase === 'choose' || this.phase === 'blowout') return top
    if (this.phase === 'wait') return this.top > 3 ? near(this.top + 1.2) : top
    if (this.phase === 'shut') return bop
    if (this.phase === 'kill') return this.top > 3 ? near(this.top + 1.2) : bop
    return bop
  }
}
/** How far the bit is lifted off the bottom, in model units. */
export const LIFT = 0.55
export const KICK_TAGS: (Tag & { on: Phase[] })[] = [
  { text: 'Gas', at: [0.3, -BOTTOM + 0.5, 0], from: 0, to: 9, note: 'kick', on: ['enter'] },
  { text: 'Mud tanks', at: [-6.6, 1.35, -2.5], from: 0, to: 9, water: true, note: 'pitgain', on: ['enter', 'choose', 'wait', 'blowout'] },
  { text: 'Blowout preventer', at: [0.6, 0.9, 0.1], from: 0, to: 9, note: 'bop', on: ['choose', 'blowout'] },
  { text: 'Annular preventer', at: [0.5, 1.4, 0.1], from: 0, to: 9, note: 'annular', on: ['shut', 'kill', 'heavy', 'safe'] },
  { text: 'Pipe rams, in reserve', at: [1.0, 0.55, 0.1], from: 0, to: 9, note: 'bop', on: ['shut', 'heavy'] },
  { text: 'Choke line', at: [1.35, 0.76, 0.1], from: 0, to: 9, note: 'chokeline', on: ['kill', 'heavy'] },
]
