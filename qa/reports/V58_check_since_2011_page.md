# V58 report: blind check of the "Since 2011" page and the default release (B155)

Route followed: brief B155 read first; figures derived from the four source files before any builder file was opened; then `npm run build:data --offline`, `npm test --offline`, `npm run build --offline`; `web/dist` copied to a scratch folder and served with `python3 -m http.server` style servers (one plain, one that also sends the headers of `_headers`); pages loaded with Playwright Chromium at 1280 wide (and 375 wide); builder report read last.

Verdict: the numbers on the page and in the data file are right. One fail on wording that carries a count: the page says one short-term flip is a land-definition case, the source and Paper A say three (and two in the long term, which the page does not mention). One layout fault on the dashboard (the population box cuts off its number). Everything else passes.

## Tolerance

Exact for counts, statuses, flips and verdicts. Capacities and populations to the person (checked in `since_2011.json` and `results/since_2011.csv`; the page shows millions for Australia and no per-region populations or capacities). Ratios and percentages to the digits the page prints.

## Wrong-value example

Example, deliberate: for Wet Tropics, short term, 2025 capacity over population, I computed a wrong value with the 2011 population (315,100 / 246,885 = 1.28) and compared it with the page's 1.11: fail, as it should. The right derivation (315,100 / 285,138 = 1.11) passes.

## My figures (derived before opening the builder's files)

National (zone 1, `results/2011-fixed-3.csv`, `results/2025-fixed.csv`):

| | Short 2011 | Short 2025 | Long 2011 | Long 2025 |
|---|---|---|---|---|
| Population | 22,326,388 | 27,608,200 | 22,326,388 | 27,608,200 |
| Capacity | 33,307,814 | 41,503,537 | 15,350,146 | 15,623,209 |
| Capacity over population | 1.4919 | 1.5033 | 0.6875 | 0.5659 |
| Status | under | under | over | over |
| Regions over capacity (of 53; 52 regions plus NT) | 22 | 16 | 35 | 32 |

States over capacity: short 3 (VIC, TAS, NT) both years; long 7 both years. All 106 region rows of `regional_flips-3_wide.csv` agree with the two results files on population, capacity and status.

Flips (`regional_flips-3_wide.csv`): short term 8: Wet Tropics, Mackay Whitsunday, Rangelands, North Tasmania (over to under, no flag, not robust); Corangamite (under to over, no flag, not robust); Desert Channels (land definition and older boundary, not robust); Southern Gulf (land definition, not robust); SA Arid Lands (land definition, robust). None robust and free of a flag on 19 choices; 3 carry a flag; 7 not robust. On 13 choices (`regional_flips-3.csv`) Mackay Whitsunday and North Tasmania were clean. Long term 3, all over to under: South West Qld (robust, no flag), Desert Channels and SA Arid Lands (land definition, not robust).

Eight-layer averages (millions; short / long): land and livestock 2.457 / -0.599; crop yields 0.162 / 0.236; consumption 4.150 / 0; red meat mix 1.428 / 0.356; organic, resilience, fuel, infrastructure 0 / 0.280; total 8.196 / 0.273.

Six regions picked in advance (2011 then 2025; capacity over population; status):

| Region | Preset | Population | Capacity | Ratio | Status | Flip |
|---|---|---|---|---|---|---|
| Wet Tropics | short | 246,885 / 285,138 | 189,537 / 315,100 | 0.77 / 1.11 | over / under | over to under, not robust |
| Wet Tropics | long | same | 77,587 / 94,635 | 0.31 / 0.33 | over / over | none |
| South West Qld | short | 8,444 / 7,109 | 39,866 / 109,012 | 4.72 / 15.33 | under / under | none |
| South West Qld | long | same | 6,848 / 23,533 | 0.81 / 3.31 | over / under | over to under, holds |
| Corangamite | short | 371,119 / 496,373 | 522,652 / 492,833 | 1.41 / 0.99 | under / over | under to over, not robust |
| Corangamite | long | same | 39,590 / 53,887 | 0.11 / 0.11 | over / over | none |
| Swan | short | 1,716,318 / 2,269,447 | 170,101 / 6,495 | 0.099 / 0.003 | over / over | none (land definition and boundary flags) |
| Swan | long | same | 85,249 / 2,371 | 0.050 / 0.001 | over / over | none |
| Kangaroo Island | short | 4,522 / 5,212 | 65,565 / 30,184 | 14.50 / 5.79 | under / under | none |
| Kangaroo Island | long | same | 9,275 / 5,222 | 2.05 / 1.00 | under / under | none |
| Alinytjara Wilurara | short | 2,446 / 2,485 | 377 / 0 | 0.15 / 0 | over / over | none (flags) |
| Alinytjara Wilurara | long | same | 171 / 0 | 0.070 / 0 | over / over | none |

## Comparison table

