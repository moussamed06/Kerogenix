// The grid model runs here, away from the page, so that the page stays responsive.
import { load } from '../core/i18n'
import type { GridIn, GridOut } from './grid'
export type GridMsg = { p: number } | { r: GridOut } | { bad: string }
const part = load(self.name).then(() => import('./grid')) // the page gives its language as the name of the worker
self.onmessage = async (e: MessageEvent<GridIn>) => { const say = (m: GridMsg, t: Transferable[] = []) => self.postMessage(m, { transfer: t }); try { const { run } = await part; let last = 0; const r = run(e.data, (p) => { if (p - last > 0.02) { last = p; say({ p }) } }); say({ r }, [...r.sw, ...r.pr].map((a) => a.buffer)) } catch (x) { say({ bad: (x as Error).message }) } }
