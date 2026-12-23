// Petrophysics (module C). Pure functions of numbers; NaN in, NaN out. Saturations and volumes are limited to 0..1 as
// in the published procedures, and the caller counts how often that happened.
import { tx } from '../core/i18n'
import { register } from '../core/registry'

const lim = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
// ---- shale volume --------------------------------------------------------------------------------------------------
export const gammaIndex = (gr: number, clean: number, shale: number): number => lim((gr - clean) / (shale - clean))
export type VshModel = 'linear' | 'larionov_tertiary' | 'larionov_older' | 'clavier' | 'steiber'
export const VSH: Record<VshModel, (i: number) => number> = {
  linear: (i) => i,
  larionov_tertiary: (i) => lim(0.083 * (2 ** (3.7 * i) - 1)),
  larionov_older: (i) => lim(0.33 * (2 ** (2 * i) - 1)),
  clavier: (i) => lim(1.7 - Math.sqrt(3.38 - (i + 0.7) ** 2)),
  steiber: (i) => i / (3 - 2 * i),
}
const VSH_LIM = tx`Radioactive sands (feldspar, mica, uranium) read as shale. The clean and shale lines are your judgement and matter as much as the equation.`
const IGR = [{ sym: 'IGR', name: tx`gamma-ray index = (GR − GR clean) / (GR shale − GR clean)`, kind: 'fraction' as const, lo: 0, hi: 1 }]
register({ id: 'vsh.linear', name: tx`Linear`, equation: tx`Vsh = IGR`, inputs: IGR, output: tx`Vsh, v/v`, cls: 'computed', reference: tx`Asquith and Krygowski (2004), Basic Well Log Analysis`, limits: VSH_LIM + tx` Gives the highest shale volume of the five.`, status: 'standard' })
register({ id: 'vsh.larionov_tertiary', name: tx`Larionov, Tertiary rocks`, equation: tx`Vsh = 0.083 (2^(3.7 IGR) − 1)`, inputs: IGR, output: tx`Vsh, v/v`, cls: 'computed', reference: tx`Larionov (1969), as given in Asquith and Krygowski (2004)`, limits: VSH_LIM + tx` For young, poorly compacted rocks.`, status: 'standard' })
register({ id: 'vsh.larionov_older', name: tx`Larionov, older rocks`, equation: tx`Vsh = 0.33 (2^(2 IGR) − 1)`, inputs: IGR, output: tx`Vsh, v/v`, cls: 'computed', reference: tx`Larionov (1969), as given in Asquith and Krygowski (2004)`, limits: VSH_LIM + tx` For Mesozoic and older rocks. Reaches 0.99, not 1, at IGR = 1.`, status: 'standard' })
register({ id: 'vsh.clavier', name: tx`Clavier`, equation: tx`Vsh = 1.7 − √(3.38 − (IGR + 0.7)²)`, inputs: IGR, output: tx`Vsh, v/v`, cls: 'computed', reference: tx`Clavier et al. (1971), as given in Asquith and Krygowski (2004)`, limits: VSH_LIM, status: 'standard' })
register({ id: 'vsh.steiber', name: tx`Steiber`, equation: tx`Vsh = IGR / (3 − 2 IGR)`, inputs: IGR, output: tx`Vsh, v/v`, cls: 'computed', reference: tx`Steiber (1970), as given in Asquith and Krygowski (2004)`, limits: VSH_LIM + tx` Other sources print IGR / (4 − 3 IGR), a different member of the same family.`, status: 'standard' })

