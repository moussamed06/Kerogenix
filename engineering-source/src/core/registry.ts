// Every method in the workspace is described once, here or in the file that holds it, and the pages and reports read
// this description. A method without a reference cannot be registered.
import type { Kind } from './units'
import type { DataClass } from './dataset'
export interface MethodInput { sym: string; name: string; kind: Kind; lo?: number; hi?: number }
export interface Method { id: string; name: string; equation: string; inputs: MethodInput[]; output: string; cls: DataClass; reference: string; limits: string; status: 'standard' | 'approximation' }
const ALL = new Map<string, Method>()
export function register<T extends Method>(m: T): T {
  if (ALL.has(m.id)) throw new Error(`method ${m.id} registered twice`)
  if (!m.reference || !m.limits || !m.equation) throw new Error(`method ${m.id}: reference, limits and equation are required`)
  ALL.set(m.id, m); return m
}
export const method = (id: string): Method => { const m = ALL.get(id); if (!m) throw new Error(`no method ${id}`); return m }
export const methods = (prefix = ''): Method[] => [...ALL.values()].filter((m) => m.id.startsWith(prefix))
