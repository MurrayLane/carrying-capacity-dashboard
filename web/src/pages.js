// Text pages: methods and about.
import { h } from './lib.js';
import { PARAMS, GROUPS, LAND } from './params.js';
import { REPO } from './layout.js';
import help from './data/help.json';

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
    h('p', { id: 'data-2025' }, 'The dashboard uses the 2025 data. The Data used table below gives the source and years of each input, and the ', h('a', { href: SOURCES_2025 }, 'sources register'), ' of the repository lists every dataset with its origin and date.'),
    h('h2', {}, 'How an estimate is made'),
    h('ol', {}, [
      'Choose a zone. Each zone has default areas of five land types (cropping, pasture, non-agricultural, infrastructure, nature reserve) and a current population.',
      'The diet is built from about 750 foods, each broken into raw commodities such as wheat or canola. Serving sizes and amounts follow national dietary modelling and change with activity level and the share of meat, eggs and dairy.',
      'Losses are applied at six stages, from inedible portions and cooking to consumer, retail, processing and farm. Only consumer, retail and farm-to-retail waste are treated as avoidable, and the waste slider changes those.',
      'Each commodity’s demand is divided by its yield for the zone. Yields are ABS averages over recent years (see Data used), adjusted for organic and irrigation choices and for the climate time frame you pick. The result is land per person.',
      'Biofuel, textiles and timber add land per person in the same way. Infrastructure and nature reserve are set directly.',
      'Land is not interchangeable. Cropping land can do any job, pasture all but cropping, and the rest only forestry and infrastructure. The model re-allocates land by that rule to give the largest population that every demand can be met for.',
      'Land left over is excess land. A zone is over capacity when its current population exceeds the estimate.']
      .map(t => h('li', {}, t))),
    h('h2', {}, 'The scale effect'),
    h('p', {}, 'A zone treated as one unit usually supports more people than the sum of its regions each treated as self-sufficient, because a surplus of pasture in one region cannot fill a shortage of cropping land in another. The dashboard shows both figures under Explore further, The scale effect.'),
    h('h2', {}, 'Land and population'),
    LAND.concat([{ key: 'p', label: 'Current population', field: 'inputPopulation' }]).map(l => { const t = help.areas[l.field]; return t ? h('details', {}, h('summary', {}, l.label), trustedLinks(h('div', { class: 'help-html', html: t.html }))) : null; }),
    h('h2', {}, 'Parameters'),
    params,
    h('h2', {}, 'Data used'),
    // decision 167: the 2025 data (release 2025-fixed); each source and its years from releases/2025-*/release.json, qa/sources_register.csv and the analysis READMEs (qa/reports/B161_site_2025_only.md)
    h('div', { class: 'scroll-x' }, h('table', { class: 'data', id: 'data-used' }, h('thead', {}, h('tr', {}, ['Input', 'Source', 'Years'].map(x => h('th', { scope: 'col' }, x)))), h('tbody', {}, [
      ['Cropping and pasture land', 'Australian Bureau of Statistics (ABS), Agricultural Commodities: land mainly used for crops and for grazing, by Statistical Area Level 2, given to the regions', '2020-21'],
      ['Nature reserve and total land', 'ABARES, Catchment Scale Land Use of Australia: nature conservation and managed resource protection', 'December 2023 update'],
      ['Infrastructure land', '730 m² a person, from the ABARES land use summary, times the population', 'Land use summary of 2005-06; population at 30 June 2025'],
      ['Population', 'ABS estimated resident population by Statistical Area Level 2, given to the regions in proportion to residential land', '30 June 2025'],
      ['Crop yields', 'ABS Australian Agriculture data for broadacre and horticultural crops, by Statistical Area Level 2; crops the ABS no longer reports by region follow the trend of their crop group', '2022-23 to 2024-25, three-year average'],
      ['Animal product yields', 'ABS herd and flock numbers and meat produced; wool, milk and feedlot grain follow the herds and flocks. Honey, wild fish, goat and sheep milk and timber yields are not updated: no newer figure measures the same thing', '2020-21 to 2024-25, five-year mean'],
      ['Meat and eggs share, red meat share, and the mix of red meats', 'An earlier Australian estimate, moved in line with the change in the FAO food balance sheet for Australia (the FAO does not publish these shares itself)', 'FAO change to 2021-23'],
      ['Serves of each food group, and the foods within each group', 'NHMRC food modelling for the Australian Guide to Healthy Eating (serves); ABS National Nutrition Survey (foods within each group)', 'Foods within groups: survey of 1995, not updated, as updating them changes the result by under 0.1%. The red meat split is moved in line with the FAO food balance sheet to 2021-23'],
      ['Liquid fuel and biofuel, today', 'Australian Petroleum Statistics: sales of petroleum products and of ethanol-blended fuel, per person', 'Year to June 2025'],
      ['Liquid fuel, long term', 'Australian Energy Statistics, Table F: fuel use by sector, with the thesis’s cut to each sector', '2023-24'],
      ['Timber', 'FAO forestry production and trade: sawnwood, wood-based panels and fuel wood, per person', '2021-23'],
      ['Organic farming', 'Certified organic land: Australian Organic Market Report. Organic yields: the studies listed under Agriculture above, checked against Ponisio et al. 2015 and Kniss et al. 2016', 'Market report of 2026; yield studies to 2016'],
      ['Climate variability', 'ABS historical yields of wheat, oats and barley by state', '1861 to 2024-25'],
      ['Textiles per person (23 kg a year), natural fibre share (50%) and wool share (12%)', 'Model estimates; no Australian series measures the same thing', 'Not updated'],
      ['Avoidable food waste (12% of food produced)', 'US Department of Agriculture estimates', 'Not updated'],
      ['Food waste fed to farm animals (0%)', 'Negligible at a commercial level', 'Not updated'],
      ['Activity level (sedentary)', 'A modelling choice, not a measured figure', 'Not applicable'],
      ['Irrigated share of farmland (0.7%) and its 55% yield uplift', 'ABS (uplift: ABS, 2003-04). For scale, ABS water use data for 2020-21 puts watered land at 0.5% of farmland', 'Not updated']].map(r => h('tr', {}, r.map(c => h('td', {}, c))))))),
    h('h2', {}, 'Known limits'),
    h('ul', {}, [
      'Pasture is treated as equally productive across a zone, yet red meat takes most of the land for food, so this assumption drives much of the answer.',
      'Irrigation has no water limit. The slider is irrigated share of all farmland, and a flat 55 percent yield uplift applies to every crop.',
      'The climate variability series ends in 2024-25 and assumes the future resembles the past.',
      'Some settings are not updated because no newer figure measures the same thing; they are marked "Not updated" in the Data used table.'].map(t => h('li', {}, t)),),
    h('p', {}, 'These and other findings from auditing the model are written up in the ', h('a', { href: `${REPO}/tree/main/analysis` }, 'analysis folder'), ' of the repository.')));
}

