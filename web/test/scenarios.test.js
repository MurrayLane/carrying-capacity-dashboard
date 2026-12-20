// The dashboard's scenario and diet rows (decisions 162, 164, 165, 166 and 175): each scenario sets exactly the inputs listed on top of its preset,
// each diet sets only the diet-managed settings (Current diet: meat and eggs and red meat at the Today defaults under every scenario), each scenario
// presses its own diet unless the visitor had chosen a different one, Reset gives Today and Current diet, links stay short and restore the
// same buttons, the sentence clauses, and the Australia headlines for every example of B169 item 3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Evaluator } from '../src/model/evaluator.js';
import { inputsFor, encodeState, decodeState } from '../src/state.js';
import { PARAMS } from '../src/params.js';
import { SCENARIOS, DIETS, DIET_KEY, RED_KEY, scenarioOverrides, activeScenario, activeDiet, withScenario, withDiet, withReset, sentenceClause, choiceLine, CUSTOM_DESC } from '../src/scenarios.js';
import help from '../src/data/help.json' with { type: 'json' };

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const load = id => ({ model: read(`../public/data/${id}/model.json`), regions: read(`../public/data/${id}/regions.json`).regions });
const fresh = () => ({ zone: 1, preset: 'short', overrides: {}, land: {}, population: null });
const LISTED = { today: ['short', {}], long: ['long', {}], healthier: ['short', { activity: 2 }], drought: ['short', { resilience: 10 }] };
const OWN_DIET = { today: 'current', long: 'guidelines', healthier: 'guidelines', drought: 'current' };      // decision 175
const DIET_VALUES = { current: null, guidelines: 0.075, vegetarian: 0.025, vegan: 0 };
const sc = id => SCENARIOS.find(s => s.id === id), diet = id => DIETS.find(d => d.id === id);
/** the meat and eggs and red meat a diet should give under a preset */
const dietWant = (d, preset, p) => (d.id === 'current' ? { [DIET_KEY]: p.short[DIET_KEY], [RED_KEY]: p.short[RED_KEY] } : { [DIET_KEY]: d.value, [RED_KEY]: p[preset][RED_KEY] });

test('the rows, in order: Today, Long term, Healthier lives, Drought year (Reset is separate); Current diet, Dietary guidelines, Vegetarian, Vegan', () => {
  assert.deepEqual(SCENARIOS.map(s => s.label), ['Today', 'Long term', 'Healthier lives', 'Drought year']);
  assert.ok(!SCENARIOS.some(s => /Healthy diet|Halve food waste|Waste targets met/.test(s.label)));
  assert.deepEqual(DIETS.map(d => d.label), ['Current diet', 'Dietary guidelines', 'Vegetarian', 'Vegan']);
  assert.equal(diet('current').tip, 'The current Australian diet: meat and eggs at 12% of the diet, red meat 57.8% of meat.');
  assert.match(sc('long').tip, /It uses the dietary guidelines diet unless another diet is chosen in the Diet row\.$/);
  assert.match(sc('long').desc, /on the dietary guidelines diet unless another diet is chosen\./);
  assert.match(CUSTOM_DESC, /Reset goes back to Today and the current diet/);
  assert.match(sc('healthier').tip, /moderately active/); assert.match(sc('healthier').tip, /dietary guidelines/); assert.doesNotMatch(sc('healthier').tip, /Choose the diet/);
  for (const x of [...SCENARIOS, ...DIETS]) assert.ok(x.tip && !x.tip.includes(String.fromCharCode(0x2014)), `${x.id}: tip`);
  for (const x of [...SCENARIOS, ...DIETS].filter(x => x.id !== 'today')) assert.ok(x.clause, `${x.id} has no clause for the sentence`);
  for (const s of SCENARIOS) assert.equal(s.diet, OWN_DIET[s.id], `${s.id}: own diet`);
});

test('no "Default diet" is left in the dashboard code, and the Reset tip says Today and the current diet', () => {
  for (const f of ['../src/scenarios.js', '../src/dashboard.js', '../src/pages.js', '../index.html', '../methods.html']) assert.doesNotMatch(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), /default diet/i, f);
  const dash = fs.readFileSync(new URL('../src/dashboard.js', import.meta.url), 'utf8');
  assert.match(dash, /'data-tip': 'Clear every change, typed land and population included, and go back to Today and the current diet\. The place you chose stays\.'/);
});

