# B168: fixes from the V64 final check

Builder report. No git, no subagents, no network. Work in `web/`. Browser evidence: Playwright Chromium at 1280 (mouse) and 390 (touch), light and dark, on a copy of `web/dist`; full output in the scratchpad `B168/check.txt` (script `B168/check.cjs`).

## Checks

| Command | Result |
|---|---|
| `npm run build:data --offline` | exit 0 |
| `npm test --offline` | exit 0: 107 tests, 107 pass, 0 fail (98 before, 9 added in `web/test/b168.test.js`; 3 old assertions updated) |
| `npm run build --offline` | exit 0; published data holds only 2025-fixed |

Browser: Australia 41,503,537 people on load in all four contexts; no console error, no 404, no CSP violation, no sideways scroll (1280/1280, 390/390).

## Items

1. **GitHub report sentence removed.** The failure text is now "The dashboard could not start" and "The figures could not be loaded. Please reload the page." (checked with `regions.json` forced to fail). The no-questions test now scans every source, help and page file (and `dist` when built) for "report it / report a problem / report issues", "get in touch", "contact us", "feedback", "let us know", "tell us", "open an issue" and similar.
2. **More settings count.** `moreChanged(st)` in `web/src/state.js` (the buggy `MORE.filter(([k]) ...)` is gone; `MAIN` and `MORE` moved to `params.js`). In the browser: before "Farming, textiles, ..."; Organic 50 gives "1 changed in More settings"; then Timber 2 gives "2 changed in More settings" (all four contexts). Test covers each More key, typed land and population.
3. **Favicon.** `web/public/favicon.svg` (dark square, orange circle, no text) and `web/public/favicon.ico` (32 px), linked from index, methods, about, changes and mockup. `favicon.ico` and `favicon.svg` return 200; no 404 in any context.
4. **Touch targets** (rule `@media (pointer: coarse), (max-width: 760px)` in `site.css`). At 390 touch, light and dark, measured: Table 44×44; per-setting Reset 44×44 (was 32×44); chips 44 tall, 66 to 150 wide (was 33 tall); header links Dashboard 72×44 and Methods 60×44 (were 24 tall); theme button 75×44 light, 76×44 dark (was 23 tall); "?" 44×44; More settings button 143×44; Copy link 59×44, Download CSV 95×44, Compare all 53 regions 147×44. Number boxes were left as they are. At 1280 the sizes are unchanged.
5. **Model failure.** `modelFailed()` in `dashboard.js`: with `model.json` returning 500, both tiles read "Not available", the title is "The figures could not be loaded", the sentence says to reload, and all 98 inputs, selects and buttons other than the help "?" are disabled (0 enabled), map and bar picks do nothing. Checked at 1280 and 390, light and dark.
6. **Dark Spare land label.** `--s-other-ink` is now white in both dark blocks: 5.17:1 measured on the page (was 4.49). A test checks every `--s-other` pair is at least 4.5.
7. **Units.** Help text uses m² and m³ (the `<sup>` markup is gone); Methods shows 18 m², 2 m³, 0 "m2" or "m3". The dashboard help dialogs checked in the browser.
8. **"The default" in the seven entries.** Now "the Today default" with the Long term default stated: see the list below. Values come from `regions.json` for Australia, preset `long`, and a test compares them to the data.
9. **Rounding.** New `web/src/answer.js` (`multiple` moved there from the page, plus `sentenceFigures`). Figures in millions keep a decimal ("3.0 million") and gain decimals until the multiple worked out from the printed figures equals the printed multiple. Western Australia now reads "could support 3.11 million people, 1.02 times its current population of 3.04 million" (before: 3.1 and 3 million). Victoria: "6.2 million ... 0.9 of ... 7.1 million". Tasmania: "318,155 ... 0.6 of ... 576,261". Over all 61 places and both presets, 6 of 100 sentences with a numeric multiple were inconsistent before and 0 are now; a test sweeps every place, scenario and two diets.
10. **Header subtitle.** "How many people could a place support from its own land?", the same words as the purpose line. The meta descriptions now say "a place in Australia could support".

## Long term defaults used (Australia, from the 2025-fixed data)

Textiles 11.5 kg; Natural fibre 100%; Wool 90%; Avoidable waste 0%; Recycling 100%; Infrastructure 500 m²; Activity level 3 (high). Each help entry now says "The Long term default is ..." after the Today value (23 kg, 50%, 12%, 12%, 0%, 730 m², sedentary).

## Not done

Nothing in the brief. Not changed: the Methods Data used table rows still show Today values without the word "Today" (not named in V64). Number boxes remain under 44 px tall on a phone.

## Files

Changed: `web/index.html`, `web/methods.html`, `web/public/about.html`, `web/public/changes.html`, `web/public/mockup.html`, `web/src/dashboard.js`, `web/src/entry-dashboard.js`, `web/src/layout.js`, `web/src/params.js`, `web/src/state.js`, `web/src/site.css`, `web/src/data/help.json`, `web/test/site.test.js`, `web/test/sweep.test.js`.
Added: `web/src/answer.js`, `web/public/favicon.svg`, `web/public/favicon.ico`, `web/test/b168.test.js`, `qa/reports/B168_V64_fixes.md`. `web/dist` was rebuilt.
