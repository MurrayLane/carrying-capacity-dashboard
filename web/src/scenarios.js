// The dashboard's two rows of choices (decisions 162, 164, 165 and 166). Pure data and functions, so the tests can check what each one sets.
//
// Scenarios: preset is the defaults the scenario starts from; o is the settings it changes on top of them (model units: percentages are fractions);
//   diet, when given, is the diet the scenario presses in the Diet row; a diet chosen afterwards replaces it and keeps the rest of the scenario.
//   tip says what it sets, shown on the button; desc is the always-visible line under the chips (B164: a touch screen has no hover tips);
//   clause says what it changed, added to the sentence under the tiles (none for Today).
// Diets: each sets only the meat and eggs setting (meategg), the one diet setting the model has. On the 2011 page and in the model, that one
//   setting chooses the whole food mix: below 7.5% the NHMRC-based diets cut meat, then dairy, then eggs, and raise legumes, nuts, grains and
//   vegetables (help text pMeateggRatio). The values are the ones that help text and the slider's named marks in params.js give.
//   A diet is kept when a scenario is chosen, except that Healthier lives presses Dietary guidelines (decision 166, as decision 164 defined it:
//   meat at the guideline level and a moderately active population); Reset returns the Diet row to Default diet.
export const DIET_KEY = 'meategg';

export const SCENARIOS = [
  { id: 'today', label: 'Today', preset: 'short', o: {}, clause: '',
    tip: 'Life as it is now, from current figures for this place\u2019s land, people and farming, in an average year, with the diet chosen in the Diet row.',
    desc: 'Today: life as it is now, from current figures for this place\u2019s land, people and farming, in an average year.' },
  { id: 'long', label: 'Long term', preset: 'long', o: {}, clause: 'on the Long term settings, planned for the worst harvest in 100 years',
    tip: 'A way of life planned for the worst harvest in 100 years: high activity, no avoidable waste, all farming organic and all fuel biofuel (210 L a person a year), with the diet chosen in the Diet row.',
    desc: 'Long term: a way of life planned for the worst harvest in 100 years, with high activity, no avoidable waste, all farming organic and all fuel biofuel (210 L a person a year). Each setting shows its Long term default.' },
  { id: 'healthier', label: 'Healthier lives', preset: 'short', o: { activity: 2 }, diet: 'guidelines', clause: 'with a moderately active population',
    dietClause: 'with a moderately active population eating to the dietary guidelines',
    tip: 'A moderately active population eating to the dietary guidelines: meat and eggs at 7.5% of the diet, with dairy as the guidelines set it. Another diet chosen in the Diet row replaces the guidelines and keeps the activity.',
    desc: 'Healthier lives: a moderately active population, with the other Today settings.' },
  { id: 'drought', label: 'Drought year', preset: 'short', o: { resilience: 10 }, clause: 'in a 1-in-10 dry year, the worst harvest in 10 years',
    tip: 'The Today settings in a 1-in-10 dry year: the worst harvest in 10 years.',
    desc: 'Drought year: the Today settings in a 1-in-10 dry year, the worst harvest in 10 years.' },
];
/** The line under the chips when no scenario matches. */
export const CUSTOM_DESC = 'Custom: some settings were changed by hand. Reset goes back to Today and the default diet, and keeps the place.';

// The Meat and eggs setting is meat and eggs as a share of all food by weight. Lower settings choose NHMRC-based diets in which dairy also falls:
// 7.5% is the guideline diet, 2.5% has no meat but eggs and dairy, 1.5% no meat or dairy but eggs, 0% is vegan (help text pMeateggRatio).
// At 2.5% and below the diet has no meat, so the Red meat setting has no effect (checked in the model: B164).
export const NO_MEAT_AT_OR_BELOW = 0.025;
export const DIETS = [
  { id: 'current', label: 'Default diet', value: null, clause: '',
    tip: 'Today: the current Australian diet. Long term: the guideline diet.' },   // its line under the chips names the value: choiceLine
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

/** The always-visible line under the chips (touch screens have no hover tips): the pressed scenario, then the diet. The Default diet
 *  is the defaults' own diet: the current Australian diet for Today, the guideline diet for Long term. */
export function choiceLine(scenarioId, dietId, preset, defaults) {
  const sc = SCENARIOS.find(x => x.id === scenarioId); const pct = v => `${Number((v * 100).toFixed(2))}%`;
  const d = DIETS.find(x => x.id === dietId);
  const diet = dietId === 'current' ? `Diet: ${preset === 'long' ? 'the guideline diet' : 'the current Australian diet'}, meat and eggs ${pct(defaults.meategg)} of the diet.`
    : d ? d.desc : 'Diet: meat and eggs set by hand.';
  return `${sc ? sc.desc : CUSTOM_DESC} ${diet}`;
}

const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** The diet the settings hold: a named diet, 'current' when the meat and eggs setting is the default, or 'custom' when it was set by hand. */
export function activeDiet(st) {
  if (!(DIET_KEY in st.overrides)) return 'current';
  return (DIETS.find(d => d.value != null && eq(d.value, st.overrides[DIET_KEY])) || { id: 'custom' }).id;
}

/** The overrides a scenario stores for a place: its settings, less any that equal the place's own default (so the link stays short). */
export function scenarioOverrides(sc, presets) {
  const def = presets[sc.preset]; const out = {};
  for (const [k, v] of Object.entries(sc.o)) if (!eq(v, def[k])) out[k] = v;
  return out;
}

/** Choose a scenario: its preset and settings, and its own diet if it has one (Healthier lives); otherwise the chosen diet is kept
 *  (a meat value set by hand is not a diet choice, so it goes). */
export function withScenario(st, sc, presets) {
  const overrides = scenarioOverrides(sc, presets); const d = DIETS.find(x => x.id === (sc.diet || activeDiet(st)));
  if (d && d.value != null) overrides[DIET_KEY] = d.value;          // stored even when it equals the default, so the choice survives a change of scenario
  return { ...st, preset: sc.preset, overrides };
}

/** Choose a diet: only the meat and eggs setting changes; the scenario and every other setting stay. */
export function withDiet(st, diet) {
  const overrides = { ...st.overrides }; delete overrides[DIET_KEY];
  if (diet.value != null) overrides[DIET_KEY] = diet.value;
  return { ...st, overrides };
}

/** Reset: Today, Default diet, and no typed land or population. */
export const withReset = st => ({ ...st, preset: 'short', overrides: {}, land: {}, population: null });

/** The scenario the settings match, or 'custom'. A named diet is the Diet row's, so it does not make the scenario custom. */
export function activeScenario(st, presets) {
  const own = { ...st.overrides }; if (activeDiet(st) !== 'custom') delete own[DIET_KEY];
  for (const sc of SCENARIOS) {
    if (st.preset !== sc.preset) continue;
    const want = scenarioOverrides(sc, presets);
    const keys = new Set([...Object.keys(want), ...Object.keys(own)]);
    if ([...keys].every(k => k in want && k in own && eq(want[k], own[k]))) return sc.id;
  }
  return 'custom';
}

/** What the sentence under the tiles adds for the pressed scenario and diet. A scenario whose own diet is pressed says both in one clause. */
export function sentenceClause(scenarioId, dietId) {
  const sc = SCENARIOS.find(x => x.id === scenarioId), d = DIETS.find(x => x.id === dietId);
  if (sc && sc.diet && sc.diet === dietId && sc.dietClause) return sc.dietClause;
  return [sc && sc.clause, d && d.clause].filter(Boolean).join(', ');
}
