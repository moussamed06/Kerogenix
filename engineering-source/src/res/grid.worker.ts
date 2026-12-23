// The grid model runs here, away from the page, so that the page stays responsive.
import { type GridIn, type GridOut, run } from './grid'
export type GridMsg = { p: number } | { r: GridOut } | { bad: string }
self.onmessage = (e: MessageEvent<GridIn>) => { const say = (m: GridMsg, t: Transferable[] = []) => self.postMessage(m, { transfer: t }); try { let last = 0; const r = run(e.data, (p) => { if (p - last > 0.02) { last = p; say({ p }) } }); say({ r }, [...r.sw, ...r.pr].map((a) => a.buffer)) } catch (x) { say({ bad: (x as Error).message }) } }
