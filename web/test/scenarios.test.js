// The dashboard's scenario and diet rows (decisions 162, 164, 165 and 176): the rows are independent. A diet sets only meat and eggs; a scenario
// sets every other setting from its preset and never changes meat and eggs; Reset gives Today and Current diet; links stay short and restore
// the same buttons; the sentence clauses, and the Australia headlines.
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
const LISTED = { today: ['short', {}], sustainable: ['long', { resilience: 1 }], long: ['long', {}], drought: ['short', { resilience: 10 }] };
const DIET_VALUES = { current: null, guidelines: 0.075, vegetarian: 0.025, vegan: 0 };
const sc = id => SCENARIOS.find(s => s.id === id), diet = id => DIETS.find(d => d.id === id);
const meatOf = (d, p) => (d.id === 'current' ? p.short[DIET_KEY] : d.value);
const go = (p, st, ...steps) => steps.reduce((s, x) => (SCENARIOS.includes(x) ? withScenario(s, x, p) : withDiet(s, x, p)), st);
const PLACES = ['2025-fixed', '2011-fixed-3'];

test('the rows, in order: Today, Sustainable living, Long term, Drought year (Reset is separate); Current diet, Dietary guidelines, Vegetarian, Vegan', () => {
  assert.deepEqual(SCENARIOS.map(s => s.label), ['Today', 'Sustainable living', 'Long term', 'Drought year']);
  assert.deepEqual(DIETS.map(d => d.label), ['Current diet', 'Dietary guidelines', 'Vegetarian', 'Vegan']);
  assert.equal(diet('current').tip, 'The current Australian diet: meat and eggs at 12% of the diet.');
  assert.match(CUSTOM_DESC, /Reset goes back to Today and the current diet/);
  const WAY = 'high activity, no avoidable waste, all food waste fed to animals, all farming organic, all fuel biofuel (210 L a person a year), red meat at 50% of meat, fewer textiles, more timber, less land for infrastructure and more land for nature';
  assert.equal(sc('sustainable').tip, `The Long term way of life in an average year: ${WAY}.`);
  assert.equal(sc('long').tip, `The Sustainable living way of life planned for the worst harvest in 100 years: ${WAY}. For Australia this gives 15.6 million people with the Dietary guidelines diet.`);
  for (const x of [...SCENARIOS, ...DIETS]) {
    assert.ok(x.tip && !x.tip.includes(String.fromCharCode(0x2014)), `${x.id}: tip`);
    assert.doesNotMatch(`${x.tip} ${x.desc || ''} ${x.clause}`, /healthier|default diet|chooses? a diet|own diet/i, x.id);
  }
  for (const x of [...SCENARIOS, ...DIETS].filter(x => x.id !== 'today')) assert.ok(x.clause, `${x.id} has no clause for the sentence`);
});

test('no "Default diet" or "Healthier" is left in the dashboard code, and the Reset tip says Today and the current diet', () => {
  for (const f of ['../src/scenarios.js', '../src/dashboard.js', '../src/pages.js', '../index.html', '../methods.html', '../src/data/help.json']) assert.doesNotMatch(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), /default diet|healthier lives/i, f);
  const dash = fs.readFileSync(new URL('../src/dashboard.js', import.meta.url), 'utf8');
  assert.match(dash, /'data-tip': 'Clear every change, typed land and population included, and go back to Today and the current diet\. The place you chose stays\.'/);
});

test('the Current diet value is the Today default of Australia and every region: meat and eggs 12%', () => {
  for (const r of Object.values(load('2025-fixed').regions)) assert.equal(Number((r.presets.short[DIET_KEY] * 100).toFixed(2)), 12, `${r.name} meat and eggs`);
});

