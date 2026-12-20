# B160 report: dashboard fixes after the V59 check (decision 166)

Brief: `qa/briefs/B160_dashboard_fixes_after_V59.md`. Read first: `qa/DECISIONS.md` rows 164 to 166, `qa/reports/V59_check_dashboard_full_build.md`, `qa/reports/B159_dashboard_full_build.md`. No git, no subagents, no network. Work in `web/` and this report only. Scratch: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B160/`.

Results: `npm run build:data --offline`, `npm test --offline` (71 of 71 pass; 62 before) and `npm run build --offline` all exit 0. Playwright on a served scratch copy of `dist`: 135 of 135 checks pass, at 1280 by 800 (mouse) and 390 by 844 (touch), each in the light and the dark theme.

## The six fixes

### 1. Healthier lives sets activity 2 and presses Dietary guidelines
* `web/src/scenarios.js`: the Healthier lives scenario keeps `o: { activity: 2 }` and gains `diet: 'guidelines'`. `withScenario` presses a scenario's own diet when it has one, whatever was chosen before. Otherwise it keeps the chosen diet, as before. A diet chosen afterwards (`withDiet`) changes only meat and eggs, so activity stays 2 and Healthier lives stays pressed. Another scenario chosen afterwards keeps the diet then in force and drops the activity.
* Tooltip: "A moderately active population eating to the dietary guidelines: meat, eggs and dairy at 7.5% of the diet. Another diet chosen in the Diet row replaces the guidelines and keeps the activity."
* Sentence: the new `sentenceClause(scenario, diet)` puts the two in one clause when Healthier lives has its own diet: "..., with a moderately active population eating to the dietary guidelines." With any other diet it gives two clauses, for example "with a moderately active population, on a vegetarian diet with eggs and dairy". `dashboard.js` uses it.
* Australia, 2025 data (asserted in `test/scenarios.test.js` and read off the page at both widths in both themes):

| Steps | Page |
|---|---|
| Healthier lives | **46,339,667** (activity 2, meat and eggs 7.5, both rows pressed) |
| then Vegetarian | 89,797,718 (activity 2 kept, Healthier lives still pressed) |
| then Default diet | 32,959,087 (activity 2 kept) |
| Vegan, then Healthier lives | 46,339,667 (Dietary guidelines pressed again) |
| Reset | 41,503,537 (Today, Default diet) |

* In the test file's headline table, each diet is now chosen after each scenario. The 16 cells are unchanged. New tests: each scenario on its own (Healthier lives 46,339,667), the override sequence above for all 60 zones on both data sets, and the sentence clauses.

### 2. Since 2011 map: the two unchanged categories differ in lightness in both themes
* `web/src/site.css`: in the dark theme only, `--st-under` changes from #4a8fdc to **#5aa2f0** and `--st-over` from #e05556 to **#c22632**. The change is in both dark blocks. The light theme is unchanged, because it already met the bar. Blue is still under and red is still over. Under is now the lighter of the two in both themes, as it already was in light.
* Measured in the browser (computed fills; WCAG relative luminance). The hatched categories are the area mean of their pattern: 60% pale base and 40% ink stripe. Their angle and outline also tell them apart.

| Category | Light: fill | Light: luminance | Dark: fill | Dark: luminance |
|---|---|---|---|---|
| Over in both years | #c42f30 | 0.140 | #c22632 | 0.131 |
| Under in both years | #84b9f3 | 0.461 | #5aa2f0 | 0.343 |
| Over to under (hatch) | #f6d3d3 base, #1b64be ink | 0.478 (mean) | #4d2626 base, #6aabf1 ink | 0.173 (mean) |
| Under to over (hatch) | #d9e9fc base, #a8282a ink | 0.520 (mean) | #1f3550 base, #f07a7b ink | 0.156 (mean) |
| Difference, under both minus over both | | **0.321** | | **0.212** (was 0.033) |

* Why 0.212 and not more in dark: the validator's dark lightness band (OKLCH L 0.48 to 0.70) together with 3:1 against the dark surface caps the gap. A search over blues at L ≤ 0.70 and reds at ≥ 3:1 found 0.214 as the largest possible gap. The chosen pair is within 0.002 of that.
* Palette validator (`/tmp/claude-0/bundled-skills/2.1.353/7531e2e901dd5cd060f8bb166981a58d/dataviz/scripts/validate_palette.js`, run with node):
  * Dark, `"#5aa2f0,#c22632" --mode dark --surface "#1a1a19"`: **ALL CHECKS PASS**, exit 0. Lightness band pass (0.699, 0.531), chroma pass, CVD worst ΔE 26.5 (deutan), normal-vision ΔE 34.3, contrast ≥ 3:1 (6.52 and 3.00).
  * Light, `"#84b9f3,#c42f30" --mode light --surface "#ffffff"`: exit 0, "NO CHECK FAILS, but act on each WARN". The one WARN is #84b9f3 at 2.06:1 on white. This is unchanged from B159, and it is relieved by the legend, the table twin and the outlines.
* Greyscale views: `shots/desktop-1280-dark-map-grey.png` against `shots/desktop-1280-light-map-grey.png`. In the dark one, the Northern Territory (over both) is now clearly darker than most of Queensland (under both). Colour views: `shots/desktop-1280-{light,dark}-map.png` and `shots/phone-390-dark-map.png` (plus `-grey`). The `tests/site.test.js` check asserts a gap of at least 0.2 and blue under, red over, for all three colour blocks.
* Short-term map counts are unchanged (15 / 30 / 7 / 1).

### 3. "Current diet" renamed "Default diet"
* Label "Default diet". The tip is exactly "Today: the current Australian diet. Long term: the guideline diet." The Reset tip now says "the default diet".
* The CSV `diet` row takes the label from `DIETS`. Playwright downloaded it: `"diet","Default diet",""` after Reset, and `"scenario","Healthier lives",""` with `"diet","Dietary guidelines",""` after Healthier lives. No "Current diet" remains in `web/src`, `web/test` or on the page. Tests updated.

### 4. Phone (390 wide)
* Chip rows: in the 760 px media query, `.scen-row` now wraps (`flex-wrap: wrap`) instead of `nowrap; overflow-x: auto`, and the card has even padding.
  * At 390 the scenario row takes two lines and the Diet row two lines.
  * Every chip, Reset and the Custom tag lie inside the screen, on load and after a setting is typed by hand.
  * Screenshots: `shots/phone-390-light-chip-rows.png` and `shots/phone-390-light-chip-rows-custom.png` (Custom shown, beside Reset).
* All regions chart. I chose **names above the bar, kept in full**, over truncation, because a full name reads better than a cut one and there is room for it. Each name sits on its own line above its bar. On a phone, the grid lines and the 100% line now run only beside the bars (from the bar's top to 2 px above the next name), so no name crosses a bar or a line.
  * A name wider than the whole chart would be shortened with "…", keeping the full name in the tooltip. None is at 390: the longest, "Border Rivers Maranoa-Balonne" and "Hawkesbury - Nepean - Sydney", show in full.
  * The value column is widened (34 or 44 px to 58 px), so "34,944%" no longer runs past the chart's right edge, which it did by about 20 px on a phone.
  * Playwright compares every name's box with every bar and line: no overlaps in the All regions chart (53 rows) or in Explore further, Compare regions (8 rows), at either width, in either theme.
  * Screenshot: `shots/phone-390-light-all-regions.png`.

### 5. Methods
* "The dashboard shows both figures under Scale." now reads "The dashboard shows both figures under Explore further, The scale effect."
* Added one sentence, right after the opening callout: "The dashboard opens on the 2025 data, whose sources are listed in the [sources register] of the repository; the Data used table below describes the 2011 data."
  * The link goes to **https://github.com/MurrayLane/carrying-capacity-dashboard/blob/main/qa/sources_register.csv**.
  * I chose the register because it is the one file that lists every dataset behind the 2025 data, with origin URL, date, checksum and what was taken. Examples: ABS Data API 2022-23 to 2024-25 (D29), ABS ERP (D31), the CLUM 2023 raster (D32), petroleum statistics (D35), livestock series (D36) and apparent consumption (D38).
  * `analysis/SOURCES.md` covers only the 2011-era archive files. `releases/2025-fixed/release.json` and `releases/README.md` name the layers but not every source.
  * The file is tracked on `main` (it appears in `.git/index`; read directly, no git command run).
  * The clause about the Data used table is there because that table describes the 2011 data (a V59 note).
* Nothing else in Methods changed. Screenshot: `shots/desktop-1280-light-methods-top.png` (and dark, and phone).

### 6. The published site carries only reachable releases
* New `web/scripts/published-data.mjs`:
  * the published set is `Object.values(DATA_RELEASE)` from `src/state.js` (`2011-fixed-3`, `2025-fixed`), plus `releases.json` and `since_2011.json`;
  * `pruneData(dir)` removes every other folder and file and rewrites `releases.json` to list only the two (default `2025-fixed`);
  * `checkData(dir)` reports any other release folder or stray file, a missing file, or a manifest listing another release;
  * run with `--check`, it exits 1 on any problem.
* `web/vite.config.js`: a build-only plugin calls `pruneData(dist/data)` in `closeBundle`, after Vite has copied `public/`.
* `web/package.json`: `"build": "npm run build:data && vite build && node scripts/published-data.mjs --check"`. `.github/workflows/pages.yml` runs `npm run build` and uploads `web/dist`, so the deploy uses the pruned build. The workflow needed no change.
* `public/data` still holds every release, and `test/baseline.test.js` still reads `public/data/2011/`.
* Evidence:
  * The build prints "kept 2011-fixed-3, 2025-fixed; removed 25 other release folders and files". `dist/data` holds `2011-fixed-3`, `2025-fixed`, `releases.json` and `since_2011.json` (1.2 MB, against 17 MB in `public/data`).
  * The check run on a copy with a `2011` folder added fails, exit 1: "release folder 2011 is published, but the interface reaches only 2011-fixed-3 and 2025-fixed".
  * In the browser, `data/2011/model.json`, `data/2011-thesis/regions.json`, `data/2025-mirror/model.json`, `data/2025-improved/model.json` and `data/2011-corrected/model.json` return 404, and the two releases and the shared files return 200.
* Old links still rewrite with those files absent, in the browser at both widths and themes:

| Link | Opens | Australia |
|---|---|---|
| `#r=2011` | `#r=2011-fixed-3&...` | 33,307,814 |
| `#r=2011-thesis&z=1&p=short` | `#r=2011-fixed-3&...` | 33,307,814 |
| `#z=1&p=short` (legacy, no `r`) | `#r=2011-fixed-3&...` | 33,307,814 |
| `#r=2025-mirror` | `#r=2025-fixed&...` | 41,503,537 |
| `#r=2025-improved&z=1&p=short` | `#r=2025-fixed&...` | 41,503,537 |

  `test/published.test.js` asserts the same mapping, and more, against the pruned manifest.
