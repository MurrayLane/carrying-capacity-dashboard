// Town and postcode search (decision 172 item 2; brief B166): src/ui/search.js over the places the dashboard lists and src/data/places.json.
// The places are built here as dashboard.js builds them (placeItems); the state names and abbreviations are checked against dashboard.js.
// The browser checks (typing and choosing at 1280 mouse and 390 touch) are in qa/reports/B166_town_search_and_links.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { search, preparePlaces, MAX_TOWNS } from '../src/ui/search.js';

const web = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, web), 'utf8');
const json = p => JSON.parse(read(p));

const STATE_NAMES = { 2: 'New South Wales and ACT', 15: 'Victoria', 26: 'Queensland', 40: 'South Australia', 49: 'Western Australia', 56: 'Tasmania', 60: 'Northern Territory' };
const STATE_ABBR = { 2: ['NSW', 'ACT'], 15: ['Vic'], 26: ['Qld'], 40: ['SA'], 49: ['WA'], 56: ['Tas'], 60: ['NT'] };
const REGION_NAMES = { 'Border Rvs Maranoa-Balonne': 'Border Rivers Maranoa-Balonne' };
const regions = json('public/data/2025-fixed/regions.json').regions;
const towns = json('src/data/towns.json').towns;
const nameOf = id => (regions[id].kind === 'state' ? STATE_NAMES[id] || regions[id].name : REGION_NAMES[regions[id].name] || regions[id].name);
const townsOf = id => (towns[String(id)] || []).filter(t => t !== nameOf(id));
const items = [{ id: 1, label: 'Australia', kind: 'nation', towns: [], group: '' }];
for (const s of regions[1].children) items.push({ id: s, label: nameOf(s), kind: 'state', towns: regions[s].children.length ? [] : townsOf(s), group: '', abbr: STATE_ABBR[s] });
for (const s of regions[1].children) for (const c of regions[s].children) items.push({ id: c, label: nameOf(c), kind: 'region', towns: townsOf(c), group: nameOf(s) });
const ids = new Set(items.map(it => it.id));
const placesRaw = json('src/data/places.json');
const places = preparePlaces(placesRaw, z => ids.has(z));
const opens = it => it.zone ?? it.id;
const first = q => search(items, places, q).shown[0];

test('dashboard.js lists the same state names and abbreviations as this test', () => {
  const src = read('src/dashboard.js');
  assert.ok(src.includes(`const STATE_ABBR = { 2: ['NSW', 'ACT'], 15: ['Vic'], 26: ['Qld'], 40: ['SA'], 49: ['WA'], 56: ['Tas'], 60: ['NT'] };`));
  assert.ok(src.includes(`const STATE_NAMES = { 2: 'New South Wales and ACT', 15: 'Victoria', 26: 'Queensland', 40: 'South Australia', 49: 'Western Australia', 56: 'Tasmania', 60: 'Northern Territory' };`));
  assert.match(src, /import placesUrl from '\.\/data\/places\.json\?url';/, 'places.json is fetched, not bundled into the first script');
  assert.doesNotMatch(src, /import \w+ from '\.\/data\/places\.json';/);
});

test('the spot checks of B165 open their region, typed as a town or a postcode', () => {
  const want = {
    'Alice Springs': 60, Newcastle: 6, 'Gold Coast': 36, 'Tweed Heads': 12, 'Sunshine Coast': 36, Broome: 52, Bathurst: 4, Lismore: 12, 'Port Macquarie': 12, Karratha: 52,
    '0870': 60, '2300': 6, '4217': 36, '6725': 52, '2795': 4, '3000': 23, '6000': 55, '5000': 41, '7000': 59, '2600': 10, '4870': 39, '2480': 12, '3550': 21, '6430': 52,
  };
  for (const [q, zone] of Object.entries(want)) {
    const it = first(q); assert.ok(it, q);
    assert.equal(opens(it), zone, `${q} opens ${it.label}`);
    if (/^\d{4}$/.test(q)) assert.equal(it.label, `Postcode ${q}`);
    else assert.ok(it.kind !== 'town' || it.label.startsWith(`${q}, `), `${q}: ${it.label}`);
  }
  // lower case, no accents needed, part of a name
  assert.equal(opens(first('alice')), 60); assert.equal(opens(first('ALICE SPRINGS')), 60); assert.equal(opens(first('karra')), 52);
  // a Northern Territory postcode typed as 3 digits
  assert.equal(first('870').label, 'Postcode 0870'); assert.equal(opens(first('870')), 60);
});

