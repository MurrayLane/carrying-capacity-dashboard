// Source links in the help text (brief B166, part 2): each one was fetched once; dead ones were replaced by the same document on the same
// organisation's current site or its DOI, or, where no replacement could be confirmed, the link was removed and the citation text kept.
// The table of every link, its status and the evidence is in qa/reports/B166_town_search_and_links.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const help = fs.readFileSync(new URL('../src/data/help.json', import.meta.url), 'utf8');
JSON.parse(help);   // still valid JSON
const links = [...help.matchAll(/href=\\"([^"\\]+)\\"/g)].map(m => m[1]);

test('no help link points at an address found dead or truncated', () => {
  for (const bad of ['adl.brs.gov.au', 'nhmrc.gov.au/guidelines/public-consultations', 'publish.csiro.au/paper', 'ers.usda.gov/Publications/TB1927', 'ers.usda.gov/Data/FoodConsumption', 'nrm.gov.au/about/nrm'])
    assert.ok(!links.some(u => u.includes(bad)), bad);
});

test('the replacements are in place, and the citations whose links were removed keep their text', () => {
  for (const u of ['https://www.ers.usda.gov/publications/47574', 'https://www.ers.usda.gov/data-products/food-availability-per-capita-data-system/loss-adjusted-food-availability-documentation',
    'https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/4623.02000-01%20to%202003-04?OpenDocument', 'https://doi.org/10.1071/AR03039', 'https://doi.org/10.1002/jsfa.1634',
    'http://www.nrm.gov.au/regional/regional-nrm-organisations']) assert.ok(links.includes(u), u);
  assert.match(help, /Estimates of average food intake - National Health and Medical Research Council \(NHMRC\)<br\/>/);
  assert.match(help, /Australian Energy Resource Assessment, chapter 12/);
  assert.match(help, /Australian forest and wood products statistics, September and December quarters 2010/);
  assert.match(help, /Australian Bureau of Agricultural and Resource Economics and Sciences \(ABARES\), national land use summary, 2005-06/);
  // every link but the NRM page (served over http only) is https
  for (const u of links) if (!u.startsWith('http://www.nrm.gov.au/')) assert.match(u, /^https:\/\//, u);
});
