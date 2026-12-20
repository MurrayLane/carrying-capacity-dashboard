// B168: the fixes from the V64 final check. Visitor wording, the More settings count, the favicon, units and defaults in the help text,
// the people figures beside the multiple, and the model-failure state. Browser checks (sizes, contrast, console) are in qa/reports/B168_V64_fixes.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { moreChanged, inputsFor } from '../src/state.js';
import { MORE, MAIN, PARAMS } from '../src/params.js';
import { multiple, sentenceFigures } from '../src/answer.js';
import { Evaluator } from '../src/model/evaluator.js';
import { SCENARIOS, DIETS, withScenario, withDiet } from '../src/scenarios.js';

const web = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, web), 'utf8');
const exists = p => fs.existsSync(new URL(p, web));
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]));
const helpJson = JSON.parse(read('src/data/help.json'));
const text = html => html.replace(/<[^>]+>/g, ' ');

test('no visitor text asks for reports, problems, feedback or contact (decision 173), and the start failure says only that the figures could not be loaded', () => {
  const re = /\breport (it|them|this|that|a |an |the |problems?|issues?|errors?|bugs?)|\bget in touch\b|\bcontact (us|the|me)\b|\bfeedback\b|\blet us know\b|\btell us\b|\bsend (us|an email)\b|\braise an issue\b|\bopen an issue\b|\bfile an issue\b|\bsomething (is )?wrong\b/i;
  const files = [...walk(new URL('src/', web)).filter(f => /\.(js|json)$/.test(f.pathname) && !/\/model\//.test(f.pathname)), ...['index', 'methods', 'public/about', 'public/changes', 'public/mockup'].map(f => new URL(`${f}.html`, web))];
  for (const f of files) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), re, f.pathname);
  if (exists('dist/index.html')) for (const f of walk(new URL('dist/', web)).filter(f => /\.(html|js)$/.test(f.pathname) && !/\/worker-/.test(f.pathname))) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), re, f.pathname);
  const entry = read('src/entry-dashboard.js');
  assert.match(entry, /The figures could not be loaded\. Please reload the page\./); assert.doesNotMatch(entry, /GitHub|repository/);
});

