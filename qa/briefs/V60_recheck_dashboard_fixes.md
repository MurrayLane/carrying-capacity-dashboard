# Checker brief V60: blind recheck of the six dashboard fixes (B160, decision 166)

You are a blind checker. Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Write only `qa/reports/V60_recheck_dashboard_fixes.md`. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V60/`.

Specification: `qa/DECISIONS.md` row 166, and the faults it answers in `qa/reports/V59_check_dashboard_full_build.md`. Do NOT read `qa/reports/B160_dashboard_fixes.md` until your own checks are written down; then read it last and note any claim you found false.

Run `cd web && npm run build:data --offline && npm test --offline && npm run build --offline`. Serve a scratch copy of `web/dist` and drive it with Playwright (`require('playwright')`, `chromium.launch()`) at 1280×800 mouse and 390×844 touch, light and dark.

1. Healthier lives: compute yourself, with your own Node script over the evaluator in `web/src/model/` and the 2025-fixed data, the Australia figure for activity 2 plus meategg 7.5% on the defaults; the page must match exactly and the Diet row must show Dietary guidelines pressed. Then choose Vegetarian: your figure for activity 2 plus meategg 2.5% must match. Reset returns the default figure (41,503,537) with Today and Default diet pressed.
2. Since 2011 map: measure the rendered fill colours of the four categories in both themes; compute relative luminance; "over in both years" and "under in both years" must differ by at least 0.2 in both themes; blue means under, red means over. Run `node /tmp/claude-0/bundled-skills/2.1.353/7531e2e901dd5cd060f8bb166981a58d/dataviz/scripts/validate_palette.js` (see its usage) on the fills against each theme's surface and report.
3. "Default diet" label and its exact tooltip text per row 166; no "Current diet" left in the UI or CSV.
4. At 390: every scenario and diet chip, Reset and the Custom tag are inside the viewport (measure boxes); in All regions and Compare regions no region name overlaps a bar (measure boxes).
5. Methods: the scale pointer names Explore further, The scale effect; the one added sentence is present, its link resolves to a file that exists in the repository at that path; compare the rest of Methods text with the committed version before B160 (`git` is not allowed, so compare against `web/dist` content you can reason about, or note that you could not) and report any other changed sentence.
6. `web/dist/data/` holds only 2011-fixed-3, 2025-fixed and shared files; direct requests for other releases return 404; `#r=2011`, `#r=2011-thesis`, `#r=2025-mirror`, `#r=2025-improved` and no `r` rewrite to the corrected release of the same year with the right figure; `.github/workflows/pages.yml` deploys the output of `npm run build`.
7. Regression: Today 41,503,537; `#r=2011-fixed-3` 33,307,814; no sideways scroll; no console errors, failed requests or CSP violations on all pages; headers test passes and CSP meta present in every built page; no em dashes in user-facing text.

Report: one table (item; expected; seen; pass or fail) plus evidence paths; one wrong-value example; test and build results; any false claim in the builder's report; overall verdict: ready to publish or not.
