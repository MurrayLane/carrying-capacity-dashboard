// The published site carries only the release the interface reaches (decision 166, item 6; decision 167): 2025-fixed, and no list of
// releases (B164, decision 171: the dashboard loads 2025-fixed directly, so releases.json is not published and regions.json has no label).
// public/data keeps every release for the local tests; the build prunes dist/data and then checks it (scripts/published-data.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLISHED_RELEASES, SHARED_FILES, pruneData, checkData, checkWording, visitorFiles } from '../scripts/published-data.mjs';
import { DATA_RELEASE, pageRelease } from '../src/state.js';

const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(web, 'public', 'data');

/** A stand-in for dist/data: every release folder of public/data with small stub files (regions.json with a label), and the real releases.json. */
function fakeDist() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'published-data-'));
  for (const e of fs.readdirSync(pub, { withFileTypes: true })) {
    if (e.isDirectory()) { fs.mkdirSync(path.join(dir, e.name)); fs.writeFileSync(path.join(dir, e.name, 'model.json'), '{}'); fs.writeFileSync(path.join(dir, e.name, 'regions.json'), '{"label":"2025 data","layer":"x","source":{},"regions":{}}'); }
    else fs.copyFileSync(path.join(pub, e.name), path.join(dir, e.name));
  }
  return dir;
}

test('the published release is the one the interface reaches, and public/data still holds the others for the tests', () => {
  assert.deepEqual(PUBLISHED_RELEASES, ['2025-fixed']);
  assert.deepEqual(PUBLISHED_RELEASES, Object.values(DATA_RELEASE).sort());
  assert.deepEqual(SHARED_FILES, []);
  for (const id of ['2011', '2011-fixed-3', '2011-thesis', '2025-mirror', ...PUBLISHED_RELEASES]) assert.ok(fs.existsSync(path.join(pub, id, 'model.json')), `public/data/${id}`);
  assert.ok(fs.existsSync(path.join(pub, 'since_2011.json')), 'build:data still writes since_2011.json for the library test');
});

test('pruning keeps only 2025-fixed, with no label in regions.json, and the check passes; any other release folder or file (releases.json too) fails the check', () => {
  const dir = fakeDist();
  try {
    assert.ok(checkData(dir).some(p => /release folder 2011 is published/.test(p)), 'the check must fail on an unpruned folder');
    const { removed, kept } = pruneData(dir);
    assert.deepEqual(kept.sort(), PUBLISHED_RELEASES); for (const x of ['2011', '2011-fixed-3', '2025-mirror', '2011-thesis', 'since_2011.json', 'releases.json']) assert.ok(removed.includes(x), x);
    assert.deepEqual(fs.readdirSync(dir).sort(), [...PUBLISHED_RELEASES, ...SHARED_FILES].sort());
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(dir, '2025-fixed', 'regions.json'), 'utf8'))), ['regions']);   // no label, layer or source list
    assert.deepEqual(checkData(dir), []);
    for (const stray of ['2011', '2011-fixed-3', '2025-improved']) {
      fs.mkdirSync(path.join(dir, stray));
      assert.deepEqual(checkData(dir), [`release folder ${stray} is published, but the interface reaches only 2025-fixed`]);
      fs.rmSync(path.join(dir, stray), { recursive: true });
    }
    for (const f of ['since_2011.json', 'releases.json']) {
      fs.writeFileSync(path.join(dir, f), '{}');
      assert.deepEqual(checkData(dir), [`file ${f} is not one the pages load`]);
      fs.rmSync(path.join(dir, f));
    }
    fs.rmSync(path.join(dir, '2025-fixed', 'regions.json'));
    assert.deepEqual(checkData(dir), ['2025-fixed/regions.json is missing']);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('every old link opens 2025-fixed, with no list of releases to consult', () => {
  const cases = [
    ['', false], ['#z=1&p=short', false], ['#r=2025-fixed&z=1&p=short', true], ['#r=2011-fixed-3&z=1&p=short', true],
    ['#r=2011&z=1&p=short', true], ['#r=2011-thesis', true], ['#r=2011-corrected&z=15&p=long', true],
    ['#r=2011-improved-3', true], ['#z=36&p=short&o=losses:0.06', false],
    ['#r=2025-mirror&z=1&p=short', true], ['#r=2025-improved', true], ['#r=2025-store-2', true], ['#r=unknown', true], ['#r=nonsense', true],
  ];
  for (const [hash, rewrite] of cases) assert.deepEqual(pageRelease(hash), { release: '2025-fixed', rewrite }, hash);
  const dash = fs.readFileSync(path.join(web, 'src', 'dashboard.js'), 'utf8');
  assert.doesNotMatch(dash, /releases\.json|loadRelease|manifest|DATA_LABEL|version-label/, 'the dashboard can load or label another release again');
  assert.match(dash, /data\/\$\{SITE_RELEASE\}\/regions\.json/);
});

