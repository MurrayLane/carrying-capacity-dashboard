# Checker brief V59: blind check of the rebuilt dashboard site (B159)

You are a blind checker. Plain language; no em dashes; no time words. No git; no subagents; no network (npm is installed under `web/node_modules`; use `--offline`). Write only `qa/reports/V59_check_dashboard_full_build.md`. Scratch files go in your own scratch folder, never in the repository.

The builder's job: decisions 158 and 160 to 165 in `qa/DECISIONS.md` (read those rows first; they are the specification), and `qa/briefs/B159_dashboard_full_build.md` if present. Do NOT read the builder's report `qa/reports/B159_dashboard_full_build.md` until your own figures and checks are written down; then read it last and note any claim in it you found false.

## Your route

1. **Derive headline figures yourself, before loading the site.** Using the evaluator in `web/src/model/` from a Node script of your own (not the builder's tests), or the release workbook data under `web/public/data/2025-fixed/` after `cd web && npm run build:data --offline`, compute the Australia short-term (and where relevant long-term) answer for the default 2025-fixed settings and for these combinations: default; Long term preset; Drought year (1 in 10); activity level 2 alone; meat and eggs setting (`meategg`) at 7.5%, 2.5% and 0% on top of the default; meategg 2.5% on top of the Long term preset; Reset. Find each scenario's settings from the decision rows and `params.js` help text, not from `web/src/scenarios.js`. Then compare against what `web/src/scenarios.js` sets and what the page shows. Exact to the person.
2. **Check the diet values against their sources.** For Dietary guidelines, Vegetarian and Vegan, find in the help text (`pMeateggRatio`) or other named source the value the setting should take, and say whether the setting's own meaning supports the label (for example: does 0% mean no meat, eggs or dairy at all; does 2.5% mean a vegetarian diet with eggs and dairy). Report any label the model setting does not support.
3. **Run** `cd web && npm run build:data --offline && npm test --offline && npm run build --offline`. Serve `web/dist` from a scratch copy (`python3 -m http.server`) and drive it with Playwright (installed; `require('playwright')`, `chromium.launch()`), at 1280 by 800 with a mouse and 390 by 844 with touch:
   - Opens on 2025-fixed, Australia equals your default figure; no data switch; no 2011 marks on sliders.
   - Scenario row order and Diet row order per decision 165; each chip's headline equals your figure; a diet survives choosing a scenario; Reset clears both; moving a slider by hand clears the pressed state.
   - Tooltips: tap shows, scroll / tap elsewhere / second tap hide on touch; nothing sticks over controls.
   - `#r=2011-fixed-3` gives the 2011 corrected figure from `results/2011-fixed-3.csv`; `#r=2011` and `#r=2025-mirror` rewrite to the corrected release of the same year; no published (uncorrected) release is reachable anywhere (decision 158).
   - Search for a town (pick two yourself) finds the right region.
   - `changes.html`: the status map's short and long term change counts equal what you count from `results/since_2011.csv`; it reads without colour (hatching).
   - `methods.html`, `about.html` load; About contact is a placeholder.
   - No sideways scroll; no console errors or CSP violations; `mockup.html` lands on the dashboard.
   - The response headers file `web/public/_headers` and the CSP meta tags are intact (`web/test/headers.test.js` passes and the meta is present in every built HTML page).
4. Screenshot each page at both widths (deviceScaleFactor 1) and look at them for overlaps, clipped labels, and anything a first-time visitor would find confusing. Grep `web/src`, `web/*.html`, `web/public` for em dashes in user-facing text.

## Report

Tolerance; one wrong-value example (a page figure deliberately compared against a wrong derivation, seen to fail); your figures table; the comparison table (item; page; yours; pass or fail); diet-label findings; test and build results; layout and wording faults seen, each with a screenshot path; any false claim in the builder's report; register rows touched (none).
