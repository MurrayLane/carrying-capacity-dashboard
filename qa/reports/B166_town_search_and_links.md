# B166 report: town and postcode search wired in; old source links replaced

Builder report for brief `qa/briefs/B166_wire_town_search_and_links.md` (decision 172 item 2; V62 links table; B164 not-done list). Work was in `web/` and this report only. No model change. The About page and its menu link were not touched.

## Result in short

- **Search:** typing a town (228 towns of about 5,000 people or more) or a 4-digit postcode (2,635) finds the region it lies in; choosing it opens that region. Australia, the states and the regions still come first when they match; the state abbreviations NSW, Vic, Qld, SA, WA, Tas, NT and ACT find their state first.
- **Links:** 22 external addresses checked (20 fetched in one pass, then the 2 GitHub ones the pages build from the repository address): 13 kept, 5 replaced, 4 removed (6 links: the NHMRC address in 3 places and 3 ABARES addresses) with their citation text kept. 4 could not be fetched from here (listed below).
- **Checks:** `npm run build:data --offline && npm test --offline && npm run build --offline` exit 0. Tests: 97, 97 pass, 0 fail (9 new). Australia on load 41,503,537. Playwright at 1280 mouse and 390 touch, light and dark: all 24 typed searches open the right place; no sideways scroll; no console errors, page errors or CSP violations. Built `places-*.json` 33,481 bytes (limit 120 KB).

## 1. Town and postcode search

### What changed

- `web/src/ui/search.js` (new): the search itself, with no page code so the tests run it. Matching is free of accents and case, as before, and now also of punctuation ("Hunter Central" finds "Hunter - Central Rivers"); it still finds the query anywhere in a name. Order:
  1. Australia, the states and the regions that match. A state's abbreviation ranks that state first and its regions next; then a name that starts with the query; then a word of the name, or one of the region's two main towns, that does; then any other match (as before).
  2. A postcode, when the query is 4 digits: "Postcode 2300: opens Hunter - Central Rivers". A Northern Territory postcode typed as 3 digits (870) is read as 0870. Fewer digits: "Type all 4 digits of the postcode."; a 4-digit code not in the list: "Postcode 9999 is not in the list. Try the town's name."
  3. Towns: "Alice Springs, NT: opens Northern Territory". Name starts with the query first, then a word of it, then any other match, larger towns first, at most 10 (typing more narrows them). A town already shown as one of its region's main towns is not listed again (typing "Perth" gives Swan, which already shows Perth). A query of two or more words may end with the state ("Maryborough Vic"); a state abbreviation alone lists the state and its regions, not every town in the state.
- `web/src/ui/picker.js`: uses `search.js`; town and postcode options show "Name, State" and ": opens Region"; choosing one opens the region and the field then shows the region's name. New `setPlaces()`; the field asks for the list on first focus (`onNeedPlaces`). Hint: "Type to search: a region, a state, a town or a postcode." Placeholder (shown when the field is cleared): "Region, state, town or postcode". While the list is still loading, a query with no other match says "Loading towns and postcodes."
- `web/src/dashboard.js`: `STATE_ABBR` (NSW and ACT for New South Wales and ACT; Vic; Qld; SA; WA; Tas; NT) on the state items. `places.json` is imported as a URL (`?url`), not bundled into the first script, and fetched once: right after the first answer is written, or on first focus of the field if that comes sooner. The first figures never wait on it.
- `web/src/site.css`: the hint under the field now shows on phones too (it was hidden at 760 px and below, so a phone user would not learn that a postcode works); it fits on one line at 390. Town and postcode "opens" text in the muted ink, as region towns.
- `web/scripts/make-places.py`: each town now carries its state (ABS STATE_NAME_2021), so the " (Qld)" tags are dropped; a town split by a state border, "A - B (A Part)", takes the part's own name; the script fails if two towns would share a name and state, and prints every renamed town. Rerun from the four local ABS files of B165 (no network): every town's region and population and all 2,635 postcodes are unchanged; only names and the added state differ. Format: `[name, region id, population, state]`.
- `web/scripts/published-data.mjs`: the build's wording check read the postcode "2011" (Potts Point, Sydney) in `places.json` as the year. It now reads only the note and the town names of that file; postcodes are numbers a visitor types. A test checks that a "2011" in the note or a town name is still caught.

### Display names changed (ABS name to name shown)