test('the build prunes dist/data and checks it, and the Pages workflow deploys that build', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(web, 'package.json'), 'utf8'));
  assert.match(pkg.scripts.build, /vite build && node scripts\/published-data\.mjs --check$/);
  assert.match(fs.readFileSync(path.join(web, 'vite.config.js'), 'utf8'), /pruneData\(path\.join\(outDir, 'data'\)\)/);
  const wf = fs.readFileSync(path.join(web, '..', '.github', 'workflows', 'pages.yml'), 'utf8');
  assert.match(wf, /run: npm run build/); assert.match(wf, /path: web\/dist/);
});

// ---- decision 168: no error or correction wording in what a visitor is served ----
test('the wording check catches errors, corrections, errata, a "fixed" release, and data set or version wording in pages, scripts and shared JSON, and ignores code and model data', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wording-'));
  try {
    const put = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
    put('index.html', '<p>Hello</p>'); put('assets/main-x.js', 'console.error(e);w.addEventListener("error",f);fetch("data/2025-fixed/model.json");x.toFixed(1);fetch(`${b}data/${release}/model.json`);h("p",{},"Today")');
    put('data/2025-fixed/regions.json', '{"note":"errors corrected"}'); put('assets/worker-x.js', 'throw Error("Internal Error")');
    const clean = checkWording(dir);
    put('assets/zones-x.json', '{"note":"borders follow the older lines"}'); put('data/2025-fixed/model.json', '{"c":"Muth 2011"}');
    assert.deepEqual(checkWording(dir).hits, [], 'model data files may carry 2011 in a citation; the pages here do not');
    assert.deepEqual(clean.hits, []); assert.equal(clean.library.length, 1, 'the bundled library is reported, not failed');
    assert.ok(!visitorFiles(dir).some(f => f.endsWith('regions.json')), 'model data files are not scanned');
    for (const [f, t] of [['about.html', '<p>See the corrections record.</p>'], ['methods.html', '<a href="x/ERRATA.md">record</a>'], ['assets/pages-y.js', 'h("p",{},"Corrected method: 2025 data")'],
      ['assets/main-y.js', "h('b',{},'Errata')"], ['assets/main-z.js', 'h("p",{},"the errors found")'], ['assets/main-w.js', 'h("p",{},"the fixed method")'], ['data/stray.json', '{"label":"Corrected method"}'],
      ['index.html', '<p>Since 2011 the figure rose.</p>'], ['about.html', '<p>The mirror release.</p>'], ['assets/main-v.js', 'h("p",{},"the published version")'], ['assets/main-u.js', 'h("p",{},"Since 2011")'], ['methods.html', '<p>Kept from the original model.</p>'], ['assets/main-t.js', 'h("p",{},"the Original Model’s default")'],
      // decision 171 (B164): wording that assumes or implies other data sets or versions
      ['assets/main-s.js', 'h("span",{},"2025 data")'], ['methods.html', '<p>The dashboard uses the 2025 data.</p>'], ['assets/main-r.js', 'h("p",{},"this release")'], ['about.html', '<p>This version was rebuilt.</p>'], ['data/x.json', '{"label":"Latest release"}']]) {
      const before = fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : null;
      put(f, t); assert.equal(checkWording(dir).hits.length, 1, `${f}: ${t}`);
      if (before == null) fs.rmSync(path.join(dir, f)); else put(f, before);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('the built site (when a build exists) has no error or correction wording outside the bundled formula library', { skip: !fs.existsSync(path.join(web, 'dist', 'index.html')) }, () => {
  assert.deepEqual(checkWording(path.join(web, 'dist')).hits, []);
});

test('the sources a visitor is served have no error or correction wording: page code, help text, pages', () => {
  const lits = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? [];
  const words = /\berrata\b|ERRATA\.md|\bcorrect(?:ed|ion|ions|ly|s)?\b|\berrors?\b|(?<!2025-)\bfixed\b|(?<![\d.])2011(?!\d)|\bmirror\b|\bpublished version\b|\b2025 data\b|\bthis version\b|\boriginal (?:estimate|data|dashboard)s?\b/i;
  for (const f of ['dashboard.js', 'pages.js', 'layout.js', 'scenarios.js', 'params.js', 'state.js', 'ui/charts.js', 'ui/picker.js', 'ui/locator.js', 'entry-dashboard.js'])
    for (const s of lits(fs.readFileSync(path.join(web, 'src', f), 'utf8'))) if (s !== "'error'") assert.doesNotMatch(s, words, `src/${f}: ${s}`);
  assert.doesNotMatch(fs.readFileSync(path.join(web, 'src', 'data', 'help.json'), 'utf8'), words);
  for (const f of ['index.html', 'methods.html', 'public/about.html', 'public/changes.html', 'public/mockup.html']) assert.doesNotMatch(fs.readFileSync(path.join(web, f), 'utf8'), words, f);
});
