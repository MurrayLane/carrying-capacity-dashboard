# V61: blind check that the site shows 2025 only (B161, decisions 166 to 168)

Checker: blind; no git, no subagents, no network. Specification: `qa/DECISIONS.md` rows 166 to 168. The builder's report `qa/reports/B161_site_2025_only.md` was read only after sections 1 to 6 below were written.

Evidence folder: `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V61/` (written `S/` below). Main files: `S/ev/collect.json` (every text collected, in four set-ups), `S/ev/hits.json` (every match of the word list), `S/ev/links.json` (links, scenarios, diets), `S/ev/csv-*.csv` (the downloaded CSV, four set-ups), `S/ev/*.png` (full-page screenshots), `S/ev/plant-*.log` (planted-string checks), `S/ev/wrong_value.json`, `S/computed.json` and `S/computed2.json` (my own figures), `S/grep_dist.txt`, `S/test.log`, `S/build.log`.

Set-up: `cd web && npm run build:data --offline && npm test --offline && npm run build --offline`, then `web/dist` copied to `S/dist` and served with `python3 -I -m http.server` on 127.0.0.1:8761. Playwright 1.63 (Chromium) at 1280×800 mouse and 390×844 touch (isMobile), each in light and dark (`colorScheme`).

## Verdict

**Not ready to publish, on one regression item:** on a 390 px phone the page scrolls sideways once the Table view of All regions (page 407 px wide) or of Compare regions (422 px) is chosen (item 6a). Everything decisions 167 and 168 ask for passes: no 2011, no errors, only 2025-fixed published, old links open 2025-fixed with the right place and figure, sources in the help text and in Methods agree with the repository files. One point for Murray to decide (not a fail against the wording of decision 168): the release id `2025-fixed` shows in the address bar, in a copied link and in the CSV's `# Scenario link:` line (item 1c).

## Tests and build

| Step | Result | Evidence |
|---|---|---|
| `npm run build:data --offline` | exit 0 | `S/build_data.log` |
| `npm test --offline` | exit 0; 74 tests, 74 pass, 0 fail (headers tests 3 to 6 pass) | `S/test.log` |
| `npm run build --offline` | exit 0; "published data: kept 2025-fixed; removed 27 other release folders and files"; "Published data check: ... holds only 2025-fixed plus releases.json" | `S/build.log` |

## 1. No 2011, no errors

