// The dashboard's two rows of choices (decisions 162, 164, 165, 176). Pure data and functions, so the tests can check what each one sets.
// The rows are independent (decision 176):
//   - The Diet row sets ONLY the meat and eggs setting (meategg): Current diet is the place's Today default (12% everywhere), Dietary guidelines
//     7.5%, Vegetarian 2.5%, Vegan 0%. It never changes any other setting, red meat included. The values are the ones that help text
//     (pMeateggRatio) and the slider's named marks in params.js give. Below 7.5% the NHMRC-based diets cut meat, then dairy, then eggs.
//   - The scenario row sets every other setting from its preset and its own changes, and never changes meat and eggs: choosing a scenario keeps
//     the effective meat and eggs value (stored as an override when it differs from the new preset's default).
//   - The pressed diet is the one whose value equals the effective meat and eggs setting (override, else the preset's default), else none.
//     The pressed scenario is worked out ignoring meat and eggs.
//   - Overrides are stored only where they differ from the preset's default, so links stay short and a link restores the same pressed buttons.
//   - Reset gives Today and Current diet.
// Scenarios: preset is the defaults the scenario starts from; o is the settings it changes on top of them (model units: fractions);
//   tip is shown on the button; desc is the always-visible line under the chips (a touch screen has no hover tips); clause is added to the
//   sentence under the tiles (none for Today).
export const DIET_KEY = 'meategg';
export const RED_KEY = 'redmeat';

const WAY = 'high activity, no avoidable waste, all food waste fed to animals, all farming organic, all fuel biofuel (210 L a person a year), red meat at 50% of meat, fewer textiles, more timber, less land for infrastructure and more land for nature';
export const SCENARIOS = [
  { id: 'today', label: 'Today', preset: 'short', o: {}, clause: '',
    tip: 'Life as it is now, from current figures for this place\u2019s land, people and farming, in an average year.',
    desc: 'Today: life as it is now, from current figures for this place\u2019s land, people and farming, in an average year.' },
  { id: 'sustainable', label: 'Sustainable living', preset: 'long', o: { resilience: 1 }, clause: 'with the Long term way of life, in an average year',
    tip: `The Long term way of life in an average year: ${WAY}.`,
    desc: `Sustainable living: the Long term way of life in an average year: ${WAY}.` },
  { id: 'long', label: 'Long term', preset: 'long', o: {}, clause: 'with the Long term way of life, planned for the worst harvest in 100 years',
    tip: `The Sustainable living way of life planned for the worst harvest in 100 years: ${WAY}. For Australia this gives 15.6 million people with the Dietary guidelines diet.`,
    desc: `Long term: the Sustainable living way of life planned for the worst harvest in 100 years: ${WAY}. For Australia this gives 15.6 million people with the Dietary guidelines diet.` },
  { id: 'drought', label: 'Drought year', preset: 'short', o: { resilience: 10 }, clause: 'in a 1-in-10 dry year, the worst harvest in 10 years',
    tip: 'The Today settings in a 1-in-10 dry year: the worst harvest in 10 years.',
    desc: 'Drought year: the Today settings in a 1-in-10 dry year, the worst harvest in 10 years.' },
];
/** The line under the chips when no scenario matches. */
export const CUSTOM_DESC = 'Custom: some settings were changed by hand. Reset goes back to Today and the current diet, and keeps the place.';

// The Meat and eggs setting is meat and eggs as a share of all food by weight. Lower settings choose NHMRC-based diets in which dairy also falls:
// 7.5% is the guideline diet, 2.5% has no meat but eggs and dairy, 1.5% no meat or dairy but eggs, 0% is vegan (help text pMeateggRatio).
// At 2.5% and below the diet has no meat, so the Red meat setting has no effect (checked in the model: B164).
// Current diet has no fixed value: it is the place's Today default (12% for Australia and every region; tested).
export const NO_MEAT_AT_OR_BELOW = 0.025;
export const DIETS = [
  { id: 'current', label: 'Current diet', value: null, clause: 'on the current Australian diet',
    tip: 'The current Australian diet: meat and eggs at 12% of the diet.' },   // its line under the chips reads the values: choiceLine
  { id: 'guidelines', label: 'Dietary guidelines', value: 0.075, clause: 'on a diet that follows the dietary guidelines',
    tip: 'The diet of the national dietary guidelines: meat and eggs at 7.5% of the diet, with dairy as the guidelines set it.',
    desc: 'Diet: the national dietary guidelines, meat and eggs 7.5% of the diet, with dairy as the guidelines set it.' },
  { id: 'vegetarian', label: 'Vegetarian', value: 0.025, clause: 'on a vegetarian diet with eggs and dairy',
    tip: 'No meat. Eggs and dairy are kept (meat and eggs setting 2.5%).',
    desc: 'Diet: vegetarian, no meat, with eggs and dairy kept (meat and eggs 2.5% of the diet).' },
  { id: 'vegan', label: 'Vegan', value: 0, clause: 'on a vegan diet',
    tip: 'No meat, eggs or dairy (meat and eggs setting 0%). It often supports fewer people than Vegetarian: where cropping land runs out first, dairy grazes pasture that would otherwise go unused, while a vegan diet needs more crops.',
    desc: 'Diet: vegan, no meat, eggs or dairy. It often supports fewer people than Vegetarian: where cropping land runs out first, dairy grazes pasture that would otherwise go unused, while a vegan diet needs more crops.' },
];

