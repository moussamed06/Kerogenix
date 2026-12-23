import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { Volve } from '../src/io/volve'
import type { Curve, Dataset } from '../src/core/dataset'
export const ref = (p: string) => resolve(import.meta.dirname, '../reference', p)
export const json = <T,>(p: string): T => JSON.parse(readFileSync(ref(p), 'utf8')) as T
export const bytes = (p: string): ArrayBuffer => { const b = readFileSync(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer }
/** The real published Field Lab data, read from the repository. */
export const volve = () => new Volve(async (p) => bytes(resolve(import.meta.dirname, '../../field-lab/data', p)))
export const cv = (id: string, data: number[], unit = ''): Curve => ({ id, unit, desc: '', cls: 'measured', data: Float64Array.from(data) })
export const log = (depth: number[], curves: Curve[]): Dataset => ({ id: 't', name: 't', kind: 'log', indexKind: 'depth', index: cv('DEPT', depth, 'm'), curves, source: 'test', meta: {}, notes: [] })
