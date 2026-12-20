# V60: blind recheck of the six dashboard fixes (B160, decision 166)

Checker brief: `qa/briefs/V60_recheck_dashboard_fixes.md`. Specification: `qa/DECISIONS.md` row 166 and the faults it answers in `qa/reports/V59_check_dashboard_full_build.md`. No git, no subagents, no network. Scratch work is in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V60/` (below, `V60/`): scripts in `V60/tools/` (`figures.mjs`, `drive.cjs`, `mapcolours.cjs`, `mappixels.cjs`, `px.py`, `valgap.cjs`, `texts.cjs`), logs and data beside them, screenshots in `V60/shots/`. The builder's report `qa/reports/B160_dashboard_fixes.md` was read only after every check below was written into this file.

## Verdict

**Ready to publish.** All seven items pass. Two notes, neither a fail, are listed under "Notes".

## Results

Tolerance: exact to the person. Every capacity is the evaluator's value rounded to the nearest whole person.

| Item | Expected | Seen | Result |
|---|---|---|---|
| 1a. Healthier lives, Australia, 2025-fixed | my figure for activity 2 plus meat and eggs 7.5% on the defaults: 46,339,667; Diet row shows Dietary guidelines pressed | 46,339,667 at 1280 mouse and 390 touch, light and dark; Scenarios: Healthier lives pressed; Diet: Dietary guidelines pressed; sentence "with a moderately active population eating to the dietary guidelines"; address `o=activity:2,meategg:0.075` | pass |
| 1b. then Vegetarian | my figure for activity 2 plus meat and eggs 2.5%: 89,797,718 | 89,797,718 in all four runs; Healthier lives stays pressed, Vegetarian pressed | pass |
| 1c. then Reset | 41,503,537, Today and Default diet pressed | 41,503,537; Today and Default diet pressed; Custom hidden; address `#r=2025-fixed&z=1&p=short` | pass |
| 2a. Since 2011 map, "over in both years" against "under in both years", relative luminance difference of at least 0.2 in both themes | at least 0.2 | light 0.4607 (under) against 0.1398 (over): 0.321; dark 0.3431 (under) against 0.1309 (over): 0.212. Same by computed fill and by screenshot pixel; same whether the theme comes from the system setting or the page's theme switch | pass (dark by a margin of 0.012) |
| 2b. Blue means under, red means over | blue under, red over | under both `#84b9f3` light, `#5aa2f0` dark (blue); over both `#c42f30` light, `#c22632` dark (red). Pixel check: Northern Gulf (under in both years in `results/since_2011.csv`) is blue, Cape York (over in both) is red. Hatches: over to under has blue stripes on pale red, under to over red stripes on pale blue, so the stripe is the 2025 status | pass |
| 2c. validate_palette.js on the fills | run and report | see "Palette validator" below: the two solid fills pass in dark and pass with one contrast WARN in light; runs that include the hatch colours fail as flat categorical palettes | reported (not a gate) |
| 3a. Label "Default diet" | "Default diet" | "Default diet" is the first chip of the Diet row | pass |
| 3b. Its tooltip, exactly | "Today: the current Australian diet. Long term: the guideline diet." | `data-tip` and `aria-description` are exactly that; on hover the rendered `::after` content is that text at opacity 1 | pass |
| 3c. No "Current diet" in the UI or CSV | none | none in page text, tips or labels of any page; none in the CSV after Reset (`"diet","Default diet",""`) or after Healthier lives (`"diet","Dietary guidelines",""`); none in `web/src` or `web/dist` outside release data | pass |
| 4a. At 390, every scenario and diet chip, Reset and Custom inside the viewport | left at least 0, right at most 390 | with Custom showing (food slider tapped by hand): Today 29 to 98.6, Long term 104.6 to 201.9, Healthier lives 207.9 to 332.3, Drought year 29 to 145.6, Reset 151.6 to 217.8, Custom 223.8 to 299.5, Default diet 29 to 154.4, Dietary guidelines 160.4 to 310.8, Vegetarian 29 to 130.4, Vegan 136.4 to 207.4. Both rows `flex-wrap: wrap`, scrollWidth equals clientWidth (332) | pass |
| 4b. At 390, no region name overlaps a bar in All regions and Compare regions | no overlap | names sit on their own line above the bars; smallest gap between a name's box and its bar is 1 px; 0 overlaps of a name with any bar or reference line, in All regions (53 rows) and Compare regions (Australia and the states; regions of NSW, 12 rows; regions of South Australia, 8 rows), light and dark. No name is cut short | pass |
| 5a. Methods scale pointer | names Explore further, The scale effect | "The dashboard shows both figures under Explore further, The scale effect." The panel on the dashboard is the "The scale effect" panel inside the "Explore further" section | pass |
| 5b. The one added sentence and its link | present; the link resolves to a file in the repository at that path | "The dashboard opens on the 2025 data, whose sources are listed in the sources register of the repository; the Data used table below describes the 2011 data." Link: `https://github.com/MurrayLane/carrying-capacity-dashboard/blob/main/qa/sources_register.csv`; `qa/sources_register.csv` exists in the repository (88 lines; the remote copy on `main` could not be checked without network) | pass |
| 5c. No other changed sentence in Methods | none | rendered Methods text of this build against the B159 build that V59 checked (`V59/site`, copied to `V60/old_site`): exactly two differences, the added sentence and the pointer sentence. About and Since 2011 text: no differences. Dashboard text: only "Current diet" to "Default diet" | pass (see the caveat under Notes) |
| 6a. `web/dist/data/` holds only 2011-fixed-3, 2025-fixed and shared files | only those | `2011-fixed-3/`, `2025-fixed/` (each `model.json`, `regions.json`), `releases.json` (lists only these two, default 2025-fixed), `since_2011.json` | pass |
| 6b. Direct requests for other releases return 404 | 404 | `data/<r>/model.json` and `regions.json` for 2011, 2011-thesis, 2025-mirror, 2025-improved, 2011-corrected, 2011-fixed, 2011-fixed-2, 2011-improved-3, 2025-diet: all 404; the two published releases 200 (`V60/direct_requests.log`) | pass |
| 6c. Old links rewrite to the corrected release of the same year with the right figure | see right | `#r=2011` and `#r=2011-thesis` (and `#r=2011-corrected`) to `#r=2011-fixed-3&z=1&p=short`, 33,307,814, "2011 data"; `#r=2025-mirror` and `#r=2025-improved` to `#r=2025-fixed&z=1&p=short`, 41,503,537, "2025 data". No `r`: an empty address opens 2025-fixed, 41,503,537; a link with settings but no `r` (`#z=1`) opens 2011-fixed-3, 33,307,814, which is the rule in `src/state.js` (links made before releases existed were made on the 2011 data) | pass |
| 6d. `.github/workflows/pages.yml` deploys the output of `npm run build` | yes | build job: `npm ci`, the Python tests, `npm test`, `npm run build` (working directory `web`), then `upload-pages-artifact` with `path: web/dist`; deploy job uses `deploy-pages@v4` on that artifact | pass |
| 7a. Today | 41,503,537 | 41,503,537 on load, all four runs | pass |
| 7b. `#r=2011-fixed-3` | 33,307,814 | 33,307,814 | pass |
| 7c. No sideways scroll | scrollWidth equals viewport | index (every Explore panel open), methods, changes, about, mockup: 1280 = 1280 and 390 = 390, light and dark | pass |
| 7d. No console errors, failed requests or policy violations | none | 0 console errors or warnings, 0 page errors, 0 failed requests, 0 responses of 400 or more, 0 `securitypolicyviolation` events, over every page and every hash above, at both sizes and in both themes (`V60/drive.log`, "PROBLEMS 0") | pass |
| 7e. Headers test, policy meta | test passes; meta in every built page | tests 3, 4 and 5 pass; `Content-Security-Policy` meta present once in each of `dist/index.html`, `about.html`, `methods.html`, `changes.html`, `mockup.html` | pass |
| 7f. No em dashes in user-facing text | none | 0 in `web/src`, the four HTML entries, `web/public` and `web/dist` (release data excluded, `releases.json` and `since_2011.json` included), searching for the character, `&mdash;`, `&#8212;` and its escape; 0 in the rendered text, labels and tips of all four pages (`V60/emdash.log`) | pass |

