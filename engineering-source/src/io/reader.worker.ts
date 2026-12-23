// Files are read away from the page, so a large one does not freeze it. Nothing leaves the browser.
import { load } from '../core/i18n'
import type { DatasetKind } from '../core/dataset'
export interface ReadJob { id: number; name: string; kind: 'las' | 'csv' | 'summary'; as?: DatasetKind; a: ArrayBuffer; b?: ArrayBuffer }
/** UTF-8, or Windows Latin-1 when the bytes are not valid UTF-8 (common in old LAS files). */
const text = (b: ArrayBuffer) => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { return new TextDecoder('windows-1252').decode(b) } }
// The page gives its language as the name of the worker.
const parts = load(self.name).then(() => Promise.all([import('./las'), import('./csv'), import('./eclsum')]))
self.onmessage = async (e: MessageEvent<ReadJob>) => {
  const j = e.data
  try { const [{ readLas }, { readCsv }, { readSummary }] = await parts, d = j.kind === 'las' ? readLas(text(j.a), j.name) : j.kind === 'csv' ? readCsv(text(j.a), j.name, j.as) : readSummary(j.a, j.b!, j.name); self.postMessage({ id: j.id, d }, { transfer: [d.index.data.buffer, ...d.curves.map((c) => c.data.buffer)] as Transferable[] }) }
  catch (err) { self.postMessage({ id: j.id, error: err instanceof Error ? err.message : String(err) }) }
}
