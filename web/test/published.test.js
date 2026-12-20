// The published site carries only the releases the interface reaches (decision 166, item 6): 2011-fixed-3 and 2025-fixed, plus the shared files.
// public/data keeps every release for the local tests; the build prunes dist/data and then checks it (scripts/published-data.mjs).
// Old links still open the corrected release of their data year when the other releases are absent from the manifest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLISHED_RELEASES, SHARED_FILES, pruneData, checkData } from '../scripts/published-data.mjs';
import { DATA_RELEASE, pageRelease } from '../src/state.js';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(web, 'public', 'data');

/** A stand-in for dist/data: every release folder of public/data with small stub files, and the real releases.json. */
function fakeDist() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'published-data-'));
  for (const e of fs.readdirSync(pub, { withFileTypes: true })) {
    if (e.isDirectory()) { fs.mkdirSync(path.join(dir, e.name)); for (const f of ['model.json', 'regions.json']) fs.writeFileSync(path.join(dir, e.name, f), '{}'); }
    else fs.copyFileSync(path.join(pub, e.name), path.join(dir, e.name));
  }
  return dir;
}

test('the published releases are the ones the interface reaches, and public/data still holds the others for the tests', () => {
  assert.deepEqual(PUBLISHED_RELEASES, ['2011-fixed-3', '2025-fixed']);
  assert.deepEqual(PUBLISHED_RELEASES, Object.values(DATA_RELEASE).sort());
  assert.deepEqual(SHARED_FILES, ['releases.json', 'since_2011.json']);
  for (const id of ['2011', '2011-thesis', '2025-mirror', ...PUBLISHED_RELEASES]) assert.ok(fs.existsSync(path.join(pub, id, 'model.json')), `public/data/${id}`);
});

test('pruning keeps only the two releases and the shared files, and the check passes; any other release folder fails the check', () => {
  const dir = fakeDist();
  try {
    assert.ok(checkData(dir).some(p => /release folder 2011 is published/.test(p)), 'the check must fail on an unpruned folder');
    const { removed, kept } = pruneData(dir);
    assert.deepEqual(kept.sort(), PUBLISHED_RELEASES); assert.ok(removed.includes('2011') && removed.includes('2025-mirror') && removed.includes('2011-thesis'));
    assert.deepEqual(fs.readdirSync(dir).sort(), [...PUBLISHED_RELEASES, ...SHARED_FILES].sort());
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
    assert.equal(m.default, '2025-fixed'); assert.deepEqual(m.releases.map(r => r.id).sort(), PUBLISHED_RELEASES);
    assert.deepEqual(checkData(dir), []);
    for (const stray of ['2011', '2025-improved']) {
      fs.mkdirSync(path.join(dir, stray));
      assert.deepEqual(checkData(dir), [`release folder ${stray} is published, but the interface reaches only 2011-fixed-3 and 2025-fixed`]);
      fs.rmSync(path.join(dir, stray), { recursive: true });
    }
    fs.rmSync(path.join(dir, '2025-fixed', 'regions.json'));
    assert.deepEqual(checkData(dir), ['2025-fixed/regions.json is missing']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('old links rewrite to the corrected release of their data year with only the published releases in the manifest', () => {
  const dir = fakeDist();
  try {
    pruneData(dir); const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
    const cases = [
      ['', '2025-fixed', false], ['#r=2025-fixed&z=1&p=short', '2025-fixed', false], ['#r=2011-fixed-3&z=1&p=short', '2011-fixed-3', false],
      ['#r=2011&z=1&p=short', '2011-fixed-3', true], ['#r=2011-thesis', '2011-fixed-3', true], ['#r=2011-corrected&z=15&p=long', '2011-fixed-3', true],
      ['#r=2011-improved-3', '2011-fixed-3', true], ['#z=36&p=short&o=losses:0.06', '2011-fixed-3', true],
      ['#r=2025-mirror&z=1&p=short', '2025-fixed', true], ['#r=2025-improved', '2025-fixed', true], ['#r=2025-store-2', '2025-fixed', true], ['#r=nonsense', '2025-fixed', true],
    ];
    for (const [hash, release, rewrite] of cases) assert.deepEqual(pageRelease(hash, manifest), { release, rewrite }, hash);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the build prunes dist/data and checks it, and the Pages workflow deploys that build', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(web, 'package.json'), 'utf8'));
  assert.match(pkg.scripts.build, /vite build && node scripts\/published-data\.mjs --check$/);
  assert.match(fs.readFileSync(path.join(web, 'vite.config.js'), 'utf8'), /pruneData\(path\.join\(outDir, 'data'\)\)/);
  const wf = fs.readFileSync(path.join(web, '..', '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.match(wf, /run: npm run build/); assert.match(wf, /path: web\/dist/);
});
