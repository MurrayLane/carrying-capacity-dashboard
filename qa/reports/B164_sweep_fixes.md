# B164: fixes from the whole-site sweep (V62 and V63)

Builder report for brief `qa/briefs/B164_sweep_fixes.md` (decision 171), with the coordinator's additions of decision 172 (About contact line removed; headline leads with the multiple and says "support"; no "At capacity" state). Work was in `web/` only. No model change: every scenario and diet figure is the same as in V62's table.

## Result in short

- **V62:** 31 findings (1 to 24 with 11a to 11h) plus the links table. Done 31; links table: not done (old http addresses not replaced, see below).
- **V63:** 39 findings. Done 37 (items 2 and 16, held in the brief, were approved in decision 172 and are done); held 1 (item 1, town search coverage); partly done 1 (item 38: Wiley link done, old http addresses not replaced).
- **Decision 172:** 2 rows, both done.
- **Checks:** `npm run build:data --offline` exit 0; `npm test --offline` exit 0, 88 tests, 88 pass; `npm run build --offline` exit 0 ("Published data check: ... holds only 2025-fixed"). Playwright at 1280 mouse and 390 touch, light and dark, on index, methods, about, changes and mockup: no sideways scroll (scrollWidth equals clientWidth on every page), no console errors, page errors or CSP violations.

## Figures on the built site (Playwright, `#answer-capacity` exact figure)

Australia on load: **41,503,537** (tile "1.5 times its current population", 67%, Under capacity; sentence "Australia could support 41.5 million people, 1.5 times its current population of 27.6 million, under these settings."). Healthier lives: **46,339,667**.

| Diet | Today | Long term | Healthier lives | Drought year |
|---|---|---|---|---|
| Default diet | 41,503,537 | 15,623,209 | 32,959,087 | 30,810,607 |
| Dietary guidelines | 48,240,815 | 15,623,209 | 46,339,667 | 35,812,100 |
| Vegetarian | 118,036,958 | 21,450,635 | 89,797,718 | 87,626,034 |
| Vegan | 112,449,162 | 20,471,555 | 90,052,208 | 83,477,872 |

All 16 match V62's table. (Healthier lives with the Default diet cell is the scenario with its diet swapped back to Default diet; the Healthier lives chip itself presses Dietary guidelines and gives 46,339,667.)

## Vegan against Vegetarian (finding V63 11, brief item 2)

Australia, Today settings, from the model's Land by type outputs:

| | Vegetarian (2.5%) | Vegan (0%) |
|---|---|---|
| Capacity | 118,036,958 | 112,449,162 |
| Cropping land used | 316,499 of 316,499 km² (all) | 316,499 of 316,499 km² (all) |
| Pasture used | 1,967,301 of 3,318,689 km² | 538,366 of 3,318,689 km² |
| Pasture unused | 1,351,388 km² (about 41%) | 2,780,323 km² (about 84%) |
| Land for dairy | 1,402,183 km² | 0 |
| Cropping land per person | 2,681 m² | 2,815 m² |
| Nuts and seeds land | 127,401 km² | 148,955 km² |
| Legumes land | 33,019 km² | 41,817 km² |
| Cereals land | 57,075 km² | 64,053 km² |

Cropping land runs out first in both. Dairy grazes pasture that would otherwise go unused; the vegan diet replaces it with crops (more nuts and seeds, legumes and cereals), so each person needs more of the land that limits the answer. The no-meat, no-dairy, eggs-kept level (1.5%) sits between them: 110,389,848.

It is not always so: vegan is below vegetarian in 37 of 60 places under Today (not where cropping land is not used up, for example SA and WA), and for Australia under Healthier lives vegan is slightly above (90,052,208 against 89,797,718), although cropping land is used up there too. Long term (20,471,555 against 21,450,635) and Drought year follow Today.

**Reason written:** yes, in the Vegan tip and in the always-visible line under the chips: "It often supports fewer people than Vegetarian: where cropping land runs out first, dairy grazes pasture that would otherwise go unused, while a vegan diet needs more crops." ("often", because of the exceptions above.) A test (`test/sweep.test.js`) checks the wording and that the numbers behind it hold for Australia.

## Other model checks behind the fixes

