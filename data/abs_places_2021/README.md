# ABS places 2021 (town and postcode search data)

Source files for `web/scripts/make-places.py`, which writes `web/src/data/places.json` (brief B165). The downloads sit in `raw/` (not committed; `.gitignore` here); each was fetched
on 2026-12-20 into its own folder and only read by Python run with `-I`.

| Folder | File | URL | sha256 |
|---|---|---|---|
| raw/mb | MB_2021_AUST.xlsx (Mesh Block to SA1, SA2) | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/allocation-files/MB_2021_AUST.xlsx | cbfe8b98ed17c3be994f5635bd5fd4cc721b6f798d14f583c41a32c6b6973884 |
| raw/ucl | UCL_SOSR_SOS_2021_AUST.xlsx (SA1 to Urban Centre and Locality) | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/allocation-files/UCL_SOSR_SOS_2021_AUST.xlsx | 5679d4bf1c62386313631f2690c8f9f0e4e437bdd5a0a040e6862bd4b62a60df |
| raw/poa | POA_2021_AUST.xlsx (Mesh Block to Postal Area) | https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/allocation-files/POA_2021_AUST.xlsx | e1b82115e4cb46691924f6aa996f928d3771596e1d015acc17efdd807bb12c2e |
| raw/counts | Mesh Block Counts, 2021.xlsx (Census 2021 persons per Mesh Block) | https://www.abs.gov.au/census/guide-census-data/mesh-block-counts/2021/Mesh%20Block%20Counts%2C%202021.xlsx | 1ab520c2ff0e07ca88729258c30ee9f7a7133df113a81bac94812582f3b540a3 |

Licence: ABS material is published under Creative Commons Attribution 4.0 (CC BY 4.0) unless a file says otherwise (ABS copyright page, linked from the download pages).

Run from the repository root: `python3 -I web/scripts/make-places.py`. The method is in that script's header; the SA2 to region step is the same as `web/scripts/make-map-data.py`.
