// The scenario lives in the URL hash, so a link is a saved scenario and Back undoes a change.
//   #z=15&p=short&o=food:1.5,meategg:0.05&l=cropping:12000&pop=5400000
// The site has one data set (decisions 167, 168), so a generated link carries no r. A link that carries an r, whatever its value, still
// opens the 2025 data with its place and settings, and the address is rewritten without r (pageRelease below).
// o holds only the parameters the user changed (model units, so percentages are fractions); l and pop hold typed land and population.
import { PARAMS, LAND_KEYS, MORE } from './params.js';

export const DEFAULT_STATE = { release: null, zone: 1, preset: 'short', overrides: {}, land: {}, population: null };

const num = s => { if (s == null || s === '') return null; const v = Number(s); return Number.isFinite(v) ? v : null; };
const pairs = s => (s ? s.split(',').map(x => x.split(':')) : []);

export function encodeState(st) {
  const q = new URLSearchParams();
  q.set('z', st.zone); q.set('p', st.preset);
  const o = Object.entries(st.overrides).map(([k, v]) => `${k}:${+v.toPrecision(10)}`).join(',');
  if (o) q.set('o', o);
  const l = Object.entries(st.land).map(([k, v]) => `${k}:${Math.round(v)}`).join(',');
  if (l) q.set('l', l);
  if (st.population != null) q.set('pop', Math.round(st.population));
  return q.toString();
}

export function decodeState(hash, validZones, release = null) {
  const q = new URLSearchParams((hash || '').replace(/^#/, ''));
  const st = { release, zone: 1, preset: 'short', overrides: {}, land: {}, population: null };
  const z = num(q.get('z')); if (z != null && validZones.includes(z)) st.zone = z;
  if (q.get('p') === 'long') st.preset = 'long';
  for (const [k, v] of pairs(q.get('o'))) {
    const p = PARAMS[k]; const x = num(v);
    if (p && x != null) st.overrides[k] = Math.min(Math.max(k === 'activity' ? Math.round(x) : x, p.min / p.ratio), p.max / p.ratio);   // the model reads whole activity levels only (B164)
  }
  for (const [k, v] of pairs(q.get('l'))) { const x = num(v); if (LAND_KEYS.includes(k) && x != null && x >= 0) st.land[k] = x; }
  const pop = num(q.get('pop')); if (pop != null && pop >= 0) st.population = pop;
  return st;
}

/** How many of the More settings the visitor has changed: the sliders in that panel, typed land areas and a typed population. */
export const moreChanged = st => MORE.filter(k => k in st.overrides).length + Object.keys(st.land).length + (st.population != null ? 1 : 0);

/** The inputs one zone is evaluated with: its own defaults, then the user's changes. Typed land and population apply to the selected zone only. */
export function inputsFor(region, st, selected) {
  const inputs = { ...region.land, ...region.presets[st.preset], population: region.population, ...st.overrides };
  if (selected) { Object.assign(inputs, st.land); if (st.population != null) inputs.population = st.population; }
  return inputs;
}

// Decision 167: the site shows the 2025 data only (release 2025-fixed). The visitor never sees a data label (decision 171, B164: no wording that
// assumes or implies other data sets), and the dashboard has no way to load another release. A link naming any other release
// (2011, 2011-fixed-3, 2011-thesis, 2025-mirror, 2025-improved, one this site does not have) or none at all opens 2025-fixed with the
// place and settings it carries; the address is rewritten without r (decision 168: no release name in any link). The other releases stay in the repository for the papers.
export const SITE_RELEASE = '2025-fixed';
export const DATA_RELEASE = { 2025: SITE_RELEASE };

/** The release a link opens on the dashboard (always 2025-fixed), and whether the address must be rewritten (it carries an r). */
export function pageRelease(hash) {
  const q = new URLSearchParams((hash || '').replace(/^#/, ''));
  return { release: SITE_RELEASE, rewrite: q.has('r') };
}
