# B163 report: plain wording for settings that are not updated (decision 170)

## Changes
1. `web/src/pages.js`: the "Kept from the original model" row is now five rows (textiles and fibre shares; avoidable waste; food waste fed to animals; activity level; irrigated share and uplift), exactly as briefed.
2. Every "original model" in visitor text replaced (list below).
3. `web/scripts/published-data.mjs`: `VISITOR_WORDING` now also matches `original model` (any case). `web/test/published.test.js`: planted cases for it (HTML and script literal) in the wording-check test.
4. `web/test/site.test.js`: help and Methods assertions updated to the new wording.

## Value check (help.json, 2025-fixed model.json after build:data)
All match: textiles 23 kg; natural fibre 0.5; wool 0.12; avoidable waste 0.12; recycling 0; activity 1 (sedentary); irrigation 0.007; uplift 55% and 0.5% watered land (help.json, ABS 2003-04 and 2020-21). No mismatch in the five rows.
Observation (not in scope, not changed): the 2025-fixed model sheet holds meat and eggs 0.13 and red meat 0.64, while help.json says 12% and 57.8%. Presumably the site overrides these at load; worth a check in V62.

## Replaced sentences (before -> after)
help.json:
- pMeateggRatio / pRedmeatRatio: "the default for today: the original model’s default, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23)." -> "the default for today: an earlier Australian estimate, moved in line with the change in the FAO food balance sheet for Australia (to 2021-23)."
- pMeateggRatio references: "Average Australian consumption: the original model’s default, moved in line" -> "... : an earlier Australian estimate, moved in line"
- pRedmeatRatio description: "starts from the original model’s mix and moves" -> "starts from an earlier Australian estimate of the mix and moves"
- pRedmeatRatio references: "<p>The original model’s default, moved in line with the change in the" -> "<p>An earlier Australian estimate, moved in line with the change in the"
- pActivityLevel: "a choice kept from the original model, not a measured figure." -> "a modelling choice, not a measured figure, and not updated."
- pLossesRatio: "the default, kept from the original model. It rests on" -> "the default, not updated: no newer figure measures the same thing. It rests on"
- pRecyclingRatio: "the default, kept from the original model. A negligible" -> "the default, not updated: no newer figure measures the same thing. A negligible"
- pIrrigationRatio: "the default for Australia, kept from the original model; each region" -> "the default for Australia, not updated: no newer figure measures the same thing; each region"
- pFibreTotal: "the default, kept from the original model. No newer figure measures the same thing:" -> "the default, not updated. No newer figure measures the same thing:"
- pFibreNaturalRatio: "kept from the original model; there is no dated Australian figure" -> "not updated: there is no dated Australian figure"
- pFibreWoolRatio: "kept from the original model; there is no series for it." -> "not updated: there is no series for it."
- pgInfrastructure (730 m2): "the default, kept from the original model and applied to the population" -> "the default, not updated (no newer figure measures the same thing) and applied to the population"
- pgInfrastructure description: "These figures are kept from the original model, from the ABARES" -> "These figures are not updated (no newer figure measures the same thing); they come from the ABARES"

pages.js (Methods):
- Animal product yields: "... timber yields are the original model’s" -> "... timber yields are not updated: no newer figure measures the same thing"
- Meat and eggs share row: "The original model’s defaults, moved in line with ..." -> "An earlier Australian estimate, moved in line with ..."
- Diet serves row: "survey of 1995, kept from the original model, as updating them" -> "survey of 1995, not updated, as updating them" (the "no newer figure" phrase would be wrong here; decision 169's reason is the under 0.1% effect)
- Known limits: "Some settings keep the original model’s values because no newer series measures the same thing; they are listed in the last row of the Data used table." -> "Some settings are not updated because no newer figure measures the same thing; they are marked "Not updated" in the Data used table."
- Old row "Kept from the original model ... Original defaults" -> five rows (above).
The About sentence "originally developed ... at the Queensland University of Technology" is unchanged. The only remaining "original defaults" is a code comment in `src/params.js` (not visitor-facing).

## Checks
- `npm run build:data --offline`, `npm test --offline` (75 tests, 75 pass, 0 fail), `npm run build --offline`: all exit 0.
- grep of `web/dist` (excluding model/regions data) for "original model": no hits.
- Planted "the original model" in `dist/index.html`: `node scripts/published-data.mjs --check` exit 1; restored, exit 0. (Unit test plants it too.)
- Playwright (system Chrome), 390 px wide, touch: Methods page scrollWidth 390 = clientWidth 390; table 358 px, no sideways scroll; the five new rows present.

## Changed files
- web/src/pages.js
- web/src/data/help.json
- web/scripts/published-data.mjs
- web/test/site.test.js
- web/test/published.test.js
- qa/reports/B163_plain_kept_wording.md
(`web/dist` and `web/public/data` regenerated by the build.)
