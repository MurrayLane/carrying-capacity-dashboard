// The data the published site carries (decision 166, item 6): only the releases the interface reaches, the corrected release of each data year
// (DATA_RELEASE in src/state.js: 2011-fixed-3 and 2025-fixed), and the shared files the pages load (releases.json, since_2011.json).
// public/data keeps every release, for the local tests; the build prunes its copy in dist/data (the Vite plugin in vite.config.js calls
// pruneData), and `npm run build` then runs this file with --check, which fails the build if any other release folder or file is there.
//   node scripts/published-data.mjs --check [dist/data]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DATA_RELEASE } from '../src/state.js';

export const PUBLISHED_RELEASES = Object.values(DATA_RELEASE).sort();
export const SHARED_FILES = ['releases.json', 'since_2011.json'];
export const RELEASE_FILES = ['model.json', 'regions.json'];

/** Remove every release folder and file the interface cannot reach, and list only the published releases in releases.json. */
export function pruneData(dir) {
  const removed = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const keep = e.isDirectory() ? PUBLISHED_RELEASES.includes(e.name) : SHARED_FILES.includes(e.name);
    if (!keep) { fs.rmSync(path.join(dir, e.name), { recursive: true, force: true }); removed.push(e.name); }
  }
  const file = path.join(dir, 'releases.json'); const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  const releases = manifest.releases.filter(r => PUBLISHED_RELEASES.includes(r.id));
  if (!PUBLISHED_RELEASES.includes(manifest.default)) throw new Error(`releases.json: the default release ${manifest.default} is not one the site publishes`);
  fs.writeFileSync(file, JSON.stringify({ ...manifest, releases }));
  return { removed, kept: releases.map(r => r.id) };
}

/** What is wrong with a published data folder: an unreachable release or stray file, a missing file, or releases.json listing another release. */
export function checkData(dir) {
  const problems = [];
  if (!fs.existsSync(dir)) return [`${dir} does not exist`];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !PUBLISHED_RELEASES.includes(e.name)) problems.push(`release folder ${e.name} is published, but the interface reaches only ${PUBLISHED_RELEASES.join(' and ')}`);
    if (!e.isDirectory() && !SHARED_FILES.includes(e.name)) problems.push(`file ${e.name} is not one the pages load`);
  }
  for (const id of PUBLISHED_RELEASES) for (const f of RELEASE_FILES) if (!fs.existsSync(path.join(dir, id, f))) problems.push(`${id}/${f} is missing`);
  for (const f of SHARED_FILES) if (!fs.existsSync(path.join(dir, f))) problems.push(`${f} is missing`);
  if (fs.existsSync(path.join(dir, 'releases.json'))) {
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'releases.json'), 'utf8'));
    const ids = m.releases.map(r => r.id).sort();
    if (JSON.stringify(ids) !== JSON.stringify(PUBLISHED_RELEASES)) problems.push(`releases.json lists ${ids.join(', ')}`);
    if (!PUBLISHED_RELEASES.includes(m.default)) problems.push(`releases.json: default ${m.default}`);
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--check')) {
  const web = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dir = path.resolve(web, process.argv.slice(2).find(a => !a.startsWith('--')) ?? 'dist/data');
  const problems = checkData(dir);
  if (problems.length) { console.error(`Published data check FAILED (${dir}):\n  ${problems.join('\n  ')}`); process.exit(1); }
  console.log(`Published data check: ${dir} holds only ${PUBLISHED_RELEASES.join(' and ')} plus ${SHARED_FILES.join(' and ')}`);
}
