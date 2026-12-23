// Files are read away from the page, so a large one does not freeze it. Nothing leaves the browser.
import { readLas } from './las'
import { readCsv } from './csv'
import { readSummary } from './eclsum'
import type { DatasetKind } from '../core/dataset'
export interface ReadJob { id: number; name: string; kind: 'las' | 'csv' | 'summary'; as?: DatasetKind; a: ArrayBuffer; b?: ArrayBuffer }
/** UTF-8, or Windows Latin-1 when the bytes are not valid UTF-8 (common in old LAS files). */
const text = (b: ArrayBuffer) => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b) } catch { return new TextDecoder('windows-1252').decode(b) } }
self.onmessage = (e: MessageEvent<ReadJob>) => {
  const j = e.data
  try { const d = j.kind === 'las' ? readLas(text(j.a), j.name) : j.kind === 'csv' ? readCsv(text(j.a), j.name, j.as) : readSummary(j.a, j.b!, j.name); self.postMessage({ id: j.id, d }, { transfer: [d.index.data.buffer, ...d.curves.map((c) => c.data.buffer)] as Transferable[] }) }
  catch (err) { self.postMessage({ id: j.id, error: err instanceof Error ? err.message : String(err) }) }
}
