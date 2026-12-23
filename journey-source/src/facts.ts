// Figures beside the picture: pressure and temperature, emissions, the parts of a barrel. Nothing here is computed from the model; every figure has its source.
import type { RouteId } from './routes'

type Source = [name: string, url: string]
const EIA: Source = ['US Energy Information Administration, “Refining crude oil: inputs and outputs”', 'https://www.eia.gov/energyexplained/oil-and-petroleum-products/refining-crude-oil-inputs-and-outputs.php']
const S = {
  gradient: ['SLB Energy Glossary, “pressure gradient”', 'https://glossary.slb.com/en/terms/p/pressure_gradient'], heat: ['SLB Energy Glossary, “geothermal gradient”', 'https://glossary.slb.com/en/terms/g/geothermal_gradient'], lowsep: ['SLB Energy Glossary, “low-pressure separator”', 'https://glossary.slb.com/en/terms/l/low-pressure_separator'],
  trunk: ['IntechOpen, chapter on oil pipelines, 2019', 'https://www.intechopen.com/chapters/70004'], doe: ['US Department of Energy, “Energy Bandwidth for Petroleum Refining Processes”, 2006', 'https://www.energy.gov/documents/bandwidthpdf'], osha: ['OSHA Technical Manual, section IV, chapter 2', 'https://www.osha.gov/otm/section-4-safety-hazards/chapter-2'],
  abb: ['ABB, application note on distillation towers', 'https://library.e.abb.com/public/28c02dc040ae46d8a7a2606d4c47acbc/AN_DISTILLATION_TOWER_101_EN_A.pdf'], aiche: ['AIChE, “An Overview of Hydrotreating”, 2021', 'https://www.aiche.org/sites/default/files/cep/20211029.pdf'], reform: ['Encyclopaedia Britannica, “Petroleum refining”', 'https://www.britannica.com/technology/petroleum-refining'], bosch: ['Bosch Mobility, “Gasoline direct injection”', 'https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-direct-injection'],
  itu: ['Istanbul Technical University, lecture notes on engines', 'https://web.itu.edu.tr/~sorusbay/ICE/index_files/LN01.pdf'], brit: ['Encyclopaedia Britannica, “Jet engine”', 'https://www.britannica.com/technology/jet-engine'], fuel: ['Thermodynamic analysis of diesel hydrotreating reactions, Fuel, 2018', 'https://www.sciencedirect.com/science/article/abs/pii/S0016236117312607'], ship: ['Machines, Technologies, Materials, 2017, engine 6S50MC', 'https://stumejournals.com/journals/mtm/2017/10/481.full.pdf'], sci: ['Scientific Reports, 2024, marine two-stroke engine', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11233546'],
} satisfies Record<string, Source>

/** A stretch of a route with a known range. `lo` is left out where a source gives only the upper end; `air`: open to the air or nearly so. */
export interface Range { from: number; to: number; lo?: number; hi: number; where: string; source?: Source; air?: true; one?: true }
const air = (from: number, to: number, where: string): Range => ({ from, to, hi: 0, where, air: true })
const r = (from: number, to: number, lo: number | undefined, hi: number, where: string, source: Source): Range => ({ from, to, ...(lo === undefined ? {} : { lo }), hi, where, source })
export const RES = 'Worked example, 2,500 m deep'
/** Pressure in bar above the pressure of the air; temperature in degrees Celsius. */
export const STRIP: Record<RouteId, { p: Range[]; t: Range[] }> = {
  oil: {
    p: [r(0.55, 2.5, 245, 263, RES, S.gradient), r(3.2, 3.76, 0.7, 12, 'Low-pressure separator', S.lowsep), r(3.9, 4.23, 20, 100, 'Long oil pipelines', S.trunk), air(4.29, 4.44, 'Tank'), air(4.62, 4.92, 'Tanker'), r(5.7, 5.78, 1, 2, 'Top of the column', S.abb), r(6.02, 6.21, 7, 180, 'Hydrotreaters of all kinds', S.aiche), r(6.28, 6.6, undefined, 7, 'Reformer, often in this range', S.reform), air(7.04, 7.08, 'Tank'), air(7.26, 7.82, 'Road tanker and underground tank'), r(8.405, 8.47, undefined, 350, 'Fuel line, direct injection', S.bosch), r(8.585, 8.68, 30, 70, 'Highest value while it burns', S.itu)],
    t: [r(0.55, 2.5, 77, 90, RES, S.heat), r(5.1, 5.17, 115, 150, 'Leaving the desalter', S.doe), { ...r(5.185, 5.235, 290, 290, 'After the heat exchangers', S.doe), one: true }, r(5.38, 5.455, 340, 370, 'Leaving the furnace', S.osha), r(5.46, 5.53, 350, 370, 'Bottom of the column', S.abb), r(5.69, 5.78, 120, 150, 'Top of the column', S.abb), r(6.02, 6.21, 290, 430, 'Hydrotreaters of all kinds', S.aiche), r(6.28, 6.6, 500, 540, 'Reformer', S.reform), r(8.585, 8.68, 1930, 2030, 'Highest value while it burns', S.itu)],
  },
  gas: {
    p: [r(0, 0.68, 0.7, 12, 'Low-pressure separator', S.lowsep), r(5.0, 5.98, 14, 103, 'Long gas pipelines', ['NaturalGas.org, “The Transportation of Natural Gas”', 'https://naturalgas.org/naturalgas/transport/']), { ...r(6.72, 7.05, 0.2, 0.2, 'City network, lowest pressure', ['NaturalGas.org, “Natural Gas Distribution”', 'https://naturalgas.org/naturalgas/distribution/']), one: true }, { ...r(7.06, 7.3, 0.02, 0.02, 'At the meter, lowest pressure', ['NaturalGas.org, “Natural Gas Distribution”', 'https://naturalgas.org/naturalgas/distribution/']), one: true }],
    t: [{ ...r(3.44, 3.58, -84, -84, 'After the expander', ['NaturalGas.org, “Processing Natural Gas”', 'https://naturalgas.org/naturalgas/processing-ng/']), one: true }],
  },
  water: { p: [r(2.44, 3, 245, 263, RES, S.gradient)], t: [r(2.44, 3, 77, 90, RES, S.heat)] },
  jet: { p: [air(1.1, 1.86, 'Tank'), air(3.6, 3.98, 'Wing tank')], t: [r(0, 0.08, 350, 370, 'Bottom of the column', S.abb), r(4.34, 4.7, 980, 1540, 'Burnt gas leaving the combustor, or hotter', S.brit)] },
  diesel: { p: [r(1.45, 1.89, 40, 70, 'Diesel hydrotreater', S.fuel), air(3.0, 3.18, 'Ship’s tank'), { ...r(3.4, 3.47, 350, 350, 'Injection, one published engine', S.sci), one: true }, { ...r(3.48, 4.06, 143, 143, 'Highest value in one engine', S.ship), one: true }], t: [r(0, 0.08, 350, 370, 'Bottom of the column', S.abb), r(1.45, 1.89, 300, 400, 'Diesel hydrotreater', S.fuel)] },
}
export const at = (l: Range[], u: number) => l.find((k) => u >= k.from && u <= k.to)

// ---- emissions -----------------------------------------------------------------------------------------------------
const IEA: Source = ['International Energy Agency, “The Oil and Gas Industry in Net Zero Transitions”, 2023', 'https://www.iea.org/files/f065ae5e-94ed-4fcb-8f17-8ceffde8bdd2/TheOilandGasIndustryinNetZeroTransitions.pdf'], IEA2: Source = ['International Energy Agency, “Emissions from Oil and Gas Operations in Net Zero Transitions”, 2023', 'https://iea.blob.core.windows.net/assets/743af33c-b2f5-4a93-a925-1b08f6438e61/EmissionsfromOilandGasOperationinNetZeroTransitions.pdf']
const EPA: Source = ['US Environmental Protection Agency, “Greenhouse Gas Emissions from a Typical Passenger Vehicle”', 'https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle'], EPAG: Source = ['US Environmental Protection Agency, “Greenhouse Gases Equivalencies Calculator”', 'https://www.epa.gov/energy/greenhouse-gases-equivalencies-calculator-calculations-and-references'], EPAM: Source = ['US Environmental Protection Agency, “Estimates of Methane Emissions by Segment”', 'https://www.epa.gov/natural-gas-star-program/estimates-methane-emissions-segment-united-states']
export type Segment = 'none' | 'work' | 'methane' | 'transport' | 'burn' | 'production' | 'processing' | 'transmission' | 'distribution' | 'home'
export interface Emission { seg: Segment; text: string; source?: Source }
/** Share of all emissions of the fuel that arise before it is used, and what that share is made of. */
export const BEFORE: Record<'oil' | 'gas', { share: number; source: Source; title: string; parts: [Segment, string, number, string][]; unit: string; partSource: Source }> = {
  oil: { share: 20, source: IEA2, title: 'Before use: about 105 kg of CO₂-equivalent for each barrel, world average', parts: [['work', 'Extraction, processing and refining', 50, '50 kg'], ['methane', 'Methane leaks and flaring', 50, 'about 50 kg'], ['transport', 'Transport', 5, '5 kg']], unit: 'kg', partSource: IEA },
  gas: { share: 15, source: IEA2, title: 'Where methane escapes: oil and gas in the United States, 2022', parts: [['production', 'Gas production', 41, '41 %'], ['none', 'Oil production', 18, '18 %'], ['processing', 'Processing', 7, '7 %'], ['transmission', 'Long pipelines and storage', 18, '18 %'], ['distribution', 'City networks', 7, '7 %'], ['home', 'At the customer', 6, '6 %'], ['none', 'Abandoned wells', 4, '4 %']], unit: '%', partSource: EPAM },
}
const e = (seg: Segment, text: string, source?: Source): Emission => ({ seg, text, ...(source ? { source } : {}) })
const REFINE: Source = ['Jing and others, Nature Climate Change, 2020', 'https://www.nature.com/articles/s41558-020-0775-3']
export const EMISSIONS: Record<RouteId, Emission[]> = {
  oil: [e('none', 'Nothing is released yet. The carbon has been underground for millions of years.'), e('work', 'The engines of the rig burn fuel. This is part of the first block.'), e('methane', 'Methane can leak from wells and valves. It warms the air about 28 times as much as the same mass of CO₂ over 100 years.', EPAG), e('methane', 'Where nobody can use the gas, it is burnt in a flare. Some of it escapes unburnt.'), e('transport', 'Ships and pumps need energy too. For each barrel it is the smallest block.', IEA), e('work', 'The furnaces make refining a large source: on average 41 kg of CO₂-equivalent a barrel worldwide in 2015.', REFINE), e('work', 'Making hydrogen and heating the reactors belong to refining as well.'), e('transport', 'Pipelines, depots and trucks add a little more.'), e('burn', 'Burning it releases by far the most: about 2.3 kg of CO₂ for each litre of gasoline.', EPA)],
  gas: [e('production', 'Most of the methane from gas escapes at the wells and the first equipment.', EPAM), e('processing', 'The CO₂ taken out of raw gas is often released into the air.'), e('processing', 'Small vents and leaks at the plant let some methane out.', EPAM), e('processing', 'The cold plant and its compressors need energy.'), e('transmission', 'Compressors burn some of the gas, and their seals can leak.', EPAM), e('transmission', 'Repairs can mean that a section of pipe is emptied into the air.', EPAM), e('distribution', 'Old pipes under the streets can leak.', EPAM), e('burn', 'Burning one cubic metre of gas releases about 1.9 kg of CO₂.', EPAG)],
  water: [e('none', 'Cleaning the water needs little energy. We found no figure for this step alone.'), e('none', 'The gas bubbles are collected again, so that little methane escapes.'), e('work', 'The injection pumps need a lot of energy. It is counted in the first block.')],
  jet: [e('work', 'The furnace of the refinery gives off CO₂ to split the crude oil.', IEA), e('none', 'The tank itself gives off very little.'), e('transport', 'A pipeline needs little energy for each litre it moves.', IEA), e('none', 'Filling the aircraft gives off very little.'), e('burn', 'Burning it releases by far the most. High in the air, water vapour and other gases from the engine warm the climate as well.')],
  diesel: [e('work', 'The furnace of the refinery gives off CO₂ to split the crude oil.', IEA), e('work', 'Taking the sulphur out needs heat and hydrogen, and both cost energy.', IEA), e('transport', 'Pumping it to the harbour adds little.', IEA), e('burn', 'Burning it releases by far the most: about 2.7 kg of CO₂ for each litre of diesel.', EPA), e('burn', 'The CO₂ leaves through the funnel. New ships can also run on other fuels.')],
}

// ---- one barrel ----------------------------------------------------------------------------------------------------
export const BARREL = { source: EIA, crude: 42, total: 44.65, parts: [['Gasoline', 19.57, '#d2ab66'], ['Diesel and heating oil', 12.47, '#a5743f'], ['Jet fuel', 4.41, '#b98a4a'], ['Petroleum coke, a solid like coal', 2.06, '#5b4030'], ['Refinery gas, burnt as fuel', 1.68, '#efe2bf'], ['LPG and similar gases', 1.55, '#e8cf9a'], ['Asphalt, lubricants and the rest', 2.91, '#6b4a36']] as [string, number, string][] }

// ---- questions for a class: one at the end of every stop --------------------------------------------------------------
export const QUESTIONS: Record<RouteId, [question: string, answer: string][]> = {
  oil: [
    ['Why does the oil stop rising under the cap rock?', 'Its pores are so fine that the oil cannot push its way in. So the oil gathers below it, on top of the water.'],
    ['What are the jobs of the drilling mud?', 'It cools the bit, carries the rock chips up and presses on the rock, so that oil and gas stay where they are.'],
    ['What pushes the oil up to the surface in this well?', 'The pressure in the rock. When it is no longer enough, a pump or injected gas helps.'],
    ['Why does the separator need time and space?', 'The flow must slow down. Only then can gas bubbles rise and water drops sink out of the oil.'],
    ['Why does the roof of the tank float on the oil?', 'It leaves no space for vapour above the oil. So less is lost, and there is less danger of fire.'],
    ['Why does each part of the oil leave the column at another height?', 'The column is hot at the bottom and cooler at the top. Each part turns liquid where the temperature is just below its boiling range.'],
    ['Why must the sulphur be taken out before the reformer?', 'Sulphur spoils the catalyst of the reformer. Burnt in an engine, it would also pollute the air.'],
    ['Name the places where the gasoline is stored between the refinery and the car.', 'Tanks at the refinery and the depot, the road tanker, the tank under the filling station and the tank of the car.'],
    ['Which of the four strokes drives the car?', 'The third one, the power stroke. The burning mix pushes the piston down.'],
  ],
  gas: [
    ['Why does the gas leave at the top of the separator?', 'It is by far the lightest of the three. The mesh there holds back the last drops of liquid.'],
    ['Why must hydrogen sulphide be taken out?', 'It is poisonous, and with water it attacks steel pipes.'],
    ['What is hydrate, and how does the plant prevent it?', 'A solid like ice, made of water and gas. The plant takes the water out with glycol.'],
    ['Why does the gas get colder in the expander?', 'It expands and does work on the turbine wheel. The energy for that comes out of the gas itself.'],
    ['Why are there compressors again and again along a pipeline?', 'The gas rubs against the wall and loses pressure on the way. Each station raises it again.'],
    ['What are two jobs of a pig?', 'It pushes liquid and dirt out of the pipe. Some pigs also measure the wall and find damage.'],
    ['Why is a smell added to the gas?', 'Natural gas has almost no smell. With the added smell, people notice a leak in time.'],
    ['What comes out of a clean gas flame?', 'Mostly carbon dioxide and water vapour.'],
  ],
  water: [
    ['Why does spinning separate oil and water?', 'The heavier water is flung to the wall harder than the lighter oil, so the oil gathers in the middle.'],
    ['How do gas bubbles help to clean the water?', 'Oil drops stick to them. Together they rise much faster than the drops alone.'],
    ['Give two reasons for putting the water back into the rock.', 'It keeps the pressure up and pushes oil to the other well. And the salty water does not harm rivers or soil.'],
  ],
  jet: [
    ['Which part of the oil is lighter than kerosene, and which is heavier?', 'Gasoline and its raw material naphtha are lighter. Diesel is heavier.'],
    ['Why is the freezing point of jet fuel so important?', 'High in the air it is far below zero. Crystals in the fuel could block the filters.'],
    ['Why does no large tanker drive to the aircraft here?', 'Pipes under the ground bring the fuel to every stand. The vehicle only connects, filters and measures.'],
    ['Why is the fuel carried in the wings?', 'There is empty space, close to the engines. And the weight of the fuel works against the lift that bends the wing up.'],
    ['What does the turbine do?', 'It takes energy out of the hot gas and turns the compressor and the fan.'],
  ],
  diesel: [
    ['Why does diesel leave the column below kerosene?', 'It boils at higher temperatures. So it turns liquid lower down, where the column is hotter.'],
    ['What happens to the sulphur in the reactor?', 'It joins with hydrogen to hydrogen sulphide, a gas that is separated and turned into solid sulphur.'],
    ['What does bunkering mean?', 'Filling a ship with the fuel for its own engine.'],
    ['Why does this engine need no spark plug?', 'The piston squeezes the air so hard that it gets hot enough to light the fuel.'],
    ['Why does the ship engine need no gearbox?', 'It turns so slowly that it can drive the large propeller directly.'],
  ],
}