/** The words for a Meat and eggs value the diets name (shown under the slider), or null. */
export function dietLevelName(v) {
  const names = [[0.075, 'Dietary guidelines'], [0.025, 'No meat; eggs and dairy kept'], [0.015, 'No meat or dairy; eggs kept'], [0, 'Vegan: no meat, eggs or dairy']];
  const hit = names.find(([x]) => Math.abs(x - v) < 1e-9); return hit ? hit[1] : null;
}

const pct = v => `${Number((v * 100).toFixed(2))}%`;

/** The always-visible line under the chips (touch screens have no hover tips): the pressed scenario, then the diet in use. */
export function choiceLine(scenarioId, dietId, presets) {
  const sc = SCENARIOS.find(x => x.id === scenarioId); const d = DIETS.find(x => x.id === dietId); const today = presets.short;
  const diet = dietId === 'current' ? `Diet: the current Australian diet, meat and eggs ${pct(today[DIET_KEY])} of the diet.`
    : d ? d.desc : 'Diet: meat and eggs set by hand.';
  return `${sc ? sc.desc : CUSTOM_DESC} ${diet}`;
}

const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** The meat and eggs value a diet sets for a place: Current diet the Today default, the others their own value. */
export const dietValue = (d, presets) => (d.id === 'current' ? presets.short[DIET_KEY] : d.value);

/** The pressed diet, from the effective meat and eggs value (override, else the preset's default): a named diet, or 'custom'. */
export function activeDiet(st, presets) {
  const v = DIET_KEY in st.overrides ? st.overrides[DIET_KEY] : presets[st.preset][DIET_KEY];
  return (DIETS.find(d => eq(dietValue(d, presets), v)) || { id: 'custom' }).id;
}

/** The overrides a scenario stores for a place: its settings, less any that equal the place's own default (so the link stays short). */
export function scenarioOverrides(sc, presets) {
  const def = presets[sc.preset]; const out = {};
  for (const [k, v] of Object.entries(sc.o)) if (!eq(v, def[k])) out[k] = v;
  return out;
}

/** The scenario the settings match, ignoring meat and eggs (the Diet row's), or 'custom'. */
export function activeScenario(st, presets) {
  const own = { ...st.overrides }; delete own[DIET_KEY];
  for (const sc of SCENARIOS) {
    if (st.preset !== sc.preset) continue;
    const want = scenarioOverrides(sc, presets);
    const keys = new Set([...Object.keys(want), ...Object.keys(own)]);
    if ([...keys].every(k => k in want && k in own && eq(want[k], own[k]))) return sc.id;
  }
  return 'custom';
}

/** The effective meat and eggs value: the override, else the preset's default. */
const effectiveMeat = (st, presets) => (DIET_KEY in st.overrides ? st.overrides[DIET_KEY] : presets[st.preset][DIET_KEY]);

/** Choose a scenario: its preset and settings; meat and eggs stay as they were (a diet chosen, or a value set by hand). */
export function withScenario(st, sc, presets) {
  const meat = effectiveMeat(st, presets); const overrides = scenarioOverrides(sc, presets);
  if (!eq(meat, presets[sc.preset][DIET_KEY])) overrides[DIET_KEY] = meat;
  return { ...st, preset: sc.preset, overrides };
}

/** Choose a diet: only meat and eggs change. */
export function withDiet(st, diet, presets) {
  const overrides = { ...st.overrides }; delete overrides[DIET_KEY];
  const v = dietValue(diet, presets);
  if (!eq(v, presets[st.preset][DIET_KEY])) overrides[DIET_KEY] = v;
  return { ...st, overrides };
}

/** Reset: Today, Current diet, and no typed land or population. */
export const withReset = st => ({ ...st, preset: 'short', overrides: {}, land: {}, population: null });

/** What the sentence under the tiles adds: the scenario's clause, then the diet's clause, each from its own row only (none for Custom). */
export function sentenceClause(scenarioId, dietId) {
  const sc = SCENARIOS.find(x => x.id === scenarioId), d = DIETS.find(x => x.id === dietId);
  return [sc && sc.clause, d && d.clause].filter(Boolean).join(', ');
}
