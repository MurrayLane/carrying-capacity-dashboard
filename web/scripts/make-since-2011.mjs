// Writes the data behind the "Since 2011" page: results/since_2011.csv and web/public/data/since_2011.json.
// Reads results/2011-fixed-3.csv and results/2025-fixed.csv (npm run results writes them) and the checked analysis files; fails if they disagree.
// Usage: cd web && node scripts/make-since-2011.mjs
import fs from 'node:fs';
import path from 'node:path';
import { root } from './releases.mjs';
import { FILES, buildSince2011, sinceCsv } from './since-2011-lib.mjs';

const text = Object.fromEntries(Object.entries(FILES).map(([k, f]) => [k, fs.readFileSync(path.join(root, f), 'utf8')]));
const data = buildSince2011(text);
fs.writeFileSync(path.join(root, 'results', 'since_2011.csv'), sinceCsv(data));
const out = path.join(root, 'web', 'public', 'data'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'since_2011.json'), JSON.stringify(data));
console.log(`since_2011: ${data.zones.length} zones, ${data.zones.filter(z => z.region).length} regions; short flips ${data.national.flips.short.changed}, long flips ${data.national.flips.long.changed}`);
