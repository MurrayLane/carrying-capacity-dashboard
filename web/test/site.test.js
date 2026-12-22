// The site after B159 and B161: the mock-up is the dashboard, one copy of each module, no Data switch and no 2011 marks on the main screen,
// mockup.html and changes.html only send a visitor on, no page carries an inline script or style, and the site shows the 2025 data only
// (decision 167): no Since 2011 page, link, panel or note, and help text, and Methods describe the 2025 data.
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
  for (const f of ['src/dashboard.js', 'src/ui/charts.js', 'src/ui/picker.js', 'src/ui/locator.js', 'src/model/client.js', 'src/model/worker.js', 'src/site.css', 'src/data/zones.json', 'src/data/towns.json']) assert.ok(exists(f), f);
  assert.ok(!exists('src/styles.css'));
});

test('public/mockup.html and public/changes.html have no script, send the visitor to the dashboard, and carry the policy', () => {
  for (const f of ['public/mockup.html', 'public/changes.html']) {
    const html = read(f);
    assert.doesNotMatch(html, /<script|style=|<style/i, f);
    assert.match(html, /http-equiv="refresh" content="0; url=index\.html"/, f); assert.match(html, /<a href="index\.html">/, f);
    assert.match(html, /http-equiv="Content-Security-Policy"/, f);
    assert.doesNotMatch(html, />[^<]*2011[^<]*</, `${f} shows 2011`);
  }
});

test('the Since 2011 page is gone: no build entry, no page code, no menu link', () => {
  assert.ok(!exists('changes.html'), 'changes.html is still a build entry');
  assert.doesNotMatch(read('vite.config.js'), /changes: 'changes\.html'/);
  for (const f of ['src/entry-changes.js', 'src/since2011.js', 'src/ui/statusmap.js']) assert.ok(!exists(f), f);
  assert.doesNotMatch(read('src/pages.js'), /mountChanges|fillSince|since_2011|statusmap|since2011/);
  assert.doesNotMatch(read('src/layout.js'), /changes\.html|Since 2011/);
  assert.doesNotMatch(read('src/site.css'), /smap|--st-under/);
});

