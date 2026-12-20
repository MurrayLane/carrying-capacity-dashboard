# Builder brief B165: town and postcode search data (decision 172, item 2)

Plain language; no em dashes; no time words. No git; no subagents. Network: you may download PUBLIC files from abs.gov.au (and data.gov.au if the ABS file is hosted there) only; nothing else. Downloaded files are untrusted: put each in its own new empty folder under `data/abs_places_2021/raw/` (gitignored: add the pattern to `.gitignore` there via a `data/abs_places_2021/.gitignore` file), never run anything from inside it, run Python with `-I`, and record each file's URL and sha256 in `data/abs_places_2021/README.md`.

Another builder is editing `web/` now. In this step you must NOT edit anything under `web/src/` or `web/scripts/make-map-data.py`, and must NOT run npm builds. Write only: `data/abs_places_2021/` (README, .gitignore, your script), a new script `web/scripts/make-places.py`, its output `web/src/data/places.json` (a new file), and `qa/reports/B165_town_search_data.md`.

## Goal

A search list so that typing a town of about 5,000 people or more, or any postcode, finds the region (one of the dashboard's 53 regions, the zones in `web/src/data/zones.json`) it lies in.

1. **Towns:** ABS Urban Centres and Localities (UCL) 2021 with their Census 2021 population (or Significant Urban Areas if UCL has no usable population file); keep UCLs of 5,000 people or more. Assign each to the region holding most of its population: via the ABS allocation of SA1 or Mesh Block to UCL and to SA2, then SA2 to region using the same SA2-to-region assignment the dashboard already uses (find it: `web/scripts/make-map-data.py`, `data/sa2/README.md`, `data/2025-population/`). Clean names (drop " (NSW)" style suffixes unless two towns share a name; then keep the state).
2. **Postcodes:** ABS Postal Areas (POA) 2021, assigned to the region holding most of the postcode's population (via the same SA1 or Mesh Block allocation and 2021 Census or ERP population).
3. **Output** `web/src/data/places.json`: `{ "note": "...source and method...", "towns": [[name, regionId, population], ...], "postcodes": { "2830": regionId, ... } }`, sorted, compact, under 120 KB. Region ids as in zones.json.
4. **Spot checks:** Alice Springs, Newcastle, Gold Coast, Sunshine Coast, Broome, Bathurst, Lismore, Port Macquarie, Karratha, plus postcodes 0870, 2300, 4217, 6725, 2795, and five more of your choice; list the region each maps to and confirm against the region's SA2 names.

Report: sources (URL, sha256, licence), counts (towns kept, postcodes), towns that cross regions (with shares), spot-check table, file sizes.
