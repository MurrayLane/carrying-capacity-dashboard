# B157 report: clickable mock-up of the redesigned main screen

The mock-up is at `web/mockup.html` (served as `dist/mockup.html`). It runs on the live engine: the same releases, the live evaluator (`src/model/evaluator.js`, imported unchanged), and the same link format (`src/state.js`), so a mock-up link also opens in `index.html`. The live pages and their modules are unchanged. `npm test` passes (48 of 48) and `npm run build` passes.

## Files written

* `web/mockup.html`: the new page. It has the same content-security-policy meta as the live pages, a `noindex` tag, the review banner and no inline script or style.
* `web/src/mockup/entry.js`: the header (dark band, Oswald name, subtitle, nav, the same theme switch and stored choice as the live pages) and the footer.
* `web/src/mockup/app.js`: the screen (place, answer, scenarios, settings, versions, Why, All regions, Explore further, copy link, CSV).
* `web/src/mockup/picker.js`: the combobox with type-to-search, towns, keyboard support and the ARIA combobox pattern.
* `web/src/mockup/map.js`: the locator map in plain SVG, using x = longitude × cos(-25°) and y = latitude.
* `web/src/mockup/charts.js`: the charts. They are drawn at real pixel width, so 12 px labels stay 12 px.
* `web/src/mockup/worker.js` and `web/src/mockup/client.js`: the mock-up's model worker. It uses the live evaluator unchanged, yields between jobs through a MessageChannel and reports the batch time.
* `web/src/mockup/mockup.css`: the styles, self-contained. It imports `@fontsource/oswald/latin-600.css`.
* `web/src/mockup/data/zones.json` (91,543 bytes) and `web/src/mockup/data/towns.json` (1,786 bytes): generated. See the deviation below.
* `web/scripts/make-mockup-data.py`: the generator and its checks.
* `web/vite.config.js`: the `mockup: 'mockup.html'` entry only.
* `web/package.json` and `web/package-lock.json`: `@fontsource/oswald` ^5.3.1 (OFL-1.1) only. npm printed its usual audit notice. That notice was not looked into here and is not from the font, which has no dependencies.
* `data/asgs_sa2_2021/SA2_2021_AUST_SHP_GDA2020.zip` and `data/asgs_sa2_2021/extracted/` (5 files): the ABS download. Its sha256 is c4dc5bac...6d148, which matches the README. It was unzipped with `python3 -I`, with file names checked, and nothing was run from it. Both paths are gitignored.
* `qa/reports/B157_interface_mockup.md`: this report.

**Deviation: the generated map and town files are in `web/src/mockup/data/`, not `web/public/data/mockup/`.** The brief named `web/public/data/mockup/`, but that would not work:
* `web/scripts/build-data.mjs` deletes all of `web/public/data` on every `npm run build` and `npm test` (`fs.rmSync(outRoot)`), so the files would vanish before Vite runs.
* `web/public/data/` is in `.gitignore`, so they would never be committed.
* A fresh clone cannot regenerate them, because the shapefile is gitignored too.

`web/src/mockup/` is inside the brief's allowed folder. Vite emits `zones.json` as a hashed asset and the page fetches it (connect-src 'self'), and `towns.json` is bundled. The script's default output folder is this one, and its docstring says why.

## Map and town data checks (output of `python3 -I web/scripts/make-mockup-data.py`)

* "ok: 53 regions from 2450 SA2s, 4,354 points, 100 rings; zone codes match all 27 releases". The script stops on fewer or more than 53 regions, an empty or degenerate ring, a zone list that differs from any release's, or more than 250 KB.
* Method:
  * Each SA2 goes to the zone holding most of its area. Areas come from `land_use_by_sa2_nrm2011_piece.csv`; its `zone_name` column holds the SA2 code, as `pipeline/land/land_2011_method.py` reads it. The NRM to zone mapping comes from `pipeline/land/zone_to_nrm2011.json`.
  * Vertices are snapped to 0.01°. Inner edges cancel as directed-edge twins, and the rest is chained into rings.
  * Rings are cut into arcs wherever the set of touching zones changes, and each arc is simplified once (Douglas-Peucker, 0.045 projected degrees). Neighbours therefore share borders with no slivers, and the state outlines reuse the same arcs.
  * Specks under about 45 km² are dropped.
  * No geometry library was used (shapely and pyshp are not installed, and the brief allowed no other installs). The shapefile and dbf are read with `struct`.