## My figures (derived before loading the site)

`V60/tools/figures.mjs` imports `web/src/model/evaluator.js` and evaluates region 1 (Australia) from `web/public/data/<release>/model.json` and `regions.json` (built by `npm run build:data --offline`; the 2025-fixed files are byte-identical to `web/dist/data/2025-fixed/`). Inputs: the region's land and population, then its preset, then the listed settings. Output `V60/figures.tsv`:

| Settings (Australia) | Release | Capacity |
|---|---|---|
| Default (Today, Reset) | 2025-fixed | 41,503,537 |
| Activity 2 and meat and eggs 7.5% (Healthier lives) | 2025-fixed | 46,339,667 |
| Activity 2 and meat and eggs 2.5% (Healthier lives, then Vegetarian) | 2025-fixed | 89,797,718 |
| Activity 2 alone (the B159 setting) | 2025-fixed | 32,959,087 |
| Long term preset | 2025-fixed | 15,623,209 |
| Default, short term | 2011-fixed-3 | 33,307,814 |

## Wrong-value example (an example, deliberately failing)

The page's Healthier lives figure (46,339,667) compared against a deliberately wrong derivation, activity 2 alone (32,959,087, what B159 set): **FAIL**, difference 13,380,580 (`V60/wrong_value.log`). So the comparison catches a wrong figure.

