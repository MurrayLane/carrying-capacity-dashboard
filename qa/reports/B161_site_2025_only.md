# B161 report: the site shows 2025 only (decisions 167 and 168)

Brief: `qa/briefs/B161_site_2025_only.md`, with the coordinator's addition for decision 168 (no errors, corrections, errata, "corrected method", "fixed" or the corrections record anywhere a visitor can see it). No git, no subagents, no network. Work in `web/` and this report only. Scratch: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B161/` (originals of every changed web file in `orig/`).

Results: `npm run build:data --offline`, `npm test --offline` (74 of 74 pass; 71 before) and `npm run build --offline` all exit 0. Playwright on a served scratch copy of `dist`: 135 of 135 checks pass, at 1280 by 800 (mouse) and 390 by 844 (touch), each in the light and the dark theme.

## The changes

### 1. Since 2011 removed from the site
* Removed: `web/changes.html` (build entry), `web/src/entry-changes.js`, `web/src/since2011.js` (page-only helpers), `web/src/ui/statusmap.js` (used only by the page), `mountChanges` and `fillSince` in `web/src/pages.js` and their imports, the status-map CSS and its `--st-*` colours, `.page.wide`, `.papers`, `.data-note` in `web/src/site.css`.
* Menu: `web/src/layout.js` lists Dashboard, Methods, About.
* Dashboard (`web/src/dashboard.js`): the "2011 data" note and the "today's data" link are gone, and so is the "Compare with 2011" panel. Explore further now has five panels.
* `web/public/changes.html` is a static forward to `index.html`, built like `public/mockup.html`: meta refresh, a plain link, the CSP meta, no script, no style. `vite.config.js` no longer lists `changes`.
* Evidence (Playwright, all four runs):
  * the menu reads "Dashboard | Methods | About";
  * none of `#data-note`, `#today-link`, `#explore-2011` or any link to `changes.html` exists;
  * the version label reads "2025 data";
  * `changes.html` lands on `index.html#r=2025-fixed&z=1&p=short` reading 41,503,537;
  * `mockup.html` still lands on the dashboard.
* Tests: `site.test.js` "the Since 2011 page is gone" and "the dashboard: no 2011 data note ...".

### 2. Kept in the repository
* Unchanged: `results/since_2011.csv`, `web/scripts/since-2011-lib.mjs`, `web/scripts/make-since-2011.mjs`. Nothing under `releases/`, `results/`, `analysis/` or `papers/` was edited.
* `build:data` still runs `make-since-2011.mjs`, as before. It rewrites `results/since_2011.csv`, as every build does, and its numbers pass the library test. It also writes `public/data/since_2011.json`. Nothing on the site loads that file any more, and the build does not publish it. I left the script as it is, as the brief asks, because the library test reads that JSON.
* `web/test/since2011.test.js` keeps its 7 library and data tests: numbers against sources, wrong-value check, counts, national summary, build refusal, verdicts, and status categories. The status categories test now uses a local `categoryOf` instead of the page module. It also has a check that the default is `2025-fixed` and that the baseline test still names `public/data/2011/`, plus an em-dash check on the data. The 5 tests of the page's own sentences, sorting and wording are removed with the page. Count: 12 before, 9 now.
* `test/baseline.test.js` (the 2011 baseline) still runs on `public/data/2011/`.

### 3. Published data
* In `web/scripts/published-data.mjs`:
  * `PUBLISHED_RELEASES` is `['2025-fixed']`.
  * `SHARED_FILES` is `['releases.json']`.
  * `pruneData` writes `releases.json` as `{"default":"2025-fixed","releases":[{"id":"2025-fixed","label":"2025 data"}]}`. That means no release label, description, patches or errata (decision 168).
  * `pruneData` also sets the published `regions.json` label to "2025 data" and drops its `layer` and `source` list. That list held paths of the 2011 releases.
  * `checkData` also fails a manifest entry that carries more than id and display label.
* Build output: "kept 2025-fixed; removed 27 other release folders and files". `dist/data` holds `2025-fixed/` and `releases.json` only.
* Served copy: `data/2025-fixed/model.json`, `data/2025-fixed/regions.json` and `data/releases.json` return 200. `data/2011-fixed-3/model.json`, `data/2011/model.json`, `data/2025-mirror/model.json` and `data/since_2011.json` return 404.
* Negative runs on a scratch copy of `dist`:
  * a `2011-fixed-3` folder added: `--check` exits 1, "release folder 2011-fixed-3 is published, but the interface reaches only 2025-fixed";
  * "corrections record (ERRATA.md)" added to `about.html`: `--check` exits 1, "about.html shows error or correction wording".
