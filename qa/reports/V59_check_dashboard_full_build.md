# V59: blind check of the rebuilt dashboard site (B159)

Checker brief: `qa/briefs/V59_check_dashboard_full_build.md`. Specification: `qa/DECISIONS.md` rows 158 and 160 to 165, and `qa/briefs/B159_dashboard_full_build.md`. No git, no subagents, no network. Scratch work is in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V59/` (scripts `figures.mjs`, `drive.cjs`, `tips.cjs`; logs `figures.tsv`, `drive.log`, `tips.log`; screenshots in `shots/`). The builder's report was read only after the figures and checks below were written down.

## Verdict

**Fail, on two items.** Everything else passes.

1. **Healthier lives does not do what decision 164 says it does.** Decision 164 defines it as "meat at the guideline level and a moderately active population". Decision 165 amends 164 but does not change this definition. The build sets only the activity level (2), so the page reads **32,959,087**. Decision 164's wording gives **46,339,667**. The builder chose this on purpose and says so; it is a reasonable reading of 165 ("a diet sets only the food mix"). But no decision row records it, and on the page a button called Healthier lives lowers Australia's capacity by 8.5 million against Today. This needs a ruling from Murray: either a decision row that confirms activity alone, or Healthier lives also sets meat and eggs to 7.5%.
2. **The Since 2011 map does not read without colour in the dark theme.** The hatching tells the two changed categories apart in both themes. But "over in both years" and "under in both years" are solid fills that differ only by hue. In the light theme their greys differ clearly (relative luminance 0.14 against 0.46). In the dark theme they are almost the same grey (0.23 against 0.26). Evidence: `shots/desktop_map_grey_dark.png` against `shots/desktop_map_grey_light.png`. The Northern Territory (over both) and most of Queensland (under both) look the same in the dark greyscale image.

## Tolerance

Exact to the person. Every capacity is the evaluator's value rounded to the nearest whole person, and a page figure passes only if it matches that integer exactly.

## Wrong-value example (an example, deliberately failing)

This check reads the page's Australia headline on load (41,503,537) and compares it against a deliberately wrong derivation: the 2025-mirror (published, uncorrected) Australia short-term figure in `results/2025-mirror.csv` (49,389,414). The result is **FAIL**, with a difference of 7,885,877. So the comparison does detect a wrong figure. The command and its output are in this session's log; the comparison is a one-line Node check on the two integers.

## My figures (derived before loading the site)

Method: my own Node script (`scratchpad/V59/figures.mjs`) imports `web/src/model/evaluator.js` and evaluates region 1 (Australia) from `web/public/data/<release>/model.json` and `regions.json`, which I built with `npm run build:data --offline`. Inputs are the region's land and population, then its preset (`short` or `long`), then the scenario's settings. I took the settings from the decision rows, the help text and `params.js`, not from `web/src/scenarios.js`:

* **Today and Reset:** the short-term preset, as it stands (decisions 164 and 165).
* **Long term:** the long-term preset.
* **Drought year (1 in 10):** short term with time frame 10 years. The help text (`pResilience`) defines the time frame as "worst production in N years", so 1 in 10 is 10. The Yield sheet treats any time frame from 2 to 14 the same, and the B157 report and the paper shock script also use 10.
* **Healthier lives:** decision 164 wording, "meat at the guideline level" (meat and eggs 7.5%, help text `pMeateggRatio`) "and a moderately active population" (activity 2, help text `pActivityLevel`).
* **Diets:** each sets only meat and eggs (`meategg`): Dietary guidelines 7.5%, Vegetarian 2.5%, Vegan 0%. The values come from the help text; see the diet-label findings below.

The 2025-fixed default and long-term figures also match `results/2025-fixed.csv` and `results/since_2011.csv` (41,503,537 and 15,623,209). The 2011-fixed-3 figure matches `results/2011-fixed-3.csv` (33,307,814).

| Settings (Australia) | Release | Capacity |
|---|---|---|
| Default (Today), and Reset | 2025-fixed | 41,503,537 |
| Long term preset | 2025-fixed | 15,623,209 |
| Drought year (time frame 10) | 2025-fixed | 30,810,607 |
| Activity level 2 alone | 2025-fixed | 32,959,087 |
| Healthier lives as decision 164 words it (meat and eggs 7.5%, activity 2) | 2025-fixed | 46,339,667 |
| Meat and eggs 7.5% on the default | 2025-fixed | 48,240,815 |
| Meat and eggs 2.5% on the default | 2025-fixed | 118,036,958 |
| Meat and eggs 0% on the default | 2025-fixed | 112,449,162 |
| Meat and eggs 2.5% on the Long term preset | 2025-fixed | 21,450,635 |
| Meat and eggs 0% on the Long term preset | 2025-fixed | 20,471,555 |
| Meat and eggs 7.5% on the Long term preset (same as Long term, whose default is 7.5%) | 2025-fixed | 15,623,209 |
| Drought year with meat and eggs 2.5% | 2025-fixed | 87,626,034 |
| Drought year with meat and eggs 7.5% | 2025-fixed | 35,812,100 |
| Drought year with meat and eggs 0% | 2025-fixed | 83,477,872 |
| Activity 2 with meat and eggs 2.5% | 2025-fixed | 89,797,718 |
| Activity 2 with meat and eggs 0% | 2025-fixed | 90,052,208 |
| Default, short term | 2011-fixed-3 | 33,307,814 |
| Long term preset | 2011-fixed-3 | 15,350,146 |

## Comparison: what `scenarios.js` sets and what the page shows

`web/src/scenarios.js` sets: Today = short preset; Long term = long preset; Healthier lives = short preset with activity 2 **only**; Drought year = short preset with time frame 10. Diets: Current diet = no override; Dietary guidelines 0.075; Vegetarian 0.025; Vegan 0. All of these match my settings except Healthier lives.

Page figures were read with Playwright from the built `web/dist`, served from a scratch copy, at both 1280 by 800 (mouse) and 390 by 844 (touch). The two widths gave identical figures.

| Item | Page | Mine | Result |
|---|---|---|---|
| Australia on load (2025-fixed, no hash) | 41,503,537 | 41,503,537 | pass |
| Long term | 15,623,209 | 15,623,209 | pass |
| Healthier lives (with Current diet) | 32,959,087 | 46,339,667 (decision 164 wording) | **fail** (it equals my "activity 2 alone" figure, 32,959,087) |
| Drought year | 30,810,607 | 30,810,607 | pass |
| Today | 41,503,537 | 41,503,537 | pass |
| Today + Dietary guidelines | 48,240,815 | 48,240,815 | pass |
| Today + Vegetarian | 118,036,958 | 118,036,958 | pass |
| Today + Vegan | 112,449,162 | 112,449,162 | pass |
| Today + Current diet | 41,503,537 | 41,503,537 | pass |
| Vegetarian, then Long term (diet kept) | 21,450,635 | 21,450,635 | pass |
| then Drought year (Vegetarian kept) | 87,626,034 | 87,626,034 | pass |
| then Healthier lives (Vegetarian kept) | 89,797,718 | 89,797,718 | pass (as activity 2 with 2.5%) |
| Healthier lives + Dietary guidelines | 46,339,667 | 46,339,667 | pass (the decision 164 figure needs both chips) |
| Reset (Today and Current diet pressed, empty settings) | 41,503,537 | 41,503,537 | pass |
| Long term + Vegan | 20,471,555 | 20,471,555 | pass |
| Long term + Dietary guidelines | 15,623,209 | 15,623,209 | pass |
| `#r=2011-fixed-3` | 33,307,814 | 33,307,814 (`results/2011-fixed-3.csv`) | pass |
| `#r=2011` rewrites to `#r=2011-fixed-3&z=1&p=short` | 33,307,814 | 33,307,814 | pass |
| `#r=2025-mirror` rewrites to `#r=2025-fixed&z=1&p=short` | 41,503,537 | 41,503,537 | pass |
| `#r=2011-thesis`, `#r=2011-corrected`, `#r=2011-improved-3` rewrite to 2011-fixed-3 | 33,307,814 | 33,307,814 | pass |
| `#r=2025-improved`, `#r=nonsense` rewrite to 2025-fixed | 41,503,537 | 41,503,537 | pass |
| Scenario row order (decision 165) | Today, Long term, Healthier lives, Drought year, Reset | same | pass |
| Diet row order (decision 165) | Current diet, Dietary guidelines, Vegetarian, Vegan | same | pass |
| Since 2011 map, short term: over to under / under to over / over both / under both (53 regions) | 7 / 1 / 15 / 30 | 7 / 1 / 15 / 30 (`results/since_2011.csv`, rows with `region` = 1) | pass |
| Since 2011 map, long term | 3 / 0 / 32 / 18 | 3 / 0 / 32 / 18 | pass |
| Short-term changed regions | Desert Channels, Mackay Whitsunday, North Tasmania, Rangelands, SA Arid Lands, Southern Gulf, Wet Tropics (over to under); Corangamite (under to over) | the same 8 | pass |
| Long-term changed regions | Desert Channels, SA Arid Lands, South West Qld | the same 3 | pass |
| Regions over capacity (summary table) | 22 and 16 short term; 35 and 32 long term | 15+7 = 22, 15+1 = 16, 32+3 = 35, 32 | pass |

