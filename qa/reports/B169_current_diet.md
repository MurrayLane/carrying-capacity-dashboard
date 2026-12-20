# B169 report: a true "Current diet" button (decision 175)

Builder report. No git, no subagents, no network. Work in `web/` only. Browser evidence: Playwright Chromium at 1280 (mouse) and 390 (touch), light and dark, on `web/dist` served locally; full output in the scratchpad `B169/check.txt` (script `B169/check.cjs`, screenshots `B169/1280-mouse.png`, `B169/390-touch.png`).

## Behaviour as built

1. **Diet row:** Current diet, Dietary guidelines, Vegetarian, Vegan. Current diet is always the current Australian diet: meat and eggs and red meat at the place's Today defaults (`presets.short`), under every scenario. Under Long term it stores both as overrides (meat and eggs 12% instead of 7.5%, red meat 57.8% instead of 50%). Under Today, Healthier lives and Drought year it stores nothing (it clears any meat and eggs or red meat override).
2. **Own diets:** each scenario carries `diet`: Today and Drought year `current`; Long term and Healthier lives `guidelines`.
3. **Choosing a scenario** presses its own diet, unless the pressed diet is a named diet that is not the previous scenario's own diet (for a Custom state, the own diet of its preset: Today defaults current, Long term guidelines); that diet is kept. A hand-set meat value is no diet and goes with the other hand settings. Reset gives Today and Current diet.
4. **Pressed diet** (`activeDiet(st, presets)`): from the effective meat and eggs value (override, else the preset default): the Today default is Current diet, 7.5% Dietary guidelines, 2.5% Vegetarian, 0% Vegan, anything else none (Custom). The scenario row leaves out meat and eggs when a named diet is pressed, and red meat when Current diet is pressed and red meat equals the Today default, so a named diet never makes the scenario Custom. Red meat set by hand under Long term on the current diet does make it Custom.
5. **Choosing another diet** after Current diet under Long term takes red meat back to the Long term default (it removes the red meat Current diet set).
6. **Links:** overrides are stored only where they differ from the preset default. Long term on the current diet is `p=long&o=meategg:0.12,redmeat:0.578`; Long term on the guidelines is just `p=long`. A test decodes the link of every scenario and diet pair, for every place, and gets back the same pressed buttons.

## Figures for Australia (item 3)

| Example | Pressed | Capacity |
|---|---|---|
| Today then Long term | Long term, Dietary guidelines | 15,623,209 |
| Vegetarian then Long term | Long term, Vegetarian | 21,450,635 |
| Long term then Today | Today, Current diet | 41,503,537 |
| Long term then Current diet | Long term, Current diet | **10,737,253** |
| Healthier lives | Healthier lives, Dietary guidelines | 46,339,667 |
| Vegetarian then Healthier lives | Healthier lives, Vegetarian | 89,797,718 |
| Reset (after Long term, Vegan) | Today, Current diet | 41,503,537 |

Each scenario pressed after Reset on its own diet gives the same figures as before (Today 41,503,537; Long term 15,623,209; Healthier lives 46,339,667; Drought year 30,810,607), so no existing scenario figure changes. The diet-after-scenario table is unchanged except "Current diet after Long term", which was the old Default diet (the guideline diet, 15,623,209) and is now the true current diet (10,737,253).

Consequences of the rule worth knowing (they follow decision 175 as written):
- Today, Dietary guidelines, Long term, Today ends on Today with Current diet: the guidelines are Long term's own diet, so leaving Long term presses Today's own diet.
- Long term, Current diet, Healthier lives keeps Current diet (32,959,087): the current diet was not Long term's own.
- Vegetarian then Healthier lives now keeps Vegetarian (89,797,718); before decision 175 Healthier lives always pressed the guidelines (46,339,667).

## The 12% and 57.8% check

The Today defaults on the site's data (2025-fixed) are meat and eggs 12% and red meat 57.8% for Australia and all 60 places (nation, states and 53 regions); a test checks every place. So the tip carries the numbers: "The current Australian diet: meat and eggs at 12% of the diet, red meat 57.8% of meat." (The repository's 2011-fixed-3 data, which the site does not show, has 13% and 64%.)

## Wording

- Current diet tip as above. The line under the chips for the current diet: "Diet: the current Australian diet, meat and eggs 12% of the diet, red meat 57.8% of meat." (read from the place's Today defaults).
- Long term tip ends "It uses the dietary guidelines diet unless another diet is chosen in the Diet row."; its line says "on the dietary guidelines diet unless another diet is chosen".
- Today tip ends "on the current Australian diet unless another diet is chosen in the Diet row." (was "with the diet chosen in the Diet row").
- Reset tip and the Custom line: "Today and the current diet".
- Sentence under the tiles: Today on its own diet adds nothing ("under these settings."); Drought year on its own diet only its dry-year clause; Long term on its own diet "on the Long term settings, planned for the worst harvest in 100 years, and on a diet that follows the dietary guidelines"; Healthier lives on its own diet "with a moderately active population on a diet that follows the dietary guidelines"; any other diet adds its own clause (Current diet: "on the current Australian diet"). For Custom, the own diet of the preset is left unsaid.
- No "Default diet" in `src/`, `index.html` or `methods.html` (tested). One phrase "short-term default diet of Australia" remains in `public/data/releases.json`, generated from `releases/*/release.json` release notes, which decision 168 keeps unchanged and the site does not show.

## Checks

- `npm run build:data --offline`: exit 0. `npm test --offline`: exit 0, 110 tests, 110 pass (scenarios.test.js now 11 tests, was 7). `npm run build --offline`: exit 0 (published data holds only 2025-fixed). Tests run again after the build: 110 pass.
- Playwright, 1280 mouse and 390 touch, light and dark: every example above by clicking, with the pressed buttons and the figure: all PASS. Copy link after Long term then Current diet, opened in a new page: Long term, Current diet, 10,737,253. The link of Vegetarian then Healthier lives restores both buttons. No Custom tag on any example. No console errors. No sideways scroll.

## Changed files

- `web/src/scenarios.js`: header comment with the new rules; own diet on every scenario; Current diet label, tip and clause; `presetDiet`, `dietValue`, `ownDiet`, `RED_KEY`; `activeDiet`, `withDiet` and `choiceLine` take the place's presets; `withScenario`, `activeScenario` and `sentenceClause` follow decision 175.
- `web/src/dashboard.js`: Reset tip; the new signatures (`withDiet`, `activeDiet`, `choiceLine`, `sentenceClause`); the diet row comment.
- `web/test/scenarios.test.js`: rewritten for decision 175, with tests for every item 3 example (states and figures), the 12% and 57.8% check for every place, the pressed diet rule, red meat handling, link round trips and the wording.
- `web/test/sweep.test.js`: the line-under-the-chips test for the new wording and signature.
- `web/test/b168.test.js`: `withDiet` call takes the presets.
- `qa/reports/B169_current_diet.md`: this report.
- Regenerated by the build steps: `web/public/data/` (build:data) and `web/dist/`.
