// The numbers of the "Since 2011" page: 2011 data against 2025 data on the corrected method, every zone, both presets.
// Pure functions over the text of the source files, so a test can run them on an altered copy. make-since-2011.mjs reads the files and writes the outputs.
export const THEN = '2011-fixed-3', NOW = '2025-fixed';
export const FILES = {
  then: `results/${THEN}.csv`, now: `results/${NOW}.csv`,
  flips: 'analysis/paper_a/regional_flips-3_wide.csv', flips13: 'analysis/paper_a/regional_flips-3.csv', movers: 'analysis/paper_a/movers-3.csv',
  decomposition: 'analysis/comparison_2025/decomposition_eight_layer_table.csv',
};
export const PRESETS = ['short', 'long'];

/** A CSV reader that honours double quotes. Returns objects keyed by the header row. */
export function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift();
  return rows.filter(r => r.length > 1 || r[0] !== '').map(r => Object.fromEntries(head.map((k, i) => [k, r[i] ?? ''])));
}

/** The verdict on a status change, read on the 19-choice ranges: does not hold (the 2025 status is not robust to the range), flagged (it holds but the change is a land-definition or boundary case), holds (clean and robust). */
export function verdictOf(row) {
  if (!row.flip) return null;
  if (row['2025 status robust to the range'] !== 'yes') return 'does not hold';
  if (row['artefact flag']) return 'flagged';
  if (row['clean and robust'] === 'yes') return 'holds';
  throw new Error(`${row.name} ${row.term}: a flip that is robust, unflagged and not clean`);
}

const num = (v, what) => { const x = Number(v); if (v === '' || !Number.isFinite(x)) throw new Error(`${what}: ${JSON.stringify(v)} is not a number`); return x; };
const round = (x, d) => Math.round(x * 10 ** d) / 10 ** d;

