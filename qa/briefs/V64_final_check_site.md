# Checker brief V64: blind final check of the whole site before publishing (decisions 167 to 173)

You are a blind checker. Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Write only `qa/reports/V64_final_check_site.md`. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V64/`.

Specification: `qa/DECISIONS.md` rows 164 to 173, and the findings in `qa/reports/V62_sweep_accuracy.md` and `qa/reports/V63_sweep_new_user.md` (these are the faults that should now be fixed, except V63 item 10's years wording, which decision 170 set). Do NOT read the builder reports B164, B166, B167 until your own checks are written; then read them last and note any false claim.

Run `cd web && npm run build:data --offline && npm test --offline && npm run build --offline`. Serve a scratch copy of `web/dist`; Playwright at 1280×800 mouse and 390×844 touch, light and dark.

1. **Every V62 and V63 finding:** re-test each one as its reviewer described; table (id; fixed / not fixed / changed by decision; evidence).
2. **Figures:** Australia on load and every scenario and diet for Australia, two states and two regions, against your own Node script over `web/src/model/` and `web/public/data/2025-fixed/`. Exact. Headline multiple ("could support N times") consistent with capacity over population; status words agree with status at Corangamite and Western Australia.
3. **Wording rules:** collect all visible text on every page, every help dialog, every tooltip and the always-visible scenario line, the CSV. No 2011; no errors, corrections, fixed, versions, releases, "2025 data", "original model", "the data set" wording; no questions, contact, issues or mailto link; no em dashes; "support" not "feed" in the headline; one set of names (place or region, Spare land, Today and Long term).
4. **Search:** type and choose at both widths: 10 towns of your choice beyond those in B165 (from `web/src/data/places.json`), 5 postcodes, each state abbreviation; each opens the region holding the town per places.json.
5. **Links:** every internal link resolves in the built site; `about.html`, `changes.html`, `mockup.html` land on the dashboard; list external links (do not fetch).
6. **Accessibility:** skip link first; tab order sensible; focus visible; touch targets at least 44 px for the small buttons; contrast of text in both themes.
7. **Regression:** no sideways scroll on any page with every panel and table open; no console errors, failed requests (identify any 404, including favicon) or CSP violations; CSP meta in every built page; headers test passes; `dist/data` holds only 2025-fixed and shared files.

Report: tables with evidence paths; one wrong-value example; test and build results; false claims in builder reports; verdict: ready to publish or not, with any blocking item.
