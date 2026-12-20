# Builder brief B164: fix the clear faults found by the whole-site sweep (decision 171)

Plain language; no em dashes; no time words; no verdicts on other authors; no mention of 2011, errors, corrections, versions or other data sets (decisions 167, 168, 171). No git; no subagents; no network (`--offline`). Work in `web/` and `qa/reports/B164_sweep_fixes.md` only. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B164/`.

Read: `qa/reports/V62_sweep_accuracy.md` and `qa/reports/V63_sweep_new_user.md` in full (findings, evidence, proposed fixes), `qa/DECISIONS.md` rows 164 to 171.

## Do

Fix every finding in both reports EXCEPT the three held for Murray (below), using the reviewers' proposed fixes unless you find a better one that is equally accurate. In particular:

1. **Diet tips and meat and eggs help:** the setting is meat and eggs as a share of food; lower settings select NHMRC diets in which dairy also falls (help: 2.5% vegetarian with eggs and dairy; 1.5% no meat or dairy but eggs; 0% vegan). Keep the caption "Meat and eggs". Fix every tip or line that says "meat, eggs and dairy at N%". Do NOT rename the setting to include dairy (V63 item 6 is wrong on that point). Disable or mark Red meat as having no effect when the meat and eggs setting is at a level with no meat (check which levels: from the help text, 2.5% and below).
2. **Vegan below vegetarian:** find the reason from the model (Land by type for Australia under Vegetarian and Vegan: which land runs short, how much pasture is left unused). Write a one-line reason in the Vegan tip only if the numbers show it plainly; report the numbers either way.
3. **Scale effect** panel and Methods: correct wording where regions together support more than the state (WA, Tasmania, SA), per V62 item 2; Methods "often, not always", drop "largest".
4. **"About 750 foods":** remove the number or replace it with a counted number from the workbook, stating what was counted.
5. **Labels and units:** irrigation "% of farm land irrigated"; fibre summaries; slider footers with spaces and thousands separators; Red meat and Biofuel steps so the default is reachable; one set of names across dashboard and Methods (place or region, not zone; Spare land; the dashboard's captions; Today and Long term, not short and long, in visible text and CSV); km² style throughout.
6. **Misleading notes:** Land by type ("usual limit"), Nature reserve default per place, irrigation uplift applies to every yield, non-agricultural land can become nature reserve, trade covered by the Food amount setting, sources register wording, Diet detail kJ note against the figure shown, "48,667 of 40,109 km² used" style contradictions, Alinytjara Wilurara "No capacity" sentence, tile and sentence must agree near 100% (no "Over capacity" beside "could feed about its current population").
7. **Data-set wording (decision 171 rule):** every case listed in V62 item 11 and V63 item 4: Methods opening ("Each input uses the most recent data available; the Data used table gives the source and years of each"), remove the "2025 data" tag on the answer panel, CSV header (no "# Data:" label; point to Methods, Data used), CSV "preset short" to "Today", share panel, Today tip, About ("It has been rebuilt..."; "first built at..."), help lines with "the original estimate" style wording, introduce "the thesis" and "the repository" where first used (e.g. "the PhD thesis the model comes from"; "the project's GitHub repository"), and remove the hidden release picker code so it cannot reappear. Extend the build wording check with "2025 data", "release", "version" (in visible text) where that does not hit legitimate text; report what it catches.
8. **Scenario description visible on phones:** an always-visible line under the chips describing the selected scenario and diet (tooltips alone do not reach touch users). Define "frugal" or drop it.
9. **Activity level and Time frame labels** per V63 item 7; activity accepts whole numbers only if the model does (check).
10. **All regions chart:** colour bars by over or under (blue under, red over, matching the legend style used before), and do not draw "no capacity" as the longest bar.
11. **Headline and regions:** one line under the headline linking to The scale effect, explaining why Australia can be under capacity while some regions are over.
12. **Keyboard and touch:** a skip link; one tab stop per chart (arrow keys or the table view for the rest) or otherwise far fewer; visible focus at least 3:1; Enter on a bar keeps focus; touch targets at least 44 px for "?", Copy link, Download CSV.
13. **Polish** in V63's list: legend order, Methods contents list and structure, help typos, headline number formatting, loading and error text in plain words, overlapping tooltips, page titles per page, what Reset keeps, internal notes on redirect pages, Wiley DOI link, ICAC label.

## Do NOT do (held for Murray)

- About contact line: leave as is.
- Town search coverage (adding towns or postcodes): leave as is.
- Headline framing (leading with "could feed N times", "support" instead of "feed", an "At capacity" state): leave as is, except the agreement fix in item 6.

## Checks

`npm run build:data --offline && npm test --offline && npm run build --offline` exit 0; Australia 41,503,537 on load; Healthier lives 46,339,667; every scenario and diet figure unchanged from V62's table (no model change); Playwright at 1280 mouse and 390 touch, light and dark: no sideways scroll, no console errors or CSP violations, keyboard tab order sensible. Report: a table of every V62 and V63 finding (id; done / not done / held; what changed; evidence), the vegan numbers, changed files, test counts.
