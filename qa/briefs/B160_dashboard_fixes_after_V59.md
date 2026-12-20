# Builder brief B160: dashboard fixes after the V59 check

Plain language; no em dashes in anything user-facing; no time words. No git; no subagents; no network (`--offline`). Work in `/home/user/carrying-capacity-dashboard/web` and `qa/reports/B160_dashboard_fixes.md` only. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B160/`.

Read first: `qa/DECISIONS.md` rows 164 to 166 (166 is this job), `qa/reports/V59_check_dashboard_full_build.md` (the faults and their screenshots), `qa/reports/B159_dashboard_full_build.md` (how the site is built).

## Fixes (decision 166)

1. **Healthier lives** sets activity level 2 AND presses Dietary guidelines in the Diet row (meategg 7.5%). Choosing a different diet afterwards overrides the diet part and keeps activity 2. Australia must read 46,339,667. Update its tooltip and the sentence clause; update `test/scenarios.test.js`.
2. **Since 2011 map:** "over in both years" and "under in both years" must differ clearly in lightness in BOTH themes (aim for a relative luminance difference of at least 0.2 in dark as well as light), keeping blue = under, red = over. Report the luminances you measured for all four categories in both themes. Run the dataviz palette validator if available (`/tmp/claude-0/bundled-skills/*/*/dataviz/scripts/validate_palette.js`, run with node, passing paths as arguments) against both surfaces and report its result.
3. **Rename** "Current diet" to "Default diet"; tooltip exactly: "Today: the current Australian diet. Long term: the guideline diet." Update tests and any CSV row label.
4. **Phone (390 wide):** scenario and diet chip rows wrap onto more lines instead of scrolling sideways, so Reset and the Custom tag are always visible; in the All regions chart, long region names never overlap bars (put names outside / above the bar, or truncate with the full name in the tooltip; choose the clearer and say which).
5. **Methods page:** change the "under Scale" pointer to the panel's real name (Explore further, The scale effect), and add one sentence near the top saying the dashboard opens on the 2025 data, with a link to where its sources are listed (find the right target in the repository, e.g. the 2025 release notes or data README on GitHub; give the full URL). Change nothing else in Methods.
6. **Published site carries only reachable releases:** `dist/data/` must contain only `2011-fixed-3`, `2025-fixed` and the shared files the pages need (index, since_2011 and the like). `web/public/data/` may still hold the other releases for the local tests (`test/baseline.test.js` uses `public/data/2011/`); do the pruning at the build step (Vite config or a post-build step wired into `npm run build`, which the Pages workflow runs; read `.github/workflows/pages.yml` and make sure the deploy uses it). Old links (`#r=2011`, `#r=2025-mirror` and so on) must still rewrite correctly with those files absent. Add a test or build check that fails if any other release folder appears in `dist/data/`.

## Checks

`npm run build:data --offline && npm test --offline && npm run build --offline` all exit 0. Playwright on a served scratch copy of `dist` at 1280×800 mouse and 390×844 touch: each of the six fixes, light and dark; Today still 41,503,537; no sideways scroll; no console errors or CSP violations. Screenshots (deviceScaleFactor 2) of the map in both themes, the chip rows at 390, the All regions chart at 390, the Methods top. Report: each fix with evidence, changed files list, test counts.