| ABS name | Shown as |
|---|---|
| Gold Coast - Tweed Heads (Gold Coast Part) | Gold Coast, Qld |
| Gold Coast - Tweed Heads (Tweed Heads Part) | Tweed Heads, NSW |
| Albury - Wodonga (Albury Part) | Albury, NSW |
| Albury - Wodonga (Wodonga Part) | Wodonga, Vic |
| Canberra - Queanbeyan (Canberra Part) | Canberra, ACT |
| Canberra - Queanbeyan (Queanbeyan Part) | Queanbeyan, NSW |
| Echuca - Moama (Echuca Part) | Echuca, Vic |
| Echuca - Moama (Moama Part) | Moama, NSW |
| Mildura - Buronga (Mildura Part) | Mildura, Vic |
| Yarrawonga - Mulwala (Yarrawonga Part) | Yarrawonga, Vic |
| Corowa - Wahgunyah (Corowa Part) | Corowa, NSW |
| Maryborough (Qld) | Maryborough, Qld |
| Maryborough (Vic.) | Maryborough, Vic |

(Gawler, Gladstone, Lismore, Maitland, Mount Barker, Perth and Portland already had their ABS state tag dropped in B165; they now show their state like every town.)

**Kept whole:** the 27 twin-town names without a "Part", such as "Kalgoorlie - Boulder", "Forster - Tuncurry", "Shepparton - Mooroopna", "Dodges Ferry - Lewisham", "Crafers - Bridgewater", "Portarlington - St Leonards". ABS counts each as one town, and typing either half finds it already. Splitting them would mislead: halves such as "St Leonards", "Lewisham", "Bridgewater" and "Somerset" would read as better-known places in other states and regions (St Leonards and Lewisham in Sydney, Bridgewater near Hobart). There is no "Newcastle - Maitland" in the data: ABS lists Newcastle and Maitland as separate towns. The note in `places.json` that cited it was corrected.

### Searches tested (Playwright, typed and chosen, 1280 mouse and 390 touch, light and dark)

| Typed | First option | Opens |
|---|---|---|
| Alice Springs | Alice Springs, NT: opens Northern Territory | Northern Territory |
| Newcastle | Newcastle, NSW: opens Hunter - Central Rivers | Hunter - Central Rivers |
| Gold Coast | Gold Coast, Qld: opens South East Qld | South East Qld |
| Tweed Heads | Tweed Heads, NSW: opens Northern Rivers | Northern Rivers |
| Sunshine Coast | Sunshine Coast, Qld: opens South East Qld | South East Qld |
| Broome | Broome, WA: opens Rangelands | Rangelands |
| Bathurst | Bathurst, NSW: opens Central West NSW | Central West NSW |
| Lismore | Lismore, NSW: opens Northern Rivers | Northern Rivers |
| Port Macquarie | Port Macquarie, NSW: opens Northern Rivers | Northern Rivers |
| Karratha | Karratha, WA: opens Rangelands | Rangelands |
| 0870 | Postcode 0870: opens Northern Territory | Northern Territory |
| 2300 | Postcode 2300: opens Hunter - Central Rivers | Hunter - Central Rivers |
| 4217 | Postcode 4217: opens South East Qld | South East Qld |
| 6725 | Postcode 6725: opens Rangelands | Rangelands |
| 2795 | Postcode 2795: opens Central West NSW | Central West NSW |
| 3000 | Postcode 3000: opens Port Phillip and Westernport | Port Phillip and Westernport |
| WA | Western Australia | Western Australia |
| NSW | New South Wales and ACT | New South Wales and ACT |
| Vic, Qld, SA, Tas, NT, ACT | Victoria; Queensland; South Australia; Tasmania; Northern Territory (Darwin, Katherine); New South Wales and ACT | the same |

Each matches B165's spot-check table. For each, the field, the page title and the answer heading ("Can Hunter - Central Rivers support its people?") show the place. Also checked: "Maryborough" lists both (Qld: Burnett Mary; Vic: North Central Vic), and ArrowDown then Enter opens North Central Vic; "9999" gives the not-in-the-list line; "Salamander Bay" (the longest kind of row) wraps inside the list with no sideways scroll. The node tests (`test/search.test.js`) run the same table plus the other B165 postcodes (6000, 5000, 7000, 2600, 4870, 2480, 3550, 6430), lower case and part names, and the order rules.

### Speed and first load