* `public/data` still holds every release for the local tests.
* Tests in `published.test.js`:
  * the published set;
  * pruning, and the check failing on `2011`, `2011-fixed-3`, `2025-improved`, a stray `since_2011.json`, and a manifest that lists `2011-fixed-3` or carries a release label;
  * every old link with the pruned manifest;
  * the build wiring.

### 4. Links
* `web/src/state.js`: `SITE_RELEASE = '2025-fixed'`, `DATA_RELEASE = { 2025: '2025-fixed' }` and `DATA_LABEL = { '2025-fixed': '2025 data' }`.
* `pageRelease(hash)` always returns 2025-fixed. It sets `rewrite` whenever the hash has keys and `r` is not `2025-fixed`.
* `releaseFromHash`, `LEGACY_RELEASE` and `correctedRelease` are removed; nothing else used them.
* `decodeState` is unchanged, so the place, preset, settings, typed land and population carry over.
* Browser, each link loaded fresh and compared with the same link written for 2025-fixed. All 8 pass in all four runs:

| Old link | Address after load | Place | Capacity (matches 2025-fixed) |
|---|---|---|---|
| `#r=2011&z=15&p=short` | `#r=2025-fixed&z=15&p=short` | Victoria | 6,171,531 |
| `#r=2011-fixed-3&z=29&p=long` | `#r=2025-fixed&z=29&p=long` | Burnett Mary | 92,564 |
| `#r=2011-thesis&z=3&p=short` | `#r=2025-fixed&z=3&p=short` | Border Rivers - Gwydir | 1,423,481 |
| `#r=2025-mirror&z=29&p=short&o=resilience:10,activity:2` | same with `r=2025-fixed` | Burnett Mary | 269,806 |
| `#r=2025-improved&z=41&p=short` | `#r=2025-fixed&z=41&p=short` | Adelaide - Mount Lofty Ranges | 152,207 |
| `#r=unknown&z=36&p=short` | `#r=2025-fixed&z=36&p=short` | South East Qld | 183,501 |
| `#z=36&p=short&o=losses:0.06` (no `r`) | `#r=2025-fixed&z=36&p=short&o=losses:0.06` | South East Qld | 225,600 |
| `#r=2011-corrected&z=15&p=long&o=food:1.5,meategg:0.05&l=cropping:12000&pop=5400000` | same with `r=2025-fixed` | Victoria | 297,959 |

  A `2011-fixed-3` hash pasted into an open page (the hashchange path) also opens 2025-fixed (522,279 for zone 29). `state.test.js` has 4 new tests for the same forms.

### 5. Help text and Methods
* Every stated source or year in `web/src/data/help.json` now describes 2025-fixed. The sources and figures are in the table below.
* Defaults with no newer series now say "the default, kept from the original model", with what they rest on and no comparison. These are activity, avoidable waste, recycling, textiles, natural and wool fibre shares, irrigation, and infrastructure.
* Methods (`web/src/pages.js`):
  * The data sentence now reads: "The dashboard uses the 2025 data. The Data used table below gives the source and years of each input, and the sources register of the repository lists every dataset with its origin and date."
  * The "carried over unchanged from the 2011 page" note is removed.
  * The Data used table is now Input, Source, Years: 14 rows, in a horizontal scroll box. It fits at 390 px.
  * Step 4 "Yields are five-year ABS averages" now reads "Yields are ABS averages over recent years (see Data used)".
  * Known limits: "ends in 2010" becomes "ends in 2024-25". The bullet on 2011 populations not adding up is removed: in 2025-fixed the regions sum to the national and state figures within 1 person. A bullet now points to the last row of the table for the settings kept from the original model.
  * Removed as a 2011 figure: the sentence "The thesis (section 9.4) reports 40 million for Australia as one unit and 23 million as the sum of its regions."
  * The rest of the method description is unchanged.
* `web/scripts/extract-help.py`: the docstring now says `help.json` was edited by hand and the script must not be run over it again.
* Browser: no "2011" with every details element open on Methods. In every help dialog on the dashboard (19 per run), there is no "2011" and no error or correction wording.

### 6. About
* The origin sentence (`#origin`) reads: "The Carrying Capacity Dashboard was originally developed by Murray Lane at the Queensland University of Technology, as part of doctoral research supervised by Les Dawes and Peter Grace." It is followed by "This version was rebuilt so that it can be maintained, updated and checked." Neither sentence has a year or a figure.
* Removed: "first released online in 2012", "rebuilt in 2026" and "the saved 2011 results". The repository sentence now reads "including the data, the plan and the audit of the model".
* The heading "Questions and corrections" is now "Questions" (decision 168).
* Acknowledgements add the FAO.
* The contact placeholder stays.
* The citations (2014, 2015) are unchanged.

