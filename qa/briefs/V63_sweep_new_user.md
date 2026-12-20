# Review brief V63: whole-site sweep as a new user (design and sense)

You are an independent reviewer acting as a first-time visitor: someone interested in how many people Australia and its regions could support, with no knowledge of the model's history, the thesis or the repository. Plain language; no em dashes; no time words. No git; no subagents; no network (`--offline`). Do NOT edit any file in the repository except `qa/reports/V63_sweep_new_user.md`. Scratch in `/tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/V63/`.

Do not read `qa/`, `HANDOFF.md`, `SCOPE.md` or the papers before you have written your first impressions; the point is a fresh read. Build: `cd web && npm run build:data --offline && npm run build --offline`; copy `web/dist` to your scratch folder, serve it from there (`python3 -I -m http.server`) and use Playwright (`require('playwright')`, `chromium.launch()`) at 1280×800 mouse and 390×844 touch, light and dark. Take screenshots (deviceScaleFactor 1) and look at them.

A separate builder is replacing the phrase "original model" (decision 170); ignore that phrase.

Tasks a new visitor would try; for each, record what you did, what you expected, what happened, and where you hesitated:
1. Find out how many people Australia could support, and what that number means.
2. Find your own region (try three towns) and whether it is over or under capacity.
3. Understand the difference between Today and Long term.
4. See what happens on a vegetarian diet, and in a drought year.
5. Change one setting by hand and find out what it does.
6. Find where the numbers come from.
7. Share or download what you are looking at.
8. Get back to the starting point.

Then judge the design against good practice for an interactive data page: first-screen clarity (what is this, what is the answer, what can I do), visual hierarchy, wording (jargon, undefined terms such as "capacity over population", "short term", "zone"), consistency of terms across pages, chart readability (labels, colours, legends, a table alternative), touch targets and spacing on a phone, keyboard use (tab through the page; focus visible; controls reachable), contrast in both themes, loading and recompute feedback, empty or error states, page titles, and anything that looks unfinished or mock-up-like.

Report: first impressions (written before anything else); the task table; a findings table (where; problem; why it matters to a visitor; screenshot path; severity: blocks / confuses / polish), most severe first, each with a proposed fix in plain words; and what works well and should be kept.
