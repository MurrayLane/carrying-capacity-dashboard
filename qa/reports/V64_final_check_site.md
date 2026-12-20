# V64: blind final check of the whole site before publishing (decisions 167 to 173)

Checker: independent (brief `qa/briefs/V64_final_check_site.md`). No git, no subagents, no network. Builder reports B164, B166 and B167 were read only after every check below was run and written down.

Scratch folder (all evidence): `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V64/` (written as `V64/` below). Scripts are in `V64/js/`, screenshots in `V64/shots/`, collected page text in `V64/text/`.

## Verdict

**Not ready to publish as built: one blocking item and one clear fault, both one-line fixes.** Everything else the brief asks for holds. All figures are exact. The wording rules hold, apart from item N1 below. Search, links, redirects, keyboard, contrast, CSP and the published data all pass.

- **Blocking (decision 173):** when the dashboard cannot start, it tells visitors "If it keeps happening, please report it on the project's GitHub repository." (`web/src/entry-dashboard.js` line 7, shipped in `dist/assets/main-*.js`). This is not a link, so test 77 passes, but it asks visitors to report problems to a repository Murray has said he will not answer. Fix: drop that sentence.
- **Fault (fix in the same pass):** the line under "More settings" never counts changed More settings. `web/src/dashboard.js` line 284 has `MORE.filter(([k]) => k in st.overrides)`, which takes the first letter of each key (`'o'` for `organic`). With Organic farming at 50% and Timber at 2 m³, the line still reads "Farming, textiles, fuel, timber, ...". Only typed land or population are counted ("1 changed in More settings"). Evidence: `V64/interact.txt`. Fix: `MORE.filter(k => k in st.overrides)`.

The other findings (N3 to N10) are polish and do not block.

## Tests and builds

| Command | Result | Log |
|---|---|---|
| `cd web && npm run build:data --offline` | exit 0 | `V64/build_data.log` |
| `npm test --offline` | exit 0: 98 tests, 98 pass, 0 fail (headers tests 3 to 6 pass) | `V64/test.log` |
| `npm run build --offline` | exit 0; "Published data check: .../web/dist/data holds only 2025-fixed" | `V64/build.log` |

A scratch copy of `web/dist` (`V64/site`) was served with `python3 -I -m http.server` on 127.0.0.1:8864. I drove it with Playwright Chromium at 1280×800 (mouse) and 390×844 (touch, isMobile), in light and dark.

## 1. Every V62 and V63 finding, re-tested

### V62 (accuracy)