### 7. CSV download
* The header is `# Carrying Capacity Dashboard`, `# Data: 2025 data`, `# Scenario link: ...#r=2025-fixed&...`, `# Percent settings are shown as on the page`.
* Gone: the 2011 branch text and the `# Version:` line. That line carried the release label "Corrected method: 2025 data with errors ..." (decision 168).
* The internal id appears only inside the scenario link.
* Playwright checked the downloaded file: no "2011", no "Version", no error or correction wording.

### 8. Decision 168: no error or correction wording a visitor can see
* Source edits:
  * About heading "Questions".
  * CSV `# Version` line removed.
  * The `release` variable is removed from `dashboard.js`.
  * The `state.js` comment no longer says "corrected method".
  * The slimmed `releases.json` and `regions.json` described in change 3.
* No link to `ERRATA.md` remains in `web/src` or the pages.
* Page titles are "Carrying Capacity Dashboard", "Methods | ..." and "About | ...". The id `2025-fixed` is never shown as text; the label reads "2025 data".
* New check, `checkWording(dist)` in `web/scripts/published-data.mjs`:
  * Pattern: `errata`, `ERRATA.md`, `correct/corrected/correction(s)/correctly`, `error(s)`, or `fixed` when not part of `2025-fixed`.
  * Files scanned: every `.html`, `.js` and `.json` in `dist`, except each release's `model.json` and `regions.json` (model data).
  * In scripts only string literals count, so identifiers such as `console.error` and `onerror` do not. The literals `"error"` and `"messageerror"` (event types) are allowed.
  * The worker bundle `assets/worker-*.js` is reported separately and does not fail the check. It is HyperFormula and its parser, bundled whole.
  * `npm run build` runs it through `--check` and fails on any hit.
* Tests (`published.test.js`, 3 new):
  * planted wording in a page, a script literal, a JSON file or a "fixed method" phrase fails, and code identifiers and model data do not;
  * the real `dist`, when built, has no hits;
  * the served sources (page code literals, `help.json`, the five HTML files) have no such wording.
* The Playwright run reads the title, the visible text, tooltips, `title`, `aria-label` and `aria-description` on all three pages. It finds no such wording and no `ERRATA` link.
* Unavoidable hits, not shown to a visitor:
  * `assets/worker-*.js`: 78 string literals from HyperFormula and its parser. Examples: `throw Error("...")`, `"Internal Error - Should never get here!"`, `"#ERROR!"`, `"Address is not correct."`, and function help for "fixed-declining balance" and "The fixed interest rate per period." These are library error messages and spreadsheet function descriptions. A visitor would see one only if the model failed, through "The model could not run: ...".
  * `data/2025-fixed/model.json` (model data, excluded): cell notes copied from the workbook, such as "Muth 2011 (unless otherwise commented)" and "Byron2011". There is no error or correction wording in it.
  * The id `2025-fixed` stays in the address hash and the data paths, as allowed.

## Source table: every year or figure written

