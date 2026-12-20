import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeState, encodeState, DEFAULT_STATE } from '../src/state.js';

test('an empty hash decodes to the default state, with no typed population', () => {
  const st = decodeState('', [1, 2, 3]);
  assert.equal(st.population, null);
  assert.equal(st.zone, 1);
  assert.deepEqual(st.land, {});
});

test('a typed population round-trips, including zero', () => {
  assert.equal(decodeState('#z=2&pop=1500', [1, 2]).population, 1500);
  assert.equal(decodeState('#z=2&pop=0', [1, 2]).population, 0);
  assert.equal(decodeState(`#${encodeState({ ...DEFAULT_STATE, population: 42 })}`, [1]).population, 42);
});

test('unknown zones fall back to Australia', () => {
  assert.equal(decodeState('#z=999', [1, 2]).zone, 1);
});

// ---- B161: the site shows the 2025 data only (decision 167); every old link opens 2025-fixed with its place and settings ----
import * as stateModule from '../src/state.js';
import { pageRelease, inputsFor, SITE_RELEASE, DATA_RELEASE } from '../src/state.js';
import fs from 'node:fs';

test('the site has one release, 2025-fixed, and no data label (decision 171: nothing implies other data sets)', () => {
  assert.equal(SITE_RELEASE, '2025-fixed');
  assert.deepEqual(Object.values(DATA_RELEASE), ['2025-fixed']);
  assert.ok(!('DATA_LABEL' in stateModule), 'a data label is exported again');
});

test('a link\u2019s activity level is a whole level, as the model reads only 1, 2 or 3 (B164)', () => {
  assert.equal(decodeState('#z=1&o=activity:2.4', [1]).overrides.activity, 2);
  assert.equal(decodeState('#z=1&o=activity:2.5', [1]).overrides.activity, 3);
  assert.equal(decodeState('#z=1&o=activity:9', [1]).overrides.activity, 3);
});

test('an empty address and a link with no r open 2025-fixed as they are', () => {
  assert.deepEqual(pageRelease(''), { release: '2025-fixed', rewrite: false });
  assert.deepEqual(pageRelease('#'), { release: '2025-fixed', rewrite: false });
  assert.deepEqual(pageRelease('#z=29&p=short'), { release: '2025-fixed', rewrite: false });
});

test('a link with any r opens 2025-fixed and the address is rewritten without it', () => {
  for (const r of ['2011', '2011-fixed-3', '2011-thesis', '2011-corrected', '2011-fixed', '2011-improved-3', '2025-mirror', '2025-improved', '2025-store-2', '2025-land', 'unknown', '2031'])
    assert.deepEqual(pageRelease(`#r=${r}&z=1`), { release: '2025-fixed', rewrite: true }, r);
  assert.deepEqual(pageRelease('#z=36&p=short'), { release: '2025-fixed', rewrite: false });    // a link made before releases existed
  assert.deepEqual(pageRelease('#r='), { release: '2025-fixed', rewrite: true });
});

test('a generated link carries no r, and an old link with any r is rewritten without it', () => {
  assert.equal(encodeState({ ...DEFAULT_STATE, release: '2025-fixed' }), 'z=1&p=short');
  assert.doesNotMatch(encodeState({ ...DEFAULT_STATE, release: '2025-fixed', zone: 15, overrides: { food: 1.5 } }), /(^|&)r=|fixed/);
  assert.equal(pageRelease('#r=2025-fixed&z=29').rewrite, true);
  assert.equal(pageRelease('#z=29&p=short').rewrite, false);
});

test('old links keep their place and settings on the 2025 data, and the rewritten address has no r', () => {
  const ids = Object.keys(JSON.parse(fs.readFileSync(new URL('../public/data/2025-fixed/regions.json', import.meta.url), 'utf8')).regions).map(Number);
  const cases = [
    ['#r=2011-corrected&z=15&p=long&o=food:1.5,meategg:0.05&l=cropping:12000&pop=5400000', [15, 'long', { food: 1.5, meategg: 0.05 }, { cropping: 12000 }, 5400000]],
    ['#r=2011&z=36&p=short&o=losses:0.06', [36, 'short', { losses: 0.06 }, {}, null]],
    ['#r=2011-fixed-3&z=29', [29, 'short', {}, {}, null]],
    ['#r=2011-thesis&z=3&p=long', [3, 'long', {}, {}, null]],
    ['#r=2025-mirror&z=29&p=short&o=resilience:10,activity:2', [29, 'short', { resilience: 10, activity: 2 }, {}, null]],
    ['#r=2025-improved&z=1&p=short', [1, 'short', {}, {}, null]],
    ['#r=unknown&z=41', [41, 'short', {}, {}, null]],
    ['#z=36&p=short&o=losses:0.06', [36, 'short', { losses: 0.06 }, {}, null]],
  ];
  for (const [hash, want] of cases) {
    const { release } = pageRelease(hash); const st = decodeState(hash, ids, release);
    assert.deepEqual([st.zone, st.preset, st.overrides, st.land, st.population], want, hash);
    assert.match(encodeState(st), /^z=\d+&p=(short|long)/, hash); assert.doesNotMatch(encodeState(st), /(^|&)r=|fixed/, hash);
    assert.equal(decodeState(`#${encodeState(st)}`, ids, release).zone, want[0]);
  }
  const reg = { land: { cropping: 1 }, presets: { short: { food: 1, activity: 1 } }, population: 7 };
  assert.equal(inputsFor(reg, decodeState(cases[4][0], ids, '2025-fixed'), true).activity, 2);
});
