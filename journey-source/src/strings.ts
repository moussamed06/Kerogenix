// Every English text a reader can meet, for the translations and their test. Not part of the page itself.
import { BARREL, BEFORE, EMISSIONS, QUESTIONS, STRIP } from './facts'
import { Kick, KICK_TAGS } from './kick'
import { NOTES } from './notes'
import { ROUTES } from './routes'

const CODE = import.meta.glob<string>(['./main.ts', './panels.ts'], { query: '?raw', import: 'default', eager: true })
export function strings(html: string): string[] {
  const out = new Set<string>(), add = (...t: (string | undefined)[]) => { for (const x of t) if (x && /\p{L}/u.test(x)) out.add(x) }
  // the page: text between tags, and labels for screen readers
  const body = html.slice(html.indexOf('<body>')); for (const m of body.matchAll(/>([^<>]+)</g)) add(m[1].trim()); for (const m of body.matchAll(/aria-label="([^"]+)"/g)) add(m[1])
  // the program: texts given to T(), and the short lists of names around it
  for (const code of Object.values(CODE)) { for (const m of code.matchAll(/\bT\('((?:[^'\\]|\\.)+)'/g)) add(m[1]); for (const m of code.matchAll(/choice\('([^']+)', '([^']+)'/g)) add(m[1], m[2]) }
  add('Journey', 'Close up', 'X-ray', 'Ride along', 'Oil', 'Gas', 'Water', 'Jet fuel', 'Diesel', 'Pause', 'Play', 'Replay', 'From the drill to the car', 'From the drill to the flame', 'The water goes back down', 'From the drill to the sky', 'From the drill to the ship', 'Your oil', 'Your gas', 'Your water', 'Your jet fuel', 'Your diesel', 'Shut the well in', 'Wait and watch', 'Try again', 'Mud tanks', 'Flow out of the well', 'Pressure under the preventer', 'Pressure', 'Temperature', 'Before use', 'Burning it')
  for (const r of Object.values(ROUTES)) { add(...r.stops, ...r.captions.map((c) => c.text), ...r.tags.map((t) => t.text)); for (const k of [...STRIP[r.id].p, ...STRIP[r.id].t]) add(k.where); add(...EMISSIONS[r.id].map((e) => e.text), ...QUESTIONS[r.id].flat()) }
  add(...KICK_TAGS.map((t) => t.text), ...kickTexts()); for (const n of Object.values(NOTES)) add(n.name, n.what, ...(n.value ?? []), n.lesson?.[0])
  for (const b of Object.values(BEFORE)) add(b.title, ...b.parts.flatMap((p) => [p[1], p[3]])); add(...BARREL.parts.map((p) => p[0])); return [...out]
}
/** What the driller's scene says, whatever the reader chooses. */
function kickTexts(): string[] { const out = new Set<string>(); for (const wait of [false, true]) { const k = new Kick(); for (let i = 0; i < 4000; i++) { out.add(k.text); if (k.phase === 'choose') k.act(wait ? 'wait' : 'shut'); else if (k.phase === 'wait' && wait && k.t > 5 && i % 2) { /* let it blow */ } else if (k.phase === 'blowout' && k.t > 12) k.act('shut'); k.step(0.05) } } return [...out] }
