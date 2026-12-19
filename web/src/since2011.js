// What the "Since 2011" page says about the data in data/since_2011.json: formatting, sorting and the sentences built from the numbers.
// Pure functions (no page code), so tests can run them. Every number comes from the data file; none is typed here.
import { fmt1 } from './lib.js';

export const TERMS = [['short', 'Short term'], ['long', 'Long term']];
export const SORTS = [['name', 'Region name'], ['ratio', 'Capacity over population in 2025'], ['change', 'Change in capacity']];

/** Capacity over population: two decimals, three for the very small ones. */
export const ratioText = v => (!Number.isFinite(v) ? '-' : v !== 0 && Math.abs(v) < 0.1 ? v.toFixed(3) : v.toFixed(2));
/** One rule for every change: one decimal under 10 percent, none from 10 percent up, with thousands separators. */
export const changeText = v => {
  if (!Number.isFinite(v)) return '-';
  const d = Math.abs(v) < 10 ? 1 : 0;
  return `${v > 0 ? '+' : ''}${v.toLocaleString('en-AU', { minimumFractionDigits: d, maximumFractionDigits: d })}%`;
};
export const millions = (v, digits = 1) => (Number.isFinite(v) ? (v / 1e6).toLocaleString('en-AU', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '-');
export const signedMillions = (v, digits = 1) => (Number.isFinite(v) ? `${v > 0 ? '+' : ''}${millions(v, digits)}` : '-');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/** Status in two short words: the same in both years, or the direction of the change. */
export const statusText = p => (p.flip ? cap(p.flip) : `${cap(p.status.then)} both`);
export const verdictText = p => (p.verdict ? cap(p.verdict) : '-');
const FLAGS = { 'land definition': 'Land', 'older 2011 boundary': 'Boundary' };
export const flagText = p => (p.flag ? FLAGS[p.flag] ?? p.flag : '-');
export const verdictNote = c => [
  ['Holds', `the 2025 status is the same across the range of the ${c.wide} sampled choices, and the change is not a land-definition or boundary case.`],
  ['Does not hold', 'the 2025 status is not the same across that range.'],
  ['Flag', 'Land: the land layer alone changes capacity by a large factor, so the land was defined differently, not used differently. Boundary: the 2011 zone was drawn on an older boundary.'],
  ['Flagged', 'the 2025 status holds across the range, but the change comes from a different land definition, not from a different use of the land.'],
];

/** The 53 regions, sorted by name, by capacity over population in 2025, or by change in capacity, for one term. Regions with no value go last. */
export function sortRegions(zones, key, term, direction = 'asc') {
  const rows = zones.filter(z => z.region);
  const val = z => (key === 'ratio' ? z.presets[term].capacity_over_population.now : key === 'change' ? z.presets[term].change_pct : z.name);
  const sign = direction === 'desc' ? -1 : 1;
  return rows.map((z, i) => ({ z, i, v: val(z) })).sort((a, b) => {
    const an = a.v == null, bn = b.v == null; if (an || bn) return an === bn ? a.i - b.i : an ? 1 : -1;
    const c = key === 'name' ? a.v.localeCompare(b.v, 'en-AU') : a.v - b.v;
    return c * sign || a.i - b.i;
  }).map(x => x.z);
}

const list = names => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
/** The sentences about regions that changed status, one per term, built from the national summary. */
export function flipSentences(national) {
  return TERMS.map(([t, label]) => {
    const f = national.flips[t], of = national.regions_over[t].of, c = national.choices;
    const dir = f.under_to_over ? `${f.over_to_under} from over to under capacity and ${f.under_to_over} from under to over` : f.over_to_under === f.changed ? 'all from over to under capacity' : `${f.over_to_under} from over to under capacity`;
    const parts = [`${label}: ${f.changed} of the ${of} regions changed status (${dir}).`];
    parts.push(f.holds.length ? `${plural(f.holds.length, 'change holds', 'changes hold')} across the range of ${c.wide} choices (${list(f.holds)}).` : `No change is both free of a flag and robust to the range of ${c.wide} choices.`);
    if (f.carry_a_flag) parts.push(`${f.carry_a_flag} of the ${f.changed} carry the land-definition flag (${list(f.carry_a_flag_names)}).`);
    if (f.does_not_hold.length) parts.push(`${f.does_not_hold.length} ${f.does_not_hold.length === 1 ? 'does' : 'do'} not keep the 2025 status across the range.`);
    if (t === 'short' && f.clean_and_robust_13.length) parts.push(`On the ${c.first} choices used in the first test, ${f.clean_and_robust_13.length} were clean: ${list(f.clean_and_robust_13)}.`);
    return parts.join(' ');
  });
}

/** The four categories of the status map, in legend order: the status in both years, or the direction of the change. */
export const CATEGORIES = [
  ['over both', 'Over capacity in both years'],
  ['under both', 'Under capacity in both years'],
  ['over to under', 'Over in 2011, under in 2025'],
  ['under to over', 'Under in 2011, over in 2025'],
];
export const categoryOf = p => p.flip || `${p.status.then} both`;