/** Builds the data from the text of the source files (an object keyed like FILES). Throws if the files disagree with one another. */
export function buildSince2011(text) {
  const then = parseCsv(text.then), now = parseCsv(text.now), flips = parseCsv(text.flips), flips13 = parseCsv(text.flips13), movers = parseCsv(text.movers), dec = parseCsv(text.decomposition);
  const key = r => `${r.zone}|${r.preset}`;
  const nowBy = new Map(now.map(r => [key(r), r])), flipBy = new Map(flips.map(r => [`${r.zone}|${r.term}`, r])), moverBy = new Map(movers.map(r => [`${r.zone}|${r.preset}`, r]));
  if (then.some(r => r.release !== THEN) || now.some(r => r.release !== NOW)) throw new Error(`the results files are not the releases ${THEN} and ${NOW}`);
  if (then.length !== now.length) throw new Error('the two results files have different zones');

  const zones = new Map();
  for (const r of then) {
    const n = nowBy.get(key(r)); if (!n) throw new Error(`zone ${r.zone} ${r.preset} is not in ${NOW}`);
    if (n.name !== r.name || n.kind !== r.kind) throw new Error(`zone ${r.zone} differs in name or kind between the releases`);
    const isRegion = r.kind === 'region' || (r.kind === 'state' && r.name === 'NT');          // the Northern Territory is a state group and one of the 53 regions
    if (!zones.has(r.zone)) zones.set(r.zone, { zone: +r.zone, name: r.name, kind: r.kind, region: isRegion, parent: r.parent === '' ? null : +r.parent, presets: {} });
    const p = { population: { then: num(r.population, 'population'), now: num(n.population, 'population') }, capacity: { then: num(r.capacity, 'capacity'), now: num(n.capacity, 'capacity') } };
    p.capacity_over_population = { then: num(r.capacity_per_person, 'capacity_per_person'), now: num(n.capacity_per_person, 'capacity_per_person') };
    p.status = { then: num(r.over_capacity, 'over_capacity') ? 'over' : 'under', now: num(n.over_capacity, 'over_capacity') ? 'over' : 'under' };
    // the status column is a statement about population against capacity: check it
    for (const w of ['then', 'now']) if ((p.population[w] > p.capacity[w]) !== (p.status[w] === 'over')) throw new Error(`zone ${r.zone} ${r.preset} ${w}: status disagrees with population and capacity`);
    p.change_pct = p.capacity.then ? round((p.capacity.now - p.capacity.then) / p.capacity.then * 100, 1) : null;
    if (r.kind === 'region' || isRegion) {
      const f = flipBy.get(`${r.zone}|${r.preset}`); if (!f) throw new Error(`zone ${r.zone} ${r.preset} has no row in the flips file`);
      const m = moverBy.get(`${r.zone}|${r.preset}`); if (!m) throw new Error(`zone ${r.zone} ${r.preset} has no row in the movers file`);
      // the flips and movers files must carry the same populations and capacities as the two results files
      const same = [[f['population 2011'], r.population], [f['population 2025'], n.population], [f['capacity 2011'], r.capacity], [f['capacity 2025'], n.capacity], [f['over 2011'], r.over_capacity], [f['over 2025'], n.over_capacity],
        [m.pop2011, r.population], [m.pop2025, n.population], [m.cap2011, r.capacity], [m.cap2025, n.capacity]];
      same.forEach(([a, b], i) => { if (+a !== +b) throw new Error(`zone ${r.zone} ${r.preset}: a source file disagrees with the results (check ${i}: ${a} against ${b})`); });
      if (p.change_pct !== null && Math.abs(p.change_pct - num(m.dcap_pct, 'dcap_pct')) > 0.051) throw new Error(`zone ${r.zone} ${r.preset}: change ${p.change_pct} against ${m.dcap_pct} in the movers file`);
      const changed = p.status.then !== p.status.now;
      if (changed !== !!f.flip) throw new Error(`zone ${r.zone} ${r.preset}: the flips file and the results disagree about a change of status`);
      p.flip = f.flip || null; p.verdict = verdictOf(f); p.flag = f['artefact flag'] || null; p.robust_to_range = f['2025 status robust to the range'] === 'yes';
      p.older_2011_boundary = !!f['older 2011 boundary flag'];
    }
    zones.get(r.zone).presets[r.preset] = p;
  }
  for (const z of zones.values()) for (const p of Object.values(z.presets)) if (p.flip && p.flag && p.flag !== 'land definition') throw new Error(`${z.name}: a status change carries the flag "${p.flag}"; the page words say land definition`);
  const list = [...zones.values()].sort((a, b) => a.zone - b.zone);
  if (list.filter(z => z.region).length !== 53 || list.filter(z => z.kind === 'state').length !== 7 || list.filter(z => z.kind === 'nation').length !== 1) throw new Error('expected 53 regions, 7 states and Australia');
  const nation = list.find(z => z.kind === 'nation');

  const regions = list.filter(z => z.region), national = { choices: { first: 13, wide: 19, source: 'papers/A_results/draft/paper_A_draft1.md, section 9 (the 13 choices of the first test, the 19 of the widened ranges)' }, source: { files: [FILES.then, FILES.now], releases: [THEN, NOW] }, australia: {}, regions_over: {}, flips: {} };
  for (const t of PRESETS) {
    national.australia[t] = nation.presets[t];
    const over = w => regions.filter(z => z.presets[t].status[w] === 'over').length;
    national.regions_over[t] = { then: over('then'), now: over('now'), of: regions.length };
    const fl = regions.filter(z => z.presets[t].flip), by = v => fl.filter(z => z.presets[t].verdict === v);
    national.flips[t] = {
      changed: fl.length, over_to_under: fl.filter(z => z.presets[t].flip === 'over to under').length, under_to_over: fl.filter(z => z.presets[t].flip === 'under to over').length,
      holds: by('holds').map(z => z.name), flagged: by('flagged').map(z => z.name), does_not_hold: by('does not hold').map(z => z.name),
      carry_a_flag: fl.filter(z => z.presets[t].flag).length, carry_a_flag_names: fl.filter(z => z.presets[t].flag).map(z => z.name), not_robust: fl.filter(z => !z.presets[t].robust_to_range).length,
      clean_and_robust_19: fl.filter(z => z.presets[t].verdict === 'holds').length,
      clean_and_robust_13: flips13.filter(f => f.term === t && f.flip && f['clean and robust'] === 'yes').map(f => f.name),
      source_19: FILES.flips, source_13: FILES.flips13,
    };
  }

  // what changed nationally: the eight-layer averages, in five groups
  const D = label => { const r = dec.find(x => x.row === label); if (!r) throw new Error(`the decomposition file has no row "${label}"`); return { short: num(r.short_average, label), long: num(r.long_average, label) }; };
  const layers = {
    land: D('Land and livestock together (one layer)'), infrastructure: D('Infrastructure land that follows population'), yields: D('Crop yields'), consumption: D('Consumption (without the organic share)'),
    organic: D('Organic update'), resilience: D('Resilience table'), fuel: D('Long-term liquid fuel'), redmeat: D('Red meat mix of the diet'),
  };
  const sum = (...k) => ({ short: k.reduce((a, x) => a + layers[x].short, 0), long: k.reduce((a, x) => a + layers[x].long, 0) });
  const total = D('Change in capacity, 2011 to 2025'), c11 = D('Capacity 2011 (2011-fixed)'), c25 = D('Capacity 2025 (2025-fixed)');
  const groups = [
    { id: 'land', label: 'Land and livestock', ...sum('land') }, { id: 'yields', label: 'Crop yields', ...sum('yields') }, { id: 'consumption', label: 'What people eat and use (consumption)', ...sum('consumption') },
    { id: 'redmeat', label: 'Share of red meat in the diet', ...sum('redmeat') }, { id: 'other', label: 'Organic share, resilience table, long-term fuel and infrastructure land', ...sum('organic', 'resilience', 'fuel', 'infrastructure') },
  ];
  for (const t of PRESETS) {
    const s = groups.reduce((a, g) => a + g[t], 0);
    if (Math.abs(s - total[t]) > 5) throw new Error(`the five groups add to ${s} but the change is ${total[t]} (${t})`);
    if (c11[t] !== nation.presets[t].capacity.then || c25[t] !== nation.presets[t].capacity.now) throw new Error(`the decomposition file's national capacities differ from the results (${t})`);
  }
  national.what_changed = { source: { file: FILES.decomposition, releases: [THEN, NOW], note: 'average over the orders in which the eight layers are added' }, groups, total, rounding_note: 'the groups add to the total within a few people' };

  const fields = ['population', 'capacity', 'capacity_over_population', 'status'].map(f => ({ field: f, then: { file: FILES.then, release: THEN }, now: { file: FILES.now, release: NOW } }));
  return {
    version: 1, title: 'Since 2011', then: { release: THEN, file: FILES.then }, now: { release: NOW, file: FILES.now },
    sources: {
      zone_fields: fields,
      change_pct: { computed_from: 'capacity then and now', checked_against: FILES.movers },
      flips: { files: [FILES.flips, FILES.movers], note: 'verdict on the 19-choice ranges: holds, flagged or does not hold; regions only' },
    },
    national, zones: list,
  };
}

const cols = ['zone', 'name', 'kind', 'region', 'parent', 'preset', 'population_2011', 'population_2025', 'capacity_2011', 'capacity_2025', 'capacity_over_population_2011', 'capacity_over_population_2025', 'status_2011', 'status_2025', 'capacity_change_pct', 'status_change', 'flip_verdict', 'flag', 'release_2011', 'release_2025'];
const cell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
/** One line per zone and preset. */
export function sinceCsv(d) {
  const lines = [cols.join(',')];
  for (const z of d.zones) for (const t of PRESETS) {
    const p = z.presets[t];
    lines.push([z.zone, z.name, z.kind, z.region ? 1 : 0, z.parent, t, p.population.then, p.population.now, p.capacity.then, p.capacity.now, p.capacity_over_population.then, p.capacity_over_population.now,
      p.status.then, p.status.now, p.change_pct, p.flip, p.verdict, p.flag, d.then.release, d.now.release].map(cell).join(','));
  }
  return lines.join('\n') + '\n';
}
