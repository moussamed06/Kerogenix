import { signed, tx } from './i18n'
// Units (ADR-E5). Everything is stored and computed in the metric unit of its kind; field units exist only for
// display and input. value_field = value_metric * k + c. Factors: 1 ft = 0.3048 m, 1 lb = 0.45359237 kg and
// 1 psi = 6894.757293168 Pa (exact or by definition), 1 bbl = 0.158987294928 m3.
export type Kind =
  | 'length' | 'dia' | 'area' | 'pressure' | 'perm' | 'visc' | 'density' | 'temp' | 'rate' | 'volume' | 'gasvol' | 'gor' | 'compr'
  | 'musd' | 'bblcost' | 'fraction' | 'none' | 'time' | 'gr' | 'res' | 'pi' | 'money' | 'pct' | 'slow' | 'mass' | 'pricevol' | 'grad'
interface U { m: string; f: string; k: number; c?: number }
const FT = 1 / 0.3048, BBL = 1 / 0.158987294928, PSI = 1e5 / 6894.757293168
export const UNITS: Record<Kind, U> = {
  length: { m: 'm', f: 'ft', k: FT },
  dia: { m: 'mm', f: 'in', k: 1 / 25.4 },
  area: { m: 'km²', f: 'acres', k: 1e6 / 4046.8564224 },
  pressure: { m: 'bar', f: 'psi', k: PSI },
  perm: { m: 'mD', f: 'mD', k: 1 },
  visc: { m: 'mPa·s', f: 'cP', k: 1 },
  density: { m: 'g/cm³', f: 'lb/ft³', k: 1000 / 16.01846337396014 },
  temp: { m: '°C', f: '°F', k: 1.8, c: 32 },
  rate: { m: 'm³/d', f: 'bbl/d', k: BBL },
  volume: { m: 'm³', f: 'bbl', k: BBL },
  gasvol: { m: 'm³', f: 'scf', k: FT ** 3 },
  gor: { m: 'm³/m³', f: 'scf/bbl', k: (FT ** 3) / BBL },
  compr: { m: '1/bar', f: '1/psi', k: 1 / PSI },
  fraction: { m: 'v/v', f: 'v/v', k: 1 },
  none: { m: '', f: '', k: 1 },
  time: { m: tx`days`, f: tx`days`, k: 1 },
  gr: { m: 'API', f: 'API', k: 1 },
  res: { m: 'ohm·m', f: 'ohm·m', k: 1 },
  pi: { m: 'm³/d/bar', f: 'bbl/d/psi', k: BBL / PSI },
  musd: { m: tx`million USD`, f: tx`million USD`, k: 1 },
  bblcost: { m: 'USD/bbl', f: 'USD/bbl', k: 1 },
  money: { m: 'USD', f: 'USD', k: 1 },
  pct: { m: '%', f: '%', k: 1 },
  slow: { m: 'µs/ft', f: 'µs/ft', k: 1 },
  mass: { m: 't', f: 't', k: 1 },
  pricevol: { m: 'USD/m³', f: 'USD/bbl', k: 1 / BBL },
  grad: { m: 'bar/m', f: 'psi/ft', k: PSI / FT },
}
export type System = 'metric' | 'field'
export const unitName = (k: Kind, s: System): string => (s === 'field' ? UNITS[k].f : UNITS[k].m)
export const toDisplay = (k: Kind, v: number, s: System): number => (s === 'field' ? v * UNITS[k].k + (UNITS[k].c ?? 0) : v)
export const fromDisplay = (k: Kind, v: number, s: System): number => (s === 'field' ? (v - (UNITS[k].c ?? 0)) / UNITS[k].k : v)
/** Metric to field and back, for correlations published in field units. */
export const toField = (k: Kind, v: number): number => toDisplay(k, v, 'field')
export const fromField = (k: Kind, v: number): number => fromDisplay(k, v, 'field')

/** A number for people: enough digits to be useful, never more than the value deserves. */
export function fmt(v: number | null | undefined, digits = 3): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return tx`no value`
  if (v === 0) return '0'
  const a = Math.abs(v)
  if (a >= 1e6 && a < 1e12) { const b = a >= 1e9; return signed((v / (b ? 1e9 : 1e6)).toLocaleString('en', { maximumSignificantDigits: digits + 1 })) + (b ? tx` billion` : tx` million`) }
  if (a < 1e-3 || a >= 1e12) return signed(v.toExponential(digits - 1))
  return signed(v.toLocaleString('en', a >= 1000 ? { maximumFractionDigits: 0 } : { maximumSignificantDigits: digits + (a >= 100 ? 1 : 0) }))
}
/** The name of an axis or column with its unit. */
export const withUnit = (label: string, unit?: string): string => (unit ? tx`${label}, ${unit}` : label)
