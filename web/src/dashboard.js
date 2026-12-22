// The dashboard (the B157 design, approved by decision 163): one data set, loaded directly, with no label and no way to choose another (decisions 167, 171).
//   Row 1: place (search with towns, locator map) and the answer (two tiles and a sentence).
//   Row 2: scenarios and the diet row. Row 3: the six settings that move the answer most, and "More settings".
//   Below: Why (land by use, land for food), All regions (ranked, recomputed), Explore further (scale, land by type, diet, compare regions, share).
import { h, fmt0, fmt1, debounce } from './lib.js';
import { PARAMS, LAND, LAND_KEYS, MAIN, MORE } from './params.js';
import { people, multiple, sentenceFigures } from './answer.js';
import { decodeState, encodeState, inputsFor, moreChanged, SITE_RELEASE } from './state.js';
import help from './data/help.json';
import zonesUrl from './data/zones.json?url';
import townsData from './data/towns.json';
import placesUrl from './data/places.json?url';
import { withBuild } from './model/build-id.js';
import { ModelClient } from './model/client.js';
import { makePicker } from './ui/picker.js';
import { makeLocator } from './ui/locator.js';
import * as ch from './ui/charts.js';
import { SCENARIOS, DIETS, withScenario, withDiet, withReset, activeDiet, activeScenario as matchScenario, sentenceClause, choiceLine, dietLevelName, NO_MEAT_AT_OR_BELOW } from './scenarios.js';

// ---- fixed content ------------------------------------------------------------------------------------------------------
// Which release a link opens (always 2025-fixed, decision 167) is decided in state.js, so the tests can check it.
const STATE_NAMES = { 2: 'New South Wales and ACT', 15: 'Victoria', 26: 'Queensland', 40: 'South Australia', 49: 'Western Australia', 56: 'Tasmania', 60: 'Northern Territory' };
// typed in the place search, each finds its state first (B166)
const STATE_ABBR = { 2: ['NSW', 'ACT'], 15: ['Vic'], 26: ['Qld'], 40: ['SA'], 49: ['WA'], 56: ['Tas'], 60: ['NT'] };
const REGION_NAMES = { 'Border Rvs Maranoa-Balonne': 'Border Rivers Maranoa-Balonne' };
// the settings on the main screen and under More settings; their names and units come from params.js, the one source for the dashboard, Methods and the CSV
const MORE_KEYS = new Set(MORE);
const ACTIVITY = ['', 'Sedentary', 'Moderate', 'High'];
const FOODS = ['Red meat', 'White meat and eggs', 'Dairy', 'Cereals', 'Vegetables', 'Fruit', 'Legumes', 'Nuts and seeds', 'Oils', 'Sweeteners'];
const LAND_TYPES = ['Cropping', 'Pasture', 'Non-agricultural', 'Infrastructure', 'Nature reserve'];
const LIVE_LIMIT_MS = 400;            // a full 53-region recompute slower than this waits for the slider to be released

const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const clean = v => Number(v.toPrecision(10));
const shown = (key, v) => Number((v * PARAMS[key].ratio).toFixed(3));
/** A setting's value with its unit, as the page shows it: thousands separators, and a space before every unit but %. */
const nf3 = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 3 });
const withUnit = (key, v) => { const u = PARAMS[key].unit.trim(); return `${nf3.format(v)}${u === '%' || !u ? u : ` ${u}`}`; };
/** Scroll to a part of the page and move focus there, without touching the address (the hash holds the settings). */
const jump = (el, focusEl = el) => { if (!focusEl.hasAttribute('tabindex') && !/^(A|BUTTON|SUMMARY|INPUT|SELECT)$/.test(focusEl.tagName)) focusEl.setAttribute('tabindex', '-1'); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); focusEl.focus({ preventScroll: true }); };
const svgIcon = (kind) => {
  const NS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 20 20'); svg.setAttribute('aria-hidden', 'true');
  const add = (tag, a) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); svg.append(e); return e; };
  if (kind === 'under') { add('circle', { cx: 10, cy: 10, r: 9, class: 'ok' }); add('path', { d: 'M5.5 10.3l3 3 6-6.3', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); }
  else if (kind === 'over') { add('path', { d: 'M10 1.5l9 16.5H1z', class: 'no' }); add('path', { d: 'M10 7v5.2', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }); add('circle', { cx: 10, cy: 15.2, r: 1.3, fill: '#fff' }); }
  else { add('circle', { cx: 10, cy: 10, r: 9, fill: 'none', stroke: '#161614', 'stroke-width': 2 }); add('path', { d: 'M5.5 10h9', stroke: '#161614', 'stroke-width': 2.2, 'stroke-linecap': 'round' }); }
  return svg;
};
const chevron = () => { const NS = 'http://www.w3.org/2000/svg'; const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M2 4l4 4 4-4'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.8'); s.append(p); return s; };