* Largest area difference against the release total land: **Western NSW (zone 14)**. The release has 199,415 km²; the dissolved SA2 geometry has 276,342 km² (+38.6%), and the SA2 areas assigned to it sum to 276,089 km². The median difference is 5.0%.
  * The cause is the majority rule. Large western SA2s that straddle the NRM line go whole to Western NSW.
  * On a 220 px locator this shifts one internal border; the release figures are untouched.
* Towns: the literal rule (the two most populous SA2s, trimmed) names growth suburbs. Examples are "Schofields, Marsden Park" for the Sydney region and "Gympie Surrounds, Bargara" for Burnett Mary. So SA2 populations are first summed by place:
  * inside a Greater Capital City, the SA4 name before " - " (the ACT is Canberra). A region holding under half that city's people uses the SA2's own name, so Avon gets "Northam, Bullsbrook", not Perth.
  * elsewhere, the SA3 name before " - " when the SA3 is a town: an SA2 of it is named after it, or it has 20 or more people per km².
  * otherwise the SA2 name before " - ", without "Surrounds".
* Town results:
  * Burnett Mary gets "Bundaberg, Hervey Bay", as in the brief's example. Hawkesbury - Nepean - Sydney gets "Sydney, Southern Highlands"; Namoi gets "Tamworth, Moree"; NT gets "Darwin, Katherine".
  * A few remote regions get district names, because that is what their SA2s are called: Alinytjara Wilurara gets "Outback, Western" and SA Arid Lands gets "Outback".
  * A town equal to its region's name is not repeated (Kangaroo Island).

## Timing (53 regions, measured in the worker, Chromium headless on this container)

* Full 53-region recompute: **582 to 790 ms** over the runs, with typical values of 600 to 700 ms. Inside that, evaluation alone took 566 to 726 ms, and the round trip from the page was the same to within 1 ms.
* That is over 400 ms, so the page does what the brief says. While a slider is dragged, the headline updates live (one region, a separate worker) and the All regions card shows a quiet "Updating the 53 regions" with the chart dimmed. The 53 regions are recomputed when the slider is released.
* The choice between live and on-release is measured, not fixed. If a recompute ever measures 400 ms or under, the page switches to live updates while dragging. The last timing is on `#regions-card` as `data-recompute-ms`, `data-eval-ms` and `data-mode` (`on-release` in every run).
* Node, for comparison, took 850 to 920 ms with the live worker's 4 ms clamped `setTimeout` yields. The mock-up's worker yields without that clamp.

## Headlines recorded (Australia, `#tile-capacity`, Playwright at 1280 by 800)

Every figure below matches the evaluator run independently in Node (12 of 12). The default also matches `results/2025-fixed.csv` (41503537), and the 2011 figure matches `results/comparison_cells.csv` (40450144).

| Check | Capacity | % of capacity | Status | Active marker |
|---|---|---|---|---|
| Default load (2025, corrected) | **41,503,537** | 67% | Under | Today |
| Today | 41,503,537 | 67% | Under | Today |
| Long term | 15,623,209 | 177% | Over | Long term |
| Healthy diet (meat and eggs 7.5%) | 48,240,815 | 57% | Under | Healthy diet |
| Halve food waste (6%) | 48,308,959 | 57% | Under | Halve food waste |
| Drought year (time frame 10 years) | 30,810,607 | 90% | Under | Drought year |
| Reset | 41,503,537 | 67% | Under | Today |
| Healthy diet, then waste typed as 9% | 52,197,426 | 53% | Under | **Custom** shown |
| Version 2025, as published (`2025-mirror`) | 49,389,414 | 56% | Under | |
| Version 2011, as published (`2011`) | 40,450,144 | 55% | Under | |
| Version 2011, corrected (`2011-fixed-3`) | 33,307,814 | 67% | Under | |
| Back to 2025, corrected (`2025-fixed`) | 41,503,537 | 67% | Under | |

