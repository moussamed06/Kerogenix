import { tx } from '../core/i18n'
import type { Dataset, DatasetKind } from '../core/dataset'
import { MAX_BYTES } from './las'
import { MAX_SUMMARY } from './eclsum'
import type { ReadJob } from './reader.worker'
let next = 1
function run(job: Omit<ReadJob, 'id'>): Promise<Dataset> {
  return new Promise((ok, no) => {
    const id = next++, w = new Worker(new URL('./reader.worker.ts', import.meta.url), { type: 'module', name: document.documentElement.lang })
    const end = (f: () => void) => { clearTimeout(t); w.terminate(); f() }
    const t = setTimeout(() => end(() => no(new Error(tx`Reading took longer than two minutes and was stopped.`))), 120000)
    w.onmessage = (e: MessageEvent<{ id: number; d?: Dataset; error?: string }>) => end(() => (e.data.d ? ok({ ...e.data.d, id: `file-${id}` }) : no(new Error(e.data.error))))
    w.onerror = () => end(() => no(new Error(tx`The file could not be read.`)))
    w.postMessage({ ...job, id }, [job.a, ...(job.b ? [job.b] : [])])
  })
}
export interface Result { name: string; d?: Dataset; error?: string }
/** Sorts out what the student dropped: LAS and CSV one by one, SMSPEC with its UNSMRY as a pair. */
export async function readFiles(files: File[], as?: DatasetKind): Promise<Result[]> {
  const out: Result[] = [], ext = (f: File) => (f.name.split('.').pop() ?? '').toLowerCase(), stem = (f: File) => f.name.replace(/\.[^.]+$/, '').toLowerCase()
  for (const f of files.slice(0, 20)) {
    const e = ext(f)
    try {
      if (e === 'unsmry') { if (!files.some((q) => ext(q) === 'smspec' && stem(q) === stem(f))) throw new Error(tx`Choose the .SMSPEC file of the same case together with this one.`); continue }
      if (!f.size) throw new Error(tx`The file is empty.`)
      if (e === 'smspec') { const u = files.find((q) => ext(q) === 'unsmry' && stem(q) === stem(f)); if (!u) throw new Error(tx`Choose the .UNSMRY file of the same case together with this one.`); if (f.size + u.size > MAX_SUMMARY) throw new Error(tx`Larger than the limit of ${MAX_SUMMARY / 1e6} MB.`); out.push({ name: f.name, d: await run({ name: f.name.replace(/\.[^.]+$/, ''), kind: 'summary', a: await f.arrayBuffer(), b: await u.arrayBuffer() }) }); continue }
      if (f.size > MAX_BYTES) throw new Error(tx`Larger than the limit of ${MAX_BYTES / 1e6} MB.`)
      if (!['las', 'csv', 'txt', 'tsv'].includes(e)) throw new Error(tx`Files of type ".${e.slice(0, 10)}" are not supported. Use LAS, CSV, or SMSPEC with UNSMRY.`)
      out.push({ name: f.name, d: await run({ name: f.name, kind: e === 'las' ? 'las' : 'csv', ...(as ? { as } : {}), a: await f.arrayBuffer() }) })
    } catch (err) { out.push({ name: f.name, error: err instanceof Error ? err.message : String(err) }) }
  }
  if (files.length > 20) out.push({ name: tx`${files.length - 20} more files`, error: tx`At most 20 files at a time.` })
  return out
}
export async function example(path: string): Promise<ArrayBuffer> { const r = await fetch(new URL(path, new URL(`${document.documentElement.getAttribute('data-root') ?? '../'}engineering/`, document.baseURI))); if (!r.ok) throw new Error(tx`The example could not be loaded (${r.status}).`); return r.arrayBuffer() }
export const readExampleSummary = async (): Promise<Dataset> => { const [a, b] = await Promise.all([example('examples/OPM.SMSPEC'), example('examples/OPM.UNSMRY')]); const d = await run({ name: tx`Waterflood example`, kind: 'summary', a, b }); return { ...d, id: 'example-opm', name: tx`Waterflood run with OPM Flow (simulated)`, source: tx`Run by Kerogenix with OPM Flow 2026.10 on an invented 20 × 20 cell reservoir`, notes: [...d.notes, tx`Output of a simulator on invented rock: nothing here was measured.`] } }
