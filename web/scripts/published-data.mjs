// The data the published site carries (decision 166, item 6; decision 167): only the release the interface reaches, 2025-fixed
// (DATA_RELEASE in src/state.js). since_2011.json and releases.json, which build:data still writes to public/data for the tests and the
// analysis scripts, are not published: the dashboard loads 2025-fixed directly and has no list of releases to choose from (B164, decision 171:
// no wording or code that implies other data sets).
// Decision 168: a visitor never sees errors, corrections, errata or a release label, so each published regions.json is served without its
// label, layer name or source list; checkWording() fails the build if the pages, scripts or shared JSON a visitor is served use that wording.
// public/data keeps every release, for the local tests; the build prunes its copy in dist/data (the Vite plugin in vite.config.js calls
// pruneData), and `npm run build` then runs this file with --check, which fails the build if any other release folder or file is there.
//   node scripts/published-data.mjs --check [dist/data]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_RELEASE } from '../src/state.js';

export const PUBLISHED_RELEASES = Object.values(DATA_RELEASE).sort();
export const SHARED_FILES = [];
export const RELEASE_FILES = ['model.json', 'regions.json'];

/** Remove every release folder and file the interface cannot reach (releases.json included), and strip the label, layer and sources from regions.json. */
export function pruneData(dir) {
  const removed = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const keep = e.isDirectory() ? PUBLISHED_RELEASES.includes(e.name) : SHARED_FILES.includes(e.name);
    if (!keep) { fs.rmSync(path.join(dir, e.name), { recursive: true, force: true }); removed.push(e.name); }
  }
  for (const id of PUBLISHED_RELEASES) {
    const f = path.join(dir, id, 'regions.json'); if (!fs.existsSync(f)) continue;
    const data = JSON.parse(fs.readFileSync(f, 'utf8'));
    // no label of any kind, and not the layer name or the list of source files (paths of other releases)
    if ('label' in data || 'layer' in data || 'source' in data) { delete data.label; delete data.layer; delete data.source; fs.writeFileSync(f, JSON.stringify(data)); }
  }
  return { removed, kept: PUBLISHED_RELEASES.filter(id => fs.existsSync(path.join(dir, id))) };
}

/** What is wrong with a published data folder: an unreachable release, a stray file (releases.json included), or a missing file. */
export function checkData(dir) {
  const problems = [];
  if (!fs.existsSync(dir)) return [`${dir} does not exist`];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !PUBLISHED_RELEASES.includes(e.name)) problems.push(`release folder ${e.name} is published, but the interface reaches only ${PUBLISHED_RELEASES.join(' and ')}`);
    if (!e.isDirectory() && !SHARED_FILES.includes(e.name)) problems.push(`file ${e.name} is not one the pages load`);
  }
  for (const id of PUBLISHED_RELEASES) for (const f of RELEASE_FILES) if (!fs.existsSync(path.join(dir, id, f))) problems.push(`${id}/${f} is missing`);
  for (const f of SHARED_FILES) if (!fs.existsSync(path.join(dir, f))) problems.push(`${f} is missing`);
  return problems;
}

// ---- decision 168: no error or correction wording in what a visitor is served ----------------------------------------------------
/** The wording a visitor must not see: errors, errata, corrections, the corrections record, a release called "fixed" or "mirror", a "published
 *  version", the year 2011, or the "original model" (decisions 167, 168, 170; B162, B163); and, by decision 171 (B164), wording that assumes or
 *  implies other data sets or versions: "2025 data", "release" or "version".
 *  "2025-fixed" (the release id in the address and in data paths) and toFixed (a number method) are not wording; neither is code inside ${...}
 *  in a template literal (jsLiterals drops it). */
export const VISITOR_WORDING = /\berrata\b|ERRATA\.md|\bcorrect(?:ed|ion|ions|ly|s)?\b|\berrors?\b|(?<!2025-|to)\bfixed\b|(?<![\d.])2011(?!\d)|\bmirror(?:s|ed)?\b|\bpublished version\b|\boriginal model\b|\b2025 data\b|\breleases?\b|\bversions?\b/i;
/** Code literals in the built scripts that match the pattern but are never shown: event and message type names. */
export const CODE_LITERALS = new Set(['error', 'messageerror']);
/** The town and postcode search data (src/data/places.json, B166): its wording is the note and the town names. The postcodes are numbers a
 *  visitor types (2011 is a Sydney postcode, not a year), so they are not read as wording. */
export const PLACES_FILE = /^assets\/places-[\w-]+\.json$/;
const placesWording = text => { const d = JSON.parse(text); return [d.note, ...d.towns.map(t => t.filter(x => typeof x === 'string').join(', '))]; };
/** The files a visitor is served, other than the model data (each release's model.json and regions.json) and the fonts and styles. */
export function visitorFiles(distDir) {
  const out = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); } };
  walk(distDir);
  return out.filter(f => /\.(html|js|json)$/.test(f) && !(path.relative(distDir, f).startsWith('data' + path.sep) && /(model|regions)\.json$/.test(f))).sort();
}
const jsLiterals = src => (src.match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g) ?? []).map(s => (s[0] === '`' ? s.replace(/\$\{[^{}]*\}/g, '') : s));
/** Every visitor-facing use of that wording in the built site: [file, text]. In a script only string literals count (not identifiers such as
 *  console.error or onerror); a library bundled whole is listed in `libraries` and reported separately, not failed. */
export function checkWording(distDir, { libraries = [/^assets\/worker-[\w-]+\.js$/] } = {}) {
  const hits = [], library = [];
  for (const f of visitorFiles(distDir)) {
    const rel = path.relative(distDir, f).split(path.sep).join('/'); const text = fs.readFileSync(f, 'utf8');
    const pieces = f.endsWith('.js') ? jsLiterals(text).filter(s => !CODE_LITERALS.has(s.slice(1, -1))) : PLACES_FILE.test(rel) ? placesWording(text) : [text];
    for (const p of pieces) if (VISITOR_WORDING.test(p)) { const m = p.match(VISITOR_WORDING); const i = p.indexOf(m[0]); (libraries.some(r => r.test(rel)) ? library : hits).push([rel, p.slice(Math.max(0, i - 50), i + 50)]); }
  }
  return { hits, library };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--check')) {
  const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dir = path.resolve(web, process.argv.slice(2).find(a => !a.startsWith('--')) ?? 'dist/data');
  const problems = checkData(dir);
  const dist = path.dirname(dir);
  if (fs.existsSync(path.join(dist, 'index.html'))) for (const [f, t] of checkWording(dist).hits) problems.push(`${f} shows wording a visitor must not see: ${t}`);
  if (problems.length) { console.error(`Published data check FAILED (${dir}):\n  ${problems.join('\n  ')}`); process.exit(1); }
  console.log(`Published data check: ${dir} holds only ${PUBLISHED_RELEASES.join(' and ')}${SHARED_FILES.length ? ` plus ${SHARED_FILES.join(' and ')}` : ''}`);
}