* Drought year uses a time frame of 10. I confirmed this from `analysis/paper_a/shocks_by_region.mjs`, which sets `resilience: T` for a return period of T years, and from `shocks_summary.csv`. The page gives 30,810,607 for Australia, the "30.8 million" of the 1-in-10 claims (A014, A183).

Three regions picked by typing into the search, plus a state:

| Typed | First match | Capacity | % | Map |
|---|---|---|---|---|
| bundaberg | Burnett Mary (Bundaberg, Hervey Bay) | 522,279 | 71% | 1 region filled, outlined |
| tamworth | Namoi (Tamworth, Moree) | 1,317,029 | 8% | 1 region filled |
| kangaroo isl | Kangaroo Island | 30,184 | 17% | 1 region filled, plus a ring marker (too small to see at 220 px) |
| queensland | Queensland | 8,999,055 | 63% | its 13 regions filled, state outline |

* Australia fills all 53 regions.
* The URL hash follows each change, for example `#r=2025-fixed&z=29&p=short`.

Other checks:
* No console errors or warnings, no page errors and no failed requests at either width.
* No content-security-policy violations, recorded through a `securitypolicyviolation` listener.
* At 390 px, `scrollWidth` is 390, so there is no sideways page scroll, and no element passes the right edge except the scenario row, which scrolls on purpose.
* Above the fold at 1280 by 800: the settings band ends at 743 px. The "Why" heading starts at 765 px, just inside the fold, and its charts begin just below it.

## Design notes for the reviewer

