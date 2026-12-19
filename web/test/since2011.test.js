// The "Since 2011" page: the data file (public/data/since_2011.json, results/since_2011.csv) against the source files it is built from, read here by a second, simpler reader;
// the sentences and sorting of src/since2011.js; the default release; and the wording rules of the site (no em dash, no typed numbers, the contact placeholder).
// SINCE_JSON=<path> checks another copy of the data file (used for the wrong-value check of the report).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sortRegions, statusText, verdictText, flagText, flipSentences, ratioText, changeText, millions, signedMillions, verdictNote, categoryOf, CATEGORIES } from '../src/since2011.js';
import { verdictOf, parseCsv, buildSince2011, FILES } from '../scripts/since-2011-lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const plain = f => { const L = read(f).trim().split(/\r?\n/); const head = L[0].split(','); return L.slice(1).map(l => { const c = l.split(','); return Object.fromEntries(head.map((k, i) => [k, c[i]])); }); };   // no quoted cells in these files
const jsonPath = process.env.SINCE_JSON ?? path.join(here, '../public/data/since_2011.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

/** Every number of the data file against the source files; returns the list of disagreements. */
function problems(d) {
  const out = [], then = plain('results/2011-fixed-3.csv'), now = new Map(plain('results/2025-fixed.csv').map(r => [`${r.zone}|${r.preset}`, r]));
  const flips = new Map(plain('analysis/paper_a/regional_flips-3_wide.csv').map(r => [`${r.zone}|${r.term}`, r]));
  const zones = new Map(d.zones.map(z => [z.zone, z]));
  if (d.zones.length !== 60) out.push(`${d.zones.length} zones`);
  for (const r of then) {
    const n = now.get(`${r.zone}|${r.preset}`), z = zones.get(+r.zone), p = z?.presets?.[r.preset], at = `${r.name} ${r.preset}`;
    if (!p) { out.push(`${at}: missing`); continue; }
    const eq = (what, got, want) => { if (got !== want) out.push(`${at} ${what}: ${got} against ${want}`); };
    eq('population 2011', p.population.then, +r.population); eq('population 2025', p.population.now, +n.population);
    eq('capacity 2011', p.capacity.then, +r.capacity); eq('capacity 2025', p.capacity.now, +n.capacity);
    eq('ratio 2011', p.capacity_over_population.then, +r.capacity_per_person); eq('ratio 2025', p.capacity_over_population.now, +n.capacity_per_person);
    eq('status 2011', p.status.then, +r.over_capacity ? 'over' : 'under'); eq('status 2025', p.status.now, +n.over_capacity ? 'over' : 'under');
    eq('change', p.change_pct, Math.round((+n.capacity - +r.capacity) / +r.capacity * 1000) / 10);
    const f = flips.get(`${r.zone}|${r.preset}`);
    if (f) {
      eq('flip', p.flip, f.flip || null);
      const want = !f.flip ? null : f['2025 status robust to the range'] !== 'yes' ? 'does not hold' : f['artefact flag'] ? 'flagged' : 'holds';
      eq('verdict', p.verdict, want);
    } else eq('flip on a zone with no flip test', p.flip, undefined);
  }
  return out;
}

test('every number in the data file is the number in its source file', () => { assert.deepEqual(problems(data), []); });

test('wrong-value check (example): one altered number is caught', () => {
  for (const alter of [d => { d.zones[10].presets.short.capacity.now += 1; }, d => { d.zones[10].presets.long.status.then = d.zones[10].presets.long.status.then === 'over' ? 'under' : 'over'; },
    d => { const z = d.zones.find(z => z.name === 'Corangamite'); z.presets.short.verdict = 'holds'; }, d => { d.zones[3].presets.short.capacity_over_population.now = 9.99; }]) {
    const copy = structuredClone(data); alter(copy);
    assert.notDeepEqual(problems(copy), [], 'an altered number was not caught');
  }
});

test('53 regions, 7 states and Australia; the csv has one line per zone and preset and agrees with the json', () => {
  assert.equal(data.zones.filter(z => z.region).length, 53); assert.equal(data.zones.filter(z => z.kind === 'state').length, 7); assert.equal(data.zones.filter(z => z.kind === 'nation').length, 1);
  assert.equal(data.then.release, '2011-fixed-3'); assert.equal(data.now.release, '2025-fixed');
  const csv = plain('results/since_2011.csv'); assert.equal(csv.length, 120);
  for (const r of csv) { const p = data.zones.find(z => z.zone === +r.zone).presets[r.preset]; assert.equal(+r.capacity_2025, p.capacity.now); assert.equal(+r.population_2011, p.population.then); assert.equal(r.status_2025, p.status.now); assert.equal(r.flip_verdict, p.verdict ?? ''); assert.equal(r.release_2011, '2011-fixed-3'); }
});

test('the national summary carries the counts of the checked sentences of Paper A, and names its sources', () => {
  const n = data.national;
  assert.deepEqual([n.regions_over.short.then, n.regions_over.short.now, n.regions_over.long.then, n.regions_over.long.now], [22, 16, 35, 32]);
  assert.equal(n.regions_over.short.of, 53);
  const s = n.flips.short, l = n.flips.long;
  assert.deepEqual([s.changed, s.over_to_under, s.under_to_over, s.clean_and_robust_19, s.carry_a_flag, s.not_robust], [8, 7, 1, 0, 3, 7]);
  assert.deepEqual([l.changed, l.clean_and_robust_19, l.carry_a_flag, l.not_robust], [3, 1, 2, 2]);
  assert.deepEqual(s.clean_and_robust_13.sort(), ['Mackay Whitsunday', 'North Tasmania']); assert.deepEqual(l.holds, ['South West Qld']);
  assert.deepEqual([n.choices.first, n.choices.wide], [13, 19]);
  assert.equal(n.australia.short.capacity.then, 33307814); assert.equal(n.australia.short.capacity.now, 41503537); assert.equal(n.australia.long.capacity.now, 15623209);
  // the five groups add to the change in the decomposition file, and the file's totals are the national capacities
  const dec = parseCsv(read('analysis/comparison_2025/decomposition_eight_layer_table.csv')), tot = dec.find(r => r.row.startsWith('Change in capacity'));
  for (const t of ['short', 'long']) { assert.equal(n.what_changed.total[t], +tot[`${t}_average`]); assert.ok(Math.abs(n.what_changed.groups.reduce((a, g) => a + g[t], 0) - n.what_changed.total[t]) <= 5); }
  assert.equal(n.what_changed.groups.length, 5);
  assert.equal(n.what_changed.source.file, FILES.decomposition); assert.deepEqual(n.what_changed.source.releases, ['2011-fixed-3', '2025-fixed']);
  assert.deepEqual(n.source.releases, ['2011-fixed-3', '2025-fixed']); assert.equal(n.flips.short.source_19, FILES.flips);
});

test('the build refuses sources that disagree', () => {
  const text = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, read(f)]));
  assert.ok(buildSince2011(text));
  assert.throws(() => buildSince2011({ ...text, flips: text.flips.replace('1333553,1798009', '1333553,1798010') }), /disagrees with the results/);
  assert.throws(() => buildSince2011({ ...text, now: text.now.replace('2025-fixed,1,Australia,nation,,short,27608200,41503537', '2025-fixed,1,Australia,nation,,short,27608200,41503538') }), /national capacities differ/);
});