## Other checks (both widths unless marked)

| Check | Result | Evidence |
|---|---|---|
| Opens on 2025-fixed (address `#r=2025-fixed&z=1&p=short`, label "2025 data", no 2011 note) | pass | `drive.log`; `shots/desktop_index_top.png`, `shots/touch_index_top.png` |
| No data switch on the main screen (decision 161). The only controls in the place, answer, scenario and settings cards are search, help, Copy link, Download CSV, the chips, the sliders' Reset and More settings. The only "2011/2025" text is the "2025 data" label | pass | `drive.log` "main-screen controls" |
| No 2011 marks on the sliders and no legend for them (decision 160). Every rail holds only the default mark; the key reads only "Default for this place" | pass | `drive.log` "rail children kinds" |
| Each chip's headline equals my figure | pass, except Healthier lives (see verdict) | table above |
| A diet survives choosing a scenario | pass | Vegetarian kept through Long term, Drought year and Healthier lives |
| Reset clears both rows | pass | Today and Current diet pressed, address `p=short` with no settings |
| A slider moved by hand clears the pressed state: food slider by mouse click or touch tap on Long term gives no scenario pressed and "Custom" shown; meat slider by hand on Vegan gives no diet pressed | pass | `drive.log`; `shots/desktop_index_custom.png` |
| Chip tooltips, mouse: hover shows (opacity 1), click hides while the pointer stays, and it stays hidden after leaving | pass | `shots/desktop_chip_tip_hover.png`, `shots/desktop_diet_tip_hover.png` |
| Chip tooltips, touch: tapping a chip shows no tip (`::after` display none), so nothing sticks over the controls | pass | `shots/touch_chip_after_tap.png` |
| Chart tooltip, mouse: hover shows, leave hides | pass | `tips.log`; `shots/desktop_bar_tip.png` |
| Chart tooltip, touch: tap shows; second tap on the same bar hides; tap elsewhere hides; wheel scroll and script scroll hide; untouched it hides itself after 3 seconds. The tip has `pointer-events: none` | pass | `tips.log`, `drive.log`; `shots/touch_bar_tip.png` |
| Status map tooltip: hover, leave, tap, second tap and tap elsewhere | pass | `tips.log`; `shots/desktop_map_tip.png`, `shots/touch_map_tip.png` |
| The "today's data" link on the 2011 page opens the 2025 data | pass | `shots/desktop_index_2011.png` |
| No published (uncorrected) release is reachable from the interface: no version list, no "2011 final model" link, and every link naming one is rewritten. The only release link on Since 2011 is `index.html#r=2011-fixed-3` | pass (interface) | `drive.log` "changes hrefs" |
| Search "Toowoomba" finds Condamine; "Mildura" finds Mallee; "Geraldton" finds Northern Agricultural. These are my own picks; I know which region each town is in independently of `towns.json` | pass | `shots/desktop_search_Toowoomba.png`, `shots/touch_search_Toowoomba.png` |
| A long name shows in full under the field ("Hawkesbury - Nepean - Sydney (Sydney, Southern Highlands)"), and the field's text is not clipped | pass | `shots/desktop_long_name.png`, `shots/touch_long_name.png` |
| `changes.html` reads without colour (hatching) | pass in the light theme; **fail in the dark theme** | see verdict 2 |
| `methods.html` and `about.html` load (200) in the same identity; About contact reads "Contact: [address to be supplied by the author]" | pass | `shots/desktop_methods.png`, `shots/desktop_about.png` and the `touch_` pair |
| No sideways scroll (scrollWidth equals the viewport) on index (with every Explore panel open too), changes (light and dark), methods, about and mockup | pass | `drive.log` "sideways" |
| No console errors or warnings, failed requests, 4xx responses or policy violations from the site on any page, light or dark | pass | `drive.log` "PROBLEMS". The only violations logged came from my own attempt to inject a style tag for a greyscale view. That injection was blocked by `style-src 'self'`, which shows the policy is enforced |
| `mockup.html` lands on the dashboard (meta refresh, no script) reading 41,503,537 | pass | `shots/desktop_mockup_landing.png` |
| `web/public/_headers` intact (X-Frame-Options DENY, the policy with `frame-ancestors 'none'`, nosniff, no-referrer, Permissions-Policy); `web/test/headers.test.js` passes; the policy meta is in every built page (index, about, methods, changes, mockup) | pass | test log; `grep` of `dist/*.html` |
| No em dash (U+2014, `&mdash;` or its escape) in `web/src`, `web/*.html` or `web/public` (release data excluded), or in `dist`. En dashes appear only as the "no value" glyph in `src/lib.js` and in one help-text year range ("2003–04") | pass | grep in this session |