// ---- porosity ------------------------------------------------------------------------------------------------------
export const phiDensity = (rhob: number, ma: number, fl: number): number => (ma - rhob) / (ma - fl)
/** Takes the shale part out of a porosity reading: phi - Vsh * (reading in pure shale). */
export const shaleCorrect = (phi: number, vsh: number, phiSh: number): number => phi - vsh * phiSh
export type PhiModel = 'density' | 'neutron' | 'dn_mean' | 'dn_rms' | 'volve'
export function porosity(m: PhiModel, d: number, n: number, a = 0.4, b = 0.01): number {
  const v = m === 'density' ? d : m === 'neutron' ? n : m === 'dn_mean' ? (d + n) / 2 : m === 'dn_rms' ? Math.sqrt((Math.max(0, d) ** 2 + Math.max(0, n) ** 2) / 2) : d + a * (n - d) + b
  return v < 0 ? 0 : v
}
const RHO = [{ sym: 'ρb', name: tx`bulk density`, kind: 'density' as const, lo: 1.2, hi: 3.1 }, { sym: 'ρma', name: tx`matrix density`, kind: 'density' as const, lo: 2.6, hi: 3 }, { sym: 'ρfl', name: tx`fluid density`, kind: 'density' as const, lo: 0.1, hi: 1.3 }]
const PHI_LIM = tx`Needs the right matrix and fluid density; a bad hole makes the density read too low. `
register({ id: 'phi.density', name: tx`Density porosity`, equation: 'φD = (ρma − ρb) / (ρma − ρfl)', inputs: RHO, output: 'φ, v/v', cls: 'computed', reference: tx`Asquith and Krygowski (2004), Basic Well Log Analysis`, limits: PHI_LIM + tx`Reads too high in gas.`, status: 'standard' })
register({ id: 'phi.neutron', name: tx`Neutron porosity`, equation: tx`φN = NPHI (as recorded, for the matrix set in the tool)`, inputs: [{ sym: 'NPHI', name: tx`neutron porosity`, kind: 'fraction', lo: -0.1, hi: 0.7 }], output: 'φ, v/v', cls: 'computed', reference: tx`Asquith and Krygowski (2004)`, limits: tx`Reads too high in shale and too low in gas. The log here is used as recorded: no matrix or environmental correction is applied.`, status: 'standard' })
register({ id: 'phi.dn_mean', name: tx`Density-neutron average`, equation: 'φ = (φD + φN) / 2', inputs: RHO, output: 'φ, v/v', cls: 'computed', reference: tx`Asquith and Krygowski (2004)`, limits: PHI_LIM + tx`For oil or water zones, both logs on the same matrix.`, status: 'standard' })
register({ id: 'phi.dn_rms', name: tx`Density-neutron, gas zones`, equation: 'φ = √((φD² + φN²) / 2)', inputs: RHO, output: 'φ, v/v', cls: 'computed', reference: tx`Asquith and Krygowski (2004)`, limits: PHI_LIM + tx`A rule of thumb for gas zones. Negative readings count as 0.`, status: 'standard' })
register({ id: 'phi.volve', name: tx`Volve field equation`, equation: 'φF = φD + A (NPHI − φD) + B', inputs: RHO, output: tx`φF, v/v (total porosity)`, cls: 'computed', reference: tx`Statoil (2006), Volve petrophysical report, as quoted by Otoo and Hodgetts (2021), Geosci. Model Dev. 14, 2075, equation 14, and in a UNAM thesis (Hugin: A 0.4, B 0.01, ρma 2.65, ρfl 0.9)`, limits: tx`A and B were fitted to cores of this field. Do not use them elsewhere. The report itself was not read for this page.`, status: 'standard' })

// ---- water resistivity and saturation ------------------------------------------------------------------------------
/** Resistivity of the same water at another temperature (Arps). Temperatures in degrees C. */
export const rwAt = (rw1: number, t1: number, t2: number): number => (rw1 * (t1 + 21.5)) / (t2 + 21.5)
register({ id: 'rw.arps', name: tx`Water resistivity at another temperature`, equation: 'Rw2 = Rw1 (T1 + 21.5) / (T2 + 21.5), T in °C', inputs: [{ sym: 'Rw1', name: tx`resistivity at T1`, kind: 'res', lo: 0.005, hi: 10 }, { sym: 'T', name: tx`temperature`, kind: 'temp', lo: 0, hi: 200 }], output: 'Rw, ohm·m', cls: 'computed', reference: tx`Arps (1953), in the Celsius form`, limits: tx`Sodium chloride water.`, status: 'standard' })