test('the Current diet tip values are the Today defaults of Australia and every region', () => {
  for (const r of Object.values(load('2025-fixed').regions)) {
    assert.equal(Number((r.presets.short[DIET_KEY] * 100).toFixed(2)), 12, `${r.name} meat and eggs`);
    assert.equal(Number((r.presets.short[RED_KEY] * 100).toFixed(2)), 57.8, `${r.name} red meat`);
  }
});

test('every diet value is one the site already names: the meat and eggs help text and the named marks of its slider', () => {
  const text = help.params.pMeateggRatio.replace(/<[^>]+>/g, ' ');
  assert.match(text, /7\.5% = The meat and eggs of the recommended healthy diet \(which also includes dairy\)/);
  assert.match(text, /2\.5% = Vegetarian diet with no meat but including eggs and dairy/);
  assert.match(text, /0% = Vegan diet with no meat, eggs or dairy/);
  const marks = Object.fromEntries(PARAMS.meategg.rules.map(([v, l]) => [l, v / 100]));
  assert.equal(diet('guidelines').value, marks['Healthy level']); assert.equal(diet('vegetarian').value, marks['Vegetarian (inc. eggs and dairy)']); assert.equal(diet('vegan').value, marks.Vegan);
  for (const d of DIETS) assert.equal(d.value, DIET_VALUES[d.id]);
  assert.equal(DIET_KEY, 'meategg'); assert.equal(RED_KEY, 'redmeat');
});

test('each scenario sets exactly the inputs listed with its own diet, and each diet only the diet-managed settings, for every place on both data sets', () => {
  for (const id of ['2025-fixed', '2011-fixed-3']) {
    for (const reg of Object.values(load(id).regions)) {
      const p = reg.presets;
      for (const s of SCENARIOS) {
        const [preset, listed] = LISTED[s.id]; assert.equal(s.preset, preset); assert.deepEqual(s.o, listed, `${s.id}: the settings differ from the list`);
        const want = { ...listed, ...dietWant(diet(OWN_DIET[s.id]), preset, p) };
        const st = withScenario(fresh(), s, p);
        const got = inputsFor(reg, st, true), base = inputsFor(reg, { ...st, overrides: {} }, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k in want ? want[k] : base[k], `${id} zone ${reg.id} ${s.id}: ${k}`);
        assert.equal(activeScenario(st, p), s.id); assert.equal(activeDiet(st, p), OWN_DIET[s.id]);
        for (const [k, v] of Object.entries(st.overrides)) assert.notEqual(v, p[preset][k], `${s.id}: ${k} stored though it equals the default`);
      }
      for (const d of DIETS) for (const s of SCENARIOS) {
        const before = withScenario(fresh(), s, p), st = withDiet(before, d, p);
        const got = inputsFor(reg, st, true), was = inputsFor(reg, before, true), want = dietWant(d, s.preset, p);
        for (const k of Object.keys(got)) assert.equal(got[k], k in want ? want[k] : was[k], `${id} zone ${reg.id} ${s.id} + ${d.id}: ${k}`);
        assert.equal(activeDiet(st, p), d.id); assert.equal(activeScenario(st, p), s.id, `${s.id} + ${d.id}: the diet made the scenario custom`);
        for (const [k, v] of Object.entries(st.overrides)) assert.notEqual(v, p[s.preset][k], `${s.id} + ${d.id}: ${k} stored though it equals the default`);
        // a link restores the same pressed buttons
        const back = decodeState(encodeState(st), [reg.id]);
        assert.deepEqual([activeScenario(back, p), activeDiet(back, p)], [s.id, d.id], `${s.id} + ${d.id}: the link`);
      }
    }
  }
});

test('the pressed diet comes from the effective meat and eggs value; anything unnamed is Custom', () => {
  const p = load('2025-fixed').regions[1].presets;
  const at = (preset, o) => activeDiet({ ...fresh(), preset, overrides: o }, p);
  assert.deepEqual([at('short', {}), at('long', {}), at('long', { meategg: 0.12 }), at('short', { meategg: 0.075 }), at('long', { meategg: 0.025 }), at('short', { meategg: 0 }), at('short', { meategg: 0.05 }), at('long', { meategg: 0.015 })],
    ['current', 'guidelines', 'current', 'guidelines', 'vegetarian', 'vegan', 'custom', 'custom']);
  // red meat set by hand under Long term with the current diet makes the scenario Custom; the red meat Current diet set does not
  const lc = withDiet(withScenario(fresh(), sc('long'), p), diet('current'), p);
  assert.deepEqual(lc.overrides, { meategg: 0.12, redmeat: 0.578 }); assert.equal(activeScenario(lc, p), 'long');
  assert.equal(activeScenario({ ...lc, overrides: { ...lc.overrides, redmeat: 0.4 } }, p), 'custom');
  // another diet chosen after it takes the red meat back to the Long term default
  assert.deepEqual(withDiet(lc, diet('vegetarian'), p).overrides, { meategg: 0.025 });
  assert.deepEqual(withDiet(lc, diet('guidelines'), p).overrides, {});
});