## Diet-label findings

Sources: the help text `pMeateggRatio` in `web/src/data/help.json`, the slider marks in `web/src/params.js`, and the model's own Diet sheet (`model.json`, sheet Diet), which picks the food mix by looking up meat and eggs plus activity level in steps of 0.5%.

| Diet | Value | What the help text says | What the model's diet table holds at that value | Label supported? |
|---|---|---|---|---|
| Dietary guidelines | 7.5% | "7.5% = Recommended healthy level including meat, eggs and dairy" (NHMRC) | Red meat, white meat, dairy and grains present (sedentary: red 6.2, white 6.8, dairy 19.3 serves in total) | Yes |
| Vegetarian | 2.5% | "2.5% = Vegetarian diet with no meat but including eggs and dairy" (NHMRC) | At all three activity levels: red and white meat 0, dairy present (sedentary 15.0), and the "Lacto-ovo" group present. In `Base` that group holds eggs with legumes, tofu, nuts and seeds | Yes: a vegetarian diet with eggs and dairy, as the chip's sentence says |
| Vegan | 0% | "0% = Vegan diet with no meat, eggs or dairy" | At all three activity levels: meat 0, dairy 0, the egg group 0; legumes and nuts carry the protein | Yes |
| Current diet | the place's default (12% for Australia in 2025-fixed short term) | "13% = Average Australian consumption estimate" (the 2011 figure; the 2025 data set it to 12%) | | Yes on Today. **Misleading on Long term**: there it is the long-term default, 7.5%, which is the dietary guidelines level. So on Long term, "Current diet" and "Dietary guidelines" give the same figure (15,623,209), and the pressed "Current diet" chip sits beside a meat setting of 7.5%. The chip's tooltip says this, but the label does not. Screenshot: `shots/desktop_diet_tip_hover.png` |