test('verdicts: holds, flagged, does not hold, none', () => {
  const f = o => ({ name: 'x', term: 'short', flip: 'over to under', 'artefact flag': '', '2025 status robust to the range': 'yes', 'clean and robust': 'yes', ...o });
  assert.equal(verdictOf(f({})), 'holds'); assert.equal(verdictOf(f({ 'artefact flag': 'land definition', 'clean and robust': 'no' })), 'flagged');
  assert.equal(verdictOf(f({ '2025 status robust to the range': 'no', 'clean and robust': 'no' })), 'does not hold'); assert.equal(verdictOf(f({ flip: '' })), null);
  assert.equal(verdictOf(f({ '2025 status robust to the range': 'no', 'artefact flag': 'land definition', 'clean and robust': 'no' })), 'does not hold');
  assert.deepEqual(parseCsv('a,b\n1,"x, ""y"""\n'), [{ a: '1', b: 'x, "y"' }]);
});

test('the region table sorts by name, by capacity over population and by change, in both orders, and keeps the 53 regions', () => {
  const names = sortRegions(data.zones, 'name', 'short').map(z => z.name); assert.equal(names.length, 53);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'en-AU'))); assert.deepEqual(sortRegions(data.zones, 'name', 'short', 'desc').map(z => z.name), [...names].reverse());
  for (const t of ['short', 'long']) {
    const r = sortRegions(data.zones, 'ratio', t).map(z => z.presets[t].capacity_over_population.now); assert.deepEqual(r, [...r].sort((a, b) => a - b));
    const c = sortRegions(data.zones, 'change', t, 'desc').map(z => z.presets[t].change_pct); assert.deepEqual(c, [...c].sort((a, b) => b - a));
  }
  assert.equal(new Set(sortRegions(data.zones, 'change', 'long').map(z => z.zone)).size, 53);
});

test('status, verdict, flag and number words', () => {
  const z = name => data.zones.find(z => z.name === name).presets;
  assert.deepEqual([statusText(z('Corangamite').short), verdictText(z('Corangamite').short), flagText(z('Corangamite').short)], ['Under to over', 'Does not hold', '-']);
  assert.deepEqual([statusText(z('South West Qld').long), verdictText(z('South West Qld').long)], ['Over to under', 'Holds']);
  assert.deepEqual([statusText(z('SA Arid Lands').short), verdictText(z('SA Arid Lands').short), flagText(z('SA Arid Lands').short)], ['Over to under', 'Flagged', 'Land']);
  assert.deepEqual([statusText(z('Desert Channels').short), verdictText(z('Desert Channels').short), flagText(z('Desert Channels').short)], ['Over to under', 'Does not hold', 'Land']);
  assert.deepEqual([statusText(z('Swan').short), verdictText(z('Swan').short), flagText(z('Swan').short)], ['Over both', '-', 'Land']);
  assert.equal(ratioText(1.4919), '1.49'); assert.equal(ratioText(0.0029), '0.003');
  assert.equal(changeText(34.8), '+35%'); assert.equal(changeText(-8.2), '-8.2%'); assert.equal(changeText(9.96), '+10.0%'); assert.equal(changeText(0), '0.0%'); assert.equal(changeText(1234.5), '+1,235%'); assert.equal(changeText(-100), '-100%'); assert.equal(changeText(-9.94), '-9.9%');
  assert.equal(millions(41503537), '41.5'); assert.equal(signedMillions(-598893), '-0.6'); assert.equal(signedMillions(2456649), '+2.5');
});

