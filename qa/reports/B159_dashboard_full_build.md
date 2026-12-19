# B159 report: the approved design becomes the main dashboard

The B157 mock-up is the dashboard at `web/index.html`, with decisions 158, 160, 161, 162 and 163 applied and the scenario changes of decisions 164 and 165 folded in as the coordinator asked. Since 2011, Methods and About take the same identity. Since 2011 has the full status map with a south-east inset. `npm test --offline` passes (62 of 62) and `npm run build --offline` passes. Playwright passes 113 of 113 checks at 1280 by 800 (mouse) and 390 by 844 (touch), with no console errors, failed requests or policy violations. No git commands were run.

## Files

Moved (one copy kept; each replaces the old module of the same job):
* `web/src/mockup/app.js` to `web/src/dashboard.js` (replaces the old dashboard). The function is renamed `mountDashboard`.
* `web/src/mockup/charts.js` to `web/src/ui/charts.js` (replaces the old charts). `bindTip` is exported, and the ranking chart takes an `aria` label.
* `web/src/mockup/picker.js` to `web/src/ui/picker.js`.
* `web/src/mockup/map.js` to `web/src/ui/locator.js`.
* `web/src/mockup/client.js` and `worker.js` to `web/src/model/client.js` and `worker.js`, replacing the old pair. The class is renamed `ModelClient`; the worker is the mock-up's, which yields through a MessageChannel and reports the batch time.
* `web/src/mockup/mockup.css` to `web/src/site.css`, the one stylesheet for every page.
* `web/src/mockup/data/zones.json` and `towns.json` to `web/src/data/`. In `zones.json` only the generator's name in the note changed.
* `web/scripts/make-mockup-data.py` to `web/scripts/make-map-data.py`. Its default output folder is now `web/src/data`.

Removed:
* `web/mockup.html` and its Vite entry.
* `web/src/mockup/entry.js`, merged into `web/src/layout.js`.
* `web/src/styles.css`.
* The old `web/src/dashboard.js`, `web/src/ui/charts.js`, `web/src/model/client.js` and `worker.js`, each replaced as above.
* The `web/src/mockup/` folder.

Added:
* `web/src/scenarios.js`: the scenario and diet rows as pure data and functions.
* `web/src/ui/statusmap.js`: the Since 2011 status map and its legend swatches.
* `web/public/mockup.html`: static, with no script or style. It has a meta refresh and a link to `index.html`, the policy meta and `noindex`. It sits in `public/` so Vite copies it to `dist/`, and `build-data.mjs` empties only `public/data`.
* `web/test/scenarios.test.js` and `web/test/site.test.js`.

Edited:
* `web/index.html`, `methods.html`, `changes.html` and `about.html`: the header and footer classes (`band`, `foot`) only. The policy meta is unchanged.
* `web/vite.config.js`: the mockup entry is removed.
* `web/src/layout.js`: the band header, name, subtitle, nav, theme switch, footer and stylesheet import.
* `web/src/pages.js`: Since 2011 is rewritten as below, and the version list is removed. Methods and About text is unchanged.
* `web/src/state.js`: `DATA_RELEASE`, `DATA_LABEL`, `correctedRelease` and `pageRelease`.
* `web/src/since2011.js`: `CATEGORIES` and `categoryOf`.
* `web/test/state.test.js` and `web/test/since2011.test.js`: adapted and extended.
* `qa/reports/B159_dashboard_full_build.md`: this report.

## Main page (task 1)
* The design is the mock-up's. The review banner is gone.
* There is no Data switch. A link with no hash opens `2025-fixed` (decision 161).
* There are no 2011 marks on the sliders and no 2011 legend (decision 160). The zone default mark and its key ("Default for this place") stay.
* The sentence under the tiles adds, after a scenario or a diet, what it changed. For example: "Australia could feed 78% of its current population of 27.6 million, on the long-term settings, a frugal way of life planned for the worst year in 100, on a vegetarian diet with eggs and dairy."

### Scenarios (decisions 162, 164, 165) and the diet row
* Scenario row: **Today, Long term, Healthier lives, Drought year, Reset.**
  * "Healthy diet", "Halve food waste" and "Waste targets met" are gone.
  * Decision 164's Waste targets met was built and tested first: waste 6% and recycling 0.5 (the `recycling-half` value of `scenarios/scenarios.json`), giving 48,939,542 for Australia. Decision 165 then removed it.
  * Note on that value, for the record: `recycling-half` is defined on the improved method. There, recycling is the share achieved of the stage uptake pattern. On the corrected releases the dashboard runs, the same setting is the share of all food waste fed to animals. So 0.5 meant "half of food waste fed to farm animals", not the papers' stage pattern.
