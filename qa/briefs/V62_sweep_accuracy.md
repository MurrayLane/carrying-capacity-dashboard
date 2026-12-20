# Review brief V62: whole-site accuracy sweep

You are an independent reviewer. Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Do NOT edit any file in the repository except `qa/reports/V62_sweep_accuracy.md`. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V62/`.

The site: the dashboard (`index.html`), Methods and About, built from `web/`. It shows the 2025 data only and must not mention 2011, errors or corrections (decisions 167 and 168 in `qa/DECISIONS.md`). A separate builder is now replacing the phrase "original model" (decision 170); ignore that phrase.

Build: `cd web && npm run build:data --offline && npm run build --offline`; copy `web/dist` to your scratch folder and serve it from there (`python3 -I -m http.server`); drive it with Playwright (`require('playwright')`, `chromium.launch()`).

Check that everything the site states is true:
1. **Every number shown** on load and in each scenario and diet (tiles, sentence, charts, Explore further panels, tooltips, region tables, CSV): spot-check at least 25 across Australia, three states and three regions against your own Node script over `web/src/model/` and `web/public/data/2025-fixed/`. Exact to the person.
2. **Every factual statement** in help boxes, Methods and About: each source, year, default value and description of what a setting does. Trace each to `releases/2025-*/release.json`, `qa/sources_register.csv`, the analysis READMEs, `SCOPE.md`, the workbook's own behaviour, or the thesis-derived help. Flag: unsupported claims, wrong values, a default stated in text that differs from the slider's default, units that are wrong, a setting described as doing something the model does not do (test it: move the setting and see the effect), descriptions of the model that are out of date for the 2025 data.
3. **Links:** list every link; check internal ones resolve in the built site; for external ones, note the URL and whether the repository records it as a source (you cannot fetch them).
4. **Labels:** slider captions, units, ranges and steps make sense for the value (e.g. a % that can exceed 100, a range that excludes the default).

Report: a findings table (where on the site; what it says; what is true; evidence; severity: wrong / misleading / unclear / fine), most severe first, with a proposed fix for each in plain words. Then a short list of what you checked and found correct.
