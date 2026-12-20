# Builder brief B166: connect the town and postcode list to the search box; replace old source links

Plain language; no em dashes; no time words. No git; no subagents. Work in `web/` and `qa/reports/B166_town_search_and_links.md` only. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B166/`. Network: only to fetch the official pages named in part 2 (government, FAO, publisher and DOI sites) to confirm a link works; never send any personal detail; never work around a bot check or a 403 (record it instead).

Read `qa/DECISIONS.md` rows 171 and 172, `qa/reports/B165_town_search_data.md`, `qa/reports/B164_sweep_fixes.md`.

## 1. Town and postcode search (decision 172 item 2)

- Load `web/src/data/places.json` in the place picker (`web/src/ui/picker.js`, `web/src/dashboard.js`). Typing a town finds its region; typing a 4-digit postcode finds its region; matching is accent-free, case-free and substring-based as now; regions, states and Australia still rank first when they match.
- Show a town result as "Town, State: opens Region" (or equivalent short plain form); choosing it opens the region. Display clean names: "Gold Coast" and "Tweed Heads" for the two Gold Coast - Tweed Heads parts, and similar for other ABS names of the form "A - B (A Part)"; keep "Newcastle - Maitland" style names only if splitting them would mislead. Report every display name you changed.
- State abbreviations work: "NSW", "Vic", "Qld", "WA", "SA", "Tas", "NT", "ACT" find the state first.
- The hint under the field says a postcode works too.
- Keep the list fast: no visible lag typing on a phone-size viewport; the dashboard's first load must not wait on places.json if it can load after the first figures.
- Tests: Alice Springs, Newcastle, Gold Coast, Sunshine Coast, Broome, Bathurst, Lismore, Port Macquarie, Karratha, postcodes 0870, 2300, 4217, 6725, 2795, 3000, and "WA", "NSW" each open the region or state in B165's spot-check table.

## 2. Old source links (V62 links table, B164 not-done list)

For every external link on the site (help text, Methods): fetch it once. If it works and is the intended source, keep it. If it is dead or redirects to a general page, find the same document on the same organisation's current site (or its DOI) and replace the link, checking the replacement opens the right document. If you cannot confirm a replacement, keep the citation text and remove the link rather than leave a dead one. Report a table: old URL; status; new URL or removed; evidence.

## Checks

`npm run build:data --offline && npm test --offline && npm run build --offline` exit 0; Australia 41,503,537 on load; Playwright at 1280 mouse and 390 touch: the test searches above work by typing and choosing; no sideways scroll; no console errors or CSP violations; build size of places.json under 120 KB. Report: changes, display names changed, link table, files changed, test counts.