* **Colour.** One orange (#f28a1e) is used only for the accent (the chosen place on the map and in the ranking, the active scenario, slider thumbs) and for the two answer tiles.
  * Text on orange is dark: 7.3:1. White on that orange would be 2.5:1, which fails.
  * Links are ink with an orange underline, because orange text fails contrast on the light page.
  * Chart colours are the validated categorical slots without orange: blue, aqua, violet, yellow, then grey. The dataviz validator passes in both themes. The light-mode contrast warning for aqua and yellow is covered by the legend with values and the Table view.
  * Status uses a word and an icon: a green check for under, a red warning triangle for over.
  * The ranking uses side of the 100% line, side headings with arrows ("Under capacity: room to spare" and "Over capacity: more people than the land feeds") and a count sentence. Bars are neutral grey, so status is never carried by colour.
* **2011 food-group colours.** These are not in the repository; I searched for colour values and found none from the 2011 site. "Land for food, by food type" is one series, so it takes one colour by the chart rules.
* **All regions** uses a log scale either side of 100%. The values run from 1.7% (Border Rivers Maranoa-Balonne) to 34,944% (Swan), and Alinytjara Wilurara has no capacity.
  * Value labels are selective: the chosen region and the three at each end. Every bar has a tooltip, and the Table view lists all 53.
  * Clicking a bar chooses that region.
  * On a phone each name sits above its bar.
* **Share and download** are one click away in the answer card footer, as task 4 requires. They also appear in Explore further, as the brief lists them; the collapsed section alone would need two clicks.
* **Phone:** the layout follows the brief's order (see the phone screenshots).
* **Versions:** the Data and Method switches map the four combinations as the brief gives. "All versions" opens a list of every release, labelled as on `index.html`, with a link to `changes.html#versions`.
  * A specialist release shows as "Specialist version: …", with neither pair of switches pressed.
  * Switching keeps the place and the changed settings, and does not reload the page.

## What I could not do, or did differently

* The generated data is in `web/src/mockup/data/`, not `web/public/data/mockup/` (see above).
* The towns use the summed-by-place rule above instead of single SA2 names. I made that design call because the literal rule named suburbs.
* No geometry library was used, so the dissolve is my own edge cancellation. The map is checked by eye in the screenshots and by the 53-region, ring and size checks; no second-route geometry check was possible.
* The Western NSW outline is 38.6% larger than its release area, because of the brief's majority-area rule.
* The screenshots are headless Chromium only. Firefox and Safari were not tried; the range slider has Firefox (`-moz-`) styles but they were not seen.
* A hover tooltip on a scenario button covers part of the settings header while it shows (`desktop-1280-tooltip.png`). It appears only on hover or focus.

## Screenshots (deviceScaleFactor 2)

All are under `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/mockup/`:

* `desktop-1280-fold.png`, `desktop-1280-full.png`
* `desktop-1280-kangaroo-island.png`, `desktop-1280-more-open.png`, `desktop-1280-tooltip.png`, `desktop-1280-explore-open.png`
* `desktop-1280-dark-fold.png`, `desktop-1280-dark-full.png`
* `phone-390-fold.png`, `phone-390-full.png`, `phone-390-search-open.png`

What I looked for in them, and fixed before the final run:

* The header nav wrapped to a second line (4 px too wide); fixed by tightening the subtitle.
* The place card had a gap under its heading; fixed with grid areas.
* Setting descriptions were cut off in the first band; shortened.
* Under-capacity value labels could collide with the names column in the ranking; fixed.
* On the phone:
  * the ranking names were clipped; fixed by putting each name above its bar, with a halo.
  * the food chart axis labels overlapped; fixed with a step chosen by width.
  * the "land by type" labels overflowed; fixed.
* With Australia chosen, the ranking highlighted the Northern Territory (a bug: the nation's children are the states); fixed.

Nothing that should not be there remains above the fold.

## Wrong-value check (an example, deliberately failing)

* `assert.equal(page.today, 49389414)` compares the page's 2025 corrected headline, 41,503,537, against the 2025 as-published (`2025-mirror`) figure, 49,389,414.
* It fails as intended: "EXAMPLE wrong-value check: 2025 corrected headline compared against the 2025-mirror (as published) figure | actual 41503537 expected 49389414".
* The scratch script is `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/cross.mjs`.

## Appendix: fixes asked after review, and decision 158

Only files under `web/src/mockup/` changed: `app.js`, `map.js` and `mockup.css`. `npm test` passes (48 of 48) and `npm run build` passes. The release data files and the live pages are untouched.

1. **Slider labels.**
   * The Time frame (climate) description is now "years".
   * Descriptions and the land-box labels wrap instead of being cut with an ellipsis. In the More settings panel the description moves into the line under the slider, for example "% of irrigated land in use; default 3.9%".
   * Checked in Playwright at 1280 and 390, with More settings open, over every caption, description, unit, foot line and land label. Nothing is truncated.
   * At 390, two descriptions wrap to a second line: "population average" and "% of food produced".
   * The search box can still show the end of a long region name cut off ("Burnett Mary (Bundaberg, He"). That is a text field, not a label.
2. **Locator map for Australia and states.** All 53 regions stay grey.
   * A region is filled orange with a dark outline, as before.
   * A state's regions are tinted light orange (#f8cf9f light, #7a5531 dark) inside an orange outline (#b85d00 light, #ffb366 dark). Queensland gives 13 tinted regions and 1 outline.
   * Australia has the orange outline only, with no tint. The page builds the national outline from the state rings by cancelling the borders they share.
3. **Decision 158: corrected versions only.**
   * The Method switch and the "All versions" list are removed.
   * The Data switch maps 2011 to `2011-fixed-3` and 2025 to `2025-fixed`.
   * The line under the tiles reads "2025 data" or "2011 data", with no method wording. The "Compare with 2011" text no longer mentions the method.
   * A link naming any other release opens the corrected release of the same data year, and the address is rewritten. Tested: `#r=2011` opens 2011-fixed-3 and `#r=2025-mirror` opens 2025-fixed.
   * The page now also listens for `hashchange`, as the live page does.

Rerun of the Playwright check:

* No console errors, page errors, failed requests or content-security-policy violations.
* No sideways scroll at 390.
* Headlines for Australia: **2025 data, 41,503,537** and **2011 data, 33,307,814**. Each has the matching switch pressed, no Method switch and no "All versions".
* Scenarios and search are unchanged: Drought year 30,810,607; Burnett Mary 522,279; Namoi 1,317,029; Kangaroo Island 30,184.
* The 53-region recompute took 603 to 936 ms in this run.

Screenshots replaced, in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/mockup/`: `desktop-1280-fold.png` and `phone-390-fold.png`. The other screenshots in that folder were refreshed by the same run.

Place-card crops of the three map states, one folder up:

* `place-1280-nation.png`, `place-1280-state.png`, `place-1280-region.png`
* `place-390-nation.png`, `place-390-state.png`, `place-390-region.png`

These crops were taken before the decision 158 change, but the map is the same.