## Palette validator

`node .../dataviz/scripts/validate_palette.js` on the map's fills against each theme's map surface (the figure background: `#ffffff` light, `#1a1a19` dark). Full output: `V60/validate_palette.log`.

| Run | Light | Dark |
|---|---|---|
| The two solid fills (under both, over both) | lightness, chroma, colour-blind separation (ΔE 28.2) and normal separation (ΔE 35.1) pass; WARN: under-both blue `#84b9f3` at 2.06:1 against white | all checks pass (ΔE 26.5 colour-blind, 34.3 normal) |
| All six fills (two solids, two hatch stripes, two pale hatch grounds), all pairs | FAIL: the pale grounds are outside the lightness band and below the chroma floor; the over-both red and the under-to-over stripe red are ΔE 6.1 apart | FAIL: likewise; the under-both blue and the over-to-under stripe blue are ΔE 3.1 apart |
| Four categories as seen from a distance (solids, and each hatch's area mix: 40% stripe, 60% ground, averaged in linear light: light `#c5b1cb`, `#c7bbca`; dark `#5a74a2`, `#a15964`), all pairs | FAIL: the two hatch mixes read greyish (chroma 0.04 and 0.03), are outside the lightness band, and are close to each other (ΔE 2.8 normal) | FAIL: the hatch mixes are below the chroma floor; the under-to-over mix and the over-both red are ΔE 10.2 apart (normal); lightness band and contrast pass |

(A first pass averaged the hatch colours in sRGB values instead of linear light. It gave darker mixes and also failed; it is kept at the top of `V60/validate_palette.log` and superseded by the linear-light runs at its end. The linear-light mixes have relative luminance 0.476 and 0.519 in light, 0.173 and 0.156 in dark.)

Reading: the validator treats every colour as a flat categorical slot. The stripe colours are meant to match the solid of the same status (blue is under, red is over), and the two changed categories are told apart by their hatch (stripe direction and which colour is the stripe), which the validator does not see. The decision 166 test, the luminance gap between the two solid categories, passes in both themes. The greyscale screenshot `V60/shots/map_px_dark_grey.png` shows the Northern Territory (over both, dark grey) and most of Queensland (under both, light grey) apart, unlike V59.

## Test and build results

* `npm run build:data --offline`: exit 0 (since_2011: 60 zones, 53 regions; short flips 8, long flips 3). `V60/build_data.log`.
* `npm test --offline`: exit 0, 71 tests, 71 pass, 0 fail. `V60/test.log`.
* `npm run build --offline`: exit 0. "published data: kept 2011-fixed-3, 2025-fixed; removed 25 other release folders and files"; the `--check` step passes. `V60/build.log`.

## Evidence

* Figures and driving: `V60/figures.tsv`, `V60/drive.log`, `V60/csv_mouse_reset.csv`, `V60/csv_mouse_healthier.csv`, `V60/csv_touch_reset.csv`, `V60/csv_touch_healthier.csv`.
* Screenshots: `V60/shots/mouse_healthier.png`, `mouse_healthier_vegetarian.png`, `touch_healthier.png`, `touch_healthier_vegetarian.png`, `mouse_default_diet_tip.png`, `touch_chips_custom.png`, `touch_all_regions.png`, `touch_all_regions_dark.png`, `touch_compare.png`, `touch_value_label_gap_3x.png`, `map_light_scheme.png`, `map_dark_scheme.png`, `map_light_switch.png`, `map_dark_switch.png`, `map_px_light.png`, `map_px_dark.png`, `map_px_light_grey.png`, `map_px_dark_grey.png`, and full pages `{mouse,touch}_{light,dark}_{methods,changes}.html.png`.
* Map colours: `V60/mapcolours.json`, `V60/mappixels.log`, `V60/validate_palette.log`.
* Methods and page text: `V60/text_new_*.json`, `V60/text_old_*.json`.
* Published data: `V60/direct_requests.log`; em dashes: `V60/emdash.log`; builder claims: `V60/claims.log`.

## Notes (not fails)

1. **Methods comparison baseline.** Without git I could not read the committed version before B160. I compared against the B159 build that V59 built and checked (`scratchpad/V59/site`). If anything was committed between that build and B160, this comparison would not see it.
2. **Phone value labels close to names.** At 390, the percentage label of a short under-capacity bar sits left of the bar and just under the region name. The two text boxes overlap by 1.5 px in height (for example "Border Rivers - Gwydir" and "3.7%"; also Western NSW, Border Rivers Maranoa-Balonne, and several rows of Compare regions for NSW and South Australia). At three times zoom the glyphs do not touch (`V60/shots/touch_value_label_gap_3x.png`). This is a value label, not a bar, so item 4 passes.
3. The dark-theme margin on item 2 is small (0.212 against the 0.2 bar).
4. The deploy job has `continue-on-error: true` (it was there before; a failed deploy does not fail the run).

## Claims in the builder's report found false

Read after everything above was written. One claim is false, and it is minor:

* "No 'Current diet' remains in `web/src`, `web/test` or on the page." `web/test/scenarios.test.js` line 25 still holds the words, inside an assertion that no diet label is "Current diet". It is not user-facing; the UI and CSV claim holds.

Claims I tested and found true:

* The B160 step table: Healthier lives 46,339,667 (both rows pressed); then Vegetarian 89,797,718; then Default diet 32,959,087 with Healthier lives still pressed; Vegan, then Healthier lives, 46,339,667 with Dietary guidelines pressed again; Reset 41,503,537 (`V60/claims.log`, driven at 390 touch).
* Map colours: every fill and luminance in its table (0.321 light, 0.212 dark; its hatch figures are means of luminance, which match my linear-light mixes). The old dark values `#4a8fdc` and `#e05556` are in the B159 build's CSS, and the light values are unchanged.
* The validator results for the two solid fills, in both themes.
* Chip rows wrap; every chip, Reset and Custom inside the screen at 390; names above bars and shown in full; the widest value label ("34,944%") now ends 3.9 px inside the chart's right edge.
* Methods: the two sentence changes and nothing else, against the B159 build. `qa/sources_register.csv` appears in `.git/index` (read as a file with `grep`, no git command).
* Published data: kept 2011-fixed-3 and 2025-fixed, removed 25; `dist/data` 1.2 MB against 17 MB in `public/data`; the 404s; the old-link rewrites; the workflow wiring.
* 71 of 71 tests pass (62 + 9 new).

Not tested: that 0.214 is the largest possible dark-theme gap under the validator's band and 3:1 contrast; the list of changed files (no git); the failing `--check` on a copy with a `2011` folder (test 7 covers it and passes).

Behaviour worth knowing, as specified: choosing Default diet after Healthier lives keeps activity 2 and gives 32,959,087, lower than Today, with Healthier lives still pressed. Decision 166 says another diet chosen afterwards overrides the guideline diet, so this follows it.

## Register rows touched

None.