test('a scenario presses its own diet unless the visitor had chosen a different one (decision 175)', () => {
  const p = load('2025-fixed').regions[1].presets;
  const go = (st, ...steps) => steps.reduce((s, x) => (SCENARIOS.includes(x) ? withScenario(s, x, p) : withDiet(s, x, p)), st);
  const pressed = st => [activeScenario(st, p), activeDiet(st, p)];
  assert.deepEqual(pressed(go(fresh(), sc('today'), sc('long'))), ['long', 'guidelines']);
  assert.deepEqual(pressed(go(fresh(), diet('vegetarian'), sc('long'))), ['long', 'vegetarian']);
  assert.deepEqual(pressed(go(fresh(), sc('long'), sc('today'))), ['today', 'current']);
  assert.deepEqual(pressed(go(fresh(), sc('long'), diet('current'))), ['long', 'current']);
  assert.deepEqual(pressed(go(fresh(), sc('healthier'))), ['healthier', 'guidelines']);
  assert.deepEqual(pressed(go(fresh(), diet('vegetarian'), sc('healthier'))), ['healthier', 'vegetarian']);
  assert.deepEqual(pressed(withReset({ ...go(fresh(), sc('long'), diet('vegan')), land: { cropping: 5 }, population: 9 })), ['today', 'current']);
  // the current diet chosen under Long term is a different diet, so it is kept by the next scenario
  assert.deepEqual(pressed(go(fresh(), sc('long'), diet('current'), sc('healthier'))), ['healthier', 'current']);
  assert.deepEqual(pressed(go(fresh(), sc('long'), diet('current'), sc('long'))), ['long', 'current']);
  // the guidelines are Long term's own diet, so leaving Long term for Today goes back to the current diet
  assert.deepEqual(pressed(go(fresh(), diet('guidelines'), sc('long'), sc('today'))), ['today', 'current']);
  assert.deepEqual(pressed(go(fresh(), sc('healthier'), sc('drought'))), ['drought', 'current']);
  assert.deepEqual(pressed(go(fresh(), sc('drought'), sc('healthier'))), ['healthier', 'guidelines']);
  assert.deepEqual(pressed(go(fresh(), diet('vegan'), sc('drought'), sc('long'), sc('today'))), ['today', 'vegan']);
  // Custom: the own diet of its preset; a hand-set meat value is no diet and goes
  const hand = { ...fresh(), overrides: { meategg: 0.05 } };
  assert.deepEqual(pressed(hand), ['custom', 'custom']);
  assert.deepEqual(pressed(go(hand, sc('long'))), ['long', 'guidelines']); assert.deepEqual(go(hand, sc('long')).overrides, {});
  assert.deepEqual(pressed(go({ ...fresh(), overrides: { organic: 0.5 } }, sc('long'))), ['long', 'guidelines']);
  assert.deepEqual(pressed(go({ ...fresh(), overrides: { organic: 0.5, meategg: 0.025 } }, sc('long'))), ['long', 'vegetarian']);
  assert.deepEqual(pressed(go({ ...fresh(), preset: 'long', overrides: { organic: 0.5 } }, sc('today'))), ['today', 'current']);
  assert.deepEqual(pressed(go({ ...fresh(), preset: 'long', overrides: { organic: 0.5, meategg: 0.12 } }, sc('long'))), ['long', 'current']);
  const r = withReset(go(fresh(), sc('drought'), diet('vegan')));
  assert.deepEqual([r.preset, r.overrides, r.land, r.population], ['short', {}, {}, null]);
  assert.deepEqual(scenarioOverrides(sc('healthier'), p), { activity: 2 });
});