- **Red meat with no meat:** capacity does not change with Red meat at meat and eggs 0%, 0.5%, 1%, 1.5%, 2%, 2.5% (and 2.6%); it changes at 3%. Red meat is marked inert at 2.5% and below ("No effect: this diet has no meat"). Tested at 2.5% (no effect) and 3% (effect).
- **Activity level:** the model reads whole levels only. Typed 1.5 gives 39,206,259 with 7,351 kJ, 2.5 gives 29,653,409, values that match no level. Typed values are now rounded (2.5 becomes 3 in the box and in the link) and an old link with 2.5 opens as 3.
- **Time frame:** fractional values floor (1.5 acts as 1); left as is, the slider steps in whole years.
- **Diet energy by place:** a place's diet holds only the foods it can grow, so energy differs (Central West NSW 6,639 kJ; Australia about 7,400 kJ, sedentary). The Diet detail note now says so and gives the place's own figure.
- **Alinytjara Wilurara:** cropping 0 km², pasture 64 km², capacity 0.
- **Long term defaults:** every setting's Long term default checked against the tip text (0 mismatches).

## Build wording check (brief item 7)

`web/scripts/published-data.mjs` now also rejects `2025 data`, `release(s)` and `version(s)` in visitor text (pages, visitor strings in the built scripts, help). Text inside `${...}` of template literals is skipped so code is not read as wording.

- On the new build: **0** hits. The worker's bundled formula library holds 91 strings such as "regexp-to-ast library version"; these are library code, never shown, and are reported, not failed.
- On the V62 build (the site before these fixes) it catches **15**, among them "2025 data" (main script and `data/releases.json`), "data/releases.json", "version-label", "on-release", "The dashboard uses the 2025 data", "This version was rebuilt", plus wording from the original model help.

## Findings table

### V62 (accuracy sweep)

| Id | Status | What changed | Evidence |
|---|---|---|---|
| 1 | done | Diet and Healthier lives tips say "meat and eggs at 7.5% of the diet, with dairy as the guidelines set it"; Vegetarian "No meat; eggs and dairy kept"; nothing says "meat, eggs and dairy at N%" | `src/scenarios.js`; `test/sweep.test.js` (diet wording) |
| 2 | done | Scale effect panel: where regions together support more (WA 133%, Tas 106%, SA 103%) it says so and gives the reason (each region costed with its own yields); otherwise "land that is spare in one region cannot make up a shortfall in another". Methods: "often ... Not always", no "largest" | Playwright zones 49, 56, 40, 2; `src/pages.js` |
| 3 | done (decision 172) | Contact line and placeholder removed from About; Questions ends at the repository sentence | `src/pages.js`; `test/site.test.js`, `test/sweep.test.js` |
| 4 | done | "750 foods" removed: "Computed from the foods of the national dietary modelling, each broken into raw commodities" | `src/dashboard.js`, `src/pages.js` |
| 5 | done | Irrigation "% of farm land irrigated" on dashboard, Methods and CSV | `src/params.js` |
| 6 | done | Natural fibre "% of textiles", Wool "% of natural fibre" | `src/params.js`, Methods |
| 7 | done | "usual limit" gone; per place: "Here pasture runs short: N km² of cropping land is grazed ...", "Here cropping land runs out first, with N km² of pasture to spare", or neither | Playwright zones 16, 4, 56 |
| 8 | done | Nature reserve help: each place has its own default, its measured share; 26% is Australia's | `src/data/help.json`; `test/site.test.js` |
| 9 | done | Known limits and help: the 55% uplift applies to every yield | `src/pages.js`, help |
| 10 | done | Methods step names spare land use: forestry, infrastructure and nature reserve | `src/pages.js` |
| 11a | done | Methods: "Each input uses the most recent data available; the Data used table gives the source and years of each." | `test/site.test.js` |
| 11b | done | "2025 data" tag removed; release label and release loading code removed (dashboard loads `data/2025-fixed/regions.json` directly; `releases.json` not published) | `src/dashboard.js`, `src/state.js`; `test/published.test.js` |
| 11c | done | CSV: "# Sources and years of each input: Methods, Data used (address)" | Playwright CSV |
| 11d | done | CSV "defaults","Today" (or "Long term") | Playwright CSV |
| 11e | done | Share panel: "The link holds the place and every setting you changed" | `src/dashboard.js` |
| 11f | done | Today tip: "Life as it is now, from current figures for this place's land, people and farming, in an average year ..." | `src/scenarios.js` |
| 11g | done | About: "It has been rebuilt so that ...", "The dashboard was first built at ..." | `src/pages.js` |
| 11h | done | Help: "earlier Australian estimate, moved in line with ...", "Earlier estimate:" | `src/data/help.json` |
| 12 | done | Meat and eggs key figure: 7.5% is the meat and eggs share of the guideline diet; lower levels described with dairy as each diet sets it | help |
| 13 | done | Help uses the captions "the Meat and eggs setting", "the Red meat setting" | help |
| 14 | done | Methods Settings headings are the dashboard captions (Food amount, Textiles, Liquid fuel, Wool, Plan for the worst year in) | `src/pages.js`, `src/params.js`; `test/sweep.test.js` |
| 15 | done | "Choose a place (Australia, a state or a region)"; "Spare land" | `src/pages.js` |
| 16 | done | Red meat step 0.1, Biofuel step 0.01: every default reachable by dragging | `test/sweep.test.js` |
| 17 | done | Footers "default 23 kg", "Default 2,360 L", "0.8 m³", "730 m²" | `src/dashboard.js` |
| 18 | done | CSV: plain numbers, byte order mark, km², m², m³; land rows "Land area: Cropping" so they are not confused with settings of the same name | Playwright CSV (Swan 34943.8) |
| 19 | done | No-capacity place: tile "Carrying capacity is / None", sentence "Alinytjara Wilurara could not support anyone from its own land.", Over capacity | Playwright zone 42 |
| 20 | done | Serves row: "under 0.1% for each group" | `src/pages.js` |
| 21 | done | Sources register sentence says it lists the data files behind the dated rows of the Data used table | `src/pages.js`, help |
| 22 | done | Ryan et al. link is the DOI https://doi.org/10.1002/jsfa.1634 | help |
| 23 | done | ICAC link labelled as the International Cotton Advisory Committee | help |
| 24 | done | Methods intro: trade is covered by the Food amount setting | `src/pages.js` |
| Links | not done | Old http addresses (NHMRC, truncated; USDA ERS; ABS AUSSTATS; adl.brs.gov.au; nrm.gov.au) left as they are: replacements cannot be checked with no network | V62 Links table |