* Diet row, labelled "Diet": **Current diet, Dietary guidelines, Vegetarian, Vegan.** Current diet is the default.
  * A diet sets only the meat and eggs setting (`meategg`).
  * In this model that one setting chooses the whole food mix. The help text says that at 7.5% and below the diets follow the NHMRC modelling, cutting meat, then dairy, then eggs, and raising legumes, nuts, grains and vegetables.
  * So all three named diets can be expressed with existing settings, and none was left out. No model parameter was added and the evaluation is untouched.
* **Healthier lives sets only the activity level (moderate, 2), and the food mix is left to the diet row.** This is the cleaner of the two options, because the rows never set the same setting.
  * It does weaken the button: on its own it lowers capacity to 32,959,087, because active people need more food.
  * Its tooltip says to choose the diet in the Diet row. Healthier lives with Dietary guidelines gives the old 46,339,667.
* A scenario keeps the chosen diet; Reset returns Today and Current diet.
* A meat value set by hand clears the diet row's pressed state, and the scenario row shows Custom. A scenario chosen afterwards drops a hand-set meat value, because it is not a diet choice.
* A diet's value is stored even when it equals the scenario's default. For example, Dietary guidelines is 7.5%, the long-term default, and it still survives a move back to Today.
* Tooltips: on hover a clicked chip hides its tip until the pointer leaves, and the scenario row's tips open above the row so they never cover the Diet row. Touch shows no chip tips (B158).

Diet values and their sources (no number was invented):

| Diet | Setting | Value | Source |
|---|---|---|---|
| Current diet | meat and eggs | the place's default (no override) | `public/data/<release>/regions.json` presets |
| Dietary guidelines | meat and eggs | 7.5% | help text `pMeateggRatio` ("7.5% = Recommended healthy level including meat, eggs and dairy", NHMRC); `params.js` mark "Healthy level" 7.5 |
| Vegetarian | meat and eggs | 2.5% | help text ("2.5% = Vegetarian diet with no meat but including eggs and dairy", NHMRC); `params.js` mark "Vegetarian (inc. eggs and dairy)" 2.5 |
| Vegan | meat and eggs | 0% | help text ("0% = Vegan diet with no meat, eggs or dairy"); `params.js` mark "Vegan" 0 |
| (Healthier lives) | activity level | 2, moderate | `params.js` rule "Moderate" 2; decision 164 |

The red meat share was left alone. The site gives no guideline value for it, and at 0% or 2.5% it has no meat to split.

### Australia headlines, 2025 data
These were computed in Node with the live evaluator and asserted in `test/scenarios.test.js`. The ones marked * were also read off the page in Playwright at both widths.

| Diet / scenario | Today | Long term | Healthier lives | Drought year |
|---|---|---|---|---|
| Current diet | 41,503,537 * | 15,623,209 * | 32,959,087 * | 30,810,607 * |
| Dietary guidelines | 48,240,815 * | 15,623,209 | 46,339,667 | 35,812,100 |
| Vegetarian | 118,036,958 * | 21,450,635 * | 89,797,718 | 87,626,034 * |
| Vegan | 112,449,162 * | 20,471,555 | 90,052,208 | 83,477,872 |

* Reset reads 41,503,537.
* Comparison with what B157 recorded:
  * Today, Long term and Drought year are unchanged.
  * B157's Healthy diet figure (48,240,815) is now Today with Dietary guidelines.
  * Halve food waste (48,308,959) is no longer a button.
* On the 2011 data, Today reads 33,307,814.

## Links and state (task 2)
* `state.js pageRelease`:
  * `#r=2011-fixed-3` and `#r=2025-fixed` open as they are.
  * An empty hash opens `2025-fixed`.
  * Any other release opens the corrected release of the same data year and rewrites the address: `2011`, `2011-corrected`, `2011-thesis`, `2011-fixed`, `2011-improved-3`, `2025-mirror`, `2025-improved`, `2025-store-2`, `2025-land`, and a release the site does not have, such as `2031`.
  * A link from before releases existed (no `r`) means the 2011 data, as before.
