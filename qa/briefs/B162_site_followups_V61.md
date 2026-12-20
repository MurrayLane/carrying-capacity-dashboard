# Builder brief B162: follow-ups from V61

Plain language; no em dashes user-facing; no time words. No git; no subagents; no network (`--offline`). Work in `web/` and `qa/reports/B162_site_followups.md` only. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/B162/`.

Read `qa/reports/V61_check_site_2025_only.md` (the faults and evidence; its overflow script is in the V61 scratch folder `S/overflow.cjs`) and `qa/DECISIONS.md` rows 167 and 168.

1. **Phone overflow:** the Table views in All regions and Compare regions make the page scroll sideways at 390 px. Wrap them like the Methods table (`.scroll-x`) or otherwise contain them; no page may be wider than the viewport with any Explore further panel or Table view open. Add a test or Playwright check that opens every Table view at 390.
2. **No "fixed" in links (decision 168):** the site has one data set, so generated links (address bar, copy link, the CSV "Scenario link" line) leave out the `r=` part entirely. Links that carry any `r` value still open the 2025 data and the address is rewritten WITHOUT `r`. Internally the site still loads `data/2025-fixed/` (do not rename data folders or release files). Update state tests.
3. **FAO wording:** the meat and eggs help References line and the Methods diet row read as if 12%, 57.8% and the red meat mix were FAO's own figures. Reword so it is clear they are the original model's defaults moved in line with the change in the FAO food balance sheets (to 2021-23), without mentioning 2011. Source: `releases/2025-consumption/release.json`, `analysis/consumption_2025/README.md`.
4. **Wording check:** extend the build's `checkWording` to also fail on "2011", "mirror", "published version" and "fixed" in visitor-facing text, excluding model data files, the bundled formula library and the map file's internal note field (or remove that note from the published map file if nothing reads it). Show it fails on a planted "Since 2011" string.
5. `changes.html` with a hash: leave as is (it opens Australia); just note it.

Checks: `npm run build:data --offline && npm test --offline && npm run build --offline` exit 0; Playwright at 1280 mouse and 390 touch, light and dark: Australia 41,503,537; Healthier lives 46,339,667; every Explore further panel and Table view open with no sideways scroll; no `r=` or `fixed` in the address, copied link or CSV; an old `#r=2011&z=...` link opens the right place; no console errors or CSP violations. Report: each item with evidence, changed files, test counts.
