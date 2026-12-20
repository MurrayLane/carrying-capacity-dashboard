// The dashboard's two rows of choices (decisions 162, 164, 165, 166 and 175). Pure data and functions, so the tests can check what each one sets.
//
// Scenarios: preset is the defaults the scenario starts from; o is the settings it changes on top of them (model units: percentages are fractions);
//   diet is the scenario's own diet (decision 175): Today and Drought year the current diet, Long term and Healthier lives the dietary guidelines.
//   tip says what it sets, shown on the button; desc is the always-visible line under the chips (B164: a touch screen has no hover tips);
//   clause says what it changed, added to the sentence under the tiles (none for Today); dietClause is the clause when the scenario is on its
//   own diet and that diet is worth saying (Long term and Healthier lives fold "on a diet that follows the dietary guidelines" into theirs).
// Diets: the meat and eggs setting (meategg) chooses the whole food mix in the model: below 7.5% the NHMRC-based diets cut meat, then dairy,
//   then eggs, and raise legumes, nuts, grains and vegetables (help text pMeateggRatio). The values are the ones that help text and the
//   slider's named marks in params.js give. Current diet is always the current Australian diet: meat and eggs and red meat at the place's
//   Today defaults (presets.short), whatever scenario is pressed, so under Long term (defaults 7.5% and 50%) it overrides both.
// Rules (decision 175):
//   - The pressed diet is worked out from the effective meat and eggs value (override, else the preset's default): the Today default is
//     Current diet, 7.5% Dietary guidelines, 2.5% Vegetarian, 0% Vegan, anything else none (Custom).
//   - The scenario row treats the diet-managed settings (meat and eggs; red meat when Current diet set it under Long term) as the Diet row's,
//     so a named diet never makes the scenario Custom.
//   - Choosing a scenario presses its own diet, unless the visitor had chosen a different named diet: one that is not the previous scenario's
//     own diet (when the previous state is Custom, the own diet of its preset: Today defaults the current diet, Long term the guidelines).
//     A chosen diet is kept; a meat value set by hand is not a diet choice and goes with every other hand setting.
//   - Overrides are stored only where they differ from the preset's default, so links stay short and a link restores the same pressed buttons.
//   - Reset gives Today and Current diet.
export const DIET_KEY = 'meategg';
/** The settings a diet manages: meat and eggs always; red meat only for Current diet (the Today default, also under Long term). */
export const RED_KEY = 'redmeat';

export const SCENARIOS = [
  { id: 'today', label: 'Today', preset: 'short', o: {}, diet: 'current', clause: '',
    tip: 'Life as it is now, from current figures for this place\u2019s land, people and farming, in an average year, on the current Australian diet unless another diet is chosen in the Diet row.',
    desc: 'Today: life as it is now, from current figures for this place\u2019s land, people and farming, in an average year.' },
  { id: 'long', label: 'Long term', preset: 'long', o: {}, diet: 'guidelines', clause: 'on the Long term settings, planned for the worst harvest in 100 years',
    dietClause: 'on the Long term settings, planned for the worst harvest in 100 years, and on a diet that follows the dietary guidelines',
    tip: 'A way of life planned for the worst harvest in 100 years: high activity, no avoidable waste, all farming organic and all fuel biofuel (210 L a person a year). It uses the dietary guidelines diet unless another diet is chosen in the Diet row.',
    desc: 'Long term: a way of life planned for the worst harvest in 100 years, with high activity, no avoidable waste, all farming organic and all fuel biofuel (210 L a person a year), on the dietary guidelines diet unless another diet is chosen. Each setting shows its Long term default.' },
  { id: 'healthier', label: 'Healthier lives', preset: 'short', o: { activity: 2 }, diet: 'guidelines', clause: 'with a moderately active population',
    dietClause: 'with a moderately active population on a diet that follows the dietary guidelines',
    tip: 'A moderately active population eating to the dietary guidelines: meat and eggs at 7.5% of the diet, with dairy as the guidelines set it. Another diet chosen in the Diet row replaces the guidelines and keeps the activity.',
    desc: 'Healthier lives: a moderately active population, with the other Today settings.' },
  { id: 'drought', label: 'Drought year', preset: 'short', o: { resilience: 10 }, diet: 'current', clause: 'in a 1-in-10 dry year, the worst harvest in 10 years',
    tip: 'The Today settings in a 1-in-10 dry year: the worst harvest in 10 years.',
    desc: 'Drought year: the Today settings in a 1-in-10 dry year, the worst harvest in 10 years.' },
];
/** The line under the chips when no scenario matches. */
export const CUSTOM_DESC = 'Custom: some settings were changed by hand. Reset goes back to Today and the current diet, and keeps the place.';

