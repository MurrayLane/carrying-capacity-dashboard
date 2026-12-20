// The site after B159: the mock-up is the dashboard, one copy of each module, no Data switch and no 2011 marks on the main screen,
// mockup.html only sends a visitor on, and no page carries an inline script or style.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const web = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, web), 'utf8');
const exists = p => fs.existsSync(new URL(p, web));

test('the mock-up is promoted: one copy of each module, and no mockup entry in the build', () => {
  assert.ok(!exists('src/mockup'), 'src/mockup still exists');
  assert.ok(!exists('mockup.html'), 'the mockup page is still a build entry');
  assert.doesNotMatch(read('vite.config.js'), /mockup/);
  for (const f of ['src/dashboard.js', 'src/ui/charts.js', 'src/ui/picker.js', 'src/ui/locator.js', 'src/ui/statusmap.js', 'src/model/client.js', 'src/model/worker.js', 'src/site.css', 'src/data/zones.json', 'src/data/towns.json']) assert.ok(exists(f), f);
  assert.ok(!exists('src/styles.css'));
});

test('public/mockup.html has no script, sends the visitor to the dashboard, and carries the policy', () => {
  const html = read('public/mockup.html');
  assert.doesNotMatch(html, /<script|style=|<style/i);
  assert.match(html, /http-equiv="refresh" content="0; url=index\.html"/); assert.match(html, /<a href="index\.html">/);
  assert.match(html, /http-equiv="Content-Security-Policy"/);
});

test('the main screen: no Data switch, no 2011 marks or their legend, the default mark stays, no review banner', () => {
  const dash = read('src/dashboard.js');
  assert.doesNotMatch(dash, /y11|2011 level|seg\('Data'|dataSw|switchRelease|mock-banner|Open in the live dashboard/);
  assert.match(dash, /Default for this place/);
  for (const f of ['index', 'methods', 'changes', 'about']) assert.doesNotMatch(read(`${f}.html`), /mock-banner|<style|style=|<script(?![^>]*type="module" src=)/);
});

test('the 2011 note: "2011 data" above the tiles with a link back to today\u2019s data', () => {
  const dash = read('src/dashboard.js');
  assert.match(dash, /'2011 data'/); assert.match(dash, /today\\u2019s data/); assert.match(dash, /DATA_RELEASE\[2025\]/);
});

test('no em dash in any page or source file', () => {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]));
  const files = [...walk(new URL('src/', web)), ...walk(new URL('test/', web)), new URL('public/mockup.html', web), ...['index', 'methods', 'changes', 'about'].map(f => new URL(`${f}.html`, web))];
  for (const f of files) assert.ok(!fs.readFileSync(f, 'utf8').includes(String.fromCharCode(0x2014)), `${f.pathname} has an em dash`);
});

test('Methods (decision 166): the scale pointer names the panel, and one sentence says the dashboard opens on the 2025 data, linking to its sources', () => {
  const pages = read('src/pages.js'); const methods = pages.slice(pages.indexOf('export function mountMethods'), pages.indexOf('export function mountChanges'));
  assert.doesNotMatch(methods, /under Scale/);
  assert.match(methods, /The dashboard shows both figures under Explore further, The scale effect\./);
  assert.match(read('src/dashboard.js'), /det\('The scale effect'/);
  assert.match(methods, /'The dashboard opens on the 2025 data, whose sources are listed in the ', h\('a', \{ href: SOURCES_2025 \}, 'sources register'\)/);
  assert.match(pages, /export const SOURCES_2025 = `\$\{REPO\}\/blob\/main\/qa\/sources_register\.csv`;/);
  assert.match(read('src/layout.js'), /export const REPO = 'https:\/\/github\.com\/MurrayLane\/carrying-capacity-dashboard';/);
  assert.ok(fs.existsSync(new URL('../qa/sources_register.csv', web)), 'the linked file is in the repository');
});

test('the Since 2011 map: under is lighter than over by at least 0.2 in relative luminance in both themes, blue for under and red for over', () => {
  const css = read('src/site.css');
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const Y = hex => { const [r, g, b] = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const pairs = [...css.matchAll(/--st-under: (#[0-9a-f]{6}); --st-over: (#[0-9a-f]{6});/g)].map(m => [m[1], m[2]]);
  assert.equal(pairs.length, 3, 'light, dark by preference, dark by choice');
  for (const [under, over] of pairs) {
    assert.ok(Y(under) - Y(over) >= 0.2, `${under} against ${over}: ${(Y(under) - Y(over)).toFixed(3)}`);
    const [ur, , ub] = [1, 3, 5].map(i => parseInt(under.slice(i, i + 2), 16)), [or, , ob] = [1, 3, 5].map(i => parseInt(over.slice(i, i + 2), 16));
    assert.ok(ub > ur && or > ob, `${under} must be blue and ${over} red`);
  }
});

test('phone: the scenario and diet rows wrap instead of scrolling sideways', () => {
  const css = read('src/site.css'); const phone = css.slice(css.indexOf('@media (max-width: 760px)'), css.indexOf('@media (max-width: 420px)'));
  assert.match(phone, /\.scen-row \{ flex-wrap: wrap;/);
  assert.doesNotMatch(phone, /\.scen-row \{[^}]*(nowrap|overflow-x)/);
});
