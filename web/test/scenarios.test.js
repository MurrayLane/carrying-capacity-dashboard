// The dashboard's scenario and diet rows (decisions 162, 164, 165 and 166): each scenario sets exactly the inputs listed on top of its preset,
// each diet sets only the meat and eggs setting, a diet survives a change of scenario, Healthier lives presses Dietary guidelines (a diet chosen
// afterwards replaces it and keeps the activity), Reset clears both, the sentence clauses, and the Australia headlines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Evaluator } from '../src/model/evaluator.js';
import { inputsFor } from '../src/state.js';
import { PARAMS } from '../src/params.js';
import { SCENARIOS, DIETS, DIET_KEY, scenarioOverrides, activeScenario, activeDiet, withScenario, withDiet, withReset, sentenceClause } from '../src/scenarios.js';
import help from '../src/data/help.json' with { type: 'json' };

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const load = id => ({ model: read(`../public/data/${id}/model.json`), regions: read(`../public/data/${id}/regions.json`).regions });
const fresh = () => ({ zone: 1, preset: 'short', overrides: {}, land: {}, population: null });
const LISTED = { today: ['short', {}], long: ['long', {}], healthier: ['short', { activity: 2 }], drought: ['short', { resilience: 10 }] };
const OWN_DIET = { healthier: 'guidelines' };                     // decision 166: Healthier lives presses Dietary guidelines
const DIET_VALUES = { current: null, guidelines: 0.075, vegetarian: 0.025, vegan: 0 };
const sc = id => SCENARIOS.find(s => s.id === id), diet = id => DIETS.find(d => d.id === id);

test('the rows, in order: Today, Long term, Healthier lives, Drought year (Reset is separate); Default diet, Dietary guidelines, Vegetarian, Vegan', () => {
  assert.deepEqual(SCENARIOS.map(s => s.label), ['Today', 'Long term', 'Healthier lives', 'Drought year']);
  assert.ok(!SCENARIOS.some(s => /Healthy diet|Halve food waste|Waste targets met/.test(s.label)));
  assert.deepEqual(DIETS.map(d => d.label), ['Default diet', 'Dietary guidelines', 'Vegetarian', 'Vegan']);
  assert.ok(!DIETS.some(d => /Current diet/.test(d.label)));
  assert.equal(diet('current').tip, 'Today: the current Australian diet. Long term: the guideline diet.');
  assert.match(sc('healthier').tip, /moderately active/); assert.match(sc('healthier').tip, /dietary guidelines/); assert.doesNotMatch(sc('healthier').tip, /Choose the diet/);
  for (const x of [...SCENARIOS, ...DIETS]) assert.ok(x.tip && !x.tip.includes(String.fromCharCode(0x2014)), `${x.id}: tip`);
  for (const x of [...SCENARIOS, ...DIETS].filter(x => !['today', 'current'].includes(x.id))) assert.ok(x.clause, `${x.id} has no clause for the sentence`);
});

test('every diet value is one the site already names: the meat and eggs help text and the named marks of its slider', () => {
  const text = help.params.pMeateggRatio.replace(/<[^>]+>/g, ' ');
  assert.match(text, /7\.5% = The meat and eggs of the recommended healthy diet \(which also includes dairy\)/);
  assert.match(text, /2\.5% = Vegetarian diet with no meat but including eggs and dairy/);
  assert.match(text, /0% = Vegan diet with no meat, eggs or dairy/);
  const marks = Object.fromEntries(PARAMS.meategg.rules.map(([v, l]) => [l, v / 100]));
  assert.equal(diet('guidelines').value, marks['Healthy level']); assert.equal(diet('vegetarian').value, marks['Vegetarian (inc. eggs and dairy)']); assert.equal(diet('vegan').value, marks.Vegan);
  for (const d of DIETS) assert.equal(d.value, DIET_VALUES[d.id]);
  assert.equal(DIET_KEY, 'meategg');
});

