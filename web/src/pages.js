// Text pages: methods, what has changed since 2011, and about.
import { h } from './lib.js';
import { PARAMS, GROUPS, LAND } from './params.js';
import { REPO } from './layout.js';
import help from './data/help.json';
import { TERMS, SORTS, verdictNote, ratioText, changeText, millions, signedMillions, statusText, verdictText, flagText, sortRegions, flipSentences, CATEGORIES, categoryOf } from './since2011.js';
import { makeStatusMap, swatch } from './ui/statusmap.js';
import zonesUrl from './data/zones.json?url';

const THESIS = 'https://eprints.qut.edu.au/67485/';
// where the sources of the 2025 data are listed: every dataset with its origin, date, checksum and what was taken from it
export const SOURCES_2025 = `${REPO}/blob/main/qa/sources_register.csv`;
const trustedLinks = el => { el.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; }); return el; };
const page = (...kids) => h('div', { class: 'page' }, ...kids);

export function mountMethods(root) {
  const params = GROUPS.map(g => {
    const gh = help.groups[g.id];
    return h('section', {}, h('h2', {}, gh.title.trim().charAt(0) + gh.title.trim().slice(1).toLowerCase()),
      gh.html ? trustedLinks(h('div', { class: 'help-html', html: gh.html })) : null,
      g.params.map(k => { const p = PARAMS[k], ph = help.params[p.help];
        return h('details', {}, h('summary', {}, p.caption, h('span', { class: 'param-desc' }, '  ', p.desc)), ph ? trustedLinks(h('div', { class: 'help-html', html: ph })) : h('p', { class: 'scope-note' }, `Range ${p.min} to ${p.max}${p.unit}. See the group description above.`)); }));
  });
  root.replaceChildren(page(
    h('h1', {}, 'Methods'),
    h('p', {}, 'The dashboard estimates how many people a landscape could support from its own land, if the population produced everything it consumed within the boundary. It is a land budget for food, textiles, timber and liquid fuel. It does not model water, electricity, shelter beyond land area, trade or environmental damage, so its answers are limits on land rather than forecasts.'),
    h('div', { class: 'callout' }, 'Everything here is described in full in ', h('a', { href: THESIS }, 'the thesis'), ', chapter 8. The model itself is an Excel workbook in the ', h('a', { href: REPO }, 'repository'), '; the website evaluates that workbook in your browser.'),
    h('p', { id: 'data-2025' }, 'The dashboard opens on the 2025 data, whose sources are listed in the ', h('a', { href: SOURCES_2025 }, 'sources register'), ' of the repository; the Data used table below describes the 2011 data.'),
    h('h2', {}, 'How an estimate is made'),
    h('ol', {}, [
      'Choose a zone. Each zone has default areas of five land types (cropping, pasture, non-agricultural, infrastructure, nature reserve) and a current population.',
      'The diet is built from about 750 foods, each broken into raw commodities such as wheat or canola. Serving sizes and amounts follow national dietary modelling and change with activity level and the share of meat, eggs and dairy.',
      'Losses are applied at six stages, from inedible portions and cooking to consumer, retail, processing and farm. Only consumer, retail and farm-to-retail waste are treated as avoidable, and the waste slider changes those.',
      'Each commodity’s demand is divided by its yield for the zone. Yields are five-year ABS averages, adjusted for organic and irrigation choices and for the climate time frame you pick. The result is land per person.',
      'Biofuel, textiles and timber add land per person in the same way. Infrastructure and nature reserve are set directly.',
      'Land is not interchangeable. Cropping land can do any job, pasture all but cropping, and the rest only forestry and infrastructure. The model re-allocates land by that rule to give the largest population that every demand can be met for.',
      'Land left over is excess land. A zone is over capacity when its current population exceeds the estimate.']
      .map(t => h('li', {}, t))),
    h('h2', {}, 'The scale effect'),
    h('p', {}, 'A zone treated as one unit usually supports more people than the sum of its regions each treated as self-sufficient, because a surplus of pasture in one region cannot fill a shortage of cropping land in another. The dashboard shows both figures under Explore further, The scale effect. The thesis (section 9.4) reports 40 million for Australia as one unit and 23 million as the sum of its regions.'),
    h('h2', {}, 'Land and population'),
    LAND.concat([{ key: 'p', label: 'Current population', field: 'inputPopulation' }]).map(l => { const t = help.areas[l.field]; return t ? h('details', {}, h('summary', {}, l.label), trustedLinks(h('div', { class: 'help-html', html: t.html }))) : null; }),
    h('h2', {}, 'Parameters'),
    h('p', {}, 'The text below is carried over unchanged from the 2011 page, so figures such as “average Australian estimate” refer to 2011 conditions.'),
    params,
    h('h2', {}, 'Data used'),
    h('table', { class: 'data' }, h('thead', {}, h('tr', {}, ['Input', 'Source', 'Period'].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, [
      ['Crop yields and land use by region', 'Australian Bureau of Statistics, agricultural commodities by NRM region', '2005-06 to 2009-10, five-year average'],
      ['Nature reserve and infrastructure land', 'ABARES land use of Australia; thesis estimates', '2005-06'],
      ['Population', 'ABS for Australia and states; NRM bodies and published papers for regions', 'Around 2010'],
      ['Diet and serving sizes', 'NHMRC food guidance modelling; ABS national nutrition survey', '1995 and 2011'],
      ['Climate variability', 'ABS historical yields of wheat, oats and barley by state', '1861 to 2010']].map(r => h('tr', {}, r.map(c => h('td', {}, c)))))),
    h('h2', {}, 'Known limits'),
    h('ul', {}, [
      'Pasture is treated as equally productive across a zone, yet red meat takes most of the land for food, so this assumption drives much of the answer.',
      'Irrigation has no water limit. The slider is irrigated share of all farmland, and a flat 55 percent yield uplift applies to every crop.',
      'The climate variability series ends in 2010 and assumes the future resembles the past.',
      'Regional state and national populations in the 2011 data set do not add up exactly, which affects state-level over and under capacity but not capacity itself.'].map(t => h('li', {}, t)),),
    h('p', {}, 'These and other findings from auditing the model are written up in the ', h('a', { href: `${REPO}/tree/main/analysis` }, 'analysis folder'), ' of the repository.')));
}

export function mountChanges(root) {
  const body = h('div', {}, h('p', {}, 'Loading...'));
  root.replaceChildren(h('div', { class: 'page wide' },
    h('h1', {}, 'Since 2011'),
    h('p', {}, 'This page sets two data sets side by side, both run on the same corrected method. The 2011 data are the zones, land areas, populations and yields of the thesis, with the errors found since corrected, and with the 2011 populations taken from the Australian Bureau of Statistics. The 2025 data are built from the newest sources. Capacity is the number of people a zone’s own land could support, and a zone is over capacity when its population is larger than that. The short-term settings are the usual diet and farming; the long-term settings are a lower-meat diet with organic farming and recycling.'),
    h('div', { class: 'callout' }, 'The dashboard opens on the 2025 data. ', h('a', { id: 'open-2011', href: 'index.html#r=2011-fixed-3' }, 'Explore the 2011 data in the dashboard'), '.'),
    body,
    h('h2', {}, 'Corrections'),
    h('p', {}, 'Errors found in the thesis model and the papers, with the evidence and the size of each, are listed in ', h('a', { href: `${REPO}/blob/main/ERRATA.md` }, 'the corrections record'), '.'),
    h('p', { class: 'scope-note papers' }, 'Two journal papers on these results are in preparation.')));
  fillSince(body);
}

const dataUrl = name => new URL(import.meta.env.BASE_URL, location.href).href + `data/${name}`;
const th = (text, attrs = {}) => h('th', { scope: 'col', ...attrs }, text);
const cap = text => h('caption', { class: 'cap' }, text);

async function fillSince(box) {
  try {
    const [d, geo] = await Promise.all([fetch(dataUrl('since_2011.json')).then(r => r.json()), fetch(zonesUrl).then(r => r.json())]);
    const n = d.national, au = n.australia;
    const row = (label, f) => h('tr', {}, h('th', { scope: 'row' }, label), TERMS.flatMap(([t]) => ['then', 'now'].map(w => h('td', { class: 'num' }, f(t, w)))));
    const summary = h('table', { class: 'data' },
      cap('Australia, and the number of regions over capacity.'),
      h('thead', {}, h('tr', {}, h('td', {}), TERMS.map(([, l]) => th(l, { colspan: 2, class: 'grp' }))), h('tr', {}, h('td', {}), TERMS.flatMap(() => [th('2011', { class: 'num' }), th('2025', { class: 'num' })]))),
      h('tbody', {},
        row('Population (millions)', (t, w) => millions(au[t].population[w])),
        row('Capacity (millions of people)', (t, w) => millions(au[t].capacity[w])),
        row('Capacity over population', (t, w) => ratioText(au[t].capacity_over_population[w])),
        row('Australia is', (t, w) => `${au[t].status[w]} capacity`),
        row(`Regions over capacity (of ${n.regions_over.short.of})`, (t, w) => n.regions_over[t][w])));
    const changed = h('table', { class: 'data' },
      cap('What moved Australia’s capacity between 2011 and 2025, in millions of people. Each group is the average over every order in which the layers of change can be added.'),
      h('thead', {}, h('tr', {}, th('Source of change'), TERMS.map(([, l]) => th(l, { class: 'num' })))),
      h('tbody', {}, n.what_changed.groups.map(g => h('tr', {}, h('th', { scope: 'row' }, g.label), TERMS.map(([t]) => h('td', { class: 'num' }, signedMillions(g[t]))))),
        h('tr', {}, h('th', { scope: 'row' }, 'Change in capacity'), TERMS.map(([t]) => h('td', { class: 'num' }, h('b', {}, signedMillions(n.what_changed.total[t])))))));

    // the status map: the regions by change in status, one term at a time, with its table twin
    const regionsById = new Map(d.zones.filter(z => z.region).map(z => [String(z.zone), z]));
    const nameOfZone = id => d.zones.find(z => z.zone === id)?.name ?? '';
    const smap = makeStatusMap(geo, { names: id => regionsById.get(String(id))?.name ?? '', count: n.regions_over.short.of });
    let term = 'short';
    const catLabel = c => CATEGORIES.find(x => x[0] === c)?.[1] ?? c;
    const tipLines = id => { const z = regionsById.get(id); if (!z) return ['No data']; const p = z.presets[term]; return [catLabel(categoryOf(p)), z.name, `Capacity over population: ${ratioText(p.capacity_over_population.then)} in 2011, ${ratioText(p.capacity_over_population.now)} in 2025`]; };
    const legend = h('ul', { class: 'legend smap-legend', id: 'status-legend' });
    const mapBody = h('tbody', {}); const mapCap = cap('');
    const ORDER = ['over to under', 'under to over', 'over both', 'under both'];
    const termBtns = TERMS.map(([t, l]) => h('button', { type: 'button', 'aria-pressed': String(t === term), dataset: { term: t }, onclick: () => { term = t; drawMap(); } }, l));
    const termSwitch = h('span', { class: 'switch', role: 'group', 'aria-label': 'Term' }, h('span', {}, 'Term'), h('span', { class: 'seg' }, termBtns));
    function drawMap() {
      termBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.term === term)));
      const cats = Object.fromEntries([...regionsById].map(([id, z]) => [id, categoryOf(z.presets[term])]));
      smap.el.dataset.term = term;
      smap.set(cats, tipLines);
      const count = c => Object.values(cats).filter(x => x === c).length;
      legend.replaceChildren(...CATEGORIES.map(([c, l]) => h('li', { dataset: { cat: c } }, swatch(c), h('span', {}, l), h('b', {}, String(count(c))))));
      const label = TERMS.find(x => x[0] === term)[1];
      mapCap.textContent = `${label}: the ${regionsById.size} regions by status in 2011 and in 2025, the regions that changed status first.`;
      const rows = [...regionsById.values()].sort((a, b) => ORDER.indexOf(categoryOf(a.presets[term])) - ORDER.indexOf(categoryOf(b.presets[term])) || a.name.localeCompare(b.name, 'en-AU'));
      const word = v => (v === 'over' ? 'Over' : 'Under');
      mapBody.replaceChildren(...rows.map(z => { const p = z.presets[term]; return h('tr', { dataset: { zone: String(z.zone), cat: categoryOf(p) } }, h('th', { scope: 'row', class: 'nw' }, z.name), h('td', {}, nameOfZone(z.parent)), h('td', {}, word(p.status.then)), h('td', {}, word(p.status.now)), h('td', { class: 'nw' }, statusText(p))); }));
    }
    drawMap();
    const mapSec = h('section', { class: 'smap-sec', 'aria-labelledby': 'map-h' },
      h('div', { class: 'smap-head' }, h('h2', { id: 'map-h' }, 'Where status changed'), termSwitch),
      h('p', {}, 'Each region coloured by its status with the 2011 data and with the 2025 data. Blue is under capacity and red is over; a hatch marks a region that changed status, in the colour of its 2025 status. Hover over or tap a region for its figures.'),
      smap.el, legend,
      h('details', { class: 'smap-table' }, h('summary', {}, 'The map as a table'), h('div', { class: 'scroll-x' }, h('table', { class: 'data', id: 'status-table' }, mapCap,
        h('thead', {}, h('tr', {}, th('Region'), th('State'), th('2011'), th('2025'), th('Change in status'))), mapBody))));

    // the table of regions, sortable
    const st = { key: 'name', term: 'short', dir: 'asc' };
    const sel = (label, id, opts, key) => h('label', { class: 'field inline' }, h('span', {}, label), h('select', { id, onchange: e => { st[key] = e.target.value; draw(); } }, opts.map(([v, l]) => h('option', { value: v }, l))));
    const tbody = h('tbody', {});
    const cells = (z, t) => { const p = z.presets[t]; return [h('td', { class: 'num' }, ratioText(p.capacity_over_population.then)), h('td', { class: 'num' }, ratioText(p.capacity_over_population.now)), h('td', { class: 'num' }, changeText(p.change_pct)), h('td', { class: 'nw' }, statusText(p)), h('td', { class: 'nw' }, verdictText(p)), h('td', { class: 'nw' }, flagText(p))]; };
    function draw() { tbody.replaceChildren(...sortRegions(d.zones, st.key, st.term, st.dir).map(z => h('tr', {}, h('th', { scope: 'row', class: 'nw' }, z.name), TERMS.flatMap(([t]) => cells(z, t))))); }
    draw();
    const regions = h('div', {},
      h('div', {}, sel('Sort by', 'sort-key', SORTS, 'key'), sel('Term for the sort', 'sort-term', TERMS, 'term'), sel('Order', 'sort-dir', [['asc', 'Lowest first, or A to Z'], ['desc', 'Highest first, or Z to A']], 'dir')),
      h('div', { class: 'scroll-x' }, h('table', { class: 'data' },
        cap(`The ${n.regions_over.short.of} regions, 2011 against 2025. The columns headed 2011 and 2025 are capacity over population, and Change is the change in capacity. Capacity over population is capacity divided by population: above 1 is under capacity, below 1 is over capacity.`),
        h('thead', {}, h('tr', {}, h('td', {}), TERMS.map(([, l]) => th(l, { colspan: 6, class: 'grp' }))),
          h('tr', {}, th('Region'), TERMS.flatMap(() => [th('2011', { class: 'num' }), th('2025', { class: 'num' }), th('Change', { class: 'num' }), th('Status'), th('Verdict'), th('Flag')]))),
        tbody)),
      h('p', { class: 'scope-note' }, `When a region changed status, the verdict is the test on the range of ${n.choices.wide} sampled choices. The flag is shown for every region that carries one. `, verdictNote(n.choices).flatMap(([w, t]) => [h('b', {}, w), `: ${t} `])));
    box.replaceChildren(
      h('h2', {}, 'Australia'), h('div', { class: 'scroll-x' }, summary),
      mapSec,
      h('h2', {}, 'Regions that changed status'), h('ul', {}, flipSentences(n).map(t => h('li', {}, t))),
      h('h2', {}, 'What changed in Australia’s capacity'), h('div', { class: 'scroll-x' }, changed),
      h('h2', {}, `The ${n.regions_over.short.of} regions`), regions);
  } catch (e) { box.replaceChildren(h('p', { class: 'err' }, `The comparison could not be loaded: ${e.message}`)); }
}