test('the More settings line counts the changed settings by key (a key is not a letter), typed land and a typed population', () => {
  assert.equal(moreChanged({ overrides: {}, land: {}, population: null }), 0);
  assert.equal(moreChanged({ overrides: { organic: 0.5, timber: 2 }, land: {}, population: null }), 2);
  assert.equal(moreChanged({ overrides: { organic: 0.5, timber: 2 }, land: { cropping: 10 }, population: 5 }), 4);
  assert.equal(moreChanged({ overrides: { food: 2, meategg: 0.05 }, land: {}, population: null }), 0);   // the main settings are not More settings
  for (const k of MORE) assert.equal(moreChanged({ overrides: { [k]: 1 }, land: {}, population: null }), 1, k);
  assert.equal(new Set([...MAIN, ...MORE]).size, Object.keys(PARAMS).length);
  const dash = read('src/dashboard.js'); assert.doesNotMatch(dash, /MORE\.filter\(\(\[/); assert.match(dash, /moreChanged\(st\)/);
});

test('a favicon: an SVG and an ico in public, linked from every page', () => {
  const svg = read('public/favicon.svg'); assert.match(svg, /<svg/); assert.doesNotMatch(svg, /<text|<script/); assert.match(svg, /#f28a1e/);
  const ico = fs.readFileSync(new URL('public/favicon.ico', web)); assert.equal(ico.readUInt16LE(2), 1); assert.equal(ico.readUInt16LE(4), 1);
  for (const [f, pre] of [['index.html', '/'], ['methods.html', '/'], ['public/about.html', ''], ['public/changes.html', ''], ['public/mockup.html', '']]) {
    const html = read(f); assert.ok(html.includes(`<link rel="icon" href="${pre}favicon.svg" type="image/svg+xml">`), f); assert.ok(html.includes(`<link rel="icon" href="${pre}favicon.ico"`), f);
  }
  if (exists('dist/index.html')) { assert.ok(exists('dist/favicon.svg') && exists('dist/favicon.ico')); for (const f of ['index', 'methods', 'about', 'changes', 'mockup']) assert.match(read(`dist/${f}.html`), /rel="icon" href="[^"]*favicon\.svg"/, f); }
});

test('touch targets: the buttons, chips and header links are 44 px on a phone or a touch screen', () => {
  const css = read('src/site.css'); const i = css.indexOf('@media (pointer: coarse), (max-width: 760px)'); assert.ok(i > 0);
  const blk = css.slice(i, css.indexOf('}\n}', i) + 3);
  for (const sel of ['.nav a', '.nav .theme', '.linkbtn', '.chipbtn', '.more-btn']) assert.ok(blk.includes(sel), sel);
  assert.match(blk, /min-height: 44px; min-width: 44px/);
});

test('the dark Spare land label is at least 4.5 to 1', () => {
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const css = read('src/site.css'); const pairs = [...css.matchAll(/--s-other: (#[0-9a-f]{6}); --s-other-ink: (#[0-9a-f]{6});/g)]; assert.equal(pairs.length, 3);
  for (const [, bg, ink] of pairs) { const [a, b] = [lum(bg), lum(ink)].sort((x, y) => y - x); assert.ok((a + 0.05) / (b + 0.05) >= 4.5, `${ink} on ${bg}`); }
});

test('model failure: the tiles say so and every control is switched off', () => {
  const dash = read('src/dashboard.js');
  assert.match(dash, /catch \(e\) \{ clearTimeout\(slow\); modelFailed\(e\); return; \}/);
  const fn = dash.slice(dash.indexOf('function modelFailed'), dash.indexOf('async function evaluateHead'));
  assert.match(fn, /ans\.capV\.textContent = 'Not available'/); assert.match(fn, /ans\.pctV\.textContent = 'Not available'/); assert.match(fn, /el\.disabled = true/); assert.match(fn, /button:not\(\.help\)/);
  assert.match(dash, /function pickZone\(id\) \{ if \(broken\) return;/);
});

test('units: help and Methods write m² and m³, never m2, m3 or superscript tags', () => {
  const all = JSON.stringify(helpJson); assert.doesNotMatch(all, /<sup>|\bk?m[23]\b/);
  assert.doesNotMatch(read('src/pages.js'), /\dk?m[23]\b| k?m[23]\b/);
  assert.match(text(helpJson.groups.pgInfrastructure.html), /730 m² = /); assert.match(text(helpJson.groups.pgTimber.html), /0\.8 m³ = /);
});

test('help names the Today default and gives the Long term default where it differs, from the data', () => {
  const { regions } = JSON.parse(read('public/data/2025-fixed/regions.json')); const p = regions[1].presets;
  const cases = [['pFibreTotal', 'fibre', '11.5 kg'], ['pFibreNaturalRatio', 'fibreNat', '100%'], ['pFibreWoolRatio', 'fibreWool', '90%'], ['pLossesRatio', 'losses', '0%'], ['pRecyclingRatio', 'recycling', '100%']];
  for (const [h, k, v] of cases) {
    const t = text(helpJson.params[h]); assert.match(t, /the Today default/, h); assert.ok(t.includes(`The Long term default is ${v}.`), h);
    const shown = Number((p.long[k] * PARAMS[k].ratio).toFixed(3)); assert.equal(`${shown.toLocaleString('en-AU')}${PARAMS[k].unit.trim() === '%' ? '%' : ' kg'}`, v, `${k} Long term default in the data`);
  }
  assert.ok(text(helpJson.params.pActivityLevel).includes('the Today default') && text(helpJson.params.pActivityLevel).includes('The Long term default is 3, high.')); assert.equal(p.long.activity, 3);
  const inf = text(helpJson.groups.pgInfrastructure.html); assert.match(inf, /the Today default, not updated/); assert.ok(inf.includes('The Long term default is 500 m².')); assert.equal(p.long.infrastr2, 500);
  for (const k of ['pFibreTotal', 'pFibreNaturalRatio', 'pFibreWoolRatio', 'pLossesRatio', 'pRecyclingRatio', 'pActivityLevel']) assert.doesNotMatch(text(helpJson.params[k]), /\bthe default\b/, k);
  assert.doesNotMatch(inf, /\bthe default,/);
});

test('the sentence figures agree with the printed multiple (Western Australia 3.0 million, and every place, scenario and diet)', () => {
  assert.deepEqual(sentenceFigures(3_100_000, 3_044_382, multiple(3_100_000, 3_044_382)), { cap: '3.10 million', pop: '3.04 million' });
  assert.deepEqual(sentenceFigures(41_503_537, 27_608_200, multiple(41_503_537, 27_608_200)), { cap: '41.5 million', pop: '27.6 million' });
  assert.deepEqual(sentenceFigures(800_000, 400_000, multiple(800_000, 400_000)), { cap: '800,000', pop: '400,000' });
  const model = JSON.parse(read('public/data/2025-fixed/model.json')); const data = JSON.parse(read('public/data/2025-fixed/regions.json')); const ev = new Evaluator(model);
  const num = s => Number(s.replace(/,/g, '').replace(' million', '')) * (s.includes('million') ? 1e6 : 1);
  let n = 0, three = 0;
  for (const [id, r] of Object.entries(data.regions)) for (const sc of SCENARIOS) for (const diet of [DIETS[0], DIETS[DIETS.length - 1]]) {
    const st = withDiet(withScenario({ zone: Number(id), preset: 'short', overrides: {}, land: {}, population: null }, sc, r.presets), diet, r.presets);
    const inp = inputsFor(r, st, true); const cap = ev.evaluate(r, inp).capacity, pop = inp.population; if (!(cap > 0) || !(pop > 0)) continue;
    const m = multiple(cap, pop); if (!/^\d+(\.\d+)?( times)?$/.test(m.v)) continue;
    const f = sentenceFigures(cap, pop, m); n++;
    const want = m.v.replace(' times', ''); const k = (want.split('.')[1] || '').length;
    const got = (num(f.cap) / num(f.pop)).toFixed(k);
    if (got !== want) three++;
    assert.ok(/million$/.test(f.cap) === (cap >= 1e6) || cap < 1e6 || /million$/.test(f.cap), r.name);
    assert.ok(Math.abs(num(f.cap) / num(f.pop) - Number(want)) < 0.0105 + 5 * 10 ** -(k + 1), `${r.name} ${sc.id} ${diet.id}: ${f.cap} / ${f.pop} against ${m.v}`);
  }
  assert.ok(n > 100, `checked ${n}`); assert.ok(three / n < 0.02, `${three} of ${n} still differ at the last digit after three decimals`);
});