| Id | Status | Evidence |
|---|---|---|
| 1 | fixed | Tips: "meat and eggs at 7.5% of the diet, with dairy as the guidelines set it"; Vegetarian "No meat. Eggs and dairy are kept (meat and eggs setting 2.5%)." (`V64/text/text_index_z_1_attrs.txt`) |
| 2 | fixed | WA, SA and Tas panels say the regions together support more and give the yield reason (WA 133%, SA 103%, Tas 106%, matching my Node sums in `V64/claims.txt`). Methods: "often ... Not always". Step 6: "finds the population for which every demand can be met". Single region: "to compare the whole with the sum of its regions" |
| 3 | changed by decision 173 | About removed; `about.html` forwards to the dashboard |
| 4 | fixed | No "750" anywhere. Diet note: "Computed from the foods of the national dietary modelling, each broken into raw commodities" |
| 5 | fixed | "% of farm land irrigated" on the dashboard and in Methods |
| 6 | fixed | "% of textiles"; "% of natural fibre" |
| 7 | fixed | Note for each place, e.g. Australia "Here pasture runs short: 175,527 km² of cropping land is grazed ..." |
| 8 | fixed | Help: "26% = Australia as a whole, the Today default. Each region's default is its own measured share. The Long term default is that share or 30%, whichever is larger." |
| 9 | fixed | Help and Known limits: "every yield in the model, livestock products and timber included" |
| 10 | fixed | "the rest only forestry, infrastructure and nature reserve" |
| 11a | fixed | Methods: "Each input uses the most recent data available; the Data used table gives the source and years of each." |
| 11b | fixed | No label beside Download CSV; the code reads `data/2025-fixed/` directly, and no `releases.json` is requested |
| 11c | fixed | CSV: "# Sources and years of each input: Methods, Data used (.../methods.html#data-used)" (`V64/text/download.csv`) |
| 11d | fixed | CSV "defaults","Today" |
| 11e | fixed | "The link holds the place and every setting you changed, and opens the same view." |
| 11f | fixed | Today tip: "Life as it is now, from current figures for this place's land, people and farming, ..." |
| 11g | changed by decision 173 | About removed |
| 11h | fixed | Help: "an earlier Australian estimate, moved in line with ..."; "Earlier estimate: ..."; "The ABS records are by state only, so each region uses figures based on those of its state." |
| 12 | fixed | "7.5% = The meat and eggs of the recommended healthy diet (which also includes dairy)." |
| 13 | fixed | "the Meat and eggs setting" |
| 14 | fixed | Methods headings use the dashboard captions and units ("Food amount, % of need", "Plan for the worst year in", ...) |
| 15 | fixed | "Choose a place: Australia, a state or a region"; "Land left over is spare land" |
| 16 | fixed | Red meat step 0.1, Biofuel step 0.01 (`web/src/params.js`; test 89) |
| 17 | fixed | "default 23 kg", "default 2,360 L", "default 0.8 m³", "default 730 m²" |
| 18 | fixed | CSV plain numbers ("27608200", "40.2"), one unit style (km², m², m³) |
| 19 | fixed | Alinytjara Wilurara: "Could support / No one / from its own land"; "Carrying capacity is / None"; sentence "... could not support anyone from its own land." |
| 20 | fixed | "under 0.1% for each group" |
| 21 | fixed | "lists the data files behind the dated rows of that table" |
| 22 | fixed | https://doi.org/10.1002/jsfa.1634 |
| 23 | fixed | Link labelled "FAO and International Cotton Advisory Committee (ICAC)" |
| 24 | fixed | "nor trade, except through the Food amount setting" |
| Links table | fixed, with two left | NHMRC and the three adl.brs.gov.au links are gone, with their citation text kept. USDA and ABS links point to current https addresses. NRM stays on http (`http://www.nrm.gov.au/regional/regional-nrm-organisations`). ICAC is not verified (see section 5) |

### V63 (new user)

