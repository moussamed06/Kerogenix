// Quiet sounds, made in the browser: no recordings. Off until the reader turns them on.
import type { RouteId } from './routes'
import { smooth } from './route'

const CH = ['wind', 'rig', 'pump', 'sea', 'fire', 'flow', 'truck', 'car', 'jet', 'ship', 'alarm'] as const
type Channel = (typeof CH)[number]
export type Mix = Partial<Record<Channel, number>>
const on = (u: number, a: number, b: number, e = 0.15) => smooth(a - e, a, u) * (1 - smooth(b, b + e, u))
/** How loud each sound is at a place of a route, 0 to 1. */
export function mixAt(id: RouteId, u: number): Mix {
  switch (id) {
    case 'oil': return { wind: 0.5 * (1 - on(u, 4.6, 4.95)) * (1 - on(u, 8.3, 8.8)), rig: on(u, 1.0, 2.0), flow: 0.7 * on(u, 2.4, 3.2) + 0.4 * on(u, 3.3, 3.7), pump: on(u, 3.85, 4.27), sea: on(u, 4.4, 5.0, 0.3), fire: on(u, 5.15, 5.5) + 0.35 * on(u, 5.6, 6.7), truck: 0.8 * on(u, 7.2, 7.6), car: on(u, 8.05, 9) }
    case 'gas': return { wind: 0.5 * (1 - on(u, 7.1, 8)), flow: 0.6 * on(u, 0, 4) + 0.5 * on(u, 4.9, 7.1), pump: on(u, 4.1, 4.7), fire: 0.6 * on(u, 7.35, 8) }
    case 'water': return { wind: 0.5, flow: 0.7 * on(u, 0.3, 2.4), pump: on(u, 1.8, 2.3) }
    case 'jet': return { wind: 0.5 * (1 - on(u, 4.1, 5)), fire: 0.4 * on(u, 0, 0.9), flow: 0.6 * on(u, 1.9, 3.8), pump: 0.4 * on(u, 3.0, 3.5), jet: 0.5 * on(u, 3.95, 5) + 0.5 * on(u, 4.68, 5) }
    case 'diesel': return { wind: 0.4, fire: 0.4 * on(u, 0, 1.1), flow: 0.6 * on(u, 1.2, 2.9), sea: on(u, 2.2, 5, 0.3) * (1 - 0.6 * on(u, 3.0, 4.0)), ship: on(u, 3.2, 5, 0.1) * (1 - 0.6 * smooth(4.1, 4.4, u)) }
  }
}

export class Sound {
  private c: AudioContext | null = null; private g = new Map<Channel, GainNode>(); private all!: GainNode
  /** Must run inside a click or key press: browsers ask for that. */
  start() { if (!this.c) this.build(); void this.c!.resume() }
  stop() { if (this.c) { this.all.gain.setTargetAtTime(0, this.c.currentTime, 0.1); setTimeout(() => void this.c?.suspend(), 500) } }
  private build() {
    const c = (this.c = new AudioContext()), len = c.sampleRate * 4, noise = c.createBuffer(1, len, c.sampleRate), d = noise.getChannelData(0); let b = 0
    for (let i = 0; i < len; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5 } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[len - 4000 + i] * (1 - k) } // brown noise without a click where it repeats
    this.all = c.createGain(); this.all.gain.value = 0; const lim = c.createDynamicsCompressor(); this.all.connect(lim).connect(c.destination); for (const k of CH) { const g = c.createGain(); g.gain.value = 0; g.connect(this.all); this.g.set(k, g) }
    const hiss = (to: Channel, type: BiquadFilterType, f: number, q: number, v: number, beat = 0, deep = 0) => { const s = c.createBufferSource(); s.buffer = noise; s.loop = true; s.loopEnd = (len - 4000) / c.sampleRate; const p = c.createBiquadFilter(); p.type = type; p.frequency.value = f; p.Q.value = q; const g = c.createGain(); g.gain.value = v; s.connect(p).connect(g).connect(this.g.get(to)!); s.start(0, Math.random() * 3); if (beat) wave(g.gain, beat, v * deep); return p }
    const wave = (p: AudioParam, f: number, v: number, type: OscillatorType = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(p); o.start() }
    const tone = (to: Channel, type: OscillatorType, f: number, v: number, low: number, beat = 0, deep = 0) => { const o = c.createOscillator(), p = c.createBiquadFilter(), g = c.createGain(); o.type = type; o.frequency.value = f; p.type = 'lowpass'; p.frequency.value = low; g.gain.value = v; o.connect(p).connect(g).connect(this.g.get(to)!); o.start(); if (beat) wave(g.gain, beat, v * deep) }
    hiss('wind', 'lowpass', 420, 0.4, 0.35, 0.09, 0.5); hiss('sea', 'lowpass', 700, 0.3, 0.7, 0.12, 0.7); hiss('sea', 'bandpass', 1800, 0.5, 0.5, 0.17, 0.9); hiss('fire', 'lowpass', 260, 0.6, 1.1, 5.3, 0.18); hiss('flow', 'bandpass', 900, 0.8, 0.8, 0.6, 0.25)
    hiss('rig', 'bandpass', 320, 1.2, 0.8, 1.4, 0.7); tone('rig', 'sawtooth', 41, 0.13, 180, 2.8, 0.4); hiss('pump', 'bandpass', 240, 1.5, 1.0, 2.2, 0.9); tone('pump', 'triangle', 52, 0.22, 200, 2.2, 0.5)
    tone('truck', 'sawtooth', 46, 0.16, 240, 11, 0.4); hiss('truck', 'lowpass', 500, 0.5, 0.5); tone('car', 'sawtooth', 62, 0.1, 420, 15, 0.4); hiss('car', 'lowpass', 600, 0.5, 0.35)
    hiss('jet', 'lowpass', 1500, 0.4, 1.0); hiss('jet', 'bandpass', 2600, 3, 0.7); tone('jet', 'sine', 1480, 0.02, 4000); hiss('ship', 'lowpass', 150, 0.9, 2.2, 1.2, 0.9); tone('ship', 'triangle', 38, 0.25, 120, 1.2, 0.8); tone('alarm', 'triangle', 620, 0.05, 1200, 1.6, 1)
  }
  /** Called with every picture. While the story stands still the sound is quieter. */
  mix(m: Mix, loud: number) { if (!this.c || this.c.state !== 'running') return; const t = this.c.currentTime; this.all.gain.setTargetAtTime(0.55 * loud, t, 0.25); for (const k of CH) this.g.get(k)!.gain.setTargetAtTime(Math.min(1, m[k] ?? 0), t, 0.18) }
}
