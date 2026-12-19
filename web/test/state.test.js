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

import { releaseFromHash, LEGACY_RELEASE } from '../src/state.js';
const manifest = { default: '2011-corrected', releases: [{ id: '2011-corrected' }, { id: '2011' }, { id: '2011-thesis' }] };

test('a link carries its release; links made before releases existed mean 2011; an empty hash gets the default', () => {
  assert.equal(releaseFromHash('#r=2011-thesis&z=3', manifest), '2011-thesis');
  assert.equal(releaseFromHash('#z=36&p=short', manifest), LEGACY_RELEASE);
  assert.equal(releaseFromHash('', manifest), '2011-corrected');
  assert.throws(() => releaseFromHash('#r=2031&z=3', manifest), /does not have/);
});

test('the release is written into every link and survives a round trip', () => {
  const st = decodeState('#r=2011-thesis&z=15&p=long', [1, 15], '2011-thesis');
  assert.equal(st.release, '2011-thesis');
  assert.match(encodeState(st), /^r=2011-thesis&z=15&p=long/);
  assert.equal(decodeState(`#${encodeState(st)}`, [1, 15], '2011-thesis').zone, 15);
});

// ---- B159: the dashboard offers the corrected releases only (decision 158) and opens on the 2025 data (decision 161) ----
import { pageRelease, correctedRelease, inputsFor } from '../src/state.js';
import fs from 'node:fs';
const site = JSON.parse(fs.readFileSync(new URL('../public/data/releases.json', import.meta.url), 'utf8'));

test('an empty address opens the 2025 data; a link to the corrected 2011 release keeps it', () => {
  assert.deepEqual(pageRelease('', site), { release: '2025-fixed', rewrite: false });
  assert.deepEqual(pageRelease('#r=2011-fixed-3', site), { release: '2011-fixed-3', rewrite: false });
  assert.deepEqual(pageRelease('#r=2025-fixed&z=29&p=short', site), { release: '2025-fixed', rewrite: false });
});

test('any other release opens the corrected release of its data year, and the address is rewritten', () => {
  for (const r of ['2011', '2011-corrected', '2011-thesis', '2011-improved-3', '2011-fixed']) assert.deepEqual(pageRelease(`#r=${r}`, site), { release: '2011-fixed-3', rewrite: true }, r);
  for (const r of ['2025-mirror', '2025-improved', '2025-store-2', '2025-land']) assert.deepEqual(pageRelease(`#r=${r}&z=1`, site), { release: '2025-fixed', rewrite: true }, r);
  assert.equal(pageRelease('#r=2031&z=3', site).release, '2025-fixed');                      // a release this site does not have
  for (const r of site.releases) assert.ok(['2011-fixed-3', '2025-fixed'].includes(correctedRelease(r.id)));
});

test('three links from the previous dashboard open the right place and settings', () => {
  const ids = Object.keys(JSON.parse(fs.readFileSync(new URL('../public/data/2025-fixed/regions.json', import.meta.url), 'utf8')).regions).map(Number);
  // 1. a full link: version, place, long-term preset, two changed settings, typed land and population
  const a = '#r=2011-corrected&z=15&p=long&o=food:1.5,meategg:0.05&l=cropping:12000&pop=5400000';
  assert.deepEqual(pageRelease(a, site), { release: '2011-fixed-3', rewrite: true });
  const sa = decodeState(a, ids, '2011-fixed-3');
  assert.deepEqual([sa.zone, sa.preset, sa.overrides, sa.land, sa.population], [15, 'long', { food: 1.5, meategg: 0.05 }, { cropping: 12000 }, 5400000]);
  assert.match(decodeURIComponent(encodeState(sa)), /^r=2011-fixed-3&z=15&p=long&o=food:1\.5,meategg:0\.05&l=cropping:12000&pop=5400000$/);
  // 2. a link made before releases existed: no r, so the 2011 data
  const b = '#z=36&p=short&o=losses:0.06';
  assert.deepEqual(pageRelease(b, site), { release: '2011-fixed-3', rewrite: true });
  const sb = decodeState(b, ids, '2011-fixed-3'); assert.deepEqual([sb.zone, sb.preset, sb.overrides], [36, 'short', { losses: 0.06 }]);
  // 3. a 2025 as-published link: the corrected 2025 release, same place and settings
  const c = '#r=2025-mirror&z=29&p=short&o=resilience:10,activity:2';
  assert.deepEqual(pageRelease(c, site), { release: '2025-fixed', rewrite: true });
  const sc = decodeState(c, ids, '2025-fixed'); assert.deepEqual([sc.zone, sc.preset, sc.overrides], [29, 'short', { resilience: 10, activity: 2 }]);
  const reg = { land: { cropping: 1 }, presets: { short: { food: 1, activity: 1 } }, population: 7 };
  assert.equal(inputsFor(reg, sc, true).activity, 2);
});