| Id | Status | Evidence |
|---|---|---|
| 1 | fixed (decision 172 scope) | Section 4: 21 further towns, 10 postcodes and every state abbreviation open the right region at both widths. From V63's own list, Alice Springs, Newcastle, Gold Coast, Sunshine Coast, Broome, Bathurst, Lismore, Port Macquarie, Byron (Bay), Karratha, Port Hedland and Port Augusta are all found. Tennant Creek, Ceduna and Coober Pedy still give "No place matches": they are under 5,000 people, outside decision 172 |
| 2 | changed by decisions 172 and 173 | About removed |
| 3 | fixed | Line under the headline: "16 of its 53 regions are over capacity, ... the total would be 26 million people, fewer than the 27.6 million who live here. The scale effect" (`V64/text/text_index_z_1_body.txt`) |
| 4 to 8 | fixed | As V62 11a to 11f |
| 9 | changed by decision 173 | About removed |
| 10 | fixed; years wording set by decision 170 | "chapter 8 of Murray Lane's PhD thesis (QUT, 2014)"; "the project's GitHub repository"; footer "Built by Murray Lane"; Data used years "Not updated" |
| 11 | fixed | Vegan tip and line give the reason. My Node check: vegan is below vegetarian under Today at 37 of 60 places. At 35 of those 37, cropping land runs out under vegan with pasture to spare, so "often" and the reason hold (`V64/js/vegan.mjs`) |
| 12 | fixed | Caption kept "Meat and eggs" (brief); the diets and help say dairy is kept apart from it |
| 13 | fixed | On Vegetarian, Red meat is greyed with "No effect: this diet has no meat" (`V64/interact.txt`) |
| 14 | fixed | Unit "1 sedentary, 2 moderate, 3 high"; typed 2.5 becomes 3; note "Sedentary (default)" |
| 15 | fixed | "Plan for the worst year in ... years", "An average year (default)" |
| 16 | changed by decision 172 | Headline leads with the multiple; no "At capacity" state; words agree with the status (section 2) |
| 17 | fixed | "Can Australia support its people?"; "support" throughout |
| 18 | fixed | Always-visible line under the chips (`#choice-line`); hover tips are switched off on touch screens |
| 19 | fixed | "Frugal" gone; key "Default for this place (Today or Long term)" |
| 20 | fixed | "Pasture 3,494,216 km² used (175,527 from other land)" |
| 21 | fixed | Corangamite: "here it is 6,669 kJ a day at the sedentary activity level, and for Australia as a whole about 7,400 kJ" |
| 22 | fixed | No bar for "no capacity"; blue under, red over, with a key (`V64/shots/phone-regions.png`). The no-capacity row is still listed first, which is acceptable |
| 23 | fixed | As V62 5 and 6 |
| 24 | mostly fixed | Gone: zone, excess, short-term, Total food, All textiles. Left: the help and Methods text still writes "730 m2", "1,600 m2", "0.8 m3", where the dashboard and CSV write m² and m³ (N7) |
| 25 | fixed | Skip link first, one tab stop per chart, arrow keys inside, focus outline drawn on the bar (`V64/shots/focus-chart2-light.png`). Enter on a region bar opens it and keeps focus on the bar |
| 26 | partly fixed | "?" 44×44. Copy link, Download CSV and Compare all 53 regions are 44 px tall. Table is 39×44 and the Reset under a changed setting is 32×44, so both are under 44 px wide. Chips are 33 px tall and the header links 23 to 24 px tall (`V64/sizes.txt`; N4) |
| 27 | fixed | Every food bar labelled ("under 1%") |
| 28 | fixed | Legend in bar order with shares; Infrastructure "under 1%" |
| 29 | fixed | Methods has a contents list, and each setting is a details entry in one pattern |
| 30 | fixed | "banana peel", "such as droughts", USDA named once, "implies", "climate change" |
| 31 | changed by decision 172 | Tile shows "1.5 times"; exact figure in its tooltip, tables and CSV |
| 32 | fixed | Selected chips are ink; result tiles stay orange |
| 33 | partly fixed | Loading shows "Calculating". When `model.json` fails, the sentence says "The figures could not be loaded. Please reload the page." while both tiles still say "Calculating" and the controls stay active (`V64/shots/load-error.png`; N5). When `regions.json` fails, the start-failure text has the GitHub report sentence (N1) |
| 34 | fixed | With Drought year focused and Long term hovered, only one tip shows (`V64/shots/tips-focus-hover.png`) |
| 35 | fixed | "Australia \| Carrying Capacity Dashboard" |
| 36 | fixed | Reset tip: "... The place you chose stays." |
| 37 | changed by decision 173 | About removed |
| 38 | fixed | See the V62 links row |
| 39 | fixed | changes.html and mockup.html: "This page has moved: open the Carrying Capacity Dashboard." |

## 2. Figures

My own Node script (`V64/js/figures.mjs`) runs `web/src/model/evaluator.js` over `web/public/data/2025-fixed/`. It covers Australia (1), Victoria (15), Western Australia (49), Corangamite (16) and Swan (55), for each of 4 scenarios × 4 diets: 80 cases, built from the presets and not from `scenarios.js`. `V64/js/harvest.cjs` read the same 80 cases off the page by clicking Reset, the scenario and then the diet. `V64/js/compare.mjs` compared them.

**Tolerance: exact.** That means the capacity to the person (the `#answer-capacity` title), the percentage to its printed digit, the multiple to its printed digit and on the right side of 1, "support" (never "feed"), the sentence's people figure, and the tile multiple repeated in the sentence. The status must be Over exactly when population > capacity.

| Run | Checks | Mismatches |
|---|---|---|
| 1280 mouse (`V64/harvest_desk.json`) | 560 | 0 (`V64/compare_desk.txt`) |
| 390 touch (`V64/harvest_phone.json`) | 560 | 0 |
| Deliberate wrong value: Australia Today capacity × 1.001 (`V64/figures_wrong.json`) | 560 | 1: "cap 41,503,537 people vs 41,545,041" (`V64/compare_wrong.txt`) |

Australia on load: 41,503,537 (Node 41,503,536.97), "1.5 times its current population", 67%, Under capacity. All regions: 16 of 53 over, 81% of the population (Node 81.36%). Scale panel: Australia 63% (Node 62.7%), sum 26,009,770.