export interface SwIn { rt: number; phi: number; rw: number; a: number; m: number; n: number; vsh: number; rsh: number }
export type SwModel = 'archie' | 'simandoux' | 'indonesia'
/** Water saturation before limiting to 0..1, so that values above 1 can be counted. */
export function swRaw(model: SwModel, p: SwIn): number {
  const { rt, phi, rw, a, m, n } = p
  if (!(rt > 0) || !(phi > 0) || !(rw > 0)) return NaN
  const C = phi ** m / (a * rw) // conductivity of the clean rock when full of water
  if (model === 'archie') return (1 / (C * rt)) ** (1 / n)
  const v = p.vsh; if (!(v >= 0) || !(p.rsh > 0)) return NaN
  if (model === 'indonesia') return (1 / Math.sqrt(rt) / (v ** (1 - v / 2) / Math.sqrt(p.rsh) + Math.sqrt(C))) ** (2 / n)
  // Simandoux: 1/Rt = C Sw^n + (Vsh/Rsh) Sw. Closed form for n = 2; otherwise the one positive root by bisection.
  const s = v / p.rsh, g = 1 / rt
  if (n === 2) return (-s + Math.sqrt(s * s + 4 * C * g)) / (2 * C)
  let lo = 0, hi = 1; while (C * hi ** n + s * hi < g) { hi *= 2; if (hi > 1e6) return NaN }
  for (let k = 0; k < 60; k++) { const q = (lo + hi) / 2; if (C * q ** n + s * q < g) lo = q; else hi = q }
  return (lo + hi) / 2
}
export const limit01 = lim
const SWI = [{ sym: 'Rt', name: tx`true resistivity`, kind: 'res' as const, lo: 0.05, hi: 20000 }, { sym: 'φ', name: tx`porosity`, kind: 'fraction' as const, lo: 0, hi: 0.5 }, { sym: 'Rw', name: tx`water resistivity at reservoir temperature`, kind: 'res' as const, lo: 0.005, hi: 10 }, { sym: 'a', name: tx`tortuosity factor`, kind: 'none' as const, lo: 0.5, hi: 1.5 }, { sym: 'm', name: tx`cementation exponent`, kind: 'none' as const, lo: 1.3, hi: 3 }, { sym: 'n', name: tx`saturation exponent`, kind: 'none' as const, lo: 1.2, hi: 4 }]
const SHY = [...SWI, { sym: 'Vsh', name: tx`shale volume`, kind: 'fraction' as const, lo: 0, hi: 1 }, { sym: 'Rsh', name: tx`resistivity of the shale`, kind: 'res' as const, lo: 0.2, hi: 50 }]
register({ id: 'sw.archie', name: tx`Archie`, equation: 'Sw = (a Rw / (φ^m Rt))^(1/n)', inputs: SWI, output: 'Sw, v/v', cls: 'computed', reference: tx`Archie (1942), Trans. AIME 146, 54`, limits: tx`Clean rock only. Shale conducts too, so Archie gives too much water in shaly sand. a, m and n should come from core.`, status: 'standard' })
register({ id: 'sw.simandoux', name: tx`Simandoux`, equation: '1/Rt = φ^m Sw^n / (a Rw) + Vsh Sw / Rsh', inputs: SHY, output: 'Sw, v/v', cls: 'computed', reference: tx`Simandoux (1963), in the form without the (1 − Vsh) factor`, limits: tx`Shaly sand. Several forms are in print; the "modified" one has an extra (1 − Vsh) and gives slightly less water.`, status: 'standard' })
register({ id: 'sw.indonesia', name: tx`Indonesia (Poupon-Leveaux)`, equation: '1/√Rt = [Vsh^(1 − Vsh/2) / √Rsh + φ^(m/2) / √(a Rw)] Sw^(n/2)', inputs: SHY, output: 'Sw, v/v', cls: 'computed', reference: tx`Poupon and Leveaux (1971), SPWLA 12th Annual Logging Symposium`, limits: tx`Shaly sand, made for fresh formation water.`, status: 'standard' })

