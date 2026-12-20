# B165 report: town and postcode search data

## Sources (all downloaded 2026-12-20 from abs.gov.au; licence CC BY 4.0 per the ABS copyright page)
| File | sha256 |
|---|---|
| MB_2021_AUST.xlsx | cbfe8b98ed17c3be994f5635bd5fd4cc721b6f798d14f583c41a32c6b6973884 |
| UCL_SOSR_SOS_2021_AUST.xlsx | 5679d4bf1c62386313631f2690c8f9f0e4e437bdd5a0a040e6862bd4b62a60df |
| POA_2021_AUST.xlsx | e1b82115e4cb46691924f6aa996f928d3771596e1d015acc17efdd807bb12c2e |
| Mesh Block Counts, 2021.xlsx | 1ab520c2ff0e07ca88729258c30ee9f7a7133df113a81bac94812582f3b540a3 |
URLs are in data/abs_places_2021/README.md. Population is Census 2021 persons (25,418,422 across 368,285 Mesh Blocks). UCL file allocates SA1s, so town population is the sum over SA1s.

## Counts
Towns kept 228 (UCLs of 5,000 or more, of 1,819 localities; "Remainder of State/Territory" and "Not in any" rows excluded). Postcodes 2,635 of 2,643 postal areas; the 8 left out have no population: 2898, 2899, 3062, 6182, 6798, 6799, 9494, 9797. 44 postcodes have under 80% of population in their top region.

## Towns crossing regions (share in the chosen region first)
Perth 94.2% Swan / 5.8% South West WA; Central Coast 92.5% Hunter - Central Rivers / 7.5% Hawkesbury - Nepean - Sydney; Toowoomba 82.9% Condamine / 17.1% South East Qld; Ballarat 86.1% Corangamite / 13.9% Glenelg Hopkins; Victor Harbor 87.7% Adelaide - Mount Lofty Ranges / 12.3% SA Murray Darling Basin. All others lie wholly in one region.

## Spot checks (region id, name; dominant SA2s)
| Query | Region | Largest SA2s |
|---|---|---|
| Alice Springs | 60 NT | East Side, Larapinta, Flynn (NT) |
| Newcastle | 6 Hunter - Central Rivers | Charlestown - Dudley, Glendale - Cardiff - Hillsborough, Wallsend - Elermore Vale |
| Gold Coast (Gold Coast Part) | 36 South East Qld | Nerang - Mount Nathan, Coomera, Upper Coomera - North |
| Gold Coast (Tweed Heads Part) | 12 Northern Rivers | Tweed Heads, Banora Point, Kingscliff - Fingal Head |
| Sunshine Coast | 36 South East Qld | Maroochydore - Kuluin, Buderim - North, Buderim - South |
| Broome | 52 Rangelands | Broome |
| Bathurst | 4 Central West NSW | Bathurst - West, East, South |
| Lismore | 12 Northern Rivers | Lismore, Goonellabah |
| Port Macquarie | 12 Northern Rivers | Port Macquarie - West, South, East |
| Karratha | 52 Rangelands | Karratha |
| 0870 | 60 NT | East Side, Flynn (NT), Charles |
| 2300 | 6 Hunter - Central Rivers | Newcastle - Cooks Hill, Merewether - The Junction |
| 4217 | 36 South East Qld | Surfers Paradise - South, North, Benowa |
| 6725 | 52 Rangelands | Broome, Roebuck |
| 2795 | 4 Central West NSW | Bathurst - West, East, South |
| 3000 | 23 Port Phillip and Westernport | Melbourne CBD |
| 6000 | 55 Swan | Perth (West) - Northbridge, Perth (North) - Highgate |
| 5000 | 41 Adelaide - Mount Lofty Ranges | Adelaide |
| 7000 | 59 South Tasmania | Hobart, West Hobart |
| 2600 | 10 Murrumbidgee - ACT | Deakin, Yarralumla, Barton |
| 4870 | 39 Wet Tropics | Cairns City, Redlynch |
| 2480 | 12 Northern Rivers | Lismore, Lismore Surrounds, Goonellabah |
| 3550 | 21 North Central Vic | Bendigo |
| 6430 | 52 Rangelands | Kalgoorlie, Kambalda - Coolgardie - Norseman |

Notes for review: Port Macquarie falls in "Northern Rivers" because the 2011 NRM region of that name takes in the Hastings and Macleay; Kalgoorlie falls in WA "Rangelands" (the Goldfields are in that NRM region). Both follow the map's own SA2 assignment. ABS names are kept, so combined towns read as "Newcastle - Maitland"-style names where ABS uses them, and the Gold Coast is two UCLs ("Gold Coast - Tweed Heads (Gold Coast Part)" and "(Tweed Heads Part)"), so a search by "Gold Coast" or "Tweed" finds each with its own region.

## File sizes
web/src/data/places.json 32,263 bytes (limit 120 KB). web/scripts/make-places.py about 9 KB.

## Not done
No UI work (out of scope). Postcodes were assigned from Census 2021 population, not later ERP. The licence line is taken from the ABS site-wide copyright notice, not from a licence statement inside each file.