Collected in all four set-ups: the whole visible text of index (after More settings and all five Explore panels were opened, and again with every chart's Table view on), methods (every details opened) and about; the page titles; all 19 help dialogs (opened one by one); the 9 chip tips (hovered on desktop; their `::after` content read, opacity 1; on touch the tips are not shown by design and the same text is in `aria-description`); every chart tooltip (72 marks focused on desktop, a sample hovered on desktop and tapped on touch); every `title`, `aria-label`, `aria-description`, `data-tip`, option and SVG title; the downloaded CSV. Word list: 2011; "since"; "thesis figure"; error; errata; correct (any form); fixed; mirror; published version.

| Item | Expected | Seen | Pass or fail |
|---|---|---|---|
| 1a. "2011" anywhere a visitor sees | none | none in any page, title, dialog, tip, chart caption, attribute or CSV (`S/ev/hits.json`) | pass |
| 1b. error, errata, correct, mirror, published version, thesis figures | none | none (`S/ev/hits.json`) | pass |
| 1c. "fixed" | none in wording | only inside the release id `2025-fixed`: address bar after load (`#r=2025-fixed&z=1&p=short`), the copied link, and CSV line 3 `# Scenario link: http://.../index.html#r=2025-fixed&z=1&p=short` (`S/ev/csv-desk-light.csv`). The CSV's data line is `# Data: 2025 data`; the version label under the tiles is "2025 data" | pass on decision 168's wording (the id is not a label or a mention of errors), **flagged for Murray**: a visitor can read "2025-fixed" in the address and in the CSV header |
| 1d. "since" | only where not a comparison with 2011 | "The ABS have recorded yields for wheat, oats and barley since 1861" (Time frame help dialog, and Methods, Parameters, Time frame) | pass (a data record, not a comparison) |
| 1e. Page titles | no 2011 or error wording | "Carrying Capacity Dashboard", "Methods \| Carrying Capacity Dashboard", "About \| Carrying Capacity Dashboard" (changes.html and mockup.html: "Carrying Capacity Dashboard") | pass |
| 1f. Menu | no Since 2011 link | Dashboard, Methods, About, theme switch | pass |

Grep of the built `dist` (all html, js, json, css, `_headers`; excluding `dist/data/*/model.json` and `assets/worker-*.js`, the bundled formula library), `S/grep_dist.txt`:

| File | Match | Reaches a visitor? |
|---|---|---|
| `assets/help-*.js` | "since 1861" | yes, as 1d above; not a 2011 comparison |
| `assets/main-*.js` | `"2025-fixed"` (release id), `"error"` (worker message type), `console.error`, `new Error(...)` | the id, as 1c; the rest is code. An error message would show only if the model failed ("The model could not run: ...", "The dashboard could not start"), which did not happen |
| `assets/zones-*.json` | note field: "borders follow SA2s, not the 2011 NRM lines exactly" | served (the page fetches the file) but never shown: the locator reads only `zones` and `states`. A visitor would have to open the JSON |
| `data/2025-fixed/regions.json` | `"release":"2025-fixed"`; two yield numbers that happen to contain the digits 2011 (2011.362546, 2331.272011) | not shown (data); `label` is "2025 data", `vintage` "FAO food balance to 2023" is not shown |
| `data/releases.json` | `{"default":"2025-fixed","releases":[{"id":"2025-fixed","label":"2025 data"}]}` | not shown |
| `css` | `position:fixed` | code |
| every html | none | |

## 2. Data

| Item | Expected | Seen | Pass or fail |
|---|---|---|---|
| 2a. `dist/data` contents | 2025-fixed and shared files only | `2025-fixed/model.json`, `2025-fixed/regions.json`, `releases.json` | pass |
| 2b. Requests for other data | 404 | `data/2011/regions.json` 404, `data/2011/model.json` 404, `data/2011-fixed-3/regions.json` 404, `data/2025-mirror/regions.json` 404, `data/2025-improved/regions.json` 404, `data/since_2011.json` 404 | pass |
| 2c. What the dashboard loads | 2025-fixed only | `data/releases.json`, `data/2025-fixed/regions.json`, `data/2025-fixed/model.json` (`S/ev/links.json`, dataRequests) | pass |
| 2d. Australia on load | my figure: Node script `S/compute.mjs` (imports `web/src/model/evaluator.js`, inputs built by hand from `regions.json`: land, short preset, population) = 41,503,536.97 | 41,503,537 in all four set-ups | pass |
| 2e. Healthier lives, Australia | my figure for activity 2 and meategg 7.5% = 46,339,666.87 | 46,339,667; pressed: Healthier lives and Dietary guidelines; link `o=activity:2,meategg:0.075` | pass |

## 3. Links

Each link loaded fresh, and the first seven also pasted into an open page (hashchange). Expected figures from `S/compute.mjs` (`S/computed.json`).

| Link | Expected | Seen (fresh load and hashchange) | Pass or fail |
|---|---|---|---|
| `#r=2011&z=15&p=short&o=food:1.5,meategg:0.05` | Victoria, 6,739,665 | Victoria, 6,739,665; address rewritten to `#r=2025-fixed&z=15&p=short&o=food:1.5,meategg:0.05` | pass |
| `#r=2011-fixed-3&z=3&p=long` | Border Rivers - Gwydir, 239,878 | same; `#r=2025-fixed&z=3&p=long` | pass |
| `#r=2011-thesis&z=15&p=long&o=food:1.5,meategg:0.05` | Victoria, 1,083,998 | same | pass |
| `#r=2025-mirror&z=1&p=short&o=meategg:0.025` | Australia, 118,036,958 | same | pass |
| `#r=2025-improved&z=1&p=long&o=meategg:0.025` | Australia, 21,450,635 | same | pass |
| `#r=nosuchrelease&z=15&p=short&l=cropping:12000&pop=5400000` | Victoria with typed land and population, 3,526,886 | same | pass |
| `#z=15&p=short` (no r) | Victoria, 6,171,531 | same | pass |
| `#z=15&p=short&o=food:1.5,meategg:0.05` (no r, settings) | Victoria, 6,739,665 | same (fresh load) | pass |
| `#r=2025-fixed&z=3&p=long` (control) | 239,878 | same | pass |
| no hash | Australia, 41,503,537 | same | pass |
| `changes.html`, `mockup.html` | land on the dashboard | both land on `index.html#r=2025-fixed&z=1&p=short`, 41,503,537, all four set-ups | pass |

Note (not a fail): `changes.html#r=2011&z=15` lands on Australia, not Victoria, because the meta refresh to `index.html` drops the hash. Brief item 3 asks only that the page lands on the dashboard.

## 4. Help text and Methods sources

Checked against `releases/2025-*/release.json` (description, patches, errata), the 2011 and 2025 default inputs, `qa/sources_register.csv` and the analysis READMEs. Item by item:

| Item (where) | Site says | Files say | Pass or fail |
|---|---|---|---|
| Food (help pFoodRatio, group Food) | crop yields 2022-23 to 2024-25; animal products 2020-21 to 2024-25; unreported crops follow their crop group | 2025-yields (three years 2022-23 to 2024-25; other crops by group trend); 2025-livestock (2020-21 to 2024-25, five-year mean); register D29, D30 | pass |
| Meat and eggs (help) | 12%, today's default, brought up to date with FAO food balance to 2021-23 | 2025-consumption patch: 13% x 0.926 (FAO 14.5% in 2010-12 to 13.5% in 2021-23) = 12% | pass (see note a) |
| Red meat (help) | 57.8%, FAO to 2021-23; mix of red meats follows the same FAO series | consumption patch 64% x 0.903; 2025-diet: 1995 split moved by the FAO change 2010-12 to 2021-23 | pass (note a) |
| Activity, waste, recycling, textiles, natural fibre, wool (help; Methods "Kept from the original model") | kept from the original model | 2025-consumption errata: "the 2011 values"; every zone's short-term value equals `data/2011/default-inputs-short-term.csv` (0 zones differ) | pass |
| Infrastructure (help group and Land help; Methods) | 730 m² kept from the original model, from the ABARES national land use summary 2005-06, applied to the population at 30 June 2025 | 2025-population: "population x 730 m2 as in 2011"; register A11 (730 m2 a person); the original help's reference link is `2005-06_nlum_summary_statistics.pdf`; 0 zones differ from 2011 | pass |
| Irrigation (help; Methods kept row) | 0.7% kept; ABS Water Use on Australian Farms 2020-21 puts watered land at 0.5% of farmland, 4.6% of cropped land | 0 zones differ from 2011; `analysis/irrigation_review/README.md` table: Australia 0.5%, 4.6%; register D11, D12 | pass |
| Population (Land help; Methods) | ABS ERP by SA2, 30 June 2025, given to regions in proportion to residential land | 2025-population description; register D31 | pass |
| Cropping and pasture (Land help; Methods) | ABS Agricultural Commodities 2020-21, by SA2, given to the regions | 2025-land description; register D14 | pass |
| Nature reserve (help, Land help; Methods) | 26% for Australia; ABARES CLUM, December 2023, conservation and managed resource protection | 2025-land (classes 1.1, 1.2, CLUM December 2023); default 24% in 2011, 26% now; register D32 | pass |
| Fuel today (help; Methods) | 2360 L, sales per person in the year to June 2025, Australian Petroleum Statistics | consumption patch: 2,403 L (2011) to 2,250 L (year to June 2025), x0.937 on 2520 L; register D35 | pass |
| Fuel long term (help; Methods) | 210 L, thesis cuts on 2023-24 sector use, Australian Energy Statistics Table F | 2025-fuel patch; register A18 | pass |
| Biofuel (help; Methods) | 0.23%, ethanol-blended share, year to June 2025; biodiesel not published | consumption patch | pass |
| Timber (help; Methods) | 0.8 m³, FAO forestry to 2021-23 | consumption patch; register D21 | pass |
| Organic (help, group; Methods) | 7%, scaled by certified organic land to 44.4 Mha, Australian Organic Market Report 2026; reports disagree; five crops use Kniss et al. 2016 | consumption patch and 2025-organic; `analysis/consumption_2025/README.md` line 43 | pass |
| Climate (help, group; Methods; Known limits) | ABS wheat, oats, barley 1861 to 2024-25; Queensland's worst year in 100 is 65% below average | 2025-resilience (historical series to 2021-22 plus 2022-23 to 2024-25 cubes); `analysis/resilience_2025/README.md`: Queensland 100-year factor 0.347 | pass |
| Methods, Serves of each food group | NHMRC draft revision of the guide; NNS; "Survey of 1995" | 2025-consumption errata: item-level diet unchanged (Byron et al. 2011 draft guide, 1995 foods eaten) | pass (note b) |
| Methods, Animal product yields | herds, flocks and meat produced; wool, milk, feedlot grain follow them; honey, wild fish, goat and sheep milk and timber are the original model's; 2020-21 to 2024-25 | 2025-livestock description and errata | pass |

Notes (wording, not fails): (a) The References lines of Meat and eggs ("Average Australian consumption: FAO food balance sheet for Australia, 2021-23") and the Methods row "Meat and eggs share, red meat share, and the mix of red meats: FAO, 2021-23" read as if 12%, 57.8% and the mix were FAO's own figures; they are the original defaults moved by the FAO change (FAO itself gives 13.5% and 55.4%), and the mix starts from the 1995 survey. The Key figures lines say "brought up to date with", which is exact. (b) The Serves row is in fact kept from the original model but is not in the "Kept" row; its Years cell ("Survey of 1995") makes that clear, and the draft guide's own year is left out. No setting is described as updated that is kept, or the reverse.

## 5. About

| Item | Expected | Seen | Pass or fail |
|---|---|---|---|
| 5a. Origin sentence | present, no year, no figure | "The Carrying Capacity Dashboard was originally developed by Murray Lane at the Queensland University of Technology, as part of doctoral research supervised by Les Dawes and Peter Grace." | pass |
| 5b. Contact placeholder | intact | "Contact: [address to be supplied by the author]" | pass |
| 5c. No address or contact filled in | none | none; only the issue link | pass |
| 5d. Years | only as part of a citation | 2014, 2014, 2015 in How to cite | pass (decision 167, item 4) |

## 6. Regression

| Item | Expected | Seen | Pass or fail |
|---|---|---|---|
| 6a. No sideways scroll | scrollWidth = viewport on every page and state | 1280: 1280 everywhere. 390: index 390 on load, with More settings and all Explore panels open, and with the Table view of Land by use and Land for food; **407 after the All regions Table view, 422 after the Compare regions Table view** (the `table.data` in those cards is not wrapped in `.scroll-x`; widest cells "% of capacity" and "no capacity"). Methods 390 (its Data used table scrolls inside `.scroll-x`, 358 = 358), about 390 | **fail** (`S/overflow.cjs`, `S/ev/overflow-phone.png`, `S/ev/collect.json` scrollW2). V60 item 7c did not open the Table views, so whether this predates B161 is not established |
| 6b. Console errors, failed requests, CSP violations | none | none in four set-ups on index, methods, about, changes, mockup (console error and warning, pageerror, requestfailed, any response of 400 or more, `securitypolicyviolation` events) | pass |
| 6c. CSP meta in every built page | present | about, changes, index, methods, mockup: 1 each | pass |
| 6d. Headers test | passes | tests 3 to 6 ok (`S/test.log`) | pass |
| 6e. One diet then one scenario keeps the diet | Vegetarian then Long term keeps Vegetarian | pressed Long term and Vegetarian; 21,450,635 = my figure; sentence "... on the long-term settings, a frugal way of life planned for the worst year in 100, on a vegetarian diet with eggs and dairy." | pass |
| 6f. A diet after Healthier lives | replaces the diet, keeps activity 2 | Healthier lives then Vegetarian: pressed Healthier lives and Vegetarian, `o=activity:2,meategg:0.025`, 89,797,718 = my figure | pass |
| 6g. Reset clears both rows | Today and Default diet | after each sequence: pressed Today and Default diet, `#r=2025-fixed&z=1&p=short`, 41,503,537 | pass |
| 6h. Planted "corrections record" fails the build check | check fails | `node web/scripts/published-data.mjs --check <copy>/data`: clean copy exit 0; "See the corrections record." in index.html title exit 1; the same in `help-*.js` exit 1 | pass (`S/ev/plant-*.log`) |
| 6i. Extra release folder fails the build check | check fails | `data/2011/` added: exit 1, "release folder 2011 is published, but the interface reaches only 2025-fixed"; `data/since_2011.json` added: exit 1 | pass |

Gap in the build check (not asked for, reported for the record): the wording pattern covers errors, errata, corrections and "fixed" only. A planted "Since 2011 the figure rose." in index.html passes the check (exit 0, `S/ev/plant-since2011-text.log`), and "mirror" or "published version" would pass too. Decision 167's "no 2011" rests on the tests and on checks like this one, not on the build.

## One wrong-value example

`S/p7` is a copy of the build with Australia's short-term meat and eggs default changed from 0.12 to 0.13 in `data/2025-fixed/regions.json`, served on port 8762. The page shows 40,254,231 against my 41,503,537, so the comparison reports a fail (`S/ev/wrong_value.json`). The same comparison on the real build matches in all four set-ups.

## False claims in the builder's report

(Written after sections 1 to 6.)

| Builder's claim | What I found | Verdict |
|---|---|---|
| "no sideways scroll on index, Methods or About" (Checks) | True with the charts shown. At 390 px, choosing Table in All regions (407 px) or in Compare regions (422 px) makes the page scroll sideways (6a). The builder's run did not choose the Table views | **false as a general claim** |
| "The id `2025-fixed` is never shown as text; the label reads '2025 data'" (section 8) | The label reads "2025 data", but the id is printed as text in the CSV's `# Scenario link:` line and shows in the address bar. The same report says so elsewhere (section 7, "appears only inside the scenario link"; section 8, "stays in the address hash") | **false as worded**; the report contradicts itself |
| 74 of 74 tests; counts per file (headers 4, published 7, site 11, state 7, since2011 9, baseline 2, releases 27, scenarios 7) | 74 of 74 pass; `test(` calls per file match | true |
| Old link table (8 links: 6,171,531; 92,564; 1,423,481; 269,806; 152,207; 183,501; 225,600; 297,959) and 522,279 for zone 29 on hashchange | my Node figures (`S/compute3.mjs`) give the same nine numbers and the same places | true |
| `dist/data` holds `2025-fixed/` and `releases.json` only; 404 for 2011, 2011-fixed-3, 2025-mirror, since_2011.json | same (2a, 2b) | true |
| Wording check: 0 hits on `dist`; 78 library strings in the worker bundle, reported not failed | `checkWording(S/dist)`: hits 0, library 78 | true |
| `model.json` has "Muth 2011" and "Byron2011" cell notes and no error or correction wording | same | true |
| Regions sum to the national population within 1 person (27,608,201 against 27,608,200) | 53 regions sum to 27,608,201; Australia 27,608,200 | true |
| Removed files (`web/changes.html`, `src/entry-changes.js`, `src/since2011.js`, `src/ui/statusmap.js`) | none of the four exists | true |
| Data used table: 14 rows, fits at 390 px in a scroll box | 14 rows; box 358 = 358 at 390 | true |
| About: origin sentence with no year or figure, placeholder kept, heading "Questions" | same (5a to 5c) | true |
| Help text sources (source table) | every row agrees with the files (section 4); the loose wording in note (a) is in the help text the builder wrote, but the table's claims about the files are correct | true |
| Nothing under `releases/`, `results/`, `analysis/` or `papers/` edited apart from the rebuilt `results/since_2011.csv` | not checkable without git | not checked |

## Summary of fails and flags

* **Fail, 6a:** sideways scroll at 390 px after the Table view of All regions or of Compare regions. Wrapping those two tables (as Methods does with `.scroll-x`), or letting long names and "no capacity" wrap, would clear it.
* **Flag for Murray, 1c:** the id `2025-fixed` (with the word "fixed") is in the address bar, copied links and the CSV's scenario link line. Decision 168 does not name the id, and the builder treated it as allowed; Murray to say whether it stays.
* **Notes (no change needed for decisions 167 and 168):** wording of the FAO references in the meat and eggs help and the Methods diet row (section 4, note a); `changes.html#...` lands on Australia, not on the linked place (section 3); the build's wording check does not catch "2011", "since 2011", "mirror" or "published version" (section 6); the map file's note mentions "2011 NRM lines" but is never displayed (section 1).