test('the sentences about flips carry the counts of the data file', () => {
  const [s, l] = flipSentences(data.national);
  assert.match(s, /^Short term: 8 of the 53 regions changed status \(7 from over to under capacity and 1 from under to over\)\./); assert.match(s, /No change is both free of a flag and robust to the range of 19 choices\./);
  assert.match(s, /3 of the 8 carry the land-definition flag \(Desert Channels, Southern Gulf and SA Arid Lands\)\. 7 do not keep the 2025 status across the range\./); assert.match(s, /On the 13 choices used in the first test, 2 were clean: Mackay Whitsunday and North Tasmania\./);
  assert.match(l, /^Long term: 3 of the 53 regions changed status \(all from over to under capacity\)\. 1 change holds across the range of 19 choices \(South West Qld\)\. 2 of the 3 carry the land-definition flag \(Desert Channels and SA Arid Lands\)\. 2 do not keep the 2025 status across the range\./);
  assert.equal(verdictNote(data.national.choices).length, 4);
});

test('the site opens on the corrected 2025 data, the baseline test names the 2011 release, and only the corrected 2011 data are offered (decisions 158, 161)', () => {
  assert.equal(JSON.parse(read('releases/index.json')).default, '2025-fixed');
  assert.equal(JSON.parse(fs.readFileSync(path.join(here, '../public/data/releases.json'), 'utf8')).default, '2025-fixed');
  assert.match(read('web/test/baseline.test.js'), /public\/data\/2011\/model\.json/);
  const pages = read('web/src/pages.js'), dash = read('web/src/dashboard.js');
  assert.match(pages, /'index\.html#r=2011-fixed-3'/); assert.match(pages, /Explore the 2011 data in the dashboard/);
  for (const src of [pages, dash]) { assert.doesNotMatch(src, /#r=2011['"&]/); assert.doesNotMatch(src, /2011 final model|as it ran on the old site|fillVersions|Open this version/i); }
});

test('the status map categories are the status changes of results/since_2011.csv: eight short-term changes, three long-term', () => {
  const csv = plain('results/since_2011.csv').filter(r => r.region === '1');
  assert.equal(csv.length, 106);
  for (const r of csv) {
    const p = data.zones.find(z => z.zone === +r.zone).presets[r.preset];
    const want = r.status_change || (r.status_2011 === r.status_2025 ? `${r.status_2011} both` : 'mismatch');
    assert.equal(categoryOf(p), want, `${r.name} ${r.preset}`);
    assert.ok(CATEGORIES.some(c => c[0] === want));
  }
  const changes = t => csv.filter(r => r.preset === t && r.status_change).map(r => r.name).sort();
  assert.equal(changes('short').length, 8); assert.equal(changes('long').length, 3);
  assert.equal(data.zones.filter(z => z.region && categoryOf(z.presets.short).includes(' to ')).length, 8);
});

test('page wording: no em dash, no typed numbers on the Since 2011 page, the contact placeholder, the corrections record, the papers line', () => {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = [...walk(path.join(here, '../src')), ...fs.readdirSync(path.join(here, '..')).filter(f => f.endsWith('.html')).map(f => path.join(here, '..', f)), jsonPath, path.join(root, 'results/since_2011.csv')];
  for (const f of files) assert.ok(!fs.readFileSync(f, 'utf8').includes(String.fromCharCode(0x2014)), `${f} has an em dash`);
  const pages = read('web/src/pages.js'), mine = read('web/src/since2011.js');
  const since = pages.slice(pages.indexOf('export function mountChanges'), pages.indexOf('export function mountAbout')) + mine;
  const strings = (since.match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? []).filter(s => !/px|;\s|^'index|^'\.\.|data\/|^'[a-z0-9-]+'$/.test(s));
  for (const s of strings) assert.ok(!/\d/.test(s.replace(/2011|2025|\$\{[^}]*\}|\\u2019/g, '').replace(/(above|below) 1 /g, '')), `a number is typed into the page text: ${s}`);
  assert.ok(!/refresh/i.test(pages.slice(pages.indexOf('export function mountChanges'), pages.indexOf('export function mountAbout'))));
  assert.match(pages, /Contact: \[address to be supplied by the author\]/); assert.ok(!/contact address will be added/.test(pages));
  assert.match(pages, /the corrections record/); assert.match(pages, /ERRATA\.md/); assert.match(pages, /Two journal papers on these results are in preparation\./);
});