test('the sentence clause: a scenario on its own diet says nothing more (Today, Drought year) or folds the guidelines in (Long term, Healthier lives)', () => {
  assert.equal(sentenceClause('today', 'current'), '');
  assert.equal(sentenceClause('drought', 'current'), 'in a 1-in-10 dry year, the worst harvest in 10 years');
  assert.equal(sentenceClause('long', 'guidelines'), 'on the Long term settings, planned for the worst harvest in 100 years, and on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('healthier', 'guidelines'), 'with a moderately active population on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('healthier', 'vegetarian'), 'with a moderately active population, on a vegetarian diet with eggs and dairy');
  assert.equal(sentenceClause('healthier', 'current'), 'with a moderately active population, on the current Australian diet');
  assert.equal(sentenceClause('long', 'current'), 'on the Long term settings, planned for the worst harvest in 100 years, on the current Australian diet');
  assert.equal(sentenceClause('today', 'guidelines'), 'on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('drought', 'vegan'), 'in a 1-in-10 dry year, the worst harvest in 10 years, on a vegan diet');
  assert.equal(sentenceClause('custom', 'custom'), '');
  assert.equal(sentenceClause('custom', 'current', 'short'), ''); assert.equal(sentenceClause('custom', 'current', 'long'), 'on the current Australian diet');
  assert.equal(sentenceClause('custom', 'guidelines', 'long'), ''); assert.equal(sentenceClause('custom', 'vegetarian', 'long'), 'on a vegetarian diet with eggs and dairy');
  assert.equal(sentenceClause('long', 'vegan'), 'on the Long term settings, planned for the worst harvest in 100 years, on a vegan diet');
  for (const s of SCENARIOS) for (const d of DIETS) assert.ok(!sentenceClause(s.id, d.id).includes(String.fromCharCode(0x2014)));
});

test('the line under the chips names the diet in use', () => {
  const p = load('2025-fixed').regions[1].presets;
  assert.equal(choiceLine('today', 'current', p), `${sc('today').desc} Diet: the current Australian diet, meat and eggs 12% of the diet, red meat 57.8% of meat.`);
  assert.equal(choiceLine('long', 'current', p), `${sc('long').desc} Diet: the current Australian diet, meat and eggs 12% of the diet, red meat 57.8% of meat.`);
  assert.equal(choiceLine('long', 'guidelines', p), `${sc('long').desc} ${diet('guidelines').desc}`);
  assert.equal(choiceLine('custom', 'custom', p), `${CUSTOM_DESC} Diet: meat and eggs set by hand.`);
});

test('Australia headlines on the 2025 data, and every example of B169 item 3', () => {
  const { model, regions } = load('2025-fixed'); const ev = new Evaluator(model); const r = regions[1]; const p = r.presets;
  const cap = st => Math.round(ev.evaluate(r, inputsFor(r, st, true)).capacity);
  const go = (st, ...steps) => steps.reduce((s, x) => (SCENARIOS.includes(x) ? withScenario(s, x, p) : withDiet(s, x, p)), st);
  // a scenario pressed on its own (after Reset), on its own diet: no existing figure changes (decision 175)
  assert.deepEqual(Object.fromEntries(SCENARIOS.map(s => [s.id, cap(withScenario(withReset(fresh()), s, p))])),
    { today: 41503537, long: 15623209, healthier: 46339667, drought: 30810607 });
  // B169 item 3
  assert.equal(cap(go(fresh(), sc('today'), sc('long'))), 15623209);
  assert.equal(cap(go(fresh(), diet('vegetarian'), sc('long'))), 21450635);
  assert.equal(cap(go(fresh(), sc('long'), sc('today'))), 41503537);
  assert.equal(cap(go(fresh(), sc('long'), diet('current'))), 10737253);       // the long-term settings on the current diet (meat and eggs 12%, red meat 57.8%)
  assert.equal(cap(go(fresh(), sc('healthier'))), 46339667);
  assert.equal(cap(go(fresh(), diet('vegetarian'), sc('healthier'))), 89797718);
  assert.equal(cap(withReset(go(fresh(), sc('long'), diet('vegan')))), 41503537);
  // each diet chosen after each scenario
  const got = {};
  for (const d of DIETS) for (const s of SCENARIOS) got[`${d.id} ${s.id}`] = cap(go(fresh(), s, d));
  assert.deepEqual(got, {
    'current today': 41503537, 'current long': 10737253, 'current healthier': 32959087, 'current drought': 30810607,
    'guidelines today': 48240815, 'guidelines long': 15623209, 'guidelines healthier': 46339667, 'guidelines drought': 35812100,
    'vegetarian today': 118036958, 'vegetarian long': 21450635, 'vegetarian healthier': 89797718, 'vegetarian drought': 87626034,
    'vegan today': 112449162, 'vegan long': 20471555, 'vegan healthier': 90052208, 'vegan drought': 83477872,
  });
});