test('each scenario sets exactly the inputs listed, and each diet only the meat and eggs setting, for every place on both data sets', () => {
  for (const id of ['2025-fixed', '2011-fixed-3']) {
    for (const reg of Object.values(load(id).regions)) {
      for (const s of SCENARIOS) {
        const [preset, listed] = LISTED[s.id]; assert.equal(s.preset, preset); assert.deepEqual(s.o, listed, `${s.id}: the settings differ from the list`);
        assert.equal(s.diet, OWN_DIET[s.id]);
        const want = { ...listed }; if (OWN_DIET[s.id]) want[DIET_KEY] = diet(OWN_DIET[s.id]).value;
        const st = withScenario(fresh(), s, reg.presets);
        const got = inputsFor(reg, st, true), base = inputsFor(reg, { ...st, overrides: {} }, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k in want ? want[k] : base[k], `${id} zone ${reg.id} ${s.id}: ${k}`);
        assert.equal(activeScenario(st, reg.presets), s.id); assert.equal(activeDiet(st), OWN_DIET[s.id] || 'current');
      }
      for (const d of DIETS) for (const s of SCENARIOS) {
        const before = withScenario(fresh(), s, reg.presets), st = withDiet(before, d);
        const got = inputsFor(reg, st, true), was = inputsFor(reg, before, true), base = inputsFor(reg, { ...st, overrides: {} }, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k === DIET_KEY ? (d.value != null ? d.value : base[k]) : was[k], `${id} zone ${reg.id} ${s.id} + ${d.id}: ${k}`);
        assert.equal(activeDiet(st), d.id); assert.equal(activeScenario(st, reg.presets), s.id, `${s.id} + ${d.id}: the diet made the scenario custom`);
      }
    }
  }
});

test('Vegetarian then Long term keeps the vegetarian food mix; Reset clears both rows; a hand-set meat value is no diet', () => {
  const { regions } = load('2025-fixed'); const r = regions[1];
  let st = withDiet(fresh(), diet('vegetarian'));
  st = withScenario(st, sc('long'), r.presets);
  assert.equal(st.preset, 'long'); assert.equal(inputsFor(r, st, true).meategg, 0.025);
  for (const [k, v] of Object.entries(r.presets.long)) if (k !== DIET_KEY) assert.equal(inputsFor(r, st, true)[k], v, `long-term ${k}`);
  assert.equal(activeDiet(st), 'vegetarian'); assert.equal(activeScenario(st, r.presets), 'long');
  st = withScenario(st, sc('drought'), r.presets); assert.equal(inputsFor(r, st, true).meategg, 0.025); assert.equal(inputsFor(r, st, true).resilience, 10);
  // Dietary guidelines equals the long-term default, and is still kept when the scenario goes back to Today
  st = withScenario(withScenario(withDiet(fresh(), diet('guidelines')), sc('long'), r.presets), sc('today'), r.presets);
  assert.equal(inputsFor(r, st, true).meategg, 0.075); assert.equal(activeDiet(st), 'guidelines');
  st = withReset({ ...withDiet(withScenario(fresh(), sc('drought'), r.presets), diet('vegan')), land: { cropping: 5 }, population: 9 });
  assert.deepEqual([st.preset, st.overrides, st.land, st.population, activeDiet(st), activeScenario(st, r.presets)], ['short', {}, {}, null, 'current', 'today']);
  const hand = { ...fresh(), overrides: { meategg: 0.05 } };
  assert.equal(activeDiet(hand), 'custom'); assert.equal(activeScenario(hand, r.presets), 'custom');
  assert.equal(inputsFor(r, withScenario(hand, sc('long'), r.presets), true).meategg, r.presets.long.meategg);
  assert.deepEqual(scenarioOverrides(sc('healthier'), r.presets), { activity: 2 });
});