test('a state abbreviation finds the state first; places rank before towns', () => {
  const want = { NSW: 2, ACT: 2, Vic: 15, Qld: 26, WA: 49, SA: 40, Tas: 56, NT: 60, nsw: 2, wa: 49, qld: 26 };
  for (const [q, id] of Object.entries(want)) { const it = first(q); assert.equal(it.kind, 'state', q); assert.equal(it.id, id, `${q} gives ${it.label}`); }
  for (const q of ['port', 'wa', 'hunter', 'south', 'new']) {
    const kinds = search(items, places, q).shown.map(it => it.kind);
    const firstTown = kinds.indexOf('town'); if (firstTown >= 0) assert.ok(!kinds.slice(firstTown).some(k => k !== 'town'), `${q}: a place after a town`);
  }
  // a town already shown as its region's main town is not listed twice (Perth is the main town of Swan)
  const perth = search(items, places, 'Perth').shown; assert.equal(perth[0].id, 55); assert.ok(!perth.some(it => it.kind === 'town' && it.zone === 55 && it.label === 'Perth, WA'));
  assert.ok(search(items, places, 'a').shown.filter(it => it.kind === 'town').length <= MAX_TOWNS);
});

test('town display names: the parts of a town split by a state border have their own names, and each town shows its state', () => {
  const labels = places.towns.map(t => t.label);
  for (const l of labels) { assert.match(l, /, (NSW|Vic|Qld|SA|WA|Tas|NT|ACT)$/, l); assert.doesNotMatch(l, /Part\)|\((NSW|Vic\.|Qld|SA|WA|Tas\.|NT|ACT)\)/, l); }
  for (const l of ['Gold Coast, Qld', 'Tweed Heads, NSW', 'Albury, NSW', 'Wodonga, Vic', 'Canberra, ACT', 'Queanbeyan, NSW', 'Echuca, Vic', 'Moama, NSW', 'Mildura, Vic', 'Yarrawonga, Vic', 'Corowa, NSW', 'Maryborough, Qld', 'Maryborough, Vic'])
    assert.ok(labels.includes(l), l);
  assert.equal(new Set(labels).size, labels.length, 'two towns share a name and state');
  assert.equal(search(items, places, 'Maryborough').shown.filter(it => it.kind === 'town').length, 2);
  assert.equal(opens(first('maryborough vic')), 21); assert.equal(opens(first('Maryborough, Qld')), 29);
});

test('postcodes: every one opens a listed region; one not in the list, or too few digits, says so', () => {
  for (const [pc, z] of Object.entries(placesRaw.postcodes)) { assert.match(pc, /^\d{4}$/); assert.ok(ids.has(z), pc); }
  assert.equal(search(items, places, '9999').note, "Postcode 9999 is not in the list. Try the town's name.");
  assert.equal(search(items, places, '23').note, 'Type all 4 digits of the postcode.');
  assert.equal(search(items, places, '23000').note, 'A postcode has 4 digits.');
  assert.equal(search(items, null, 'Broome').note, 'Loading towns and postcodes.');
  assert.equal(search(items, places, 'zzzz').note, 'No place matches. Try a region, a state, a town or a postcode.');
});

test('places.json stays small, and the field and hint say a postcode works', () => {
  assert.ok(fs.statSync(new URL('src/data/places.json', web)).size < 120_000);
  const picker = read('src/ui/picker.js');
  assert.match(picker, /'Type to search: a region, a state, a town or a postcode\.'/);
  assert.match(picker, /placeholder: 'Region, state, town or postcode'/);
});

test('the build wording check reads the note and town names of places.json, not the postcodes (2011 is a Sydney postcode)', async () => {
  const { checkWording } = await import('../scripts/published-data.mjs');
  const os = await import('node:os'); const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'places-'));
  try {
    fs.mkdirSync(path.join(dir, 'assets'));
    const put = d => fs.writeFileSync(path.join(dir, 'assets', 'places-x.json'), JSON.stringify(d));
    assert.ok('2011' in placesRaw.postcodes);
    put(placesRaw); assert.deepEqual(checkWording(dir).hits, []);
    put({ ...placesRaw, note: 'Towns as in 2011.' }); assert.equal(checkWording(dir).hits.length, 1);
    put({ ...placesRaw, towns: [['Old release town', 6, 5000, 'NSW']] }); assert.equal(checkWording(dir).hits.length, 1);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
