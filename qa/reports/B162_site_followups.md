# B162: follow-ups from V61

Evidence folder: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B162/` (`all.log` build and tests, `pw.cjs` and `pw.log` Playwright, `csv-*.csv`, `shot-*.png`, `plant/`).

## Checks
- `npm run build:data --offline && npm test --offline && npm run build --offline`: exit 0. Tests: 75, 75 pass, 0 fail (74 before; one test added in state.test.js). The first run after removing `dist` had 73 pass and 2 skipped (the two tests that need a built site); run again with `dist` present, 75 of 75.
- Playwright (`pw.cjs`): 1280 mouse and 390 touch, light and dark; 84 checks, 0 failures.

## Items
1. **Phone overflow.** `ui/charts.js table()` now returns the table inside `div.scroll-x`, so every Table view (All regions, Compare regions, the figure cards, Diet detail) scrolls inside its own box. Playwright opens More settings, every Explore further panel and every Table view, checks scrollWidth after each one (390 wide in all four set-ups; 1280 likewise), and checks every `table.data` sits in `.scroll-x`. Methods, About and changes.html also 390.
2. **No `r` in links (decision 168).** `encodeState` no longer writes `r`; `pageRelease` rewrites the address whenever the link carries any `r`. Address after load `#z=1&p=short`; copied link (clipboard read) `.../index.html#z=1&p=short`; CSV line 3 `# Scenario link: ...#z=1&p=short`; no `r=`, `fixed` or 2011 in the CSV. Old links: `#r=2011&z=15&p=short` gives Victoria 6,171,531; `#r=2025-fixed&z=15&p=short` the same; `#r=2011-fixed-3&z=3&p=long` gives 239,878; a link pasted into an open page (hashchange) gives Victoria; each address is rewritten without `r`. Data folders and release files are not renamed (the site still loads `data/2025-fixed/`). State, published and wording tests updated; new test "a generated link carries no r".
3. **FAO wording.** The default figures are now described as the original model's defaults moved in line with the change in the FAO food balance sheet, with no mention of 2011. Exact new wording:
   - Meat and eggs, Key figures: "12% = Average Australian consumption estimate, the default for today: the original model’s default, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23)."
   - Meat and eggs, References: "Average Australian consumption: the original model’s default, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23). The FAO does not publish this percentage itself."
   - Red meat, Key figures: "57.8% = Average Australian consumption estimate, the default for today: the original model’s default, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23)."
   - Red meat, Description: "...the split among beef, lamb, veal and pork starts from the original model’s mix and moves in line with the same FAO series."
   - Red meat, References: "The original model’s default, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23). The FAO does not publish this percentage itself."
   - Methods, Data used row: Input "Meat and eggs share, red meat share, and the mix of red meats"; Source "The original model’s defaults, moved in line with the change in the FAO food balance sheet for Australia (the FAO does not publish these shares itself)"; Years "FAO change to 2021-23".
   Checked against `releases/2025-consumption/release.json` and `analysis/consumption_2025/README.md` (ratios x0.926 and x0.903 on the original defaults).
4. **Wording check.** `VISITOR_WORDING` in `scripts/published-data.mjs` now also matches "2011" (not inside a longer number), "mirror" and "published version"; "fixed" was already covered (the id `2025-fixed` and `toFixed` stay allowed, as they are not wording). Model data files (`data/*/model.json`, `regions.json`) and the bundled formula library (worker bundle) stay excluded. The map file's note was the only other hit; nothing reads it, so I removed the "2011" from it (`src/data/zones.json` and `scripts/make-map-data.py` now say "not the older NRM lines exactly") rather than excluding it. Planted string: a copy of `dist` with "Since 2011 the figure rose." in about.html: check exit 1 ("about.html shows wording a visitor must not see"); clean copy exit 0. The same plant, plus "mirror", "published version" and a planted script literal, are cases in the test `the wording check catches...`, which also shows a 2011 citation in `model.json` is not flagged. The source-literals test uses the same wider word list and passes.
5. **changes.html with a hash:** left as is. It still forwards to the dashboard without the hash and opens Australia (checked: `changes.html#r=2011&z=15` is 390 wide, opens the dashboard).

## Console, CSP
No console errors or warnings, failed requests, responses of 400 or more, or `securitypolicyviolation` events in any of the four set-ups on index, methods, about, changes.

## Not done
Nothing left out. `web/dist` was deleted and rebuilt (build output).

## Files
Changed: web/src/state.js, web/src/ui/charts.js, web/src/pages.js, web/src/data/help.json, web/src/data/zones.json, web/scripts/published-data.mjs, web/scripts/make-map-data.py, web/test/state.test.js, web/test/published.test.js. Rebuilt output (not edited): web/dist, web/public/data. Added: qa/reports/B162_site_followups.md. Removed: none.