// The Meat and eggs setting is meat and eggs as a share of all food by weight. Lower settings choose NHMRC-based diets in which dairy also falls:
// 7.5% is the guideline diet, 2.5% has no meat but eggs and dairy, 1.5% no meat or dairy but eggs, 0% is vegan (help text pMeateggRatio).
// At 2.5% and below the diet has no meat, so the Red meat setting has no effect (checked in the model: B164).
// Current diet has no fixed value: it is the place's Today default (12% and red meat 57.8% of meat for Australia and every region; tested).
export const NO_MEAT_AT_OR_BELOW = 0.025;
export const DIETS = [
  { id: 'current', label: 'Current diet', value: null, clause: 'on the current Australian diet',
    tip: 'The current Australian diet: meat and eggs at 12% of the diet, red meat 57.8% of meat.' },   // its line under the chips reads the values: choiceLine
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

/** The own diet of a preset, for a Custom state: the Today defaults are the current diet, the Long term defaults the guidelines. */
export const presetDiet = preset => (preset === 'long' ? 'guidelines' : 'current');

/** The words for a Meat and eggs value the diets name (shown under the slider), or null. */
export function dietLevelName(v) {
  const names = [[0.075, 'Dietary guidelines'], [0.025, 'No meat; eggs and dairy kept'], [0.015, 'No meat or dairy; eggs kept'], [0, 'Vegan: no meat, eggs or dairy']];
  const hit = names.find(([x]) => Math.abs(x - v) < 1e-9); return hit ? hit[1] : null;
}

const pct = v => `${Number((v * 100).toFixed(2))}%`;

/** The always-visible line under the chips (touch screens have no hover tips): the pressed scenario, then the diet in use. */
export function choiceLine(scenarioId, dietId, presets) {
  const sc = SCENARIOS.find(x => x.id === scenarioId); const d = DIETS.find(x => x.id === dietId); const today = presets.short;
  const diet = dietId === 'current' ? `Diet: the current Australian diet, meat and eggs ${pct(today[DIET_KEY])} of the diet, red meat ${pct(today[RED_KEY])} of meat.`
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

/** The diet-managed overrides a diet stores under a preset: only those that differ from the preset's default. */
function dietOverrides(d, preset, presets) {
  const def = presets[preset], out = {};
  const want = d.id === 'current' ? { [DIET_KEY]: presets.short[DIET_KEY], [RED_KEY]: presets.short[RED_KEY] } : { [DIET_KEY]: d.value };
  for (const [k, v] of Object.entries(want)) if (!eq(v, def[k])) out[k] = v;
  return out;
}

/** The overrides a scenario stores for a place: its settings, less any that equal the place's own default (so the link stays short). */
export function scenarioOverrides(sc, presets) {
  const def = presets[sc.preset]; const out = {};
  for (const [k, v] of Object.entries(sc.o)) if (!eq(v, def[k])) out[k] = v;
  return out;
}

/** The overrides the scenario row compares: the diet-managed settings belong to the Diet row and are left out when a named diet is pressed. */
function scenarioPart(st, presets) {
  const own = { ...st.overrides }; const diet = activeDiet(st, presets);
  if (diet !== 'custom') delete own[DIET_KEY];
  if (diet === 'current' && RED_KEY in own && eq(own[RED_KEY], presets.short[RED_KEY])) delete own[RED_KEY];
  return own;
}

/** The scenario the settings match, or 'custom'. A named diet is the Diet row's, so it does not make the scenario custom. */
export function activeScenario(st, presets) {
  const own = scenarioPart(st, presets);
  for (const sc of SCENARIOS) {
    if (st.preset !== sc.preset) continue;
    const want = scenarioOverrides(sc, presets);
    const keys = new Set([...Object.keys(want), ...Object.keys(own)]);
    if ([...keys].every(k => k in want && k in own && eq(want[k], own[k]))) return sc.id;
  }
  return 'custom';
}

/** The own diet of the scenario the settings are on (for Custom, the own diet of its preset). */
export function ownDiet(st, presets) {
  const sc = SCENARIOS.find(x => x.id === activeScenario(st, presets));
  return sc ? sc.diet : presetDiet(st.preset);
}

/** Choose a scenario: its preset and settings, and its own diet, unless the visitor had chosen a different named diet (one that is not the
 *  previous scenario's own), which is kept. A meat value set by hand is not a diet choice, so it goes with the other hand settings. */
export function withScenario(st, sc, presets) {
  const chosen = activeDiet(st, presets);
  const keep = chosen !== 'custom' && chosen !== ownDiet(st, presets);
  const d = DIETS.find(x => x.id === (keep ? chosen : sc.diet));
  return { ...st, preset: sc.preset, overrides: { ...scenarioOverrides(sc, presets), ...dietOverrides(d, sc.preset, presets) } };
}

/** Choose a diet: only the diet-managed settings change (meat and eggs; red meat for Current diet, and the red meat Current diet set goes
 *  when another diet replaces it); the scenario and every other setting stay. */
export function withDiet(st, diet, presets) {
  const overrides = { ...st.overrides }; delete overrides[DIET_KEY];
  if (diet.id === 'current' || (RED_KEY in overrides && eq(overrides[RED_KEY], presets.short[RED_KEY]))) delete overrides[RED_KEY];
  return { ...st, overrides: { ...overrides, ...dietOverrides(diet, st.preset, presets) } };
}

/** Reset: Today, Current diet, and no typed land or population. */
export const withReset = st => ({ ...st, preset: 'short', overrides: {}, land: {}, population: null });

/** What the sentence under the tiles adds for the pressed scenario and diet. A scenario on its own diet says nothing extra about the diet
 *  (Today, Drought year) or folds it into its clause (Long term, Healthier lives); any other diet adds its own clause. For Custom, the own
 *  diet is the preset's. */
export function sentenceClause(scenarioId, dietId, preset = 'short') {
  const sc = SCENARIOS.find(x => x.id === scenarioId), d = DIETS.find(x => x.id === dietId);
  const own = sc ? sc.diet : presetDiet(preset);
  if (dietId === own) return (sc && (sc.dietClause || sc.clause)) || '';
  return [sc && sc.clause, d && d.clause].filter(Boolean).join(', ');
}
