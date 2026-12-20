# Builder brief B163: plain wording for settings that are not updated (decision 170)

Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Work in `web/` and `qa/reports/B163_plain_kept_wording.md` only. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B163/`.

Read `qa/DECISIONS.md` rows 167 to 170.

1. In `web/src/pages.js` Methods Data used table, replace the "Kept from the original model" row with these five rows exactly (Input; Source; Years):
   - Textiles per person (23 kg a year), natural fibre share (50%) and wool share (12%); Model estimates; no Australian series measures the same thing; Not updated
   - Avoidable food waste (12% of food produced); US Department of Agriculture estimates; Not updated
   - Food waste fed to farm animals (0%); Negligible at a commercial level; Not updated
   - Activity level (sedentary); A modelling choice, not a measured figure; Not applicable
   - Irrigated share of farmland (0.7%) and its 55% yield uplift; ABS (uplift: ABS, 2003-04). For scale, ABS water use data for 2020-21 puts watered land at 0.5% of farmland; Not updated
   Check each value against `web/src/data/help.json` and the 2025-fixed defaults (`web/public/data/2025-fixed/` after `npm run build:data --offline`); report any mismatch instead of writing a wrong value.
2. Replace every "original model" (any case) in visitor-facing text (`web/src/**/*.js`, `web/src/data/*.json` except the model data, `web/*.html`, `web/public/*.html`) with plain wording: for not-updated defaults, "not updated: no newer figure measures the same thing" (fitted to the sentence); for the FAO-moved shares, "an earlier Australian estimate, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23)". The About sentence "originally developed by ... at the Queensland University of Technology" stays. List every replaced sentence before and after in the report.
3. Add "original model" to the build's visitor wording check and its test (plant it, see exit 1).

Checks: `npm run build:data --offline && npm test --offline && npm run build --offline` exit 0; grep of `web/dist` (excluding model data and the formula library) finds no "original model"; Playwright at 390 touch shows the Methods table without sideways scroll. Report: changes, before and after list, test counts, changed files.