test('the Long term tip lists what the Long term preset changes, and the Australia figure is the one it states', () => {
  const p = load('2025-fixed').regions[1].presets;
  assert.equal(p.long.organic, 1); assert.equal(p.long.losses, 0); assert.equal(p.long.fuel, 210); assert.equal(p.long.biofuel, 1); assert.equal(p.long.activity, 3); assert.equal(p.long.recycling, 1);
  assert.equal(p.long.redmeat, 0.5); assert.ok(p.long.fibre < p.short.fibre && p.long.infrastr2 < p.short.infrastr2 && p.long.nature2 > p.short.nature2 && p.long.timber > p.short.timber);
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

test('each scenario sets exactly the inputs listed on its preset, and each diet only meat and eggs, for every place on both data sets', () => {
  for (const id of PLACES) {
    for (const reg of Object.values(load(id).regions)) {
      const p = reg.presets;
      for (const s of SCENARIOS) {
        const [preset, listed] = LISTED[s.id]; assert.equal(s.preset, preset); assert.deepEqual(s.o, listed, `${s.id}: the settings differ from the list`);
        const st = withScenario(fresh(), s, p);
        const got = inputsFor(reg, st, true), base = inputsFor(reg, { ...st, overrides: {} }, true);
        for (const k of Object.keys(got)) if (k !== DIET_KEY) assert.equal(got[k], k in listed ? listed[k] : base[k], `${id} zone ${reg.id} ${s.id}: ${k}`);
        assert.equal(got[DIET_KEY], p.short[DIET_KEY], `${s.id}: meat and eggs stay at the current diet`);
        assert.equal(activeScenario(st, p), s.id); assert.equal(activeDiet(st, p), 'current');
      }
      for (const d of DIETS) for (const s of SCENARIOS) {
        const before = withScenario(fresh(), s, p), st = withDiet(before, d, p);
        const got = inputsFor(reg, st, true), was = inputsFor(reg, before, true);
        for (const k of Object.keys(got)) assert.equal(got[k], k === DIET_KEY ? meatOf(d, p) : was[k], `${id} zone ${reg.id} ${s.id} + ${d.id}: ${k}`);
        assert.equal(activeDiet(st, p), d.id); assert.equal(activeScenario(st, p), s.id, `${s.id} + ${d.id}: the diet changed the scenario`);
        for (const [k, v] of Object.entries(st.overrides)) assert.notEqual(v, p[s.preset][k], `${s.id} + ${d.id}: ${k} stored though it equals the default`);
      }
    }
  }
});

test('every scenario x every diet, in either order, gives the pressed pair back, after a link reload (Australia and two regions)', () => {
  for (const id of PLACES) {
    const ids = Object.keys(load(id).regions); const regs = load(id).regions;
    for (const z of [ids[0], ids[1], ids[ids.length - 1]]) {
      const p = regs[z].presets; const start = { ...fresh(), zone: Number(z) };
      for (const s of SCENARIOS) for (const d of DIETS) for (const order of [[s, d], [d, s]]) {
        const st = go(p, start, ...order);
        const back = decodeState(encodeState(st), ids.map(Number));
        assert.deepEqual([activeScenario(st, p), activeDiet(st, p)], [s.id, d.id], `${id} ${z} ${order.map(x => x.id)}`);
        assert.deepEqual([activeScenario(back, p), activeDiet(back, p)], [s.id, d.id], `${id} ${z} ${order.map(x => x.id)}: the link`);
        assert.deepEqual(inputsFor(regs[z], back, true), inputsFor(regs[z], st, true));
      }
    }
  }
});

test('choosing a scenario never changes meat and eggs; choosing a diet never changes anything but meat and eggs; a hand-set value is kept', () => {
  const p = load('2025-fixed').regions[1].presets; const reg = load('2025-fixed').regions[1];
  const eff = st => inputsFor(reg, st, true);
  for (const d of DIETS) for (const s1 of SCENARIOS) for (const s2 of SCENARIOS) {
    const a = go(p, fresh(), s1, d), b = withScenario(a, s2, p);
    assert.equal(eff(b)[DIET_KEY], eff(a)[DIET_KEY], `${s1.id} + ${d.id} then ${s2.id}`); assert.equal(activeDiet(b, p), d.id);
    const c = withDiet(b, diet('vegan'), p), ia = eff(b), ic = eff(c);
    for (const k of Object.keys(ia)) if (k !== DIET_KEY) assert.equal(ic[k], ia[k], `${s2.id}: diet changed ${k}`);
  }
  // red meat belongs to the scenarios: Current diet under Long term keeps the Long term red meat
  assert.equal(eff(go(p, fresh(), sc('long'), diet('current')))[RED_KEY], p.long[RED_KEY]);
  assert.equal(eff(go(p, fresh(), sc('long'), diet('vegan'), sc('today')))[RED_KEY], p.short[RED_KEY]);
  // a hand-set meat and eggs value is kept by a scenario and shows no diet
  const hand = { ...fresh(), overrides: { [DIET_KEY]: 0.05 } };
  assert.deepEqual([activeScenario(hand, p), activeDiet(hand, p)], ['today', 'custom']);
  for (const s of SCENARIOS) { const st = withScenario(hand, s, p); assert.equal(eff(st)[DIET_KEY], 0.05); assert.deepEqual([activeScenario(st, p), activeDiet(st, p)], [s.id, 'custom']); }
  // the stored overrides are minimal
  assert.deepEqual(go(p, fresh(), sc('long')).overrides, { [DIET_KEY]: 0.12 });                  // the current diet is kept
  assert.deepEqual(go(p, fresh(), diet('guidelines'), sc('long')).overrides, {});
  assert.deepEqual(go(p, fresh(), sc('long'), diet('current')).overrides, { [DIET_KEY]: 0.12 });
  assert.deepEqual(go(p, fresh(), sc('sustainable'), diet('guidelines')).overrides, { resilience: 1 });
  assert.deepEqual(scenarioOverrides(sc('drought'), p), { resilience: 10 });
});

test('the pressed diet comes from the effective meat and eggs value; anything unnamed is none', () => {
  const p = load('2025-fixed').regions[1].presets;
  const at = (preset, o) => activeDiet({ ...fresh(), preset, overrides: o }, p);
  assert.deepEqual([at('short', {}), at('long', {}), at('long', { meategg: 0.12 }), at('short', { meategg: 0.075 }), at('long', { meategg: 0.025 }), at('short', { meategg: 0 }), at('short', { meategg: 0.05 }), at('long', { meategg: 0.015 })],
    ['current', 'guidelines', 'current', 'guidelines', 'vegetarian', 'vegan', 'custom', 'custom']);
  // the scenario is worked out ignoring meat and eggs, but not other settings
  assert.equal(activeScenario({ ...fresh(), preset: 'long', overrides: { meategg: 0 } }, p), 'long');
  assert.equal(activeScenario({ ...fresh(), preset: 'long', overrides: { redmeat: 0.4 } }, p), 'custom');
  assert.equal(activeScenario({ ...fresh(), preset: 'long', overrides: { resilience: 1, meategg: 0.12 } }, p), 'sustainable');
});

test('Reset gives Today and Current diet, with no typed land or population', () => {
  const p = load('2025-fixed').regions[1].presets;
  const messy = { ...go(p, fresh(), sc('long'), diet('vegan')), land: { cropping: 5 }, population: 9 };
  const r = withReset(messy);
  assert.deepEqual([r.preset, r.overrides, r.land, r.population], ['short', {}, {}, null]);
  assert.deepEqual([activeScenario(r, p), activeDiet(r, p)], ['today', 'current']);
  assert.deepEqual([activeScenario(fresh(), p), activeDiet(fresh(), p)], ['today', 'current']);
});

test('the sentence clause: the scenario clause plus the diet clause, each from its own row', () => {
  assert.equal(sentenceClause('today', 'current'), 'on the current Australian diet');
  assert.equal(sentenceClause('drought', 'current'), 'in a 1-in-10 dry year, the worst harvest in 10 years, on the current Australian diet');
  assert.equal(sentenceClause('sustainable', 'guidelines'), 'with the Long term way of life, in an average year, on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('long', 'vegan'), 'with the Long term way of life, planned for the worst harvest in 100 years, on a vegan diet');
  assert.equal(sentenceClause('today', 'vegetarian'), 'on a vegetarian diet with eggs and dairy');
  assert.equal(sentenceClause('long', 'custom'), 'with the Long term way of life, planned for the worst harvest in 100 years');
  assert.equal(sentenceClause('custom', 'guidelines'), 'on a diet that follows the dietary guidelines');
  assert.equal(sentenceClause('custom', 'custom'), '');
  for (const s of SCENARIOS) for (const d of DIETS) assert.ok(!sentenceClause(s.id, d.id).includes(String.fromCharCode(0x2014)));
});

test('the line under the chips names the diet in use', () => {
  const p = load('2025-fixed').regions[1].presets;
  assert.equal(choiceLine('today', 'current', p), `${sc('today').desc} Diet: the current Australian diet, meat and eggs 12% of the diet.`);
  assert.equal(choiceLine('long', 'current', p), `${sc('long').desc} Diet: the current Australian diet, meat and eggs 12% of the diet.`);
  assert.equal(choiceLine('long', 'guidelines', p), `${sc('long').desc} ${diet('guidelines').desc}`);
  assert.equal(choiceLine('custom', 'custom', p), `${CUSTOM_DESC} Diet: meat and eggs set by hand.`);
});

const FIGURES = {
  'today current': 41503537, 'today guidelines': 48240815, 'today vegetarian': 118036958, 'today vegan': 112449162,
  'sustainable current': 25558281, 'sustainable guidelines': 34274878, 'sustainable vegetarian': 47059338, 'sustainable vegan': 44911391,
  'long current': 11650001, 'long guidelines': 15623209, 'long vegetarian': 21450635, 'long vegan': 20471555,
  'drought current': 30810607, 'drought guidelines': 35812100, 'drought vegetarian': 87626034, 'drought vegan': 83477872,
};
test('Australia headlines on the 2025 data: every scenario x every diet', () => {
  const { model, regions } = load('2025-fixed'); const ev = new Evaluator(model); const r = regions[1]; const p = r.presets;
  const cap = st => Math.round(ev.evaluate(r, inputsFor(r, st, true)).capacity);
  const got = {};
  for (const s of SCENARIOS) for (const d of DIETS) got[`${s.id} ${d.id}`] = cap(go(p, fresh(), s, d));
  // the other order gives the same figure
  for (const s of SCENARIOS) for (const d of DIETS) assert.equal(cap(go(p, fresh(), d, s)), got[`${s.id} ${d.id}`], `${s.id} ${d.id}`);
  if (process.env.SHOW_FIGURES) console.log(JSON.stringify(got, null, 1));
  assert.equal(got['today current'], 41503537); assert.equal(got['long guidelines'], 15623209); assert.equal(got['drought current'], 30810607);
  assert.equal(cap(withReset(go(p, fresh(), sc('long'), diet('vegan')))), 41503537);
  assert.deepEqual(got, FIGURES);
});