* The 2011 data show a small note above the tiles: "**2011 data**: the zones, land, people and yields of the thesis, corrected. Back to today's data." The link keeps the place and settings and switches to `2025-fixed`.
* Tests in `test/state.test.js`:
  * the mapping above;
  * three links from the previous dashboard:
    1. `#r=2011-corrected&z=15&p=long&o=food:1.5,meategg:0.05&l=cropping:12000&pop=5400000` opens `2011-fixed-3` with Victoria, long term, both settings, typed land and population, and it round-trips;
    2. `#z=36&p=short&o=losses:0.06` opens the 2011 data with zone 36 and the setting;
    3. `#r=2025-mirror&z=29&p=short&o=resilience:10,activity:2` opens `2025-fixed`, zone 29, with both settings.
* Playwright: the old-format link and the four rewrites pass in the browser at both widths.
* Copy link and Download CSV stay in the answer card and in Explore further.
  * The CSV header names the release as the old dashboard did: `# Version: Corrected method: 2025 data with errors against the thesis sources corrected (2025-fixed); 2011 zones`. For a 2011 release it adds `; land use, population and yields from ABS sources, 2006 to 2010`.
  * A `# Data: 2025 data` line follows.
  * The CSV also gains `scenario` and `diet` rows.

## Old panels and where they now live (task 3)

| Old dashboard panel | Now |
|---|---|
| Zone select (grouped by state) | Place search with towns, plus the locator map (row 1) |
| Version select and version note | Removed (decision 158). The 2011 data open from a link, with the "2011 data" note |
| Land and people inputs (5 land types, total, population) | More settings, "Land (km²) and people" |
| Short-term defaults, Long-term defaults, Reset to zone defaults | Scenario buttons Today, Long term, Reset |
| What if: 17 parameters in 8 groups, number inputs, help, per-setting Reset, zone default mark, "n changed" | Six main settings plus 11 in More settings, each with help, number input, Reset and default mark; "n changed in More settings" |
| Named-value chips (Vegan, Vegetarian, Healthy level, 2011 level) | Not carried as chips. The three diets are the Diet row. The other named values can be typed, and the "2011 level" chips are gone (decision 160). |
| Hero: capacity, % of capacity, status badge | The two answer tiles and the sentence |
| Hero meter (0 to 200%) | Dropped. The % tile and the All regions chart carry it |
| Scale (one unit against the sum of its regions) | Explore further, The scale effect |
| Land requirements by use | Why, Land by use |
| Land by type: existing and used | Explore further, Land by type |
| Land for food by food type | Why, Land for food, by food type |
| Diet per person per day | Explore further, Diet detail |
| Compare zones: regions of this state, Australia and states, all regions | "All regions" covers all regions. Explore further, Compare regions has "Regions of this state" and "Australia and the states", with a chart (select a bar to choose that place) and a table |
| Copy link, Download CSV | Answer card footer, and Explore further, Share or download |
| Link to Since 2011 | Explore further, Compare with 2011 (links to Since 2011; no in-page 2011 switch, per decision 161) |

Nothing the old dashboard computed is lost. The meter's percentage is the % tile.

## Search box (task 4)
* The field holds the place's name, and its `title` holds the name with its towns.
* The name with its towns shows in full, in bold, under the field: for example "Adelaide - Mount Lofty Ranges (Adelaide, Barossa)" and "Burnett Mary (Bundaberg, Hervey Bay)".
* The place card is 40 px wider at desktop (580 px).
* Playwright checks that the name under the field is not clipped, at both widths.

## Since 2011 (task 5)
Removed:
* the list of published versions;
* both links to the 2011 final model.

Kept:
* the national summary;
* the regions-that-changed sentences;
* the what-changed table;
* the sortable 53-region table;
* the corrections-record link;
* the papers line.