export function mountAbout(root) {
  root.replaceChildren(page(
    h('h1', {}, 'About'),
    h('p', {}, 'The Carrying Capacity Dashboard was created by Murray Lane as part of doctoral research at the Queensland University of Technology, with supervisors Les Dawes and Peter Grace. It was first released online in 2012. This version was rebuilt in 2026 so that it can be maintained, updated and checked.'),
    h('h2', {}, 'How to cite'),
    h('p', {}, 'Lane, M. (2014). ', h('i', {}, 'The development of a carrying capacity assessment model for the Australian socio-environmental context'), '. PhD thesis, Queensland University of Technology. ', h('a', { href: THESIS }, THESIS)),
    h('p', {}, 'Lane, M., Dawes, L. and Grace, P. (2014). The essential parameters of a resource-based carrying capacity assessment model: an Australian case study. ', h('i', {}, 'Ecological Modelling'), ' 272, 220-231.'),
    h('p', {}, 'Lane, M., Dawes, L. and Grace, P. (2015). Scalar considerations in carrying capacity assessment: an Australian example. ', h('i', {}, 'Population and Environment'), ' 36(3), 356-371.'),
    h('h2', {}, 'Open code and data'),
    h('p', {}, 'The code is under the MIT licence. The workbook, data layers and results are under Creative Commons Attribution 4.0. Everything is in the ', h('a', { href: REPO }, 'repository'), ', including the plan, the audit of the model and the saved 2011 results.'),
    h('h2', {}, 'Questions and corrections'),
    h('p', {}, 'Please raise them as an ', h('a', { href: `${REPO}/issues` }, 'issue on the repository'), '. Contact: [address to be supplied by the author]'),
    h('h2', {}, 'Acknowledgements'),
    h('p', {}, 'The original dashboard was built at the QUT Institute for Future Environments. Data come from the Australian Bureau of Statistics, ABARES, the National Health and Medical Research Council and the other sources listed under Methods.'),
    h('h2', {}, 'Disclaimer'),
    h('p', {}, 'This is a research prototype. While every effort has been made to ensure its accuracy, the developers accept no liability for any results generated.')));
}