### V63 (new-user sweep)

| Id | Status | What changed | Evidence |
|---|---|---|---|
| 1 | held | Town search coverage held (another builder is preparing the town and postcode list). `towns.json`, `make-map-data.py` and the search data loading not touched | brief; coordinator |
| 2 | done (decision 172) | Contact line removed (see V62 3) | |
| 3 | done | Line under the headline: "16 of its 53 regions are over capacity, as each region on its own has only its own land. If every region had to support itself, the total would be 26 million people, fewer than the 27.6 million who live here. The scale effect" (link opens the panel); singular "1 of its 6 regions is" | Playwright load and zone 49 |
| 4 | done | Methods opening (V62 11a) | |
| 5 | done | Tag removed (V62 11b) | |
| 6 | done | CSV header and "defaults","Today" (V62 11c, 11d) | |
| 7 | done | Today tip (V62 11f) | |
| 8 | done | Share panel (V62 11e) | |
| 9 | done | About wording; "including the data and a review of the model" | `src/pages.js` |
| 10 | done | First mentions: "Murray Lane's PhD thesis (QUT, 2014), which the model comes from" and "the project's GitHub repository"; fuel "reduced sector by sector as set out in the thesis"; footer "Based on Murray Lane's PhD thesis (QUT, 2014). Code and data are open, in the project's GitHub repository." The years column reads "Not updated" (decision 170), not "Thesis values (2014)" | `src/pages.js`, `src/layout.js` |
| 11 | done | Vegan reason (above) | |
| 12 | done | Help explains the levels; caption kept "Meat and eggs" (not renamed, per brief) | |
| 13 | done | Red meat inert at 2.5% and below | Playwright Vegetarian |
| 14 | done | Activity unit "1 sedentary, 2 moderate, 3 high", whole numbers, note "Sedentary (default)" | Playwright; `test/state.test.js` |
| 15 | done | Caption "Plan for the worst year in", unit "years", note "An average year (default)" / "the worst year in 10"; same words in help and Methods | `src/params.js`, help |
| 16 | done (decision 172) | Tile 1 leads with the multiple ("Could support / 1.5 times / its current population", "0.99 of", "0.6 of", "No one from its own land"); tile 2 the percentage; status Over only above 100%; words never contradict the status (Corangamite 101%: "0.99 of its current population", Over capacity; WA 98%: "1.02 times", Under). No "At capacity" | Playwright zones 16, 49, 56; `test/sweep.test.js` |
| 17 | done (decision 172) | "support" in headline ("Can Australia support its people?"), tiles, sentence, scale line and panel | Playwright |
| 18 | done | Always-visible line under the chips for scenario and diet | Playwright `#choice-line` |
| 19 | done | "Frugal" dropped; Long term tip lists what it sets; marker key "Default for this place (Today or Long term)" | `src/scenarios.js`, `src/dashboard.js` |
| 20 | done | Paired bars: "48,667 km² used (8,558 from other land)" instead of "48,667 of 40,109"; type note per place | Playwright zone 4 |
| 21 | done | Diet note gives the place's own kJ and why it differs | Playwright zones |
| 22 | done | All regions bars coloured under (blue) / over (red) / the chosen place (accent), with a legend; no bar for no capacity, labelled "no capacity" | Playwright; `test/sweep.test.js` |
| 23 | done | Units aligned (V62 5, 6) | |
| 24 | done | One set of names: place, Spare land, captions, Today and Long term | `test/sweep.test.js` |
| 25 | done | Skip link first; one tab stop per chart (arrows, Home, End move inside); focus stroke in ink on the bar; Enter on a region bar keeps focus in the chart | Playwright tab order below |
| 26 | done | Touch (pointer: coarse): "?" 44×44, Copy link, Download CSV, Compare all 53 regions 44 px tall, Table and Reset buttons 44 px | Playwright 390 touch |
| 27 | done | Every Land for food bar labelled ("under 1%" where small) | `src/ui/charts.js` |
| 28 | done | Land by use legend in bar order, in one row, with each share | `src/dashboard.js` |
| 29 | done | Methods: contents list; Settings section with every setting in one pattern under group headings | `src/pages.js` |
| 30 | done | Typos fixed (banana peel, such as droughts, USDA named once, implies, spacing, climate change) | help |
| 31 | done | Sentence gives "41.5 million people"; exact figure in its tooltip, tables and CSV; tile leads with the multiple (decision 172) | Playwright |
| 32 | done | Selected chips in ink, result tiles keep the orange | `src/site.css` |
| 33 | done | "Calculating" in the tiles and heading while loading; error "The figures could not be loaded. Please reload the page." with the controls gone | Playwright with data blocked |
| 34 | done | One tip at a time (the hovered chip's) | Playwright: hover Long term with Drought year focused shows only Long term |
| 35 | done | Title per place ("Australia \| Carrying Capacity Dashboard") and per page | Playwright |
| 36 | done | Reset tip says the place stays; the line under the chips for Custom says so too | `src/scenarios.js` |
| 37 | done | Disclaimer section removed from About (footer keeps it) | `src/pages.js` |
| 38 | partly done | Wiley DOI done; old http addresses not replaced (no network to check) | V62 Links |
| 39 | done | `changes.html` and `mockup.html`: "This page has moved: open the Carrying Capacity Dashboard." | Playwright |

### Decision 172

| Item | Status | What changed | Evidence |
|---|---|---|---|
| About contact line | done | Removed with its placeholder; tests updated to expect no contact line | `test/site.test.js`, `test/sweep.test.js` |
| Headline framing | done | Multiple first, percentage second, "support" throughout, status Over or Under as the model defines it, words agree with the status near 100% | V63 16 and 17 rows |

## Keyboard tab order (1280, Playwright)

Skip link, site name, Dashboard, Methods, About, theme button, place search, the answer's "?", The scale effect link, Compare all 53 regions, Copy link, Download CSV, five scenario chips, four diet chips, each main setting ("?", number, slider), More settings, then each chart's Table button and one stop in the chart, the five Explore further panels, the thesis and repository links in the footer. 53 stops in all (V63 counted 68 inside the charts alone). Enter on a region bar opens that region and keeps focus in the chart.

## Changed files (relative to the repository)

Changed:
- `web/src/params.js`
- `web/src/scenarios.js`
- `web/src/state.js`
- `web/src/dashboard.js`
- `web/src/ui/charts.js`
- `web/src/site.css`
- `web/src/pages.js`
- `web/src/layout.js`
- `web/src/entry-dashboard.js`
- `web/src/data/help.json`
- `web/index.html`
- `web/methods.html`
- `web/about.html`
- `web/public/changes.html`
- `web/public/mockup.html`
- `web/scripts/published-data.mjs`
- `web/test/state.test.js`
- `web/test/published.test.js`
- `web/test/site.test.js`
- `web/test/scenarios.test.js`

Added:
- `web/test/sweep.test.js`
- `qa/reports/B164_sweep_fixes.md`

Removed: none from source. Generated output rebuilt by the checks: `web/public/data/` (build:data) and `web/dist/` (build).

## Tests

`npm test --offline`: 88 tests, 88 pass, 0 fail. By file: baseline 2, headers 4, published 7, releases 27, scenarios 7, since2011 9, site 11, state 9, sweep 12 (new).