Added:
* "Explore the 2011 data in the dashboard" (`index.html#r=2011-fixed-3`).
* "Where status changed": the 53 regions from `zones.json`, coloured by status change, with a Short term / Long term switch.
  * Colours: under capacity is blue (#84b9f3 light, #4a8fdc dark) and over is red (#c42f30, #e05556). These are the dataviz diverging pair; the validator passes both themes. The light blue is below 3:1 on white, which is covered by the legend and the table twin.
  * Patterns:
    * over to under is a hatch of the 2025 colour on a pale 2011 colour at 45 degrees;
    * under to over is the same at 135 degrees;
    * changed regions also get a dark outline.
  * So the four categories read in greyscale.
  * The enlarged south-east inset runs from Brisbane to Adelaide (137.6 to 153.9 E, 26.4 to 39.3 S), and a dashed box on the main map marks it.
  * The legend shows a swatch and a count for each category. Each region has a tooltip (category, name, and capacity over population in each year). Below the map, "The map as a table" lists the 53 regions with their state, status in each year, and change, the changed regions first.
* Short term: 7 over to under and 1 under to over (8 changes). Long term: 3 over to under. These match `results/since_2011.csv` region by region, both in the test and in the browser.

## Methods and About (task 6)
* Both pages have the same header band, Oswald headings, colours and footer. Their text is unchanged.
* About keeps "Contact: [address to be supplied by the author]".
* Methods still says the dashboard shows both scale figures "under Scale". That panel is now Explore further, The scale effect. The wording was left as is, because the brief said the content stays unchanged.

## mockup.html (task 7)
`dist/mockup.html` refreshes to `index.html` with no script. Playwright lands on the dashboard reading 41,503,537 at both widths.

## Test and build results
* `npm test --offline`: 62 of 62 pass.
* `npm run build --offline`: built, with 4 HTML entries. The worker chunk is 818 kB, as before.
* Tests adapted:
  * the "2011 method is one click away" test now asserts the reverse (decision 158): no `#r=2011` link, no "2011 final model" or version list, and the `index.html#r=2011-fixed-3` link plus its words;
  * the page-wording test's slice of `pages.js` now ends at `mountAbout`.
* Tests added:
  * the status-map categories against `results/since_2011.csv`;
  * the release mapping and the three old links;
  * `scenarios.test.js`:
    * row order and tips;
    * diet values against the help text and the slider marks;
    * each scenario sets exactly its inputs, and each diet only `meategg`, for all 60 zones on both data sets;
    * Vegetarian then Long term keeps the vegetarian mix, and Reset clears both rows;
    * the 16 headlines;
  * `site.test.js`:
    * one copy of each module and no mockup entry;
    * `public/mockup.html` has no script;
    * no Data switch, 2011 marks or banner;
    * the 2011 note;
    * no em dash anywhere in `src/`, `test/` or the pages.

## Playwright checks (`dist` served on 127.0.0.1, deviceScaleFactor 2)
Script: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/check.cjs`. Results: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/full/results.json`. 113 of 113 pass.

| Check | 1280 mouse | 390 touch |
|---|---|---|
| Australia reads 41,503,537 on load | pass | pass |
| the address names 2025-fixed | pass | pass |
| no Data switch, no 2011 marks, no banner | pass | pass |
| the default mark and its key stay | pass | pass |
| the 2011 note is hidden on the 2025 data | pass | pass |
| scenario buttons in order | pass | pass |
| diet row in order, Current diet pressed | pass | pass |
| scenario Today reads 41,503,537, its button pressed, the sentence names its change | pass | pass |
| scenario Long term reads 15,623,209, its button pressed, the sentence names its change | pass | pass |
| scenario Healthier lives reads 32,959,087, its button pressed, the sentence names its change | pass | pass |
| Healthier lives sets activity 2 and leaves meat and eggs at the default | pass | pass |
| scenario Drought year reads 30,810,607, its button pressed, the sentence names its change | pass | pass |
| scenario Reset reads 41,503,537, its button pressed, the sentence names its change | pass | pass |
| Dietary guidelines reads 48,240,815, both rows show their choice, the sentence names both | pass | pass |
| Vegetarian reads 118,036,958, both rows show their choice, the sentence names both | pass | pass |
| Vegan reads 112,449,162, both rows show their choice, the sentence names both | pass | pass |
| Vegetarian then Long term reads 21,450,635, both rows show their choice, the sentence names both | pass | pass |
| Vegetarian then Drought year reads 87,626,034, both rows show their choice, the sentence names both | pass | pass |
| Vegetarian plus Drought year: meat and eggs 2.5, time frame 10 | pass | pass |
| meat set by hand clears the diet row | pass | pass |
| Reset returns Today and Current diet | pass | pass |
| a clicked chip hides its hover tip; a scenario tip shows above its row, off the Diet row | pass | n/a |
| tooltip: mouse hover shows it | pass | n/a |
| tooltip: mouse leave hides it | pass | n/a |
| Explore further: scale, land by type, diet, compare regions (Australia and the states) | pass | pass |
| search "bundaberg" finds Burnett Mary | pass | pass |
| a long region name shows in full under the field | pass | pass |
| Compare regions shows the regions of South Australia for a South Australian region | pass | pass |
| #r=2011-fixed-3 reads 33,307,814 with the "2011 data" note and a link to today's data | pass | pass |
| the today's data link opens the 2025 data | pass | pass |
| #r=2011 opens 2011-fixed-3 and rewrites the address | pass | pass |
| #r=2011-thesis opens 2011-fixed-3 and rewrites the address | pass | pass |
| #r=2025-mirror opens 2025-fixed and rewrites the address | pass | pass |
| #r=2025-improved&z=1&p=short opens 2025-fixed and rewrites the address | pass | pass |
| an old dashboard link keeps place and settings | pass | pass |
| the CSV header names the release and the data | pass | pass |
| mockup.html lands on the dashboard | pass | pass |
| Since 2011 map, short term: 53 regions, 8 changes, categories match results/since_2011.csv | pass | pass |
| Since 2011 map, long term: 53 regions, 3 changes, categories match results/since_2011.csv | pass | pass |
| Since 2011 links to the 2011 data, no version list, no 2011 final model, corrections link kept | pass | pass |
| a map region shows its tooltip | pass | pass |
| methods in the same identity (band, condensed type) | pass | pass |
| about in the same identity (band, condensed type) | pass | pass |
| About keeps the contact placeholder | pass | pass |
| index.html no sideways scroll | pass | pass |
| changes.html no sideways scroll | pass | pass |
| methods.html no sideways scroll | pass | pass |
| about.html no sideways scroll | pass | pass |
| no console errors, failed requests or policy violations on any page | pass | pass |
| dark theme on index | pass | pass |
| dark theme on changes | pass | pass |
| dark theme on methods | pass | pass |
| dark theme on about | pass | pass |
| the theme switch turns dark off | pass | pass |
| dark run: no console errors, failed requests or policy violations | pass | pass |
| tooltip: a tap shows it inside the screen | n/a | pass |
| tooltip: scrolling hides it | n/a | pass |
| tooltip: a second tap on the same bar hides it | n/a | pass |
| tooltip: a tap elsewhere hides it | n/a | pass |
| tooltip: it hides itself after 3 seconds | n/a | pass |
| a tapped scenario chip shows no hover tip | n/a | pass |

Dark theme was checked on all four pages at both widths: the body is rgb(15, 15, 15), the switch reads "Light theme", and switching back gives the light page. The B158 tooltip behaviour holds (rows above), and so does the Since 2011 map tooltip.

Screenshots (deviceScaleFactor 2) are under `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/full/`. For each of `desktop-1280-` and `phone-390-`:
* `dashboard-fold`, `dashboard-full`, `dashboard-explore-open`, `dashboard-2011`, `dashboard-dark-full`;
* `scenario-diet-rows`, `place-long-name`;
* `since2011-full`, `since2011-map-short`, `since2011-map-long`, `since2011-dark-full`;
* `methods-full`, `methods-dark-full`, `about-full`, `about-dark-full`.

There is also `desktop-1280-scenario-tip-hover.png`.

Fixed after looking at the screenshots:
* the phone nav wrapped "Dark theme" to a second line (it is tighter at 420 px and under);
* the map legend counts sat far from their labels;
* the Compare regions picker said "Regions of this state" while it showed the states;
* a scenario tip covered the Diet row;
* the phone row labels wrapped.

## Left undone, and why
* The named-value chips of the old dashboard are not on the sliders (see the panel table). Their diet values are the Diet row.
* Methods' "under Scale" wording is unchanged, because the brief said the content stays.
* Only headless Chromium was used; Firefox and Safari were not tried.
* The Western NSW outline difference that B157 noted (majority-area SA2s) still applies to both maps.
* On a phone the scenario and diet rows scroll sideways inside their card, by design as in B157. The page itself does not scroll sideways.

## Wrong-value check (an example, deliberately failing)
`/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/wrong.mjs` compares the page's 2025 headline, as read by Playwright, with the 2025-mirror (as published) Australia short-term figure in `results/2025-mirror.csv`. It fails as intended:

"FAILS as intended: EXAMPLE wrong-value check: 2025 corrected headline on the page compared against the 2025-mirror (as published) figure | actual 41503537 expected 49389414"