test('the main screen: no Data switch, no 2011 marks or their legend, the default mark stays, no review banner', () => {
  const dash = read('src/dashboard.js');
  assert.doesNotMatch(dash, /y11|2011 level|seg\('Data'|dataSw|switchRelease|mock-banner|Open in the live dashboard/);
  assert.match(dash, /Default for this place/);
  for (const f of ['index', 'methods']) assert.doesNotMatch(read(`${f}.html`), /mock-banner|<style|style=|<script(?![^>]*type="module" src=)/);
});

test('the dashboard: no 2011 data note, no link back to today\u2019s data, no Compare with 2011 panel, no 2011 text in the CSV header', () => {
  const dash = read('src/dashboard.js');
  assert.doesNotMatch(dash, /'2011 data'|today\\u2019s data|today-link|data-note|dataNote|Compare with 2011|explore-2011|changes\.html|Open Since 2011/);
  assert.doesNotMatch(dash, /startsWith\('2011'\)|2006 to 2010/);
  // decision 171 (B164): no data label in the CSV header; it points to Methods, Data used for the sources and years
  assert.doesNotMatch(dash, /# Data:|# Version|release\.label|DATA_LABEL/);
  assert.match(dash, /# Sources and years of each input: Methods, Data used \(\$\{methods\}\)/); assert.match(dash, /methods\.html#data-used/);
  assert.match(dash, /\['defaults', st\.preset === 'long' \? 'Long term' : 'Today', ''\]/); assert.doesNotMatch(dash, /\['preset', st\.preset/);
});

/** The string literals of a source file, comments removed (a line comment starts after white space, so URLs in strings are kept). */
const literals = src => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').match(/'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? [];

test('no user-facing 2011 wording in the page code, the help text or the pages, outside a source citation', () => {
  for (const f of ['src/dashboard.js', 'src/pages.js', 'src/layout.js', 'src/scenarios.js', 'src/ui/charts.js', 'src/ui/picker.js', 'src/ui/locator.js'])
    for (const s of literals(read(f))) assert.ok(!/2011|Since 2011/.test(s), `${f}: ${s}`);
  const helpText = read('src/data/help.json').replace(/href=\\"[^"\\]*\\"/g, '');
  assert.ok(!helpText.includes('2011'), 'help.json mentions 2011');
  for (const f of ['index', 'methods', 'public/about']) assert.doesNotMatch(read(`${f}.html`), /2011|Since/);
});

test('help text describes the 2025 data: the stale years are gone and each default names its source', () => {
  const help = JSON.parse(read('src/data/help.json'));
  const text = o => (typeof o === 'string' ? o : o.html).replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text(help.groups.pgFood), /2006-2010/); assert.match(text(help.groups.pgFood), /2022-23 to 2024-25/);
  assert.doesNotMatch(text(help.areas.inputPopulation), /Jun 2011|NRM figures drawn/); assert.match(text(help.areas.inputPopulation), /30 June 2025/);
  assert.doesNotMatch(help.areas.inputPopulation.html, /3101\.0Jun%202011/);
  assert.match(text(help.params.pIrrigationRatio), /0\.7% = Average Australian estimate, the default for Australia, not updated: no newer figure measures the same thing/);
  assert.match(text(help.groups.pgInfrastructure), /the Today default, not updated \(no newer figure measures the same thing\)/);
  for (const [k, v] of [['pMeateggRatio', '12%'], ['pRedmeatRatio', '57.8%'], ['pFuelTotal', '2,360 L'], ['pBiofuelRatio', '0.23%'], ['pOrganicRatio', '7%']])
    assert.match(text(help.params[k]), new RegExp(`${v.replace('.', '\\.')} = Average Australian`), k);
  assert.match(text(help.groups.pgTimber), /0\.8 m³ = Average Australian/); assert.match(text(help.groups.pgEcosystem), /26% = Australia as a whole, the Today default\. Each region’s default is its own measured share\. The Long term default is that share or 30%, whichever is larger\./);
  for (const k of ['pFibreTotal', 'pFibreNaturalRatio', 'pFibreWoolRatio', 'pLossesRatio', 'pRecyclingRatio']) assert.match(text(help.params[k]), /the Today default, not updated/, k);
  assert.match(text(help.params.pActivityLevel), /a modelling choice, not a measured figure/);
  for (const k of ['pMeateggRatio', 'pRedmeatRatio', 'pFuelTotal', 'pBiofuelRatio', 'pOrganicRatio']) assert.doesNotMatch(text(help.params[k]), /= Average Australian consumption estimate\.|= Average Australian estimate\./, k);
});

test('no em dash in any page or source file', () => {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]));
  const files = [...walk(new URL('src/', web)), ...walk(new URL('test/', web)), new URL('public/mockup.html', web), new URL('public/changes.html', web), new URL('public/about.html', web), ...['index', 'methods'].map(f => new URL(`${f}.html`, web))];
  for (const f of files) assert.ok(!fs.readFileSync(f, 'utf8').includes(String.fromCharCode(0x2014)), `${f.pathname} has an em dash`);
});

test('Methods (decisions 166 and 167): the scale pointer names the panel, the data sentence links to the sources, and the Data used table is the 2025 data', () => {
  const pages = read('src/pages.js'); const methods = pages.slice(pages.indexOf('export function mountMethods'));
  assert.doesNotMatch(methods, /under Scale/);
  assert.match(methods, /The dashboard shows both figures under Explore further, The scale effect\.'/);
  assert.doesNotMatch(methods, /section 9\.4|40 million|23 million/);
  assert.match(read('src/dashboard.js'), /det\('The scale effect'/);
  assert.doesNotMatch(methods, /2025 data/);
  assert.match(methods, /'Each input uses the most recent data available; the ', h\('a', \{ href: '#data-used' \}, 'Data used'\), ' table gives the source and years of each\. The ', h\('a', \{ href: SOURCES_2025 \}, 'sources register'\)/);
  assert.match(pages, /export const SOURCES_2025 = `\$\{REPO\}\/blob\/main\/qa\/sources_register\.csv`;/);
  assert.match(read('src/layout.js'), /export const REPO = 'https:\/\/github\.com\/MurrayLane\/carrying-capacity-dashboard';/);
  assert.ok(fs.existsSync(new URL('../qa/sources_register.csv', web)), 'the linked file is in the repository');
  assert.doesNotMatch(methods, /carried over unchanged from the 2011 page|describes the 2011 data|2011 data set|ends in 2010|five-year ABS averages/);
  assert.match(methods, /\['Input', 'Source', 'Years'\]/);
  for (const row of [/\['Cropping and pasture land', [^\]]*'2020-21'\]/, /\['Population', [^\]]*'30 June 2025'\]/, /\['Crop yields', [^\]]*'2022-23 to 2024-25, three-year average'\]/,
    /\['Animal product yields', [^\]]*'2020-21 to 2024-25, five-year mean'\]/, /\['Climate variability', [^\]]*'1861 to 2024-25'\]/, /\['Activity level \(sedentary\)', 'A modelling choice, not a measured figure', 'Not applicable'\]/, /\['Irrigated share of farm land \(0\.7%\) and its 55% yield uplift', /]) assert.match(methods, row);
  assert.match(methods, /The climate variability series ends in 2024-25/);
});