| Item | Text written | Source file |
|---|---|---|
| Food production (pFoodRatio, pgFood) | crop yields 2022-23 to 2024-25; animal products from herds and flocks 2020-21 to 2024-25; crops not reported by region follow their group trend | `releases/2025-yields/release.json`, `releases/2025-livestock/release.json`; `qa/sources_register.csv` D29, D30 |
| Meat and eggs default | 12%; FAO food balance sheet for Australia to 2021-23 | `releases/2025-consumption/release.json` (patch meategg 0.12); `analysis/consumption_2025/README.md` |
| Red meat default and mix | 57.8%; same FAO series for the beef, lamb, veal and pork split | `releases/2025-consumption/release.json` (patch redmeat 0.578); `releases/2025-diet/release.json` |
| Activity | sedentary, kept from the original model, a choice not a measured figure | `releases/2025-consumption/release.json` (description); `analysis/consumption_2025/README.md` ("A user choice") |
| Avoidable waste | 12%, kept, rests on US estimates; Australian data would be a method change | `releases/2025-consumption/release.json` (errata); `analysis/consumption_2025/README.md` |
| Recycling | 0%, kept; negligible commercially | `analysis/consumption_2025/README.md` |
| Climate record | 1861 to 2024-25; Queensland example of 65% kept (100-year factor 0.347 on data to 2024-25) | `releases/2025-resilience/release.json` (vintage); `analysis/resilience_2025/README.md` table |
| Organic default | 7%; 44.4 million hectares, Australian Organic Market Report 2026; mostly grazing land; reports disagree; no effect at the default | `releases/2025-consumption/release.json` (patch organic 0.07); `releases/2025-organic/release.json` |
| Organic yields | about 80% of conventional (Ponisio et al. 2015; Kniss et al. 2016); wheat, oats, barley, maize, soybeans use the mean with Kniss commercial yields | `releases/2025-organic/release.json`; `analysis/organic_2025/README.md` |
| Irrigation | 0.7% for Australia, kept, regions differ; ABS Water Use on Australian Farms 2020-21: 0.5% of farmland, 4.6% of cropped land; 55% uplift (ABS, 2003-04) | `data/2025-land/default-inputs-short-term.csv` and `web/public/data/2025-fixed/regions.json` (irrigation 0.007); `analysis/irrigation_review/README.md`; original `web/src/data/help.json` (2003-04 quote) |
| Textiles, natural fibre, wool | 23 kg, 50%, 12%, kept; current estimates count different things; no series | `releases/2025-consumption/release.json` (errata); `analysis/consumption_2025/README.md` |
| Liquid fuel | 2360 L, petroleum sales per person to the year to June 2025 (Australian Petroleum Statistics); long-term 210 L from Table F, 2023-24 | `releases/2025-consumption/release.json` (patch fuel 2360); `releases/2025-fuel/release.json` (patch fuel 210); `qa/sources_register.csv` D35, A18 |
| Biofuel | 0.23%, ethanol-blended share of sales to the year to June 2025; biodiesel not published | `releases/2025-consumption/release.json` (patch biofuel 0.0023); `qa/sources_register.csv` D35 |
| Timber | 0.8 m3, sawnwood, panels and fuel wood per person to 2021-23 (FAO forestry) | `releases/2025-consumption/release.json` (patch timber 0.8); `qa/sources_register.csv` D21 |
| Infrastructure | 730 m2 a person, kept, applied to the population at 30 June 2025; ABARES national land use summary 2005-06 | `releases/2025-population/release.json`; `analysis/land_2011/README.md`; original `web/src/data/help.json` (2005-06 NLUM link) |
| Nature reserve | 26% for Australia; ABARES Catchment Scale Land Use, update December 2023, nature conservation and managed resource protection, includes land held for traditional Indigenous uses | `web/public/data/2025-fixed/regions.json` (nature2 0.26); `releases/2025-land/release.json`; `analysis/land_2011/README.md`; `qa/sources_register.csv` D32 |
| Cropping and pasture land | ABS Agricultural Commodities 2020-21, land mainly used for crops / grazing, by SA2 | `releases/2025-land/release.json`; `qa/sources_register.csv` D14 (link from its origin URL) |
| Population | ABS estimated resident population by SA2, 30 June 2025, given to the regions by residential land | `releases/2025-population/release.json`; `qa/sources_register.csv` D31 |
| Methods: crop yields row | 2022-23 to 2024-25, three-year average | `releases/2025-yields/release.json` |
| Methods: animal products row | 2020-21 to 2024-25, five-year mean; honey, wild fish, goat and sheep milk, timber are the original model's | `releases/2025-livestock/release.json` (description, errata) |
| Methods: diet rows | FAO 2021-23; NHMRC draft revision of the Guide to Healthy Eating; National Nutrition Survey 1995 | `releases/2025-diet/release.json`; `analysis/consumption_2025/README.md` |
| Methods: organic row | market report of 2026; yield studies to 2016 | `releases/2025-organic/release.json` (vintage "organic evidence to 2016") |
| Methods: limits | climate series ends in 2024-25; populations add up (dropped bullet) | `releases/2025-resilience/release.json`; computed from `web/public/data/2025-fixed/regions.json` (53 regions 27,608,201 against 27,608,200) |
| Links | FAO FBS and FO pages; data.gov.au petroleum dataset; energy.gov.au Table F file; ABS agriculture and 2020-21 commodities pages | `analysis/consumption_2025/README.md` (FAO); `qa/sources_register.csv` origins of D35, A18, D30, D14 |

## Remaining "2011"
Searched: visible text on the three pages with every panel, details element and More settings open, every help dialog, page titles and the CSV. Playwright found **none** in any of the four runs.