- Typing: the list update for each keystroke of five words (50 updates), timed in the page: 1280, median 0.5 ms, longest 5 ms; 390 with the CPU slowed 4 times, median 2.1 to 2.4 ms, longest 17 ms (about one frame). No visible lag.
- First load: in every run the places request started in the same task that wrote the answer (for example answer shown at 529 ms, places request at 529 ms), after the regions and model data. Transfer about 10 KB compressed; file 33,481 bytes.

### Other browser checks

Australia on load: tile title "Carrying capacity: 41,503,537 people" in all four runs. No sideways scroll on load, with the list open, or after any choice (scrollWidth equals clientWidth: 1280 and 390). No console errors, warnings or page errors (CSP violations would show there). Methods at 1280 and 390: no console errors, no sideways scroll; the help links render as in the table below.

## 2. Old source links

Fetched once each with curl through the session proxy (default client name; nothing personal sent), on 2026-12-20. Where a site closed the connection or showed a bot check, that was recorded and not worked around. "Kept" means the address works and is the intended source.

| Old URL | Status | New URL or removed | Evidence |
|---|---|---|---|
| http://www.nhmrc.gov.au/guidelines/public-consultations/archived-public-consultations/draft-new-food-guidance-system-austral (3 places: food amount, meat and eggs, activity level) | Truncated address ("austral"). http timed out; https gave an empty reply (the site's server, Akamai, closed the connection, which looks like a bot check; not worked around) | **Removed**; citation text kept ("National Health and Medical Research Council (NHMRC)") | A candidate on NHMRC's current site (eatforhealth.gov.au food modelling paper) failed the same way, so no replacement could be confirmed |
| http://www.ers.usda.gov/Publications/TB1927/TB1927.pdf | 404 (Page not found, Economic Research Service) | https://www.ers.usda.gov/publications/47574 | 200; title "Consumer-Level Food Loss Estimates and Their Use in the ERS Loss-Adjusted Food Availability Data", tagged TB-1927, with the report PDF; found from the link on ERS's own documentation page |
| http://www.ers.usda.gov/Data/FoodConsumption/FoodGuideDoc.htm | 404 | https://www.ers.usda.gov/data-products/food-availability-per-capita-data-system/loss-adjusted-food-availability-documentation | 200; the page documents the "Loss-Adjusted Food Availability Data Series (formerly called the Food Guide Pyramid Servings data)" |
| http://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/4623.02000-01%20to%202003-04?OpenDocument | Works: redirects to the same page over https | https://www.abs.gov.au/AUSSTATS/abs@.nsf/DetailsPage/4623.02000-01%20to%202003-04?OpenDocument | 200; title "4623.0 - Characteristics of Australia's Irrigated Farms, 2000-01 to 2003-04" (the 55% uplift source) |
| http://www.publish.csiro.au/paper/AR03039 (Kitchen et al.) | Redirects to publishing.csiro.au, 404 | https://doi.org/10.1071/AR03039 | DOI resolves (302 to the publisher, CSIRO Publishing on connectsci.au, which shows a bot check, 403, not worked around); DOI metadata: "Comparing wheat grown in South Australian organic and conventional farming systems. 1. Growth and grain yield", Australian Journal of Agricultural Research, Kitchen, McDonald, Shepherd, Lorimer, Graham, 2003 |
| http://www.nrm.gov.au/about/nrm/regions/index.html | Redirects to a page on the same subject, not a general page | http://www.nrm.gov.au/regional/regional-nrm-organisations | 200; "Regional NRM organisations", which says regional NRM organisations "operate in 56 management units across Australia" and lists each NRM region. The site has no working https (its certificate does not match the name), so the address stays http |
| http://adl.brs.gov.au/data/warehouse/pe_aera_d9aae_002/aeraCh_12.pdf (fuel, earlier estimate) | Dead: the host name no longer resolves | **Removed**; text now "ABARES, Australian Energy Resource Assessment, chapter 12" (document named from the old address) | Candidate pages on agriculture.gov.au closed the connection (as NHMRC); a Geoscience Australia catalogue record could not be matched to this document. No replacement confirmed |
| http://adl.brs.gov.au/data/warehouse/pe_abares99010541/AFWPS10.2_SeptDec2010_REPORT.pdf (timber, earlier estimate) | Dead: host does not resolve | **Removed**; text now "ABARES, Australian forest and wood products statistics, September and December quarters 2010" | as above |
| http://adl.brs.gov.au/landuse/docs/2005-06_nlum_summary_statistics.pdf (infrastructure) | Dead: host does not resolve | **Removed**; text kept ("ABARES, national land use summary, 2005-06") | as above |
| https://doi.org/10.1002/jsfa.1634 (Ryan et al.) | DOI resolves to the Wiley article page, which answers 403 (bot check; not worked around) | Kept | DOI metadata: "Grain mineral concentrations and yield of wheat grown under organic and conventional management", Journal of the Science of Food and Agriculture, Ryan, Derrick, Dann, 2004 |
| https://www.abs.gov.au/statistics/industry/agriculture | 200, the ABS Agriculture topic page | Kept | It is the page the several ABS Australian Agriculture workbooks are published from (sources register D29, D30); used for yields from several releases, so a topic page is the intended target |
| https://www.abs.gov.au/statistics/industry/agriculture/agricultural-commodities-australia/2020-21 | 200 | Kept | "Agricultural Commodities, Australia, 2020-21 financial year" |
| https://www.fao.org/faostat/en/#data/FBS | 200 (FAOSTAT; the part after # is read by the page itself) | Kept | FAOSTAT Food Balances domain |
| https://www.fao.org/faostat/en/#data/FO | 200 | Kept | FAOSTAT Forestry production and trade domain |
| https://data.gov.au/data/dataset/d889484e-fb65-4190-a2e3-1739517cbf9b | 200 after a redirect to the dataset's named address | Kept | "Australian Petroleum Statistics - Dataset - Data.gov.au"; the id address is the dataset's permanent link |
| https://www.energy.gov.au/sites/default/files/2025-08/australian_energy_statistics_2025_table_f.xlsx | Not checked: the server closed the connection (HTTP/2 stream error, then an empty reply), as NHMRC; not worked around | Kept | A current (2025) file, recorded in the sources register (A18) as downloaded from this address |
| https://secure.icac.org/pubdetail.php?id=PUB00000502 (textiles) | Not checked: the host's address resolves, but the connection was closed or timed out over both https and http from here | Kept, **for a decision** | Old address pattern of ICAC's former site; it may be dead, but that could not be shown, and no replacement was confirmed |
| https://eprints.qut.edu.au/67485/ (thesis: Methods, footer, About) | Not checked: the connection closed from here | Kept | QUT ePrints is a permanent repository record; the same link is on the About page, which was not to be touched |
| https://github.com/MurrayLane/carrying-capacity-dashboard | 200 | Kept | |
| https://github.com/MurrayLane/carrying-capacity-dashboard/blob/main/qa/sources_register.csv | 200 | Kept | |
| https://github.com/MurrayLane/carrying-capacity-dashboard/issues (About) | 200 | Kept | |
| https://github.com/MurrayLane/carrying-capacity-dashboard/tree/main/analysis (Methods) | 200 | Kept | |

