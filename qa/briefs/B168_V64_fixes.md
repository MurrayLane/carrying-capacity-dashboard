# Builder brief B168: fixes from the V64 final check

Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Work in `web/` and `qa/reports/B168_V64_fixes.md` only. Read `qa/reports/V64_final_check_site.md` (evidence in the V64 scratch folder) and `qa/DECISIONS.md` rows 167 to 173.

Blocking and fault:
1. Remove the sentence asking visitors to report problems on GitHub (`web/src/entry-dashboard.js`); the failure message says only that the figures could not be loaded and to reload. Extend the no-questions test to catch "report it" / "report a problem" style wording in visitor text.
2. Fix the More settings summary count (`web/src/dashboard.js` ~line 284: `MORE.filter(([k]) => ...)` takes only the first letter); add a test that changing Organic farming and Timber is reflected in the line.

Polish (all of it):
3. A simple favicon (an SVG in the site's orange, a plain shape, no text), linked from every page, so `/favicon.ico` and the icon request do not 404 (also provide `favicon.ico` or a redirect-free equivalent the browser asks for).
4. Touch targets at 390: Table button, the per-setting Reset, chips, header links and the theme button at least 44×44 px (or 24 px with enough spacing per WCAG 2.2 target size; aim for 44 where the layout allows); report each size.
5. Model failure: when `model.json` fails, the tiles show the failure (not "Calculating") and the controls are disabled, as when `regions.json` fails.
6. Dark theme: the small Spare land percentage label at least 4.5:1.
7. Units: m² and m³ in help and Methods, as on the dashboard.
8. "The default" in the seven help entries named in V64: say "the Today default" and give the Long term default where it differs (values from the long-term defaults in the 2025-fixed data; report them).
9. Rounding in sentences: when a population and capacity are both shown rounded, round so the stated multiple is consistent with them (e.g. show 3.04 million, or round the multiple from the shown figures); check Western Australia and two other places.
10. Header subtitle and purpose line use the same word ("a place" or the dashboard's chosen term, consistently).

Checks: `npm run build:data --offline && npm test --offline && npm run build --offline` exit 0; Australia 41,503,537 on load; Playwright at 1280 mouse and 390 touch, light and dark: each item above with evidence; no favicon 404; no sideways scroll; no console errors or CSP violations. Report with changed and added files and test counts.