export function mountAbout(root) {
  root.replaceChildren(page(
    h('h1', {}, 'About'),
    h('p', { id: 'origin' }, 'The Carrying Capacity Dashboard was originally developed by Murray Lane at the Queensland University of Technology, as part of doctoral research supervised by Les Dawes and Peter Grace. This version was rebuilt so that it can be maintained, updated and checked.'),
    h('h2', {}, 'How to cite'),
    h('p', {}, 'Lane, M. (2014). ', h('i', {}, 'The development of a carrying capacity assessment model for the Australian socio-environmental context'), '. PhD thesis, Queensland University of Technology. ', h('a', { href: THESIS }, THESIS)),
    h('p', {}, 'Lane, M., Dawes, L. and Grace, P. (2014). The essential parameters of a resource-based carrying capacity assessment model: an Australian case study. ', h('i', {}, 'Ecological Modelling'), ' 272, 220-231.'),
    h('p', {}, 'Lane, M., Dawes, L. and Grace, P. (2015). Scalar considerations in carrying capacity assessment: an Australian example. ', h('i', {}, 'Population and Environment'), ' 36(3), 356-371.'),
    h('h2', {}, 'Open code and data'),
    h('p', {}, 'The code is under the MIT licence. The workbook, data layers and results are under Creative Commons Attribution 4.0. Everything is in the ', h('a', { href: REPO }, 'repository'), ', including the data, the plan and the audit of the model.'),
    h('h2', {}, 'Questions'),
    h('p', {}, 'Please raise them as an ', h('a', { href: `${REPO}/issues` }, 'issue on the repository'), '. Contact: [address to be supplied by the author]'),
    h('h2', {}, 'Acknowledgements'),
    h('p', {}, 'The original dashboard was built at the QUT Institute for Future Environments. Data come from the Australian Bureau of Statistics, ABARES, the Food and Agriculture Organization of the United Nations, the National Health and Medical Research Council and the other sources listed under Methods.'),
    h('h2', {}, 'Disclaimer'),
    h('p', {}, 'This is a research prototype. While every effort has been made to ensure its accuracy, the developers accept no liability for any results generated.')));
}