// ---- permeability --------------------------------------------------------------------------------------------------
export type KModel = 'timur' | 'tixier' | 'coates' | 'volve'
/** mD. Swi is irreducible water saturation: water saturation can stand for it only above the transition zone. */
export function permeability(m: KModel, phi: number, swi: number, vsh = 0): number {
  if (!(phi >= 0)) return NaN
  if (m === 'volve') return vsh >= 0 ? 10 ** (-0.7 + 17.3 * phi - 5 * vsh) : NaN
  if (!(swi > 0)) return NaN
  if (m === 'timur') return (0.136 * (100 * phi) ** 4.4) / (100 * swi) ** 2
  if (m === 'tixier') return ((250 * phi ** 3) / swi) ** 2
  return ((100 * phi ** 2 * (1 - swi)) / swi) ** 2
}
const KIN = [{ sym: 'φ', name: tx`porosity`, kind: 'fraction' as const, lo: 0, hi: 0.5 }, { sym: 'Swi', name: tx`irreducible water saturation`, kind: 'fraction' as const, lo: 0.03, hi: 1 }]
const K_LIM = tx`A correlation, not a measurement: errors of ten times are common. Valid only where the water cannot move, so not in water zones or the transition zone. `
register({ id: 'k.timur', name: tx`Timur`, equation: tx`k = 0.136 φ^4.4 / Swi² (φ and Swi in %)`, inputs: KIN, output: 'k, mD', cls: 'estimated', reference: tx`Timur (1968), The Log Analyst 9 (4)`, limits: K_LIM + tx`Fitted to 155 sandstone samples from three oil fields.`, status: 'approximation' })
register({ id: 'k.tixier', name: tx`Tixier`, equation: 'k = (250 φ³ / Swi)²', inputs: KIN, output: 'k, mD', cls: 'estimated', reference: tx`Tixier (1949), oil coefficient 250`, limits: K_LIM + tx`For gas the coefficient is 79.`, status: 'approximation' })
register({ id: 'k.coates', name: tx`Coates`, equation: 'k = (100 φ² (1 − Swi) / Swi)²', inputs: KIN, output: 'k, mD', cls: 'estimated', reference: tx`Coates and Dumanoir (1974), simplified form`, limits: K_LIM + tx`Goes to zero when Swi = 1.`, status: 'approximation' })
register({ id: 'k.volve', name: tx`Volve field equation`, equation: 'k = 10^(−0.7 + 17.3 φF − 5 Vsh)', inputs: [KIN[0], { sym: 'Vsh', name: tx`shale volume`, kind: 'fraction', lo: 0, hi: 1 }], output: 'k, mD', cls: 'estimated', reference: tx`Statoil, Volve petrophysical report, as quoted by Suen (2020), MSc thesis, University of Houston`, limits: tx`Fitted to cores of this field; do not use it elsewhere. Otoo and Hodgetts (2021) quote 10^(2 + 8 φF − 5 Vsh) from the same report; checked here against the published KLOGH curves, that version is far too high. This one gives, in the reservoir of the seven wells, 1 to 9 times the published value at the middle sample.`, status: 'approximation' })

// ---- lithology -----------------------------------------------------------------------------------------------------
/** Apparent matrix density: the grain density that would explain the density log if the neutron porosity were true. */
export const rhoMaa = (rhob: number, phi: number, fl: number): number => (rhob - phi * fl) / (1 - phi)
export type Lith = 'shale' | 'shaly sand' | 'sand' | 'carbonate-like' | 'light mineral or gas' | 'none'
export function lithology(vsh: number, maa: number, shaleCut = 0.5, shalyCut = 0.15): Lith {
  if (!Number.isFinite(vsh)) return 'none'
  if (vsh >= shaleCut) return 'shale'
  if (vsh >= shalyCut) return 'shaly sand' // clay water raises the neutron log, so the grain density means nothing here
  if (Number.isFinite(maa)) { if (maa > 2.68) return 'carbonate-like'; if (maa < 2.55) return 'light mineral or gas' }
  return 'sand'
}
register({ id: 'lith.cutoff', name: tx`Rock type from shale volume and apparent grain density`, equation: tx`ρmaa = (ρb − φN ρfl) / (1 − φN); shale if Vsh ≥ 0.5; shaly sand if Vsh ≥ 0.15; otherwise ρmaa > 2.68 carbonate-like, < 2.55 light mineral or gas, else sand`, inputs: RHO, output: tx`rock type`, cls: 'estimated', reference: tx`Grain densities: quartz 2.65, calcite 2.71, dolomite 2.87 g/cm³ (standard log-analysis values). The class limits are Kerogenix’s own choice; 2.68 is half-way between quartz and calcite`, limits: tx`A first guess for teaching. Cuttings, cores and the photoelectric log decide. Cement and heavy minerals look like carbonate. A neutron log recorded on the wrong matrix scale moves ρmaa by about 0.06 g/cm³, as much as the difference between sand and limestone.`, status: 'approximation' })
