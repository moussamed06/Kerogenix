import { tx } from '../core/i18n'
import type { GridIn, GridOut } from './grid'
import type { GridMsg } from './grid.worker'
export interface Job { done: Promise<GridOut>; stop: () => void }
export function simulate(g: GridIn, progress?: (p: number) => void): Job {
  const w = new Worker(new URL('./grid.worker.ts', import.meta.url), { type: 'module', name: document.documentElement.lang }); let fail: (e: Error) => void = () => {}
  const done = new Promise<GridOut>((ok, no) => { fail = no; w.onmessage = (e: MessageEvent<GridMsg>) => { const m = e.data; if ('p' in m) progress?.(m.p); else { w.terminate(); if ('r' in m) ok(m.r); else no(new Error(m.bad)) } }; w.onerror = () => { w.terminate(); no(new Error(tx`The model stopped unexpectedly.`)) }; w.postMessage(g) })
  return { done, stop: () => { w.terminate(); fail(new Error('Stopped.')) } }
}
export interface Batch { done: Promise<(GridOut | Error)[]>; stop: () => void }
/** Several runs, a few at a time. A failed run gives its reason and does not stop the others. */
export function simulateAll(gs: GridIn[], progress?: (done: number) => void): Batch {
  const out: (GridOut | Error)[] = [], n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)), live = new Set<Job>(); let next = 0, done = 0, off = false
  const all = Promise.all(Array.from({ length: n }, async () => { while (next < gs.length) { const i = next++; if (off) { out[i] = new Error('Stopped.'); continue } const j = simulate(gs[i]); live.add(j); try { out[i] = await j.done } catch (e) { out[i] = e as Error } live.delete(j); progress?.(++done) } })).then(() => out)
  return { done: all, stop: () => { off = true; for (const j of live) j.stop() } }
}
