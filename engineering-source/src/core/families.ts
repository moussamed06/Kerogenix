// What a curve is, judged from its name and unit, and what values it can hold. Used to suggest curves and to flag odd
// values. The ranges are wide screening limits chosen for this page (not from a standard): outside them a reading is
// worth a look, not proven wrong.
import { tx } from './i18n'
import type { Curve, DataClass } from './dataset'
export type Family = 'GR' | 'RHOB' | 'NPHI' | 'RT' | 'DT' | 'CALI' | 'SP' | 'PEF' | 'PHI' | 'SW' | 'VSH' | 'K' | 'OIL' | 'GAS' | 'WATER' | 'INJ' | 'PRESS'
interface F { names: RegExp; lo: number; hi: number; unit: string; cls: DataClass; what: string }
export const FAMILIES: Record<Family, F> = {
  GR: { names: /^(GR|SGR|CGR|GRC|HGR|ECGR|GAM|GAMMA|GRD|ARC_GR.*|GR_.*)$/i, lo: 0, hi: 400, unit: 'API', cls: 'measured', what: tx`Gamma ray` },
  RHOB: { names: /^(RHOB|RHOZ|DEN|ZDEN|RHOM|ROBB|BDCX|DENS|DENSITY)$/i, lo: 1.2, hi: 3.1, unit: 'g/cm³', cls: 'measured', what: tx`Bulk density` },
  NPHI: { names: /^(NPHI|TNPH|NPOR|CNC|NEU|NPHI_.*|TNPH_.*|CNCF|NEUTRON)$/i, lo: -0.1, hi: 0.7, unit: 'v/v', cls: 'measured', what: tx`Neutron porosity` },
  RT: { names: /^(RT|RD|LLD|ILD|RDEP|RESD|AT90|HDRS|RLA5|AHT90|RS|LLS|RMED|RES|RPCEHM|RACEHM|P40H|A40H|RESISTIVITY)$/i, lo: 0.05, hi: 20000, unit: 'ohm·m', cls: 'measured', what: tx`Resistivity` },
  DT: { names: /^(DT|DTC|AC|DTCO|SONIC|DTP)$/i, lo: 40, hi: 240, unit: 'µs/ft', cls: 'measured', what: tx`Sonic slowness` },
  CALI: { names: /^(CALI|CAL|HCAL|CALIPER|C1|DCAL)$/i, lo: 3, hi: 40, unit: 'in', cls: 'measured', what: tx`Caliper` },
  SP: { names: /^SP$/i, lo: -300, hi: 300, unit: 'mV', cls: 'measured', what: tx`Spontaneous potential` },
  PEF: { names: /^(PEF|PE|PEFZ|PEF8)$/i, lo: 0.5, hi: 12, unit: 'b/e', cls: 'measured', what: tx`Photoelectric factor` },
  PHI: { names: /^(PHI|PHIF|PHIE|PHIT|POR|POROSITY|PHID|CPOR|PHIC|CORE_?POR.*|HELIUM_?POR.*)$/i, lo: 0, hi: 0.5, unit: 'v/v', cls: 'interpreted', what: tx`Porosity` },
  SW: { names: /^(SW|SWE|SWT|SWAT|WATER_?SAT.*)$/i, lo: 0, hi: 1, unit: 'v/v', cls: 'interpreted', what: tx`Water saturation` },
  VSH: { names: /^(VSH|VCL|VSHALE|VCLAY|VSH_.*)$/i, lo: 0, hi: 1, unit: 'v/v', cls: 'interpreted', what: tx`Shale volume` },
  K: { names: /^(K|KLOGH|KLOGH_NEW|PERM|KH|KAIR|KLH|CKH|PERMEABILITY|CORE_?PERM.*|KINF)$/i, lo: 0, hi: 50000, unit: 'mD', cls: 'interpreted', what: tx`Permeability` },
  OIL: { names: /^(OIL|OIL_?RATE|QO|BORE_OIL_VOL|[FGW]OPR|OILRATE)$/i, lo: 0, hi: 1e6, unit: 'm³/d', cls: 'measured', what: tx`Oil rate` },
  GAS: { names: /^(GAS|GAS_?RATE|QG|BORE_GAS_VOL|[FGW]GPR)$/i, lo: 0, hi: 1e9, unit: 'm³/d', cls: 'measured', what: tx`Gas rate` },
  WATER: { names: /^(WATER|WAT|WATER_?RATE|QW|BORE_WAT_VOL|[FGW]WPR)$/i, lo: 0, hi: 1e6, unit: 'm³/d', cls: 'measured', what: tx`Water rate` },
  INJ: { names: /^(WI|INJ|WATER_?INJ.*|QWI|BORE_WI_VOL|[FGW]WIR)$/i, lo: 0, hi: 1e6, unit: 'm³/d', cls: 'measured', what: tx`Water injection` },
  PRESS: { names: /^(BHP|WHP|THP|PRESSURE|PRES|AVG_DOWNHOLE_PRESSURE|WBHP|FPR|P)$/i, lo: 0, hi: 2000, unit: 'bar', cls: 'measured', what: tx`Pressure` },
}
/** Mnemonic without a reader's duplicate mark (":2") or a well name ("WOPR:P1"). */
const base = (id: string) => id.trim().split(':')[0].replace(/\s+/g, '_')
export function family(c: Pick<Curve, 'id'>): Family | undefined {
  const n = base(c.id)
  return (Object.keys(FAMILIES) as Family[]).find((f) => FAMILIES[f].names.test(n))
}
export function findFamily(curves: Curve[], f: Family): Curve | undefined {
  const hit = curves.filter((c) => family(c) === f); if (!hit.length) return undefined
  return hit[0]
}
const norm = (u: string) => u.trim().toLowerCase().replace(/\s+/g, '').replace(/³/g, '3').replace(/µ|μ/g, 'u').replace(/·|\.|\*/g, '')
const EXPECT: Partial<Record<Family, string[]>> = {
  GR: ['api', 'gapi', 'gapi'], RHOB: ['g/cm3', 'g/cc', 'gm/cc', 'gcc', 'g/c3', 'gm/cm3'], NPHI: ['v/v', 'v/v_decimal', 'frac', 'fraction', 'm3/m3', 'dec', 'decimal', 'pu/100'],
  RT: ['ohmm', 'ohm-m', 'ohmmm2/m', 'ohm/m'], DT: ['us/ft', 'us/f', 'usec/ft'], CALI: ['in', 'inch', 'inches'],
  PHI: ['v/v', 'v/v_decimal', 'frac', 'fraction', 'm3/m3', 'dec', 'decimal'], SW: ['v/v', 'v/v_decimal', 'frac', 'fraction', 'm3/m3', 'dec', 'decimal'], VSH: ['v/v', 'v/v_decimal', 'frac', 'fraction', 'm3/m3', 'dec', 'decimal'],
  K: ['md', 'mdarcy', 'millidarcy', 'millidarcies'],
}
/** 'ok', 'missing' (no unit in the file) or 'other' (a unit this page does not expect for the family). */
export function unitState(c: Pick<Curve, 'id' | 'unit'>): 'ok' | 'missing' | 'other' | 'unjudged' {
  const f = family(c); const want = f && EXPECT[f]; if (!want) return 'unjudged'
  const u = norm(c.unit); if (!u || u === 'unknown' || u === 'none' || u === '-') return 'missing'
  return want.map(norm).includes(u) ? 'ok' : 'other'
}
/** Conversions the page can offer once a unit problem is found. Applied only when the student agrees. */
export function conversion(c: Curve, median: number): { k: number; to: string; why: string } | undefined {
  const f = family(c), u = norm(c.unit)
  if (f === 'RHOB' && (/^kg\/m3$|^k\/m3$/.test(u) || median > 500)) return { k: 0.001, to: 'g/cm3', why: tx`kg/m³ to g/cm³` }
  if ((f === 'NPHI' || f === 'PHI' || f === 'SW' || f === 'VSH') && (/^(%|pu|percent|pct)$/.test(u) || median > 1.5)) return { k: 0.01, to: 'v/v', why: tx`per cent to fraction` }
  if (f === 'DT' && /^us\/m$/.test(u)) return { k: 0.3048, to: 'us/ft', why: tx`µs/m to µs/ft` }
  if (f === 'CALI' && (/^mm$/.test(u) || median > 80)) return { k: 1 / 25.4, to: 'in', why: tx`mm to inches` }
  return undefined
}