* New `test/published.test.js` (4 tests):
  * the published set;
  * pruning a stand-in `dist/data` and the check failing on any other release folder;
  * old links with the pruned manifest;
  * the build script, the Vite plugin and the workflow wiring.

## Checks (Playwright)
* Script: `scratchpad/B160/check.cjs`; log `check.log`; results `results.json`; screenshots in `shots/` (deviceScaleFactor 2).
* Setup: `dist` copied to `scratchpad/B160/site`, served on 127.0.0.1:4190.
* All 135 checks pass. In each of the four runs (1280 mouse and 390 touch, light and dark):
  * Today reads 41,503,537 on load;
  * the theme applied;
  * fixes 1, 3, 4, 5 and 6 as above;
  * the CSV (desktop);
  * no sideways scroll on index, changes, methods and about;
  * no console errors or warnings, failed requests, 4xx responses or policy violations.
* The 404 probes of fix 6 ran in a separate context, so they do not count as page errors.

## Files

Changed:
* `web/src/scenarios.js`
* `web/src/dashboard.js`
* `web/src/pages.js`
* `web/src/site.css`
* `web/src/ui/charts.js`
* `web/src/ui/statusmap.js` (comment only)
* `web/vite.config.js`
* `web/package.json`
* `web/test/scenarios.test.js`
* `web/test/site.test.js`

Added:
* `web/scripts/published-data.mjs`
* `web/test/published.test.js`
* `qa/reports/B160_dashboard_fixes.md`

Removed: none.

Generated, and ignored by git: `web/public/data/` (rebuilt by `build:data`) and `web/dist/` (now pruned).

## Tests
`npm test --offline`: 71 tests, 71 pass, 0 fail. Of the 9 new tests:
* 2 in `scenarios.test.js`;
* 3 in `site.test.js` (Methods wording and link, map luminance gap, phone rows wrap);
* 4 in `published.test.js`.

## Not done, or for the coordinator
* The dark map's gap is 0.212: above the 0.2 aim, but near the most the validator's dark band allows (0.214).
* The light theme's under-capacity blue keeps its validator WARN (2.06:1 on white), as before.
* The 2025 sources link points to a QA register. If the coordinator prefers a visitor-facing page, `SOURCES_2025` in `web/src/pages.js` is the one place to change.
* Only headless Chromium was used.
* Step 7 of decision 166 (recheck, then publish) is for V60 and the coordinator.