`test/links.test.js` checks that no help link points at the dead addresses, that the replacements are in place, that the removed links' citation text stays, and that every help link but the NRM one is https.

## Not done, or for a decision

- **ICAC link** (textiles help): could not be checked from here; kept. If the coordinator can open it and it is dead, remove the link and keep the text "FAO and International Cotton Advisory Committee (ICAC)".
- **energy.gov.au Table F** and **QUT ePrints**: could not be fetched from here (connection closed); kept as recent or permanent addresses.
- **NHMRC**: the old link was removed; a current NHMRC address for the draft revision of the Australian Guide to Healthy Eating could not be confirmed (the NHMRC and Eat for Health sites closed the connection). The citation text stays.
- **ABARES**: the three removed links have no confirmed replacement; the agriculture.gov.au library closed the connection from here.

## Changed files (relative to the repository)

Changed:
- `web/src/ui/picker.js`
- `web/src/dashboard.js`
- `web/src/site.css`
- `web/src/data/places.json` (regenerated)
- `web/src/data/help.json`
- `web/scripts/make-places.py`
- `web/scripts/published-data.mjs`

Added:
- `web/src/ui/search.js`
- `web/test/search.test.js`
- `web/test/links.test.js`
- `qa/reports/B166_town_search_and_links.md`

Generated output rebuilt by the checks: `web/public/data/` (build:data) and `web/dist/` (build). Scratch files (fetch bodies, Playwright script, screenshots) are in the session scratchpad, not the repository.

## Tests

`npm test --offline`: 97 tests, 97 pass, 0 fail. By file: baseline 2, headers 4, links 2 (new), published 7, releases 27, scenarios 7, search 7 (new), since2011 9, site 11, state 9, sweep 12.