| Item | Page | Mine | Result |
|---|---|---|---|
| Population, millions (4 cells) | 22.3, 27.6, 22.3, 27.6 | 22.33, 27.61 | pass |
| Capacity, millions | 33.3, 41.5, 15.4, 15.6 | 33.31, 41.50, 15.35, 15.62 | pass |
| Capacity over population | 1.49, 1.50, 0.69, 0.57 | 1.4919, 1.5033, 0.6875, 0.5659 | pass |
| Australia status | under, under, over, over | same | pass |
| Regions over capacity | 22, 16, 35, 32 | 22, 16, 35, 32 | pass |
| Short flips: count and direction | 8 (7 over to under, 1 under to over) | same | pass |
| Short: clean and robust on 19 | none | none | pass |
| Short: not robust | 7 | 7 | pass |
| Short: land-definition cases | "1 is a land-definition case (SA Arid Lands)" | 3 carry the land-definition flag (Desert Channels, Southern Gulf, SA Arid Lands); Paper A section 3: "Three are land-definition artefacts" | **fail** |
| Short: clean on 13 | 2, Mackay Whitsunday and North Tasmania | same | pass |
| Long flips | 3, all over to under; 1 holds (South West Qld); 2 do not keep 2025 status | same | pass |
| Long: flagged | not stated | 2 (Desert Channels, SA Arid Lands); Paper A section 7 states it | **fail** (omitted) |
| Eight verdict words in the region table | Wet Tropics, Mackay, Rangelands, North Tas, Corangamite, Desert Channels, Southern Gulf: does not hold; SA Arid Lands: flagged | same under the rule "not robust beats flag" | pass on the rule; but the flags of Desert Channels and Southern Gulf (short) and Desert Channels and SA Arid Lands (long) are invisible on the page |
| Long verdicts | South West Qld holds; Desert Channels, SA Arid Lands do not hold | same | pass |
| What changed, short | +2.5, +0.2, +4.1, +1.4, 0.0; total +8.2 | 2.457, 0.162, 4.150, 1.428, 0; 8.196 | pass |
| What changed, long | -0.6, +0.2, 0.0, +0.4, +0.3; total +0.3 | -0.599, 0.236, 0, 0.356, 0.280; 0.273 | pass |
| Six regions: ratios, statuses, verdicts (page) | as listed on the page | as in my table | pass, all 24 ratio cells, 12 status cells, 3 verdicts |
| Six regions: change in capacity (page) | Wet Tropics +66.2% / +22%; SWQ +173.4% / +243.6%; Corangamite -5.7% / +36.1%; Swan -96.2% / -97.2%; KI -54% / -43.7%; AW -100% / -100% | same from my capacities | pass |
| Six regions: population and capacity | not on the page; json and csv hold them | to the person | pass (json/csv); all 60 zones x 2 presets x 2 years agree with the results files to the person |
| Sort control | name, ratio in 2025, change; term short or long; both orders; 53 rows kept | checked order of every sort | pass |
| Corrections record link | `https://github.com/MurrayLane/carrying-capacity-dashboard/blob/main/ERRATA.md`, text "the corrections record" | repo URL equals `CITATION.cff` repository-code; `ERRATA.md` exists at root (not fetched: no network) | pass |
| index.html default | opens on 2025-fixed, `#r=2025-fixed&z=1&p=short`; Australia 41,503,537 | 41,503,537 | pass |
| 2011 published method in one click | link `index.html#r=2011-corrected` works and selects "2011 data, corrected defaults" | | pass (see note) |
| Baseline, Australia, release 2011 (live dashboard) | short 40,450,144, 55.2%, excess 23.3%; long 9,430,960, 236.7%, excess 36.4% | `baseline_2011.csv`: 40,450,143.64, 55.2, 23.25; 9,430,960.22, 236.7, 36.4 | pass |
| Baseline on the linked 2011-corrected | short 40,450,144 (equal); long 9,431,487 | baseline 9,430,960; `baseline/release_2011-corrected.csv` 9,431,486.59 | note: the 527-person gap is the documented textiles patch, not a fault of B155 |
| Baseline test names its release | `baseline.test.js` reads `public/data/2011/` | | pass |
| about.html contact | "Contact: [address to be supplied by the author]" | placeholder, no address | pass |
| Em dashes in `web/src`, `web/*.html`, `since_2011.json` | none | | pass |
| Release codes in prose | none on the page above the version list; none in json prose strings | | pass |
| `_headers` in dist | `X-Frame-Options: DENY`; CSP with `frame-ancestors 'none'` | | pass |
| Console errors | none on changes, index, about, methods, with and without the `_headers` policy sent | | pass |

Note on the one-click link: the link text says "the 2011 published version" and the page calls it "the method as published in 2011", but it opens "2011 data, corrected defaults" (long-term textiles 11.5 kg, not the published 12.5). Builder brief B155 named this target, so it is to spec; the label and the long-term figure differ from the live 2011 model by 527 people nationally. A decision for the author, not a fail.

## Tests and build

- `npm run build:data --offline`: pass ("since_2011: 60 zones, 53 regions; short flips 8, long flips 3").
- `npm test --offline`: 48 tests, 48 pass, 0 fail (the builder report says 45; the extra 3 are not from B155, likely B156).
- `npm run build --offline`: pass; `dist/_headers` present.

## Layout faults seen (1280 wide)

1. index.html: the "Current population" input is too narrow; "27,608,200" is cut off ("27,608,20" and part of the last digit).
2. index.html: the Version select truncates its label ("Corrected method: 2025 data"); the help marks of "Non-agricultural" and "Nature reserve" wrap onto a second line.
3. changes.html: the "Short term" and "Long term" group headings sit left-aligned over the first column of their group rather than centred over it; status cells wrap to two lines ("Over capacity in / both"). Cosmetic.
4. changes.html: change percentages drop a trailing zero, so precision varies ("+17%", "+829%", "+1,222%" next to "+1,856.4%"). Cosmetic.
5. No horizontal page scroll at 1280 or 375 wide.

## Anything that changes a number

No page number is wrong against the files. The fail is a count in wording: the short-term sentence should say 3 land-definition cases (Desert Channels, Southern Gulf, SA Arid Lands), not 1, and the long-term sentence should say 2 of the 3 carry the land-definition flag. The json already holds `carry_a_flag` 3 and 2. Also seen: `results/releases.json` still says default `2011-corrected` (the builder notes this; `npm run results` would rewrite it).

## Register rows touched

None.
