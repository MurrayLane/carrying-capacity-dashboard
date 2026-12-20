# B170 report: independent scenario and diet rows (decision 176)

## Rules as built
1. Diet row sets only meat and eggs: Current diet = the place's Today default (12% for the 2025 data), Dietary guidelines 7.5%, Vegetarian 2.5%, Vegan 0%. Stored as an override only when it differs from the preset's default. Nothing else changes, red meat included.
2. Scenario row sets every other setting from its preset and its own changes; it keeps the current effective meat and eggs value (stored as an override when it differs from the new preset's default). A hand-set meat and eggs value is kept and shows no diet pressed. The pressed scenario ignores meat and eggs.
3. Scenarios: Today (short); Sustainable living (long, time frame 1 year); Long term (long); Drought year (short, time frame 10). Healthier lives and all the coupling (own diet, presetDiet, ownDiet, red meat managed by Current diet) are removed.
4. Opens on Today and Current diet. Reset: Today, Current diet, no typed land or population.
5. Sentence under the tiles: scenario clause plus diet clause, each from its own row (no diet clause when the meat value is hand-set).

## Figures (Australia, 2025 data; people)
| Scenario | Current diet | Dietary guidelines | Vegetarian | Vegan |
|---|---|---|---|---|
| Today | 41,503,537 | 48,240,815 | 118,036,958 | 112,449,162 |
| Sustainable living | 25,558,281 | 34,274,878 | 47,059,338 | 44,911,391 |
| Long term | 11,650,001 | 15,623,209 | 21,450,635 | 20,471,555 |
| Drought year | 30,810,607 | 35,812,100 | 87,626,034 | 83,477,872 |

Long term x Dietary guidelines 15,623,209 = the 15.6 million in the tip (checked). The same figure comes out in either click order (tested).

## Wording
Way of life list (from the data; every item is a Long term preset change in all 60 regions, except nature, which rises in 42 and is unchanged in 18 that already sit at 30%): high activity, no avoidable waste, all food waste fed to animals, all farming organic, all fuel biofuel (210 L a person a year), red meat at 50% of meat, fewer textiles, more timber, less land for infrastructure and more land for nature.

- Sustainable living tip: `The Long term way of life in an average year: high activity, no avoidable waste, all food waste fed to animals, all farming organic, all fuel biofuel (210 L a person a year), red meat at 50% of meat, fewer textiles, more timber, less land for infrastructure and more land for nature.`
- Long term tip: `The Sustainable living way of life planned for the worst harvest in 100 years: high activity, no avoidable waste, all food waste fed to animals, all farming organic, all fuel biofuel (210 L a person a year), red meat at 50% of meat, fewer textiles, more timber, less land for infrastructure and more land for nature. For Australia this gives 15.6 million people with the Dietary guidelines diet.`
- The lines under the chips (desc) use the same text with the scenario's name in front. The Current diet tip and line no longer mention red meat (a diet no longer sets it).
- Sentence clauses: Sustainable living "with the Long term way of life, in an average year"; Long term "with the Long term way of life, planned for the worst harvest in 100 years"; Drought year unchanged; Today none. Diet clauses unchanged. Today x Current diet now reads "..., on the current Australian diet."

## Files changed (relative to the repository)
- web/src/scenarios.js (rewritten logic and wording)
- web/src/dashboard.js (sentenceClause call and a comment)
- web/test/scenarios.test.js (rewritten)
- web/test/sweep.test.js (Healthier tip assertion removed; Current diet line no longer has red meat)
- qa/reports/B170_independent_rows.md
(`npm run build:data` and `npm run build` regenerate generated data and web/dist; no source change there. help.json, methods.html and index.html had no Healthier or Default diet text.)

## Checks
- `npm run build:data --offline`, `npm test --offline`, `npm run build --offline`: exit 0. Tests: 113 run, 113 pass, 0 fail.
- New tests: every scenario x every diet in both click orders restores the same pressed pair after a link reload (Australia and two regions, both data sets); a scenario never changes meat and eggs; a diet changes nothing but meat and eggs; hand-set value kept; Reset; sentence clauses; the figures table above.
- Playwright (Chrome, local static server of web/dist), 1280 mouse and 390 touch, light and dark: for each of 4 scenarios x 4 diets in both orders (after Today/Current diet), the pressed buttons and the first tile figure match the table; a copied link (Long term x each diet) restores both rows; Reset returns Today and Current diet; all chips inside the viewport, no sideways page scroll; no console or page errors. 148 checks, 0 failures.