Status words against the status:

| Place | Scenario | Tile | % | Status | Node capacity/population |
|---|---|---|---|---|---|
| Corangamite | Today | 0.99 of its current population | 101% | Over capacity | 0.9929 |
| Corangamite | Healthier lives | 1.02 times | 98% | Under capacity | 1.0171 |
| Corangamite | Drought year | 0.7 of | 148% | Over capacity | 0.6768 |
| Western Australia | Today | 1.02 times | 98% | Under capacity | 1.0216 |
| Western Australia | Healthier lives | 1.1 times | 90% | Under capacity | 1.1097 |
| Western Australia | Drought year | 0.8 of | 124% | Over capacity | 0.8088 |

All agree.

## 3. Wording

I collected the full page text with every panel, table and More settings open (Australia, Victoria, Corangamite, Alinytjara Wilurara, Northern Territory), Methods with every entry open, all 19 help dialogs, every title, aria-label, aria-description and data-tip, the choice line and sentence for every scenario and diet (plus Custom), and the CSV (`V64/text/`). The scan is `V64/js/words.mjs`, with its output in `V64/words.txt`. I also grepped the built bundles.

| Rule | Result |
|---|---|
| 2011 | none (the bundles have 0 hits) |
| errors, corrections, fixed, errata, versions, releases, "2025 data", "original model", "the data set" | none in visible text. The two "release" strings in `main-*.js` are code (a URL state field and a worker message) |
| questions, contact, issues, mailto link | no link. **But** the start-failure text asks visitors to "report it on the project's GitHub repository" (N1). The only "question" is the purpose text ("explore that question") |
| em dash | none (en dash none) |
| "support" not "feed" | the headline is "Can Australia support its people?" and every sentence says "could support". The only "feed" left is in help prose ("feeding it to farm animals", "feedlot grain") |
| one set of names | place or region, Spare land, Today and Long term are used throughout. One small difference: the header subtitle says "a region of Australia" and the purpose line says "a place" (N10) |

## 4. Search

I typed each query and chose the first option, by mouse at 1280 and by tap at 390 (`V64/js/search.cjs`; `V64/search.txt` and `V64/search2.txt`). The towns are beyond B165's list and were checked against `web/src/data/places.json`: 0 failures in 2 runs × 2 widths.

