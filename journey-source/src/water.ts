// The water route as data: from the separator, through cleaning, back into the reservoir under the oil.
import { arch, CREST, type Key, type Part, type Shot, type Tag, type V3 } from './route'

export const WATER_STOPS = ['Spun clean', 'The last drops', 'Back underground'] as const
export const WATER_SECONDS = [24, 18, 24] as const
/** Hydrocyclone: wide end, narrow end, axis height, depth plane. Flotation tank and pump follow it. */
export const CYCLONE = { x0: 11.2, x1: 7.4, y: 1.3, z: -6 }, FLOAT: V3 = [3.4, 1.6, -7], PUMP: V3 = [-4.2, 0.6, -7]
/** The injection well: place, depths and the holes into the water-bearing part of the reservoir. */
export const INJECTOR = { x: -12, shoe: 7, deep: 27, packer: 24.2, tail: 24.9, r1: 0.62, r2: 0.42, perfs: [25.7, 26.15, 26.6] }
/** Bottom of the reservoir sandstone at x. */
export const floorAt = (x: number): number => arch(x, CREST - 3.6)

export const WATER_PARCEL: Key<V3>[] = [
  { u: 0, v: [14.2, 2.9, -2.6] }, { u: 0.12, v: [14.9, 2.3, -2.5] }, { u: 0.26, v: [16.6, 1.5, -2.5] }, { u: 0.4, v: [18.6, 1.15, -2.5] }, { u: 0.43, v: [18.7, 0.95, -2.9] }, { u: 0.45, v: [18.7, 0.4, -2.9] }, { u: 0.49, v: [18.7, 0.4, -6] }, { u: 0.56, v: [11.7, 0.4, -6] }, { u: 0.58, v: [11.0, 0.4, -5.6] }, { u: 0.6, v: [11.0, 1.55, -5.8] },
  // round and round along the wall, toward the narrow end
  ...Array.from({ length: 33 }, (_, i): Key<V3> => { const t = i / 32, x = CYCLONE.x0 - 0.3 - 2.9 * t, r = 0.26 - 0.17 * Math.min(1, t * 1.6), a = Math.PI / 2 - t * Math.PI * 9; return { u: 0.62 + 0.3 * t, v: [x, CYCLONE.y + r * Math.sin(a), CYCLONE.z + 0.03 + 0.12 * Math.max(0, Math.cos(a))] } }),
  { u: 0.96, v: [7.2, 1.3, -6] }, { u: 0.98, v: [6.4, 1.3, -6] }, { u: 1.02, v: [6.0, 1.9, -7] }, { u: 1.08, v: [5.2, 1.9, -7] }, { u: 1.2, v: [4.7, 1.9, -6.95] }, { u: 1.4, v: [3.8, 1.35, -6.95] }, { u: 1.58, v: [2.8, 1.0, -6.95] }, { u: 1.62, v: [2.78, 0.7, -7] }, { u: 1.64, v: [2.78, 0.4, -7] }, { u: 1.72, v: [-3.2, 0.4, -7] }, { u: 1.76, v: [-3.7, 0.6, -7] }, { u: 1.8, v: [-4.8, 0.6, -7] }, { u: 1.82, v: [-4.8, 1.2, -7] }, { u: 1.835, v: [-4.8, 1.2, -6.1] }, { u: 1.85, v: [-4.8, 0.45, -6.1] }, { u: 1.87, v: [-5.8, 0.45, -6.1] }, { u: 1.91, v: [-9, 0.45, -7] }, { u: 1.96, v: [INJECTOR.x, 0.45, -7] }, { u: 2.0, v: [INJECTOR.x, 0.45, -3] }, { u: 2.03, v: [INJECTOR.x, 1.3, -3] }, { u: 2.07, v: [INJECTOR.x, 1.3, 0] },
  { u: 2.42, v: [INJECTOR.x, -24.9, 0] }, { u: 2.47, v: [INJECTOR.x, -26.1, 0] }, { u: 2.5, v: [-11.5, -26.15, 0] }, { u: 2.54, v: [-10.8, -26.15, 0] }, { u: 2.72, v: [-7.6, -25.6, 0] }, { u: 2.9, v: [-5, -25.15, 0] }, { u: 3, v: [-4.4, -25.08, 0] },
]
export const WATER_SHOTS: Shot[] = [
  { u: 0, pos: [15.6, 3.7, 6.4], look: [16.1, 1.95, -2.6] }, { u: 0.34, pos: [17.4, 3.1, 6], look: [17.4, 1.6, -2.6] }, { u: 0.5, pos: [13.6, 4.4, 5], look: [13.4, 1.2, -4.6] }, { u: 0.64, pos: [9.4, 2.9, -0.6], look: [9.5, 1.25, -6] }, { u: 0.9, pos: [8.6, 2.8, -0.4], look: [8.9, 1.25, -6] },
  { u: 1.12, pos: [4.2, 3.4, -0.6], look: [4, 1.6, -7] }, { u: 1.52, pos: [3, 3.2, -0.4], look: [3.2, 1.5, -7] }, { u: 1.74, pos: [-2.6, 3, 1.4], look: [-3.8, 0.8, -7] }, { u: 1.9, pos: [-8.6, 4, 6], look: [-9.6, 0.8, -4] },
  { u: 2.04, pos: [-10.4, 3.2, 8], look: [-11.8, 0.4, -0.6] }, { u: 2.2, pos: [-9.6, -8, 9], look: [-11.6, -9.6, 0] }, { u: 2.4, pos: [-9.4, -22.8, 8], look: [-11.2, -24.6, 0] }, { u: 2.54, pos: [-9.2, -23.8, 7.4], look: [-10.4, -25.4, 0] }, { u: 2.76, pos: [-5.6, -22.6, 17], look: [-6, -24.8, 0] }, { u: 3, pos: [-5.4, -18, 34], look: [-5.6, -20.4, 0] },
]
export const WATER_STILLS = [0.76, 1.4, 2.8] as const
export const WATER_CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'The same separator, but now we follow the water. It is the heaviest part, so it sinks.' },
  { u: 0.36, text: 'It leaves at the bottom. It is salty and still carries small drops of oil.' },
  { u: 0.58, text: 'In a hydrocyclone it spins very fast. The water is flung to the wall and moves on.' },
  { u: 0.78, text: 'The lighter oil gathers in the middle and leaves at the wide end.' },
  { u: 1.0, text: 'Next, small gas bubbles rise through the water. The last oil drops stick to them.' },
  { u: 1.36, text: 'They float up together as a foam, and the foam is skimmed off.' },
  { u: 1.66, text: 'A strong pump raises the pressure of the clean water.' },
  { u: 2.0, text: 'This is an injection well. Here the flow goes down, not up.' },
  { u: 2.3, text: 'It ends below the oil, in the part of the rock that already holds water.' },
  { u: 2.54, text: 'The water keeps the pressure in the rock up and pushes oil toward the other well.' },
  { u: 2.84, text: 'So the water goes back to the kind of rock it came from.' },
]
export const WATER_TAGS: Tag[] = [
  { text: 'Gas', at: [17.4, 2.95, -2.6], from: 0, to: 0.44, note: 'separator' }, { text: 'Oil', at: [17, 2.12, -2.6], from: 0, to: 0.46, note: 'separator' }, { text: 'Water', at: [16.4, 1.4, -2.6], from: 0, to: 0.46, water: true, note: 'producedwater' }, { text: 'Weir', at: [19.45, 1.6, -2.5], from: 0.16, to: 0.46, note: 'weir' },
  { text: 'Hydrocyclone', at: [10.2, 1.7, -6], from: 0.56, to: 0.98, note: 'hydrocyclone' }, { text: 'Oil goes this way', at: [11.5, 1.3, -5.9], from: 0.7, to: 0.98, note: 'hydrocyclone' }, { text: 'Cleaner water out', at: [7.5, 1.1, -5.9], from: 0.7, to: 0.98, water: true, note: 'hydrocyclone' },
  { text: 'Flotation tank', at: [4.8, 2.5, -7], from: 1.02, to: 1.66, note: 'flotation' }, { text: 'Gas bubbles', at: [3.8, 1.3, -6.9], from: 1.08, to: 1.6, note: 'flotation' }, { text: 'Oily foam', at: [2.4, 2.24, -6.9], from: 1.3, to: 1.64, note: 'flotation' }, { text: 'Injection pump', at: [-4.2, 1.5, -7], from: 1.66, to: 1.94, note: 'injpump' },
  { text: 'Injection well', at: [-11.7, 1.7, 0], from: 1.96, to: 2.14, note: 'injwell' }, { text: 'Tubing', at: [-11.9, -10, 0], from: 2.14, to: 2.3, note: 'injtubing' }, { text: 'Packer', at: [-11.75, -24.3, 0], from: 2.34, to: 2.6, note: 'injpacker' }, { text: 'Oil', at: [-5.4, -23.2, 0], from: 2.56, to: 2.94, note: 'waterflood' }, { text: 'Water', at: [-8.6, -26, 0], from: 2.5, to: 2.94, water: true, note: 'waterflood' }, { text: 'Injection well', at: [-11.7, -17, 0], from: 2.84, to: 3, note: 'injwell' }, { text: 'Oil well', at: [0.4, -17, 0], from: 2.84, to: 3, note: 'tubing' },
]
export const WATER_PARTS: Part[] = [
  ['separator', [13.8, 1.85, -3.8], [21.8, 3.4, -2.6], 0, 0.5], ['producedwater', [13.8, 0.85, -3.8], [19.4, 1.85, -2.6], 0, 0.5], ['hydrocyclone', [7.4, 0.8, -6.4], [11.4, 1.8, -5.8], 0.48, 1.0], ['flotation', [1.5, 0.6, -8], [5.4, 2.6, -6.9], 0.94, 1.7], ['injpump', [-5.4, 0, -8], [-2.6, 1.6, -6.4], 1.6, 1.98], ['injwell', [-12.6, 0, -0.6], [-11.4, 2.2, 0.6], 1.86, 2.2], ['injwell', [-12.42, -27, -0.3], [-11.58, 0, 0.02], 2.04, 3], ['waterflood', [-11.5, -26.9, -0.1], [-1, -22.4, 0], 2.46, 3],
]