No diet was left out: all four labels can be expressed with the one existing setting, and the build adds no parameter. Notes that are not label faults:

* The meat and eggs setting's caption ("% of the diet") does not say that it also sets dairy. The help text explains that dairy follows from it.
* The red meat share is not a diet setting. Dietary guidelines keeps the place's red-meat share (57.8% on Today), not the long-term 50%. The help text gives no guideline value for it.
* In this model Vegetarian gives a higher short-term figure than Vegan (118.0 against 112.4 million).

## Test and build results

* `npm run build:data --offline`: exit 0 (since_2011: 60 zones, 53 regions; short flips 8, long flips 3).
* `npm test --offline`: exit 0, 62 tests, 62 pass, 0 fail. These include `headers.test.js` (tests 3 to 5) and the `public/mockup.html` test (51).
* `npm run build --offline`: exit 0. Four HTML entries; `dist/mockup.html` is copied from `public/`.

## Layout and wording faults seen

Each fault below has a screenshot, taken at deviceScaleFactor 1 under `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V59/shots/`.

1. **Dark-theme map in greyscale** (verdict 2): `desktop_map_grey_dark.png`, `touch_map_grey_dark.png`.
2. **"Current diet" on Long term is the guideline diet** (see the diet findings): `desktop_diet_tip_hover.png`.
3. **Healthier lives lowers capacity.** A first-time visitor reads "Healthier lives" as a better outcome, but the button gives 32.96 million against Today's 41.50 million. The sentence explains only "with a moderately active population". This is tied to verdict 1.
4. **Phone, All regions chart:** long region names written above their bars run across the 100% line and over the bars. Examples: "Hawkesbury - Nepean - Sydney" across its 11,598% bar, and "Port Phillip and Westernport" and "Adelaide - Mount Lofty Ranges" over their bars. The text stays legible. Screenshot: `../crop_touch_index_full_1.png` (cropped from `touch_index_full.png`).
5. **Phone, scenario and diet rows:** each row scrolls sideways on its own (by design, as in B157). Reset and the "Custom" tag sit off-screen on load and after a slider is moved by hand, and chips are cut at the edges (".ong term"). A visitor who moved a slider does not see "Custom" without scrolling the row. Screenshots: `touch_index_top.png`, `touch_index_custom.png`.
6. **Methods wording** (the builder disclosed this; content kept unchanged by the brief): "The dashboard shows both figures under Scale", but the panel is called "The scale effect", under Explore further. Methods' "Data used" table and "Known limits" describe the 2011 data sources (yields 2005-06 to 2009-10, climate series to 2010), while the dashboard opens on the 2025 data. Screenshot: `desktop_methods.png`.
7. **Uncorrected release files are deployed.** `dist/data/` holds `2011`, `2011-thesis` and `2025-mirror`, and `dist/data/releases.json` lists them. A direct request for `data/2011/model.json` returns 200. The interface never reaches them, which is what decision 158 asks ("from the interface"). The V59 brief's wording, "no published release is reachable anywhere", is stricter. I record this as a note for the coordinator, not a fail.

No overlaps or clipped labels were seen on the desktop pages, the Since 2011 page or the About page beyond those above.

## Claims in the builder's report found false

* "So the four categories read in greyscale." This is false in the dark theme. Over both and under both have nearly equal luminance there (0.23 and 0.26). It holds in the light theme.
* The diet table lists "(Healthier lives) activity level 2, moderate, ... decision 164". Decision 164 defines Healthier lives as guideline meat **and** moderate activity, so citing it for activity alone is incomplete. The report does state the choice openly under Scenarios, so this is a mis-citation, not a hidden change.

The other claims I could test hold: the headline table (all 16 cells match my figures), the release mapping, the old-link handling, the panel moves visible on the page, the map counts, 62 of 62 tests, the build, no console errors, mockup.html, the About placeholder, and no em dashes.

## Register rows touched

None.
