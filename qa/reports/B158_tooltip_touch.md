# B158: chart tooltip stuck on touch screens

Cause: the tooltip was shown on pointermove and hidden only on pointerleave, which a finger never fires, so a fixed-position tooltip stayed on screen while the page scrolled.

## What changed
- web/src/mockup/charts.js: the tooltip now hides on scroll (window, capture, passive), resize, orientation change, a pointer press outside the mark that opened it, Escape, and blur. On touch or pen, a tap shows it above the finger, a second tap on the same mark or a tap elsewhere hides it, and it hides itself after 3 seconds. Mouse is unchanged (hover shows, leave hides). Keyboard focus shows it and blur hides it. It is clamped inside the viewport with an 8 px margin. A tap that also focuses a mark no longer pops the keyboard-style tooltip on top.
- web/src/mockup/mockup.css: under `@media (hover: none)` the `[data-tip]::after` tooltips are not shown. Mouse and keyboard focus keep them.

## Playwright checks (390 x 844, touch, mobile; desktop 1280 x 800)
| Check | Before | After |
|---|---|---|
| Tap a Why chart bar: tooltip visible and inside viewport | pass | pass |
| Scroll 300 px: tooltip hidden | FAIL | pass |
| Second tap on same bar: hidden | FAIL | pass |
| Tap elsewhere: hidden | FAIL | pass |
| Tap a bar, wait 3.5 s: hidden | pass (not reliable) | pass |
| Tap a scenario chip: no data-tip text visible | pass | pass |
| Desktop mouse hover shows | pass | pass |
| Desktop mouse leave hides | pass | pass |

The "before" build is a copy of the old tooltip code, built separately.

## Results
- npm test --offline: 48 of 48 pass.
- npm run build --offline: built. No inline scripts or style attributes added (position is set through the style property, as before).

Screenshots (scale 2): /tmp/claude-0/-home-user/31136410-cd0a-5a0c-99b8-c10608414678/scratchpad/mockup/tooltip-{before,after}-{touch-tap,touch-scrolled,touch-chip,desktop-hover}.png

## Files changed
- web/src/mockup/charts.js
- web/src/mockup/mockup.css
- qa/reports/B158_tooltip_touch.md