- Towns: Dubbo, Wagga Wagga, Mildura, Geraldton, Mount Gambier, Launceston, Townsville, Rockhampton, Katherine and Albany (each found as a region's main town). Then Colac, Yanchep, Wauchope, Mudgee, St Georges Basin, Armidale, Gisborne, Highfields, Gawler, Whyalla and Busselton (found as "Town, State: opens Region"). Every one opened the places.json region.
- Postcodes: 2830, 3500, 4810, 7250, 0850, 3250, 6280, 2850, 5608 and 4352 all opened the places.json region.
- States: NSW and ACT open New South Wales and ACT; Vic, Qld, SA, WA, Tas and NT each open their own state.

## 5. Links

- **Internal:** `index.html`, `methods.html`, `#app` (skip link), `#all-regions`, `#explore-scale`, and every Methods anchor (`#how #scale #land #settings #data-used #limits`) resolve, with none missing. The CSV points at `methods.html#data-used`, which exists.
- `about.html`, `changes.html` and `mockup.html` land on `index.html#z=1&p=short` in all four contexts.
- **Old links:** `#r=2011-fixed-3&z=15&p=long&o=food:1.5` opens Victoria with the settings and drops `r`. `#r=2011&z=999` opens Australia. `#r=2025-mirror&z=55&o=meategg:0` opens Swan on Vegan (`V64/regress.txt`).
- **External** (not fetched): https://github.com/MurrayLane/carrying-capacity-dashboard (footer, Methods); .../blob/main/qa/sources_register.csv; .../tree/main/analysis; https://eprints.qut.edu.au/67485/; https://www.abs.gov.au/statistics/industry/agriculture; https://www.abs.gov.au/statistics/industry/agriculture/agricultural-commodities-australia/2020-21; https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/4623.02000-01%20to%202003-04?OpenDocument; https://www.fao.org/faostat/en/#data/FBS; https://www.fao.org/faostat/en/#data/FO; https://www.ers.usda.gov/publications/47574; https://www.ers.usda.gov/data-products/food-availability-per-capita-data-system/loss-adjusted-food-availability-documentation; https://doi.org/10.1002/jsfa.1634; https://doi.org/10.1071/AR03039; https://secure.icac.org/pubdetail.php?id=PUB00000502 (unverified, per B166); https://data.gov.au/data/dataset/d889484e-fb65-4190-a2e3-1739517cbf9b; https://www.energy.gov.au/sites/default/files/2025-08/australian_energy_statistics_2025_table_f.xlsx; http://www.nrm.gov.au/regional/regional-nrm-organisations (http, dashboard Land areas help only).

## 6. Accessibility

| Check | Result | Evidence |
|---|---|---|
| Skip link first | yes, "Skip to main content"; Enter moves focus to `#app` and leaves the hash alone | `V64/a11y.txt`, `V64/shots/skip-light.png` |
| Tab order | sensible: header, place, answer, chips, settings, More settings, each chart's Table button and one chart stop, Explore panels, GitHub. 51 stops, then it wraps | `V64/a11y.txt` |
| Focus visible | clear ring on buttons and chips in both themes; chart rows draw their own outline (computed `outline: none` on the SVG group, with a drawn rectangle) | `V64/shots/focus-chip-dark.png`, `focus-chart*-*.png` |
| Touch targets of the small buttons (390) | "?" 44×44; Copy link 59×44; Download CSV 95×44; Compare all 53 regions 147×44. **Table 39×44 and per-setting Reset 32×44 are under 44 wide** | `V64/sizes.txt`, `V64/a11y.txt` |
| Contrast (HTML text, dashboard with everything open, and Methods) | no text below AA in light or dark | `V64/a11y.txt` |
| Contrast (chart text on its mark) | light: all 128 pass. Dark: the "25%" Spare land label is 4.49:1 at 12 px (rgb 240,239,236 on 111,109,104), just under 4.5 | `V64/svgcontrast.txt` |

## 7. Regression

| Check | Result | Evidence |
|---|---|---|
| Sideways scroll with every panel, More settings and every Table open (Australia, Victoria, Port Phillip and Westernport, Alinytjara Wilurara), every help dialog, and Methods with every entry open | none in any of the four contexts (scrollWidth = clientWidth: 1280 and 390). The Data used table fits its box (788/788 and 358/358) | `V64/regress.txt` |
| Console errors, page errors, failed requests, CSP violations (securitypolicyviolation listener) | none on any page in any context | `V64/regress.txt` |
| 404s | **`/favicon.ico` returns 404.** No page has an icon link and there is no favicon file. Chromium's newer headless mode requested it and the server logged 404 twice (`V64/favicon.txt`, `V64/server.log`). No other 4xx | N3 |
| CSP meta | on all 5 built pages (index, methods, about, changes, mockup); `_headers` carries the full policy with frame-ancestors | `V64/site/*.html` |
| Headers test | passes (tests 3 to 6) | `V64/test.log` |
| `dist/data` | holds only `2025-fixed/` (model.json, regions.json); no `releases.json`, and none is requested | `ls V64/site/data` |

## Findings

| # | Where | What | Severity | Fix |
|---|---|---|---|---|
| N1 | Start-failure text (`web/src/entry-dashboard.js` line 7) | "If it keeps happening, please report it on the project's GitHub repository." This invites issue reports, against decision 173 | **blocking** | Remove the sentence |
| N2 | More settings count (`web/src/dashboard.js` line 284) | `([k])` takes each key's first letter, so changed More settings are never counted; only typed land or population are | fault | `MORE.filter(k => k in st.overrides)` |
| N3 | All pages | `/favicon.ico` 404; no icon link | polish | Add a favicon, or `<link rel="icon" href="data:,">` (CSP allows `data:` images) |
| N4 | Phone | Table 39 px and per-setting Reset 32 px wide (44 tall); chips 33 px, header links and theme 23 to 24 px tall | polish | min-width 44 px on the two buttons; taller chips and header links if wanted |
| N5 | Model load failure | Tiles stay "Calculating" beside "The figures could not be loaded" | polish | Clear the tiles on failure |
| N6 | Dark theme, Land by use | "25%" Spare land label 4.49:1 | polish | Lighten the label or darken the grey |
| N7 | Help and Methods text | "730 m2", "1,600 m2", "0.8 m3" (and the m2 breakdown) beside m² and m³ on the dashboard | polish | Use m² and m³ |
| N8 | Help key figures | Textiles, Natural fibre, Wool, Avoidable waste, Recycling, Infrastructure and Activity call the Today value "the default". Their Long term defaults differ (11.5 kg, 100%, 90%, 0%, 100%, 500 m², high), and the slider says so after Long term is chosen. Other entries say "the Today default" | polish | Write "the Today default" in those seven |
| N9 | Sentence, Western Australia | "could support 3.1 million people, 1.02 times its current population of 3 million" (3,044,382 rounds to "3 million"); the reader gets 1.03 | polish | Keep one decimal ("3.0 million") |
| N10 | Header subtitle | "How many people can a region of Australia support ..." beside the purpose "How many people could a place support ..." | polish | One wording |

**One wrong-value example (the check can fail):** with Australia's Today capacity raised by 0.1% in my own figures, the comparison reported "MISMATCH 1 today current cap 41,503,537 people vs 41,545,041" (`V64/compare_wrong.txt`).

## False claims in builder reports (read after the checks)

| Report | Claim | What I found |
|---|---|---|
| B164, V63 33 | Error shows "with the controls gone" | True only when `regions.json` fails. When `model.json` fails (the case V63 reported), the controls stay active and both tiles stay "Calculating" (`V64/shots/load-error.png`) |
| B164, V63 26 | "Table and Reset buttons 44 px" | Height only: Table is 39 px and the per-setting Reset 32 px wide at 390 touch (`V64/sizes.txt`). The Reset chip is 66×33 |
| B167, Checks | "no questions/issues text in any page" | The start-failure text asks visitors to report problems on the project's GitHub repository (N1). The new test checks links, not this sentence |
| B167, Checks | Two 404s on first load were "likely a one-off favicon request" | Not one-off: the site has no favicon, so every fresh browser profile gets a 404 for `/favicon.ico` (N3) |

B164's statements about About, the thesis footer link, the "About" tab stop and its test count (88) were superseded by B166 and B167; they are not false. B166's claims that I could test hold. These are the search order and results, the removed NHMRC and ABARES links with their citation text kept, every help link on https except NRM, and the hint fitting one line at 390. B167's purpose statement, footer, menu and about.html forward hold.

## Files read

`qa/briefs/V64_final_check_site.md`, `qa/briefs/_checker_rules_results_wave.md`, `qa/DECISIONS.md` rows 164 to 173, `qa/reports/V62_sweep_accuracy.md`, `qa/reports/V63_sweep_new_user.md`, `qa/reports/B165_town_search_data.md` (its town list, to choose others), and `web/src/` (dashboard.js, scenarios.js, state.js, params.js, pages.js, layout.js, lib.js, entry-*.js, ui/picker.js, ui/search.js, model/evaluator.js, a few lines of site.css), `web/src/data/places.json` and `towns.json`, plus the built `web/dist` copy. Builder reports B164, B166 and B167 were read last.

## Rerun

```
cd /home/user/carrying-capacity-dashboard/web && npm run build:data --offline && npm test --offline && npm run build --offline
cp -r web/dist V64/site; (cd V64/site && python3 -I -m http.server 8864 --bind 127.0.0.1)
cd /home/user/carrying-capacity-dashboard && node V64/js/figures.mjs V64/figures.json && node V64/js/figures.mjs V64/figures_wrong.json 1
node V64/js/harvest.cjs desk V64/harvest_desk.json; node V64/js/harvest.cjs phone V64/harvest_phone.json
node V64/js/compare.mjs V64/figures.json V64/harvest_desk.json
node V64/js/text.cjs V64/text && node V64/js/words.mjs V64/text/text.json
node V64/js/search.cjs; node V64/js/regress.cjs V64; node V64/js/a11y.cjs V64; node V64/js/interact.cjs V64; node V64/js/svgcontrast.cjs; node V64/js/reset.cjs; node V64/js/fav.cjs
```
(`V64` = `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V64`.)