The served files `dist/*.html`, `dist/assets/*.js` and `dist/data/releases.json` contain no "2011". These occurrences remain, none of them visible:
* `dist/assets/zones-*.json`: the map file's `note` field, "borders follow SA2s, not the 2011 NRM lines exactly". This is generator metadata and is not displayed.
* `dist/data/2025-fixed/model.json` (model data): workbook cell notes "Muth 2011" and "Byron2011" (source citations inside the workbook). Elsewhere in the model and regions files, "2011" appears only as digits within numbers.
* Source comments only: `web/src/state.js` (the old release ids the link rule handles), `web/src/scenarios.js` and `web/src/params.js` (history of the original page).

The unrendered slider mark labels "2011 level" in `web/src/params.js` were blanked, so they no longer reach the bundle. Decision 160 already removed the marks from the screen.

The help text names source years only as citations: Ponisio et al. 2015, Kniss et al. 2016, Australian Organic Market Report 2026, ABS 2003-04, and the ABARES summary of 2005-06. I left the year off the NHMRC draft guide's citation (Byron et al. 2011), so "2011" does not appear.

## Checks (Playwright)
* Script: `scratchpad/B161/check.cjs`. Outputs: log `check.log`, results `results.json` (`found2011` and `wordHits` both empty), CSV head `desktop-1280-*-csv-head.txt`, Methods table rows `methods-data-used.json`.
* Setup: `dist` copied to `scratchpad/B161/site` and served with `python3 -I -m http.server` on 127.0.0.1:4191.
* All 135 checks pass. In each of the four runs:
  * Australia reads 41,503,537 on load, and the address is rewritten to `#r=2025-fixed&z=1&p=short`;
  * Healthier lives reads 46,339,667, and Reset returns to 41,503,537;
  * the theme applies;
  * every old link form opens correctly, and `changes.html` lands on the dashboard;
  * no visible "2011" and no error or correction wording on any page;
  * no sideways scroll on index, Methods or About;
  * no console errors or warnings, failed requests, 4xx responses or CSP violations.
* Headers: `test/headers.test.js` passes. A new test checks that all five built pages (`about`, `changes`, `index`, `methods`, `mockup`) carry the CSP meta.
* Screenshots (deviceScaleFactor 2) are in `scratchpad/B161/shots/`. For each run, `{desktop-1280,phone-390}-{light,dark}-`:
  * `dashboard.png` and `dashboard-full.png`;
  * `methods-top.png` and `methods-full.png`;
  * `about-top.png` and `about-full.png`.
* Only headless Chromium was used.

## Files (relative to the repository)

Changed:
* `web/src/state.js`
* `web/src/dashboard.js`
* `web/src/layout.js`
* `web/src/pages.js`
* `web/src/params.js`
* `web/src/site.css`
* `web/src/data/help.json`
* `web/scripts/published-data.mjs`
* `web/scripts/extract-help.py` (docstring only)
* `web/vite.config.js`
* `web/test/state.test.js`
* `web/test/published.test.js`
* `web/test/site.test.js`
* `web/test/headers.test.js`
* `web/test/since2011.test.js`

Added:
* `web/public/changes.html`
* `qa/reports/B161_site_2025_only.md`

Removed:
* `web/changes.html`
* `web/src/entry-changes.js`
* `web/src/since2011.js`
* `web/src/ui/statusmap.js`

Regenerated by the build, as every build does:
* `web/public/data/` and `web/dist/` (ignored by git);
* `results/since_2011.csv`, rewritten by `build:data` through `make-since-2011.mjs`; the library test checks its numbers.

## Tests
`npm test --offline`: 74 tests, 74 pass, 0 fail, 0 skipped (71 before).

| File | Before | After |
|---|---|---|
| `headers.test.js` | 3 | 4 |
| `published.test.js` | 4 | 7 |
| `site.test.js` | 8 | 11 |
| `state.test.js` | 8 | 7 |
| `since2011.test.js` | 12 | 9 |
| `baseline.test.js` | 2 | 2 |
| `releases.test.js` | 27 | 27 |
| `scenarios.test.js` | 7 | 7 |

## Not done, or for the coordinator
* `public/data/since_2011.json` is still written by `build:data` (through `make-since-2011.mjs`), for the library test only. It is not published.
* The worker bundle's 78 library error strings are reported by the check, not failed (see 8).
* The help text's links to the original ABARES pages (`adl.brs.gov.au`) are kept as "Original estimate" references; they were not tested for reachability (no network).
* Long-term settings other than fuel are scenarios and are described as before.
* Change 3 slims `releases.json` and `regions.json` in `dist` only. `public/data` is unchanged.
