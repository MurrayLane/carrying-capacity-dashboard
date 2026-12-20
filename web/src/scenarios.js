// The dashboard's two rows of choices (decisions 162, 164, 165 and 166). Pure data and functions, so the tests can check what each one sets.
//
// Scenarios: preset is the defaults the scenario starts from; o is the settings it changes on top of them (model units: percentages are fractions);
//   diet, when given, is the diet the scenario presses in the Diet row; a diet chosen afterwards replaces it and keeps the rest of the scenario.
//   tip says what it sets, shown on the button; clause says what it changed, added to the sentence under the tiles (none for Today).
// Diets: each sets only the meat and eggs setting (meategg), the one diet setting the model has. On the 2011 page and in the model, that one
//   setting chooses the whole food mix: below 7.5% the NHMRC-based diets cut meat, then dairy, then eggs, and raise legumes, nuts, grains and
//   vegetables (help text pMeateggRatio). The values are the ones that help text and the slider's named marks in params.js give.
//   A diet is kept when a scenario is chosen, except that Healthier lives presses Dietary guidelines (decision 166, as decision 164 defined it:
//   meat at the guideline level and a moderately active population); Reset returns the Diet row to Default diet.
export const DIET_KEY = 'meategg';

export const SCENARIOS = [
  { id: 'today', label: 'Today', preset: 'short', o: {}, clause: '',
    tip: 'All the short-term defaults for this place, as measured in the data, with the diet chosen in the Diet row.' },
  { id: 'long', label: 'Long term', preset: 'long', o: {}, clause: 'on the long-term settings, a frugal way of life planned for the worst year in 100',
    tip: 'All the long-term defaults, a frugal way of life planned for the worst year in 100, with the diet chosen in the Diet row.' },
  { id: 'healthier', label: 'Healthier lives', preset: 'short', o: { activity: 2 }, diet: 'guidelines', clause: 'with a moderately active population',
    dietClause: 'with a moderately active population eating to the dietary guidelines',
    tip: 'A moderately active population eating to the dietary guidelines: meat, eggs and dairy at 7.5% of the diet. Another diet chosen in the Diet row replaces the guidelines and keeps the activity.' },
  { id: 'drought', label: 'Drought year', preset: 'short', o: { resilience: 10 }, clause: 'in a 1-in-10 dry year, the worst harvest in 10 years',
    tip: 'The Today settings in a 1-in-10 dry year: the worst harvest in 10 years.' },
];

export const DIETS = [
  { id: 'current', label: 'Default diet', value: null, clause: '',
    tip: 'Today: the current Australian diet. Long term: the guideline diet.' },
  { id: 'guidelines', label: 'Dietary guidelines', value: 0.075, clause: 'on a diet that follows the dietary guidelines',
    tip: 'The recommended healthy diet of the national dietary guidelines: meat, eggs and dairy at 7.5% of the diet.' },
  { id: 'vegetarian', label: 'Vegetarian', value: 0.025, clause: 'on a vegetarian diet with eggs and dairy',
    tip: 'No meat, with eggs and dairy kept: 2.5% of the diet.' },
  { id: 'vegan', label: 'Vegan', value: 0, clause: 'on a vegan diet',
    tip: 'No meat, eggs or dairy: 0% of the diet.' },
];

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
