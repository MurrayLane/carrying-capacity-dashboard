// The whole-site sweep (V62 accuracy, V63 new user; decision 171; brief B164): the fixes that can be checked from the sources and the model.
// The browser checks (layout, focus, touch targets, console) are in qa/reports/B164_sweep_fixes.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PARAMS } from '../src/params.js';
import { SCENARIOS, DIETS, NO_MEAT_AT_OR_BELOW, choiceLine, dietLevelName } from '../src/scenarios.js';
import { Evaluator } from '../src/model/evaluator.js';
import { inputsFor } from '../src/state.js';
import help from '../src/data/help.json' with { type: 'json' };

const web = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, web), 'utf8');
const json = p => JSON.parse(read(p));
const text = html => html.replace(/<[^>]+>/g, ' ');
const literals = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? [];

test('one set of names: the settings carry the dashboard captions and units, which Methods and the CSV use too', () => {
  const want = {
    food: ['Food amount', '% of need'], meategg: ['Meat and eggs', '% of the diet'], redmeat: ['Red meat', '% of all meat'], activity: ['Activity level', '1 sedentary, 2 moderate, 3 high'],
    losses: ['Avoidable waste', '% of food produced'], recycling: ['Recycling', '% of food waste fed to animals'], resilience: ['Plan for the worst year in', ''],
    organic: ['Organic farming', '% of farm land'], irrigation: ['Irrigation', '% of farm land irrigated'], fibre: ['Textiles', 'kg a person a year'], fibreNat: ['Natural fibre', '% of textiles'],
    fibreWool: ['Wool', '% of natural fibre'], fuel: ['Liquid fuel', 'litres a person a year'], biofuel: ['Biofuel', '% of liquid fuel'], timber: ['Timber', 'm³ a person a year'],
    infrastr2: ['Infrastructure', 'm² a person'], nature2: ['Nature reserve', '% of all land'],
  };
  for (const [k, [caption, desc]] of Object.entries(want)) assert.deepEqual([PARAMS[k].caption, PARAMS[k].desc], [caption, desc], k);
  const dash = read('src/dashboard.js');
  assert.doesNotMatch(dash, /\['food', 'Food amount'|% of irrigated land in use|Time frame \(climate\)|population average/);   // no second list of names
  assert.match(dash, /PARAMS\[k\]\.caption, shown\(k, sel\[k\]\)/);                                                           // the CSV uses the same names
  assert.doesNotMatch(dash, /'km2'/); assert.match(dash, /'km²'/);
});

test('every place\u2019s default can be reached by dragging: each default is a whole number of steps (red meat 0.1, biofuel 0.01)', () => {
  assert.equal(PARAMS.redmeat.step, 0.1); assert.equal(PARAMS.biofuel.step, 0.01);
  const { regions } = json('public/data/2025-fixed/regions.json');
  for (const r of Object.values(regions)) for (const preset of ['short', 'long']) for (const [k, p] of Object.entries(PARAMS)) {
    const v = r.presets[preset][k] * p.ratio; const n = (v - p.min) / p.step;
    assert.ok(Math.abs(n - Math.round(n)) < 1e-6, `${r.name} ${preset} ${k} = ${v} is not on a step of ${p.step}`);
  }
});

test('diet wording: the setting is meat and eggs; the tips never say "meat, eggs and dairy at N%"; Red meat is marked at the no-meat levels', () => {
  for (const x of [...SCENARIOS, ...DIETS]) assert.doesNotMatch(`${x.tip} ${x.desc || ''}`, /meat, eggs and dairy at/, x.id);
  assert.match(DIETS.find(d => d.id === 'guidelines').tip, /meat and eggs at 7\.5% of the diet, with dairy as the guidelines set it/);
  assert.match(DIETS.find(d => d.id === 'vegetarian').tip, /^No meat\. Eggs and dairy are kept \(meat and eggs setting 2\.5%\)\.$/);
  assert.match(SCENARIOS.find(s => s.id === 'healthier').tip, /meat and eggs at 7\.5% of the diet, with dairy as the guidelines set it/);
  assert.equal(PARAMS.meategg.caption, 'Meat and eggs');
  assert.doesNotMatch(text(help.params.pMeateggRatio), /including meat, eggs and dairy/);
  assert.doesNotMatch(text(help.params.pRedmeatRatio), /Meat-eggs-dairy category|Red meat amount category/);
  assert.equal(NO_MEAT_AT_OR_BELOW, 0.025);
  assert.deepEqual([0.075, 0.025, 0.015, 0, 0.12].map(dietLevelName), ['Dietary guidelines', 'No meat; eggs and dairy kept', 'No meat or dairy; eggs kept', 'Vegan: no meat, eggs or dairy', null]);
  assert.match(read('src/dashboard.js'), /No effect: this diet has no meat/);
});

test('Red meat has no effect at every Meat and eggs level the slider reaches at 2.5% or below, and has one at 3%', () => {
  const model = json('public/data/2025-fixed/model.json'); const { regions } = json('public/data/2025-fixed/regions.json');
  const ev = new Evaluator(model); const r = regions[1];
  const cap = o => ev.evaluate(r, inputsFor(r, { zone: 1, preset: 'short', overrides: o, land: {}, population: null }, true)).capacity;
  for (let m = 0; m <= NO_MEAT_AT_OR_BELOW + 1e-9; m += PARAMS.meategg.step / 100) assert.equal(cap({ meategg: m, redmeat: 0 }), cap({ meategg: m, redmeat: 1 }), `meat and eggs ${m}`);
  assert.notEqual(cap({ meategg: 0.03, redmeat: 0 }), cap({ meategg: 0.03, redmeat: 1 }));
});

test('the Vegan tip gives its reason, and the numbers behind it hold for Australia (cropping land used up, pasture left over)', () => {
  const vegan = DIETS.find(d => d.id === 'vegan');
  assert.match(vegan.tip, /It often supports fewer people than Vegetarian: where cropping land runs out first, dairy grazes pasture that would otherwise go unused, while a vegan diet needs more crops\./);
  const model = json('public/data/2025-fixed/model.json'); const { regions } = json('public/data/2025-fixed/regions.json');
  const ev = new Evaluator(model); const r = regions[1];
  const run = m => ev.evaluate(r, inputsFor(r, { zone: 1, preset: 'short', overrides: { meategg: m }, land: {}, population: null }, true));
  const veg = run(0.025), vg = run(0);
  assert.ok(vg.capacity < veg.capacity);
  for (const x of [veg, vg]) assert.ok(x.used[0] >= x.existing[0] - 1, 'cropping land is used up');
  assert.ok(vg.existing[1] - vg.used[1] > 2 * (veg.existing[1] - veg.used[1]), 'the vegan diet leaves far more pasture unused');
  assert.ok(veg.requirements[2][1] > 1e6, 'the vegetarian diet\u2019s dairy takes over a million km²');
});

test('the line under the chips says what the pressed scenario and diet mean, without "frugal"', () => {
  const r = json('public/data/2025-fixed/regions.json').regions[1];
  assert.equal(choiceLine('today', 'current', 'short', r.presets.short), `${SCENARIOS[0].desc} Diet: the current Australian diet, meat and eggs 12% of the diet.`);
  assert.match(choiceLine('long', 'current', 'long', r.presets.long), /^Long term: .* Diet: the guideline diet, meat and eggs 7\.5% of the diet\.$/);
  assert.match(choiceLine('custom', 'custom', 'short', r.presets.short), /^Custom: .*keeps the place\. Diet: meat and eggs set by hand\.$/);
  for (const x of [...SCENARIOS, ...DIETS]) assert.doesNotMatch(`${x.tip} ${x.desc || ''} ${x.clause}`, /frugal|short-term|the data\b/i, x.id);
  assert.match(read('src/dashboard.js'), /choiceDesc\.textContent = choiceLine\(/);
});

test('wrong or misleading statements are gone from the pages and help (V62)', () => {
  const dash = read('src/dashboard.js'), pages = read('src/pages.js'), all = [dash, pages, read('src/layout.js'), read('src/scenarios.js'), JSON.stringify(help)].join('\n');
  for (const bad of [/750 foods/, /usual limit/, /how much capacity is lost/, /usually supports more people/, /to give the largest population/, /The dashboard uses the 2025 data/,
    /the data and every setting/, /This version was rebuilt/, /The original dashboard/, /original estimate/i, /The original data/, /Original estimates?:/, /26% = Estimate for the whole of Australia, the default\./,
    /applies to every crop/, /only forestry and infrastructure\./, /jsessionid/, /Model by Murray Lane/, /source repository'/, /\[`# Data:/]) assert.doesNotMatch(all, bad, String(bad));
  for (const typo of [/banana peal/, /such as to droughts/, /Department of Agriculture<\/a> and <a[^>]*>US Department of Agriculture/, /\binfers\b/, /space\)\.This/, /Climate Change/, /Timeframe/]) assert.doesNotMatch(JSON.stringify(help), typo, String(typo));
  assert.match(text(help.groups.pgTextiles.html), /FAO and International Cotton Advisory Committee \(ICAC\)/);
  assert.match(help.groups.pgAgriculture.html, /href="https:\/\/doi\.org\/10\.1002\/jsfa\.1634"/);
  assert.match(text(help.params.pIrrigationRatio), /applied to every yield in the model, livestock products and timber included/);
  // Methods: places and regions, spare land, often not always, trade through Food amount, the sources register as it is
  const methods = literals(pages.slice(pages.indexOf('export function mountMethods'), pages.indexOf('export function mountAbout'))).join(' ');
  assert.doesNotMatch(methods, /\bzones?\b|excess land|landscape/);
  assert.match(methods, /often supports more people than the sum of its regions/); assert.match(methods, /Not always: under the Today settings the regions of Western Australia, South Australia and Tasmania/);
  assert.match(methods, /nor trade, except through the Food amount setting/);
  assert.match(methods, /only forestry, infrastructure and nature reserve/); assert.match(methods, /applies to every yield in the model, livestock products and timber included/);
  assert.match(methods, /lists the data files behind the dated rows of that table/);
  assert.match(methods, /by under 0\.1% for each group/);
  // the scale effect panel: the reason depends on whether the regions together support less or more than the whole
  assert.match(dash, /ratio < 100 \? 'land that is spare in one region cannot make up a shortfall in another\.'/);
  assert.match(dash, /each region is costed with its own crop and pasture yields and \$\{name\} with its average yields/);
});

test('a new visitor: the thesis and the repository are introduced, Today and Long term are named as on the buttons, and no internal notes are served', () => {
  const pages = read('src/pages.js'), layout = read('src/layout.js');
  assert.match(pages, /chapter 8 of ', h\('a', \{ href: THESIS \}, 'Murray Lane\\u2019s PhD thesis'\), ' \(QUT, 2014\), which the model comes from/);
  assert.match(layout, /'Murray Lane\\u2019s PhD thesis'\), ' \(QUT, 2014\)/); assert.match(layout, /the project\\u2019s GitHub repository/);
  assert.match(text(help.params.pFuelTotal), /reduced sector by sector as set out in the PhD thesis the model comes from/);
  const visible = [JSON.stringify(help), ...literals(read('src/scenarios.js')), ...literals(pages)].join(' ');
  assert.doesNotMatch(visible, /default for today|Long-term default|long-term settings|short-term/i);
  for (const f of ['public/changes.html', 'public/mockup.html']) assert.doesNotMatch(read(f), /decision|brief|B1\d\d|mock-up became/i, f);
});

test('touch and keyboard: a skip link, one tab stop per chart with arrow keys, a clear focus mark, 44 px touch targets', () => {
  assert.match(read('src/layout.js'), /'Skip to main content'/);
  const charts = read('src/ui/charts.js');
  assert.doesNotMatch(charts, /tabindex: 0/); assert.match(charts, /function rove\(svg, state, refocus\)/); assert.match(charts, /ArrowDown: i \+ 1/);
  assert.match(charts, /onPick\(r\.id, true\)/);                     // Enter keeps focus: no scroll away from the bar
  const css = read('src/site.css');
  assert.match(css, /\.chart \.row:focus-visible \.hit, \.chart \.row:focus-visible \.seg \{ stroke: var\(--ink\); stroke-width: 2px; \}/);
  const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
  assert.match(coarse, /\.help \{ position: relative; width: 44px; height: 44px;/); assert.match(coarse, /\.answer-foot a, \.answer-foot \.linkbtn[^{]*\{[^}]*min-height: 44px/);
});

test('All regions: blue under, red over, and no bar for a place with no capacity', () => {
  const charts = read('src/ui/charts.js');
  assert.match(charts, /const fill = r\.on \? 'var\(--accent\)' : over \? 'var\(--over\)' : 'var\(--under\)';/);
  assert.match(charts, /none \? null : bar\(x, by, w, barH, fill\)/);
  const css = read('src/site.css'); assert.equal((css.match(/--under: /g) || []).length, 3); assert.equal((css.match(/--over: /g) || []).length, 3);
});

test('the headline leads with the multiple and says "support"; the words always agree with the status (decision 172)', () => {
  const dash = read('src/dashboard.js');
  assert.match(dash, /'Could support'/); assert.match(dash, /`Can \$\{name\} support its people\?`/);
  assert.doesNotMatch(dash, /At capacity|about its current population|could feed|feed itself|Population carrying capacity'\), ans\.capV/);
  assert.match(read('src/layout.js'), /How many people can a region of Australia support from its own land\?/);
  // the multiple shown for a ratio just either side of 1 keeps its side
  const src = dash.slice(dash.indexOf('  function multiple(cap, pop) {'), dash.indexOf('  function renderAnswer() {'));
  const fmt0 = v => new Intl.NumberFormat('en-AU', { maximumFractionDigits: 0 }).format(v), fmt1 = v => new Intl.NumberFormat('en-AU', { maximumFractionDigits: 1 }).format(v);
  const pctText = p => (p >= 10 ? `${fmt0(p)}%` : `${fmt1(p)}%`);
  const multiple = new Function('fmt0', 'pctText', `${src}; return multiple;`)(fmt0, pctText);
  const show = r => { const m = multiple(r, 1); return `${m.v} ${m.rest}`; };
  assert.equal(show(1.5038), '1.5 times its current population'); assert.equal(show(1.004), '1.004 times its current population'); assert.equal(show(1.04), '1.04 times its current population');
  assert.equal(show(0.99), '0.99 of its current population'); assert.equal(show(0.6), '0.6 of its current population'); assert.equal(show(0.9999), 'Just under its current population');
  assert.equal(show(1), 'All of its current population'); assert.equal(show(0.0029), '0.3% of its current population'); assert.equal(show(14.2), '14 times its current population');
  for (const r of [0.95, 0.99, 0.996, 0.9996]) assert.doesNotMatch(show(r), /times|^All/, `ratio ${r} is over capacity`);
  for (const r of [1, 1.0004, 1.004, 1.05]) assert.doesNotMatch(show(r), /^0|Just under/, `ratio ${r} is under capacity`);
});

test('About has no contact line (decision 172)', () => {
  const pages = read('src/pages.js'); assert.doesNotMatch(pages.slice(pages.indexOf('export function mountAbout')), /Contact|address to be supplied/);
});
