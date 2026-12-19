// The dashboard's scenario and diet rows (decisions 162, 164 and 165): each scenario sets exactly the inputs listed on top of its preset,
// each diet sets only the meat and eggs setting, a diet survives a change of scenario, Reset clears both, and the Australia headlines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Evaluator } from '../src/model/evaluator.js';
import { inputsFor } from '../src/state.js';
import { PARAMS } from '../src/params.js';
import { SCENARIOS, DIETS, DIET_KEY, scenarioOverrides, activeScenario, activeDiet, withScenario, withDiet, withReset } from '../src/scenarios.js';
import help from '../src/data/help.json' with { type: 'json' };

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const load = id => ({ model: read(`../public/data/${id}/model.json`), regions: read(`../public/data/${id}/regions.json`).regions });
const fresh = () => ({ zone: 1, preset: 'short', overrides: {}, land: {}, population: null });
const LISTED = { today: ['short', {}], long: ['long', {}], healthier: ['short', { activity: 2 }], drought: ['short', { resilience: 10 }] };
const DIET_VALUES = { current: null, guidelines: 0.075, vegetarian: 0.025, vegan: 0 };
const sc = id => SCENARIOS.find(s => s.id === id), diet = id => DIETS.find(d => d.id === id);

test('the rows, in order: Today, Long term, Healthier lives, Drought year (Reset is separate); Current diet, Dietary guidelines, Vegetarian, Vegan', () => {
  assert.deepEqual(SCENARIOS.map(s => s.label), ['Today', 'Long term', 'Healthier lives', 'Drought year']);
  assert.ok(!SCENARIOS.some(s => /Healthy diet|Halve food waste|Waste targets met/.test(s.label)));
  assert.deepEqual(DIETS.map(d => d.label), ['Current diet', 'Dietary guidelines', 'Vegetarian', 'Vegan']);
  for (const x of [...SCENARIOS, ...DIETS]) assert.ok(x.tip && !x.tip.includes(String.fromCharCode(0x2014)), `${x.id}: tip`);
  for (const x of [...SCENARIOS, ...DIETS].filter(x => !['today', 'current'].includes(x.id))) assert.ok(x.clause, `${x.id} has no clause for the sentence`);
});

test('every diet value is one the site already names: the meat and eggs help text and the named marks of its slider', () => {
  const text = help.params.pMeateggRatio.replace(/<[^>]+>/g, ' ');
  assert.match(text, /7\.5% = Recommended healthy level including meat, eggs and dairy/);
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
        const [preset, want] = LISTED[s.id]; assert.equal(s.preset, preset); assert.deepEqual(s.o, want, `${s.id}: the settings differ from the list`);
        const st = withScenario(fresh(), s, reg.presets);
        const got = inputsFor(reg, st, true), base = inputsFor(reg, { ...st, overrides: {} }, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k in want ? want[k] : base[k], `${id} zone ${reg.id} ${s.id}: ${k}`);
        assert.equal(activeScenario(st, reg.presets), s.id); assert.equal(activeDiet(st), 'current');
      }
      for (const d of DIETS) for (const s of SCENARIOS) {
        const before = withScenario(fresh(), s, reg.presets), st = withDiet(before, d);
        const got = inputsFor(reg, st, true), was = inputsFor(reg, before, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k === DIET_KEY && d.value != null ? d.value : was[k], `${id} zone ${reg.id} ${s.id} + ${d.id}: ${k}`);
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

test('Australia headlines on the 2025 data', () => {
  const { model, regions } = load('2025-fixed'); const ev = new Evaluator(model); const r = regions[1];
  const cap = st => Math.round(ev.evaluate(r, inputsFor(r, st, true)).capacity);
  const got = {};
  for (const d of DIETS) for (const s of SCENARIOS) got[`${d.id} ${s.id}`] = cap(withScenario(withDiet(fresh(), d), s, r.presets));
  assert.deepEqual(got, {
    'current today': 41503537, 'current long': 15623209, 'current healthier': 32959087, 'current drought': 30810607,
    'guidelines today': 48240815, 'guidelines long': 15623209, 'guidelines healthier': 46339667, 'guidelines drought': 35812100,
    'vegetarian today': 118036958, 'vegetarian long': 21450635, 'vegetarian healthier': 89797718, 'vegetarian drought': 87626034,
    'vegan today': 112449162, 'vegan long': 20471555, 'vegan healthier': 90052208, 'vegan drought': 83477872,
  });
});