test('Healthier lives presses Dietary guidelines; a diet chosen afterwards replaces the diet part and keeps activity 2', () => {
  const { regions } = load('2025-fixed'); const r = regions[1];
  let st = withScenario(withDiet(fresh(), diet('vegan')), sc('healthier'), r.presets);       // pressed after Vegan: the guidelines replace Vegan
  assert.deepEqual([inputsFor(r, st, true).activity, inputsFor(r, st, true).meategg, activeDiet(st), activeScenario(st, r.presets)], [2, 0.075, 'guidelines', 'healthier']);
  st = withDiet(st, diet('vegetarian'));
  assert.deepEqual([inputsFor(r, st, true).activity, inputsFor(r, st, true).meategg, activeDiet(st), activeScenario(st, r.presets)], [2, 0.025, 'vegetarian', 'healthier']);
  st = withDiet(st, diet('current'));
  assert.deepEqual([inputsFor(r, st, true).activity, inputsFor(r, st, true).meategg, activeDiet(st), activeScenario(st, r.presets)], [2, r.presets.short.meategg, 'current', 'healthier']);
  st = withScenario(withDiet(st, diet('vegetarian')), sc('today'), r.presets);               // another scenario keeps the chosen diet, and drops the activity
  assert.deepEqual([inputsFor(r, st, true).activity, inputsFor(r, st, true).meategg, activeDiet(st), activeScenario(st, r.presets)], [r.presets.short.activity, 0.025, 'vegetarian', 'today']);
  st = withReset(withScenario(fresh(), sc('healthier'), r.presets));
  assert.deepEqual([activeDiet(st), activeScenario(st, r.presets)], ['current', 'today']);
});

test('the sentence clause: Healthier lives with its own diet in one clause, with any other diet in two; Today and the default diet add nothing', () => {
  assert.equal(sentenceClause('healthier', 'guidelines'), 'with a moderately active population eating to the dietary guidelines');
  assert.equal(sentenceClause('healthier', 'vegetarian'), 'with a moderately active population, on a vegetarian diet with eggs and dairy');
  assert.equal(sentenceClause('healthier', 'current'), 'with a moderately active population');
  assert.equal(sentenceClause('today', 'current'), '');
  assert.equal(sentenceClause('today', 'guidelines'), 'on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('custom', 'custom'), '');
  assert.equal(sentenceClause('long', 'vegan'), 'on the Long term settings, planned for the worst harvest in 100 years, on a vegan diet');
  for (const s of SCENARIOS) for (const d of DIETS) assert.ok(!sentenceClause(s.id, d.id).includes(String.fromCharCode(0x2014)));
});

test('Australia headlines on the 2025 data', () => {
  const { model, regions } = load('2025-fixed'); const ev = new Evaluator(model); const r = regions[1];
  const cap = st => Math.round(ev.evaluate(r, inputsFor(r, st, true)).capacity);
  // a scenario pressed on its own (after Reset): Healthier lives is decision 164's guideline meat and moderate activity
  assert.deepEqual(Object.fromEntries(SCENARIOS.map(s => [s.id, cap(withScenario(withReset(fresh()), s, r.presets))])),
    { today: 41503537, long: 15623209, healthier: 46339667, drought: 30810607 });
  assert.equal(cap(withScenario(withDiet(fresh(), diet('vegetarian')), sc('healthier'), r.presets)), 46339667);   // it presses the guidelines whatever was chosen
  // each diet chosen after each scenario
  const got = {};
  for (const d of DIETS) for (const s of SCENARIOS) got[`${d.id} ${s.id}`] = cap(withDiet(withScenario(fresh(), s, r.presets), d));
  assert.deepEqual(got, {
    'current today': 41503537, 'current long': 15623209, 'current healthier': 32959087, 'current drought': 30810607,
    'guidelines today': 48240815, 'guidelines long': 15623209, 'guidelines healthier': 46339667, 'guidelines drought': 35812100,
    'vegetarian today': 118036958, 'vegetarian long': 21450635, 'vegetarian healthier': 89797718, 'vegetarian drought': 87626034,
    'vegan today': 112449162, 'vegan long': 20471555, 'vegan healthier': 90052208, 'vegan drought': 83477872,
  });
});
