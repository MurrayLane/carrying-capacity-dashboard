# Checker brief V61: blind check that the site shows 2025 only (B161, decisions 167 and 168)

You are a blind checker. Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Write only `qa/reports/V61_check_site_2025_only.md`. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V61/`.

Specification: `qa/DECISIONS.md` rows 166 to 168. Do NOT read `qa/reports/B161_site_2025_only.md` until your own checks are written down; then read it last and note any false claim.

Run `cd web && npm run build:data --offline && npm test --offline && npm run build --offline`. Serve a scratch copy of `web/dist`; drive it with Playwright at 1280×800 mouse and 390×844 touch, light and dark.

1. **No 2011, no errors.** Collect ALL visible text of every page (index, methods, about), every help dialog and details element opened, every tooltip (hover/tap each chip and info control), every chart caption, the page titles, and the downloaded CSV. Report every occurrence of: 2011; "since"; thesis figures; error; errata; correct (any form); fixed; mirror; published version. Also grep the built `dist` (excluding `dist/data/*/model.json` and the bundled formula library) for those strings and judge whether any could reach a visitor.
2. **Data.** `dist/data` holds only 2025-fixed and shared files; requests for 2011, 2011-fixed-3, 2025-mirror, since_2011.json return 404. Australia on load equals your own figure computed with a Node script over `web/src/model/` and the 2025-fixed data (expect 41,503,537); Healthier lives equals your figure for activity 2 plus meategg 7.5%.
3. **Links.** Old link forms (#r=2011, #r=2011-fixed-3, #r=2011-thesis, #r=2025-mirror, #r=2025-improved, an unknown r, no r with settings) all open 2025-fixed with the place from the link and the figure you compute for that place and settings. `changes.html` and `mockup.html` land on the dashboard.
4. **Help text and Methods sources.** For at least eight items that state a source or year (Food, Infrastructure, Irrigation, Population, Cropping/pasture land, Nature reserve, Fuel, Climate, and the Methods Data used table rows), check the text against `releases/2025-*/release.json` descriptions, `qa/sources_register.csv` and the analysis READMEs. Report any statement the files do not support, and any setting described as updated that is in fact kept from the original model or the reverse.
5. **About.** Origin sentence present with no year or figure; contact placeholder intact; no person's address or contact filled in.
6. **Regression:** no sideways scroll; no console errors, failed requests or CSP violations; CSP meta in every built page; headers test passes; scenario and diet rows work (one diet then one scenario keeps the diet; Reset clears); the build fails if a planted "corrections record" string or extra release folder is added to a scratch copy (use the check script the build runs).

Report: tables (item; expected; seen; pass or fail) with evidence paths; one wrong-value example; test and build results; false claims in the builder's report; verdict: ready to publish or not.