export async function mountDashboard(root) {
  const base = new URL(import.meta.env.BASE_URL, location.href).href;
  const getJson = async url => { const r = await fetch(withBuild(url)); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
  const [data, geo] = await Promise.all([getJson(`${base}data/${SITE_RELEASE}/regions.json`), getJson(zonesUrl)]);
  const towns = townsData.towns;

  // ---- the data: one set, loaded once ------------------------------------------------------------------------------------
  const regions = data.regions; const ids = Object.keys(regions).map(Number);
  const rankIds = ids.filter(i => regions[i].kind === 'region' || (regions[i].kind === 'state' && !regions[i].children.length));
  const head = new ModelClient(base, SITE_RELEASE), ranker = new ModelClient(base, SITE_RELEASE);
  let st = decodeState(location.hash, ids), gen = 0, rankGen = 0, last = null, rank = null, rankMs = null, rankBusyMs = null;

  // ---- names ------------------------------------------------------------------------------------------------------------
  const nameOf = id => { const r = regions[id]; if (!r) return ''; if (r.kind === 'state') return STATE_NAMES[id] || r.name; return REGION_NAMES[r.name] || r.name; };
  const townsOf = id => (towns[String(id)] || []).filter(t => t !== nameOf(id));
  const stateOf = id => (regions[id].kind === 'region' ? regions[id].parent : id);
  const placeItems = () => {
    const out = [{ id: 1, label: 'Australia', kind: 'nation', towns: [], group: '' }];
    for (const s of regions[1].children) out.push({ id: s, label: nameOf(s), kind: 'state', towns: regions[s].children.length ? [] : townsOf(s), group: '', abbr: STATE_ABBR[s] || [] });
    for (const s of regions[1].children) for (const c of regions[s].children) out.push({ id: c, label: nameOf(c), kind: 'region', towns: townsOf(c), group: nameOf(s) });
    return out;
  };

  // ---- help dialog ------------------------------------------------------------------------------------------------------------
  const dialog = h('dialog', { class: 'help-dialog' });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  const openHelp = (title, html) => {
    dialog.replaceChildren(h('div', { class: 'dlg-h' }, h('h2', {}, title), h('button', { class: 'btn', type: 'button', onclick: () => dialog.close() }, 'Close')), h('div', { class: 'dlg-b', html }));
    dialog.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; }); dialog.showModal();
  };
  const helpBtn = (title, html) => (html ? h('button', { class: 'help', type: 'button', 'aria-label': `About ${title}`, onclick: () => openHelp(title, html) }, '?') : null);

  // ---- row 1: place ---------------------------------------------------------------------------------------------------------
  const picker = makePicker({ items: placeItems(), onPick: id => pickZone(id), onNeedPlaces: () => loadPlaces() });
  // towns and postcodes for the search (B166): fetched after the first figures are shown, or as soon as the field is used, never before the answer
  let placesReq = null;
  const loadPlaces = () => { if (!placesReq) placesReq = getJson(placesUrl).then(d => picker.setPlaces(d)).catch(() => { placesReq = null; }); };
  const locator = makeLocator(geo, { onPick: id => pickZone(id), nameOf: id => nameOf(id) });
  const placeNote = h('p', { class: 'place-note', 'aria-live': 'polite' });
  const placeCard = h('section', { class: 'card place', 'aria-labelledby': 'place-h' },
    h('h2', { id: 'place-h' }, 'Choose a place'), picker.el, placeNote, h('div', { class: 'locator' }, locator.el));

  // ---- row 1: answer -----------------------------------------------------------------------------------------------------------
  const ans = {
    title: h('h2', { id: 'answer-h' }, 'Calculating'), capV: h('div', { class: 'v', id: 'tile-multiple' }, 'Calculating'), capK2: h('div', { class: 'k' }), pctV: h('div', { class: 'v', id: 'tile-percent' }, 'Calculating'), status: h('div', { class: 's', id: 'tile-status', hidden: true }),
    sentence: h('p', { class: 'sentence', id: 'answer-sentence' }, 'Calculating the answer for this place.'),
    pctK: h('div', { class: 'k' }, 'Current population is'), ofK: h('span', { class: 'k' }, 'of capacity'),
    scale: h('p', { class: 'scale-line note', id: 'scale-line', hidden: true }),
  };
  const answerCard = h('section', { class: 'card answer', 'aria-labelledby': 'answer-h', 'aria-live': 'polite' },
    h('div', { class: 'answer-head' }, ans.title, helpBtn('Population carrying capacity', help.sections.projections)),
    h('div', { class: 'tiles' },
      h('div', { class: 'tile' }, h('div', { class: 'k' }, 'Could support'), ans.capV, ans.capK2),
      h('div', { class: 'tile' }, ans.pctK, h('div', { class: 'vrow' }, ans.pctV, ans.ofK), ans.status)),
    ans.sentence, ans.scale,
    h('div', { class: 'answer-foot' }, h('a', { href: '#all-regions', onclick: e => { e.preventDefault(); jump(regSec, regSec.querySelector('h2')); } }, 'Compare all 53 regions'),
      h('button', { type: 'button', class: 'linkbtn', onclick: () => copyLink() }, 'Copy link'),
      h('button', { type: 'button', class: 'linkbtn', onclick: () => downloadCsv() }, 'Download CSV')));

  // ---- row 2: scenarios -----------------------------------------------------------------------------------------------------------
  const scenBtns = {};
  const customTag = h('span', { class: 'custom-tag', hidden: true }, 'Custom');
  const scenRow = h('div', { class: 'scen-row', role: 'group', 'aria-label': 'Scenarios' },
    SCENARIOS.map(sc => (scenBtns[sc.id] = h('button', { type: 'button', class: 'chipbtn', 'aria-pressed': 'false', 'data-tip': sc.tip, 'aria-description': sc.tip, onclick: () => applyScenario(sc) }, sc.label))),
    h('button', { type: 'button', class: 'chipbtn reset', 'data-tip': 'Clear every change, typed land and population included, and go back to Today and the current diet. The place you chose stays.', 'aria-description': 'Clear every change and go back to Today and the current diet. The place you chose stays.', onclick: () => { st = withReset(st); commit(true, 'all'); } }, 'Reset'),
    customTag);
  // the diet row (decisions 165, 176): only the meat and eggs setting; the scenario row never changes it (scenarios.js)
  const dietBtns = {};
  const dietRow = h('div', { class: 'scen-row', role: 'group', 'aria-label': 'Diet' },
    DIETS.map(d => (dietBtns[d.id] = h('button', { type: 'button', class: 'chipbtn', 'aria-pressed': 'false', 'data-tip': d.tip, 'aria-description': d.tip, dataset: { diet: d.id }, onclick: () => { st = withDiet(st, d, region().presets); commit(true, 'all'); } }, d.label))));
  // what the pressed chips mean, always in view (a touch screen has no hover tips)
  const choiceDesc = h('p', { class: 'scen-desc', id: 'choice-line', 'aria-live': 'polite' });
  const scenCard = h('section', { class: 'card scen', 'aria-label': 'Scenarios and diet' },
    h('div', { class: 'scen-line' }, h('span', { class: 'kicker scen-label' }, 'Scenarios'), scenRow),
    h('div', { class: 'scen-line' }, h('span', { class: 'kicker scen-label' }, 'Diet'), dietRow), choiceDesc);
  // a clicked chip hides its hover tip until the pointer leaves it, so the tip never sits over the next choice
  scenCard.querySelectorAll('[data-tip]').forEach(b => { b.addEventListener('click', () => b.classList.add('tip-off')); b.addEventListener('pointerleave', () => b.classList.remove('tip-off')); });
  function applyScenario(sc) { st = withScenario(st, sc, region().presets); commit(true, 'all'); }
  const activeScenario = () => matchScenario(st, region().presets);

  // ---- row 3: settings ----------------------------------------------------------------------------------------------------------------
  const controls = {};
  function makeParam(key) {
    const p = PARAMS[key]; const { caption, desc } = p; const lo = p.min, hi = p.max; const pos = v => ((Math.min(Math.max(v, lo), hi) - lo) / (hi - lo)) * 100;
    const range = h('input', { type: 'range', id: `r-${key}`, min: lo, max: hi, step: p.step, 'aria-label': desc ? `${caption}, ${desc}` : `${caption} (${p.unit.trim()})` });
    const num = h('input', { type: 'number', id: `n-${key}`, min: lo, max: hi, step: 'any', inputmode: 'decimal' });
    const defMark = h('i', { class: 'def', title: 'Default for this place (Today or Long term)' });
    const rail = h('div', { class: 'rail', 'aria-hidden': 'true' }, defMark);
    const foot = h('span'); const reset = h('button', { type: 'button', class: 'linkbtn', hidden: true }, 'Reset');
    const err = h('span', { class: 'err', role: 'alert' });
    const setValue = (disp, final) => { const v = clean(disp / p.ratio); const def = currentDefaults()[key]; if (eq(v, def)) delete st.overrides[key]; else st.overrides[key] = v; commit(false, final ? 'all' : 'drag'); };
    range.addEventListener('input', () => setValue(Number(range.value), false));
    range.addEventListener('change', () => setValue(Number(range.value), true));
    num.addEventListener('change', () => {
      let v = Number(num.value);
      if (num.value === '' || !Number.isFinite(v) || v < lo || v > hi) { err.textContent = `Enter ${lo} to ${hi}.`; syncInputs(); return; }
      if (key === 'activity') { v = Math.round(v); num.value = v; } // the model reads whole levels only: 1, 2 or 3
      err.textContent = ''; setValue(v, true);
    });
    reset.addEventListener('click', () => { delete st.overrides[key]; commit(false, 'all'); });
    const gh = p.help ? help.params[p.help] : (help.groups[p.group] || {}).html;
    const box = h('div', { class: 'param', dataset: { key } },
      h('div', { class: 'param-head' }, h('label', { class: 'param-cap', for: `n-${key}` }, caption), helpBtn(caption, gh), desc ? h('span', { class: 'param-desc', title: desc }, desc) : null,
        h('span', { class: 'param-num' }, num, h('span', { class: 'u' }, p.unit.trim()))),
      range, rail, h('div', { class: 'param-foot' }, foot, err, reset));
    controls[key] = { range, num, defMark, foot, reset, pos, box, caption, desc };
    return box;
  }
  // the line under a slider: what the value means where it has a name, and the default, in the page's number style ("default 2,360 L")
  const footText = (key, v, d) => {
    const same = eq(v, d);
    if (key === 'activity') return same ? `${ACTIVITY[Math.round(v)]} (default)` : `${ACTIVITY[Math.round(v)]}; default ${ACTIVITY[Math.round(d)].toLowerCase()}`;
    if (key === 'resilience') { const yr = x => (x <= 1 ? 'an average year' : `the worst year in ${fmt0(x)}`); const now = yr(v); return same ? `${now.charAt(0).toUpperCase()}${now.slice(1)} (default)` : `${now.charAt(0).toUpperCase()}${now.slice(1)}; default ${yr(d)}`; }
    const named = key === 'meategg' ? dietLevelName(v / 100) : null;
    return named ? `${named}; default ${withUnit(key, d)}` : `Default ${withUnit(key, d)}`;
  };

  const moreBtn = h('button', { type: 'button', class: 'more-btn', 'aria-expanded': 'false', 'aria-controls': 'more-settings' }, h('span', {}, 'More settings'), chevron());
  const moreCount = h('span', { class: 'note' });
  const landInputs = {};
  const landBox = (key, label, field, readonly) => {
    const input = h('input', { type: 'text', id: `land-${key}`, inputmode: 'numeric', autocomplete: 'off', readonly });
    input.addEventListener('focus', () => { input.value = input.value.replace(/[^\d.]/g, ''); input.select(); });
    input.addEventListener('blur', () => syncInputs());
    if (!readonly) input.addEventListener('change', () => {
      const raw = input.value.replace(/[^\d.]/g, ''); const v = Number(raw);
      if (raw === '' || !Number.isFinite(v)) { syncInputs(); return; }
      if (key === 'population') st.population = v; else st.land[key] = v; commit(false, 'all');
    });
    landInputs[key] = input;
    return h('div', {}, h('label', { for: `land-${key}`, title: label }, label), input);
  };
  const morePanel = h('div', { class: 'more', id: 'more-settings', hidden: true },
    h('div', { class: 'sliders' }, MORE.map(k => makeParam(k))),
    h('h3', {}, 'Land (km²) and people ', helpBtn('Land areas', help.sections.landAreas)),
    h('div', { class: 'land' }, LAND.map(l => landBox(l.key, l.label, l.field)), landBox('total', 'Total land', null, true), landBox('population', 'Current population', 'inputPopulation')));
  moreBtn.addEventListener('click', () => { const open = morePanel.hidden; morePanel.hidden = !open; moreBtn.setAttribute('aria-expanded', String(open)); });
  const settingsCard = h('section', { class: 'card settings', 'aria-labelledby': 'settings-h' },
    h('div', { class: 'settings-head' }, h('h2', { id: 'settings-h' }, 'How people live'),
      h('span', { class: 'marks-key', 'aria-hidden': 'true' }, h('span', {}, h('i', { class: 'mk def' }), 'Default for this place (Today or Long term)'))),
    h('div', { class: 'sliders' }, MAIN.map(k => makeParam(k))),
    h('div', { class: 'more-row' }, moreBtn, moreCount), morePanel);

  // ---- below the fold ----------------------------------------------------------------------------------------------------------------
  const whyNote = h('p', {});
  const useLegend = h('div'); let useSegs = [];
  const useChart = ch.responsive(w => ch.stackedBar(useSegs, w));
  useLegend.className = 'legend-row';
  let foodRows = [];
  const foodChart = ch.responsive(w => ch.rankedBars(foodRows, w, { labelW: w < 420 ? 128 : 150 }));
  const whySec = h('section', { class: 'sec', 'aria-labelledby': 'why-h' }, h('div', { class: 'sec-head' }, h('h2', { id: 'why-h' }, 'Why'), whyNote),
    h('div', { class: 'why' },
      ch.figure({ title: 'Land by use', note: 'Share of all land, with the population at carrying capacity. Spare land is land this way of life does not need.', chartEl: h('div', {}, useChart.el, useLegend),
        tableFn: () => ch.table(['Use', 'km²', '% of all land'], useSegs.map(x => [x.label, fmt0(x.value), fmt1(x.value / (useSegs.reduce((a, y) => a + y.value, 0) || 1) * 100)]), 'Land by use') }),
      ch.figure({ title: 'Land for food, by food type', note: 'Share of the land that grows food. The largest bars are what to change first.', chartEl: foodChart.el,
        tableFn: () => ch.table(['Food type', 'km²', '% of food land'], foodRows.map(x => [x.label, fmt0(x.km2), fmt1(x.value)]), 'Land for food by food type') })));

  const regSum = h('p', { class: 'regions-sum' }); const regUpd = h('span', { class: 'upd', hidden: true }, 'Updating the 53 regions');
  let regRows = [];
  // a keyboard choice keeps focus on the bar; a click also scrolls up to the answer
  const pickFromChart = (id, byKey) => { pickZone(id); if (!byKey) scrollTo({ top: 0, behavior: 'smooth' }); };
  const statusKey = () => ch.legend([{ color: 'var(--under)', label: 'Under capacity' }, { color: 'var(--over)', label: 'Over capacity' }, { color: 'var(--accent)', label: 'The place you chose' }]);
  const regChart = ch.responsive(w => ch.regionsChart(regRows, w, { onPick: pickFromChart }));
  const regCard = h('div', { class: 'card regions', id: 'regions-card' }, h('div', { class: 'fig-h' }, regSum, regUpd), statusKey(), regChart.el);
  const regTable = () => ch.table(['Region', 'Capacity', 'Population', '% of capacity'], regRows.map(r => [r.name, fmt0(r.cap), fmt0(r.pop), Number.isFinite(r.pct) ? fmt1(r.pct) : 'no capacity']), 'All regions');
  const regTableBtn = h('button', { type: 'button', class: 'linkbtn', 'aria-pressed': 'false' }, 'Table');
  regTableBtn.addEventListener('click', () => {
    const on = regTableBtn.getAttribute('aria-pressed') !== 'true'; regTableBtn.setAttribute('aria-pressed', String(on)); regTableBtn.textContent = on ? 'Chart' : 'Table';
    regCard.lastChild.replaceWith(on ? regTable() : regChart.el);
    if (!on) regChart.redraw();
  });
  const regSec = h('section', { class: 'sec', id: 'all-regions', 'aria-labelledby': 'regions-h' },
    h('div', { class: 'sec-head' }, h('h2', { id: 'regions-h' }, 'All regions'), h('p', {}, 'Current population as a percentage of carrying capacity, each region with its own land and people and the settings above. Select a region to choose it.'), regTableBtn), regCard);

  const ex = { scale: h('div', { class: 'body' }), types: h('div', { class: 'body' }), diet: h('div', { class: 'body' }) };
  let typeRows = [];
  const typeChart = ch.responsive(w => h('div', {}, ch.pairedBars(typeRows, w, { a: { name: 'Existing land', color: 'var(--s-other)' }, b: { name: 'Used at carrying capacity', color: 'var(--s1)' } }),
    ch.legend([{ color: 'var(--s-other)', label: 'Existing land' }, { color: 'var(--s1)', label: 'Used at carrying capacity' }])));
  const typesNote = h('p', { class: 'note' });
  ex.types.append(h('p', { class: 'note' }, 'Better land can do the work of poorer land: cropping land can be grazed, but pasture cannot grow crops, so a type can use more land than there is of it. The bars show which land runs short here.'), typesNote, typeChart.el);
  // compare regions (the old dashboard's "Compare zones"): the regions of the chosen state, or Australia and the states; All regions above has every region
  let cmpMode = 'near', cmpRows = [], cmpTitle = '';
  const cmpPick = h('select', { id: 'compare-set', 'aria-label': 'Places to compare' }, h('option', { value: 'near' }, 'Regions of this state'), h('option', { value: 'states' }, 'Australia and the states'));
  const cmpChart = ch.responsive(w => ch.regionsChart(cmpRows, w, { onPick: pickFromChart, aria: `${cmpTitle}, ranked by current population as a percentage of carrying capacity` }));
  const cmpHead = h('p', { class: 'note', id: 'compare-title' });
  ex.compare = h('div', { class: 'body' }, h('div', { class: 'compare-ctl' }, h('label', { for: 'compare-set' }, 'Show'), cmpPick), cmpHead,
    ch.figure({ title: 'Current population as a % of carrying capacity', note: 'Each place with its own land and people and the settings above. Above 100% is over capacity. Select a bar to choose that place.', chartEl: cmpChart.el,
      tableFn: () => ch.table(['Place', 'Capacity', 'Population', '% of capacity'], cmpRows.map(r => [r.name, fmt0(r.cap), fmt0(r.pop), Number.isFinite(r.pct) ? fmt1(r.pct) : 'no capacity']), cmpTitle), cls: 'fig-plain' }));
  cmpPick.addEventListener('change', () => { cmpMode = cmpPick.value; renderCompare(); });
  const det = (title, sub, body, id) => h('details', { id }, h('summary', {}, title, sub ? h('span', {}, sub) : null), body);
  const cmpDetails = det('Compare regions', 'the regions of this state, or Australia and the states', ex.compare, 'explore-compare');
  const scaleDetails = det('The scale effect', 'one unit, or every region supporting itself', ex.scale, 'explore-scale');
  const exploreSec = h('section', { class: 'sec', 'aria-labelledby': 'explore-h' }, h('div', { class: 'sec-head' }, h('h2', { id: 'explore-h' }, 'Explore further')),
    h('div', { class: 'card explore' },
      scaleDetails,
      det('Land by type', 'existing and used at capacity', ex.types, 'explore-types'),
      det('Diet detail', 'per person per day', ex.diet, 'explore-diet'),
      cmpDetails,
      det('Share or download', 'a link to these settings, or the numbers as CSV', h('div', { class: 'body' },
        h('p', { class: 'note' }, 'The link holds the place and every setting you changed, and opens the same view.'),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'btn', onclick: () => copyLink() }, 'Copy link'), h('button', { type: 'button', class: 'btn', onclick: () => downloadCsv() }, 'Download CSV'))), 'explore-share')));
  exploreSec.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) { typeChart.redraw(); cmpChart.redraw(); if (d === cmpDetails) renderCompare(); } }));

  // ---- state ----------------------------------------------------------------------------------------------------------------------------
  const region = () => regions[st.zone];
  const currentDefaults = () => region().presets[st.preset];
  function pickZone(id) { if (broken) return; if (id === st.zone) { syncInputs(); return; } st.zone = id; st.land = {}; st.population = null; commit(true, 'zone'); }
  function syncInputs() {
    const reg = region(), def = currentDefaults();
    picker.set(st.zone);
    // map: a region alone, a state's regions, or all of them, with an outline around the choice
    const fill = reg.kind === 'nation' ? rankIds : reg.kind === 'state' && reg.children.length ? reg.children : [st.zone];
    const mode = reg.kind === 'nation' ? 'outline' : reg.kind === 'state' && reg.children.length ? 'tint' : 'fill';
    locator.show(fill, nameOf(st.zone), reg.kind === 'state' && reg.children.length ? locator.stateRings(st.zone) : locator.zoneRings(st.zone), mode);
    const sel = inputsFor(reg, st, true); const area = LAND_KEYS.reduce((a, k) => a + sel[k], 0);
    const what = reg.kind === 'nation' ? 'The whole country as one unit, made of 53 regions.' : reg.kind === 'state' ? (reg.children.length ? `The whole state as one unit, made of ${reg.children.length} regions.` : 'A territory, counted as one region.') : `A natural resource management region of ${nameOf(reg.parent)}.`;
    placeNote.replaceChildren(h('b', { class: 'place-name', id: 'place-name' }, picker.fullName(st.zone)), what, ' ', h('b', {}, `${fmt0(area)} km²`), ' of land, ', h('b', {}, `${people(sel.population)} people`), '.');
    for (const k of Object.keys(PARAMS)) {
      const c = controls[k]; const p = PARAMS[k]; const v = st.overrides[k] ?? def[k]; const d = shown(k, v), dd = shown(k, def[k]);
      c.range.value = d; if (document.activeElement !== c.num) c.num.value = d;
      c.defMark.style.left = `${c.pos(dd)}%`;
      c.foot.textContent = MORE_KEYS.has(k) ? `${c.desc}; ${footText(k, d, dd).replace(/^D/, 'd')}` : footText(k, d, dd); c.reset.hidden = !(k in st.overrides); c.box.classList.toggle('changed', k in st.overrides);
      c.range.setAttribute('aria-valuetext', withUnit(k, d));
    }
    // a diet with no meat (Meat and eggs at 2.5% or below): the Red meat setting has no effect, and says so
    const noMeat = (st.overrides.meategg ?? def.meategg) <= NO_MEAT_AT_OR_BELOW + 1e-12; const rm = controls.redmeat;
    rm.box.classList.toggle('inert', noMeat);
    if (noMeat) { rm.foot.textContent = 'No effect: this diet has no meat'; rm.range.setAttribute('aria-valuetext', `${withUnit('redmeat', shown('redmeat', st.overrides.redmeat ?? def.redmeat))}, no effect: this diet has no meat`); }
    for (const k of LAND_KEYS) { if (document.activeElement !== landInputs[k]) landInputs[k].value = fmt0(sel[k]); landInputs[k].classList.toggle('changed', k in st.land); }
    landInputs.total.value = fmt0(area);
    if (document.activeElement !== landInputs.population) landInputs.population.value = fmt0(sel.population); landInputs.population.classList.toggle('changed', st.population != null);
    const nMore = moreChanged(st);
    moreCount.textContent = nMore ? `${nMore} changed in More settings` : 'Farming, textiles, fuel, timber, infrastructure, nature reserve, recycling, land and population';
    const act = activeScenario();
    for (const sc of SCENARIOS) scenBtns[sc.id].setAttribute('aria-pressed', String(sc.id === act));
    customTag.hidden = act !== 'custom';
    const diet = activeDiet(st, reg.presets);
    for (const d of DIETS) dietBtns[d.id].setAttribute('aria-pressed', String(d.id === diet));
    choiceDesc.textContent = choiceLine(act, diet, reg.presets);
    document.title = `${nameOf(st.zone)} | Carrying Capacity Dashboard`;
  }
  const writeUrl = push => { const url = `#${encodeState(st)}`; if (url === location.hash) return; if (push) history.pushState(null, '', url); else history.replaceState(null, '', url); };
  const runHead = debounce(() => evaluateHead(), 40);
  const runRankLive = debounce(() => evaluateRank(), 120);
  /** what: 'drag' while a slider moves, 'zone' for a new place, 'all' for anything else */
  function commit(push, what) {
    writeUrl(push); syncInputs(); runHead();
    if (what === 'drag') { if (rankMs != null && rankMs <= LIVE_LIMIT_MS) runRankLive(); else markRankStale(); }
    else evaluateRank();
  }
  // a pasted link or Back: the place and settings follow the address (an old link's r is dropped when the address is rewritten)
  const resync = () => { st = decodeState(location.hash, ids); writeUrl(false); syncInputs(); evaluateHead(); evaluateRank(); };
  addEventListener('popstate', resync); addEventListener('hashchange', resync);

  // ---- evaluation -----------------------------------------------------------------------------------------------------------------------
  // The model file could not be loaded (V64 item 5): the tiles say so instead of "Calculating", and every control is switched off, as when the regions file fails.
  let broken = false;
  function modelFailed(e) {
    console.error(e); broken = true; answerCard.classList.remove('busy');
    ans.title.textContent = 'The figures could not be loaded';
    ans.capV.textContent = 'Not available'; ans.capK2.textContent = ''; ans.capV.removeAttribute('title');
    ans.pctK.textContent = 'Current population is'; ans.pctV.textContent = 'Not available'; ans.ofK.hidden = true; ans.status.hidden = true; ans.scale.hidden = true;
    ans.sentence.textContent = 'The figures could not be loaded. Please reload the page.';
    regSum.textContent = 'The figures could not be loaded. Please reload the page.'; regUpd.hidden = true; regCard.classList.remove('updating');
    root.classList.add('failed');
    root.querySelectorAll('input, select, textarea, button:not(.help)').forEach(el => { el.disabled = true; });
  }
  async function evaluateHead() {
    const my = ++gen; const reg = region(); const sel = inputsFor(reg, st, true);
    const slow = setTimeout(() => answerCard.classList.add('busy'), 150);
    let res; try { res = await head.evaluate([{ zone: st.zone, inputs: sel }], my); } catch (e) { clearTimeout(slow); modelFailed(e); return; }
    clearTimeout(slow); if (my !== gen || !res) return;
    answerCard.classList.remove('busy');
    last = { reg, sel, r: res[0], zone: st.zone };
    renderAnswer(); renderWhy(); renderExplore(); if (cmpDetails.open) renderCompare();
    loadPlaces();
  }
  const rankKey = () => JSON.stringify([st.preset, st.overrides, rankIds.includes(st.zone) && (Object.keys(st.land).length || st.population != null) ? [st.zone, st.land, st.population] : null]);
  function markRankStale() { regCard.classList.add('updating'); regUpd.hidden = false; }
  async function evaluateRank() {
    const key = rankKey();
    if (rank && rank.key === key) { renderRegions(); renderScale(); return; }
    const my = ++rankGen; markRankStale();
    const jobs = rankIds.map(id => ({ zone: id, inputs: inputsFor(regions[id], st, id === st.zone) }));
    const t0 = performance.now(); let res;
    try { res = await ranker.evaluate(jobs, my); } catch { return; }
    if (my !== rankGen || !res) return;
    rankMs = ranker.lastMs; rankBusyMs = ranker.lastBusy;
    regCard.dataset.recomputeMs = rankMs.toFixed(0); regCard.dataset.evalMs = rankBusyMs.toFixed(0); regCard.dataset.roundTripMs = (performance.now() - t0).toFixed(0);
    regCard.dataset.mode = rankMs <= LIVE_LIMIT_MS ? 'live' : 'after-drag';   // a code value, not shown: 'live' while a slider moves, or once it is let go
    rank = { key, by: Object.fromEntries(rankIds.map((id, i) => [id, { cap: res[i].capacity, pop: jobs[i].inputs.population }])) };
    regCard.classList.remove('updating'); regUpd.hidden = true;
    renderRegions(); renderScale();
  }

  // ---- render ----------------------------------------------------------------------------------------------------------------------------
  // The headline (decision 172): what the place could support as a multiple of its current population, then the percentage tile. "Support", not
  // "feed": the number covers food, fibre, timber and fuel. Over capacity means the capacity is below the current population, and the words
  // always say which side of it the place is on, however close (no "about", no third state at 100%).
  function renderAnswer() {
    const { r, sel } = last; const cap = r.capacity, pop = sel.population; const pct = cap > 0 ? pop / cap * 100 : Infinity;
    const over = pct > 100; const name = nameOf(last.zone);
    ans.title.textContent = `Can ${name} support its people?`;
    const none = !(cap > 0); const m = none ? { v: 'No one', rest: 'from its own land' } : pop > 0 ? multiple(cap, pop) : { v: people(cap), rest: 'people' };
    // the first tile gives the number of people (Murray 2026-12-20: the multiple only restated the percentage tile inverted); the sentence keeps the multiple
    const t = none ? { v: 'No one', rest: 'from its own land' } : cap >= 1e6 ? { v: fmt1(cap / 1e6), rest: 'million people' } : { v: fmt0(cap), rest: 'people' };
    ans.capV.textContent = t.v; ans.capK2.textContent = t.rest; ans.capV.title = `Carrying capacity: ${fmt0(cap)} people`;
    // a place with no capacity: the second tile says so in words, not "No capacity of capacity"
    ans.pctK.textContent = none ? 'Carrying capacity is' : 'Current population is'; ans.ofK.hidden = none;
    ans.pctV.textContent = none ? 'None' : `${pct >= 10 ? fmt0(pct) : fmt1(pct)}%`;
    ans.status.hidden = false; ans.status.replaceChildren(svgIcon(over ? 'over' : 'under'), over ? 'Over capacity' : 'Under capacity');
    const clause = sentenceClause(activeScenario(), activeDiet(st, region().presets));
    if (none) ans.sentence.replaceChildren(`${name} could not support anyone from its own land`, clause ? `, ${clause}.` : '.');
    else { const fig = sentenceFigures(cap, pop, m); ans.sentence.replaceChildren(`${name} could support `, h('b', { id: 'answer-capacity', title: `${fmt0(cap)} people` }, `${fig.cap} people`), `, ${m.v === 'All' || m.v === 'Just under' ? `${m.v.toLowerCase()} ${m.rest}` : `${m.v} ${m.rest}`} of ${fig.pop}`, clause ? `, ${clause}.` : ', under these settings.'); }
  }
  function renderWhy() {
    const { r } = last; const name = nameOf(last.zone);
    whyNote.textContent = `Which land and foods drive the answer for ${name}.`;
    useSegs = [
      { label: 'Food', value: r.requirements[10][1], color: 'var(--s1)', ink: 'var(--s1-ink)' },
      { label: 'Fuel, textiles and timber', value: r.requirements[11][1] + r.requirements[12][1] + r.requirements[13][1], color: 'var(--s2)', ink: 'var(--s2-ink)' },
      { label: 'Infrastructure', value: r.requirements[14][1], color: 'var(--s3)', ink: 'var(--s3-ink)' },
      { label: 'Nature reserve', value: r.requirements[15][1], color: 'var(--s4)', ink: 'var(--s4-ink)' },
      { label: 'Spare land', value: r.excess[5][0], color: 'var(--s-other)', ink: 'var(--s-other-ink)' },
    ];
    const tot = useSegs.reduce((a, x) => a + Math.max(0, x.value), 0) || 1;
    useLegend.replaceChildren(ch.legend(useSegs.map(x => ({ color: x.color, label: x.label, value: ch.pctLabel(Math.max(0, x.value) / tot * 100) }))));   // in bar order, left to right
    useChart.redraw();
    const foodTot = r.requirements[10][1] || 1;
    foodRows = FOODS.map((label, i) => ({ label, km2: r.requirements[i][1], value: r.requirements[i][1] / foodTot * 100 }))
      .map(x => ({ ...x, tip: [`${fmt1(x.value)}% of food land`, `${x.label}: ${fmt0(x.km2)} km²`], aria: `${fmt1(x.value)}% of food land, ${fmt0(x.km2)} square kilometres` }))
      .sort((a, b) => b.value - a.value);
    foodChart.redraw();
  }
  function renderRegions() {
    if (!rank) return; const reg = region();
    const on = new Set(reg.kind === 'nation' ? [] : reg.kind === 'state' && reg.children.length ? reg.children : [st.zone]);
    let rows = rankIds.map(id => { const x = rank.by[id]; return { id, name: nameOf(id), cap: x.cap, pop: x.pop, pct: x.cap > 0 ? x.pop / x.cap * 100 : Infinity, on: on.has(id) }; });
    rows.sort((a, b) => (b.pct === a.pct ? 0 : !Number.isFinite(b.pct) ? 1 : !Number.isFinite(a.pct) ? -1 : b.pct - a.pct));
    rows = rows.map((x, i) => ({ ...x, label: i < 3 || i >= rows.length - 3 }));
    regRows = rows;
    const over = rows.filter(x => x.pct > 100); const popOver = over.reduce((a, x) => a + x.pop, 0), popAll = rows.reduce((a, x) => a + x.pop, 0);
    regSum.replaceChildren(h('b', {}, `${over.length} of ${rows.length} regions`), ` have more people than their land could support under these settings, home to ${fmt0(popOver / popAll * 100)}% of the population.`,
      reg.kind === 'nation' ? ' Choose a state or a region to highlight it.' : '');
    if (regCard.lastChild === regChart.el) regChart.redraw(); else regCard.lastChild.replaceWith(regTable());
  }
  function renderScale() {
    const reg = region(); const typed = Object.keys(st.land).length > 0 || st.population != null; const name = nameOf(st.zone);
    ans.scale.hidden = true;
    if (!reg.parts.length) { ex.scale.replaceChildren(h('p', {}, `${name} is a single region. Choose Australia or a state to compare the whole with the sum of its regions.`)); return; }
    if (typed) { ex.scale.replaceChildren(h('p', { class: 'note' }, 'The comparison uses each region\u2019s own land and population, so it is hidden while land areas or population are typed in.')); return; }
    if (!rank || rank.key !== rankKey() || !last || last.zone !== st.zone) { ex.scale.replaceChildren(h('p', { class: 'note' }, 'Calculating the regions.')); return; }
    const sum = reg.parts.reduce((a, id) => a + (rank.by[id]?.cap || 0), 0); const one = last.r.capacity; const ratio = one > 0 ? sum / one * 100 : 0;
    // under 100%: land spare in one region cannot cover a shortfall in another. Over 100%: each region is costed with its own yields, the whole with its average yields (V62 item 2)
    const why = ratio < 100 ? 'land that is spare in one region cannot make up a shortfall in another.'
      : `here the regions together support more than ${name} as one unit, because each region is costed with its own crop and pasture yields and ${name} with its average yields.`;
    ex.scale.replaceChildren(h('div', { class: 'pair-tiles' }, h('div', { class: 'pt' }, h('div', { class: 'k' }, `${name} as one unit`), h('div', { class: 'v' }, fmt0(one))),
      h('div', { class: 'pt' }, h('div', { class: 'k' }, `Sum of its ${reg.parts.length} regions`), h('div', { class: 'v' }, fmt0(sum)))),
      h('p', {}, `If each region had to support itself from its own land, the total capacity would be ${fmt0(ratio)}% of the one-unit figure: ${why}`));
    // under the headline: why the whole can be under capacity while some of its regions are over (V63 item 3)
    const pop = last.sel.population; const over = reg.parts.filter(id => rank.by[id] && rank.by[id].pop > rank.by[id].cap).length;
    const lead = over ? `${over} of its ${reg.parts.length} regions ${over === 1 ? 'is' : 'are'} over capacity, as each region on its own has only its own land.` : `None of its ${reg.parts.length} regions is over capacity.`;
    ans.scale.replaceChildren(`${lead} If every region had to support itself, the total would be ${people(sum)} people${sum < pop ? `, fewer than the ${people(pop)} who live here` : ''}. `,
      h('a', { href: '#explore-scale', onclick: e => { e.preventDefault(); scaleDetails.open = true; jump(scaleDetails, scaleDetails.querySelector('summary')); } }, 'The scale effect'));
    ans.scale.hidden = false;
  }
  async function renderCompare() {
    const reg = region(); const stateId = reg.kind === 'region' ? reg.parent : reg.kind === 'state' ? st.zone : null;
    const near = cmpMode === 'near' && stateId != null && regions[stateId].children.length > 0;
    const list = near ? regions[stateId].children : [1, ...regions[1].children];
    const title = near ? `Regions of ${nameOf(stateId)}` : 'Australia and the states';
    cmpPick.value = near ? 'near' : 'states';                  // what is shown; cmpMode keeps the choice, so a region later shows its state
    cmpHead.textContent = cmpMode === 'near' && !near && reg.kind !== 'nation' ? `${nameOf(st.zone)} is counted as one region, so Australia and the states are shown.` : `${title}.`;
    const my = gen; const jobs = list.map(id => ({ zone: id, inputs: inputsFor(regions[id], st, id === st.zone) }));
    let res; try { res = await head.evaluate(jobs, my); } catch { return; }
    if (!res || my !== gen) return;
    cmpTitle = title;
    cmpRows = list.map((id, i) => { const cap = res[i].capacity, pop = jobs[i].inputs.population; return { id, name: nameOf(id), cap, pop, pct: cap > 0 ? pop / cap * 100 : Infinity, on: id === st.zone, label: true }; })
      .sort((a, b) => (b.pct === a.pct ? 0 : !Number.isFinite(b.pct) ? 1 : !Number.isFinite(a.pct) ? -1 : b.pct - a.pct));
    ex.compare.dataset.rows = String(cmpRows.length);
    cmpChart.redraw();
  }
  function renderExplore() {
    const { r } = last;
    typeRows = LAND_TYPES.map((label, i) => ({ label, a: r.existing[i], b: r.used[i] })); typeChart.redraw();
    // which of cropping and pasture runs short here (pasture short: cropping land is grazed; else cropping runs out with pasture to spare)
    const [cE, pE] = [r.existing[0], r.existing[1]], [cU, pU] = [r.used[0], r.used[1]];
    typesNote.textContent = pU > pE + 0.5 ? `Here pasture runs short: ${fmt0(pU - pE)} km² of cropping land is grazed to make up the difference.`
      : cE > 0 && cU >= cE - 0.5 ? `Here cropping land runs out first, with ${fmt0(pE - pU)} km² of pasture to spare.`
      : 'Here neither cropping land nor pasture runs short.';
    const d = r.diet;
    ex.diet.replaceChildren(ch.table(['Measure', 'Per person per day'], [['Energy', `${fmt0(d.energy)} kJ`], ['Protein', `${fmt0(d.protein)} g`], ['Fat', `${fmt0(d.fat)} g`], ['Carbohydrate', `${fmt0(d.carbs)} g`], ['of which sugar', `${fmt0(d.sugar)} g`], ['Dietary fibre', `${fmt0(d.fibre)} g`]], 'Diet per person per day'),
      h('p', { class: 'note' }, `Computed from the foods of the national dietary modelling, each broken into raw commodities. The foods are those this place can grow, so the energy differs from place to place: here it is ${fmt0(d.energy)} kJ a day at the ${ACTIVITY[Math.round(last.sel.activity)].toLowerCase()} activity level${last.zone === 1 ? '' : ', and for Australia as a whole about 7,400 kJ at the sedentary level'}. Moderate and high activity give more.`));
    renderScale();
  }

  // ---- actions ---------------------------------------------------------------------------------------------------------------------------
  function toast(msg) { const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t); setTimeout(() => t.remove(), 2200); }
  async function copyLink() { try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { prompt('Copy this link', location.href); } }
  // the CSV: the page's names and units, plain numbers a spreadsheet reads as numbers, and a pointer to Methods for the sources and years
  function downloadCsv() {
    if (!last) return; const { sel, r } = last; const name = nameOf(last.zone); const q = v => `"${String(v).replaceAll('"', '""')}"`;
    const methods = new URL('methods.html#data-used', base).href; const num = v => (Number.isFinite(v) ? v : '');
    const lines = [['# Carrying Capacity Dashboard'], [`# Sources and years of each input: Methods, Data used (${methods})`], [`# Link to these settings: ${location.href}`], ['# Percent settings are shown as on the page'], [], ['item', 'value', 'unit']];
    lines.push(['place', name, ''], ['scenario', (SCENARIOS.find(s => s.id === activeScenario()) || { label: 'Custom' }).label, ''], ['diet', (DIETS.find(d => d.id === activeDiet(st, region().presets)) || { label: 'Custom' }).label, ''], ['defaults', st.preset === 'long' ? 'Long term' : 'Today', '']);
    LAND.forEach(l => lines.push([`Land area: ${l.label}`, Math.round(sel[l.key]), 'km²'])); lines.push(['Current population', Math.round(sel.population), 'people']);
    [...MAIN, ...MORE].forEach(k => lines.push([PARAMS[k].caption, shown(k, sel[k]), PARAMS[k].unit.trim() || PARAMS[k].desc]));
    lines.push([], ['Carrying capacity population', Math.round(r.capacity), 'people'], ['Current population as % of capacity', r.capacity > 0 ? num(Number((sel.population / r.capacity * 100).toFixed(1))) : 'no capacity', '%']);
    LAND_TYPES.forEach((n, i) => lines.push([`${n}: existing`, Math.round(r.existing[i]), 'km²'], [`${n}: used at capacity`, Math.round(r.used[i]), 'km²']));
    lines.push(['Spare land', Math.round(r.excess[5][0]), 'km²']); FOODS.forEach((n, i) => lines.push([`Land for ${n.toLowerCase()}`, Math.round(r.requirements[i][1]), 'km²']));
    // a byte order mark, so a spreadsheet reads km², m² and m³ as UTF-8
    const blob = new Blob(['\ufeff', lines.map(l => l.map(q).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `carrying-capacity-${name.replace(/[^A-Za-z0-9]+/g, '-')}.csv` }); document.body.append(a); a.click(); a.remove();
  }

  // ---- purpose: the first sentence always shows; on a phone the rest sits under "More about this dashboard" so the answer stays on the first screen ----
  const purpose = h('div', { class: 'purpose' },
    h('p', { class: 'lead' }, 'How many people could a place support from its own land?'),
    h('details', {}, h('summary', {}, 'More about this dashboard'),
      h('p', {}, 'This dashboard lets you explore that question for Australia, its states and 53 regions, and test \u201Cwhat if\u201D situations: a different diet, less food waste, organic farming, a run of bad years, more or less land set aside for nature. Each answer is a limit set by land, not a forecast. Changing the settings shows which assumptions matter most.')));
  { const wide = matchMedia('(min-width: 761px)'), det = purpose.querySelector('details'); const sync = () => { det.open = wide.matches; }; sync(); wide.addEventListener('change', sync); }

  // ---- assemble --------------------------------------------------------------------------------------------------------------------------
  root.replaceChildren(h('div', { class: 'wrap' }, purpose, h('div', { class: 'top' }, placeCard, answerCard), scenCard, settingsCard, whySec, regSec, exploreSec), dialog);
  writeUrl(false); syncInputs(); evaluateHead(); evaluateRank();
}