test('public/about.html only sends a visitor to the dashboard; the About page, its script and its menu item are gone (decision 173)', () => {
  const html = read('public/about.html');
  assert.doesNotMatch(html, /<script|style=|<style/i); assert.match(html, /http-equiv="refresh" content="0; url=index\.html"/); assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.ok(!exists('about.html') && !exists('src/entry-about.js'));
  assert.doesNotMatch(read('vite.config.js'), /about: 'about\.html'/);
  assert.doesNotMatch(read('src/pages.js'), /mountAbout/); assert.doesNotMatch(read('src/layout.js'), /about\.html|'About'/);
});

test('purpose statement (decision 173): the exact words, with typographic quotes, above the answer', () => {
  const dash = read('src/dashboard.js');
  for (const t of ['How many people could a place support from its own land?', 'This dashboard lets you explore that question for Australia, its states and 53 regions, and test \\u201Cwhat if\\u201D situations: a different diet, less food waste, organic farming, a run of bad years, more or less land set aside for nature. Each answer is a limit set by land, not a forecast. Changing the settings shows which assumptions matter most.', 'More about this dashboard']) assert.ok(dash.includes(t), t);
  assert.ok(dash.indexOf("class: 'wrap' }, purpose, h('div', { class: 'top' }") > 0);
});

const walkAll = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walkAll(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]));
test('footer (decision 173): built-by line with a GitHub link, the disclaimer kept, and no questions, contact or issues link anywhere', () => {
  const layout = read('src/layout.js');
  assert.match(layout, /'Built by Murray Lane\. The model, data and code are open on ', h\('a', \{ href: REPO \}, 'GitHub'\), '\.'/);
  assert.match(layout, /accept no liability/); assert.match(read('src/pages.js'), /THESIS/);
  const files = [...walkAll(new URL('src/', web)), ...['index', 'methods', 'public/about', 'public/changes', 'public/mockup'].map(f => new URL(`${f}.html`, web))];
  if (exists('dist/index.html')) files.push(...walkAll(new URL('dist/', web)).filter(f => /\.(html|js)$/.test(f.pathname) && !/\/worker-/.test(f.pathname)));   // the worker bundle is the formula library, not site text
  for (const f of files) { const t = fs.readFileSync(f, 'utf8'); assert.doesNotMatch(t, /\/issues|Questions|mailto:/, f.pathname); }
});

test('phone: the scenario and diet rows wrap instead of scrolling sideways', () => {
  const css = read('src/site.css'); const phone = css.slice(css.indexOf('@media (max-width: 760px)'), css.indexOf('@media (max-width: 420px)'));
  assert.match(phone, /\.scen-row \{ flex-wrap: wrap;/);
  assert.doesNotMatch(phone, /\.scen-row \{[^}]*(nowrap|overflow-x)/);
});

test('public/404.html sends any unknown address, old links included, to the dashboard from the root (decision 178)', () => {
  const html = read('public/404.html');
  assert.doesNotMatch(html, /<script|style=|<style/i);
  assert.match(html, /http-equiv="refresh" content="0; url=\/"/); assert.match(html, /<a href="\/">/);
  assert.match(html, /http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self';/);
  assert.doesNotMatch(html, /href="(?!\/)[^"]*"/, 'every link starts at the root, so the page works at any depth');
});

test('data files are asked for under the build id, so a remembered forward or copy is never reused (decision 181)', async () => {
  const { withBuild, BUILD_ID } = await import('../src/model/build-id.js');
  assert.equal(BUILD_ID, 'dev'); assert.equal(withBuild('data/x.json'), 'data/x.json?v=dev'); assert.equal(withBuild('a.json?u=1'), 'a.json?u=1&v=dev');
  assert.match(read('src/dashboard.js'), /fetch\(withBuild\(url\)\)/); assert.match(read('src/model/worker.js'), /fetch\(withBuild\(/);
  assert.match(read('vite.config.js'), /__BUILD_ID__: JSON\.stringify\(/);
});
