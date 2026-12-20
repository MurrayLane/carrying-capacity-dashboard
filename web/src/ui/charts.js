// Charts for the site, drawn at their real pixel width (so 12 px text stays 12 px): thin bars with 2 px gaps and rounded ends,
// a recessive grid, one axis, a legend for two or more series, values in the ink colours, a tooltip on hover and focus, and a table twin.
import { h, fmt0, fmt1 } from '../lib.js';

const NS = 'http://www.w3.org/2000/svg';
export const s = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'fill' && String(v).startsWith('var(')) el.style.fill = v;      // custom properties need the style property
    else if (k === 'class') el.setAttribute('class', v);
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
};

// ---- tooltip --------------------------------------------------------------------------------------------------------
// One shared tooltip. It is fixed to the screen, so anything that moves the page (scroll, resize, rotate), any outside tap, Escape,
// a blur, or (on touch) three seconds, hides it. Mouse: hover shows, leave hides. Touch: a tap shows it above the finger, a second tap
// on the same mark or a tap elsewhere hides it. Keyboard focus shows it, blur hides it.
let tip, owner = null, timer = 0, touchAt = -1e9;
const isTouch = e => e.pointerType === 'touch' || e.pointerType === 'pen';
const MARGIN = 8;
function showTip(x, y, lines, el, touch = false) {
  if (!tip) { tip = h('div', { class: 'tt', role: 'tooltip', hidden: true }); document.body.append(tip); }
  tip.replaceChildren(...lines.map((l, i) => h('div', {}, i === 0 ? h('b', {}, l) : l))); tip.hidden = false; owner = el;
  const w = tip.offsetWidth, ht = tip.offsetHeight;
  let left = touch ? x - w / 2 : x + 12, top = y - ht - (touch ? 20 : 12);
  if (touch && top < MARGIN) top = y + 28;                      // no room above the finger: go below it instead
  const clamp = (v, size, view) => Math.max(MARGIN, Math.min(v, view - size - MARGIN));
  tip.style.left = `${clamp(left, w, innerWidth)}px`; tip.style.top = `${clamp(top, ht, innerHeight)}px`;
  clearTimeout(timer); if (touch) timer = setTimeout(hideTip, 3000);
}
function hideTip() { clearTimeout(timer); owner = null; if (tip) tip.hidden = true; }
const tipOpen = () => !!tip && !tip.hidden;
addEventListener('scroll', hideTip, { capture: true, passive: true });
addEventListener('resize', hideTip);
addEventListener('orientationchange', hideTip);
addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });
addEventListener('pointerdown', e => {
  if (isTouch(e)) touchAt = performance.now();
  if (tipOpen() && !(owner && owner.contains(e.target))) hideTip();
}, true);
export function bindTip(el, lines) {
  el.addEventListener('pointermove', e => { if (!isTouch(e)) showTip(e.clientX, e.clientY, lines(), el); });
  el.addEventListener('pointerleave', e => { if (!isTouch(e)) hideTip(); });
  el.addEventListener('pointerup', e => {
    if (!isTouch(e)) return;
    if (tipOpen() && owner === el) hideTip(); else showTip(e.clientX, e.clientY, lines(), el, true);
  });
  el.addEventListener('focus', () => {
    if (performance.now() - touchAt < 700) return;               // a tap focuses the mark too; the tap handler owns touch
    const r = el.getBoundingClientRect(); showTip(r.left + 40, r.top, lines(), el);
  });
  el.addEventListener('blur', () => { if (owner === el) hideTip(); });
}

// a bar with rounded ends: rx on a rect rounds both, which is what a free-standing bar wants
const bar = (x, y, w, hgt, fill, extra = {}) => s('rect', { x: x.toFixed(1), y: y.toFixed(1), width: Math.max(0, w).toFixed(1), height: hgt, rx: Math.min(4, hgt / 2, Math.max(0, w) / 2).toFixed(1), fill, ...extra });

// ---- keyboard: one tab stop per chart ----------------------------------------------------------------------------------
// Each mark is a g.row with a data-key. Only one of them is in the tab order (tabindex 0, the last one focused, else the first); the arrow
// keys, Home and End move between them, and the table view lists every value. A redraw keeps that mark, and keeps focus on it if it had focus.
function rove(svg, state, refocus) {
  const rows = [...svg.querySelectorAll('g.row')]; if (!rows.length) return;
  let cur = rows.find(r => r.dataset.key === state.key) || rows[0];
  rows.forEach(r => r.setAttribute('tabindex', r === cur ? '0' : '-1'));
  rows.forEach(r => r.addEventListener('focus', () => { if (cur !== r) { cur.setAttribute('tabindex', '-1'); r.setAttribute('tabindex', '0'); cur = r; } state.key = r.dataset.key; }));
  svg.addEventListener('keydown', e => {
    const i = rows.indexOf(cur); const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (to == null) return; e.preventDefault(); rows[Math.max(0, Math.min(rows.length - 1, to))].focus();
  });
  if (refocus) cur.focus({ preventScroll: true });
}

/** Redraws draw(width) whenever the box changes width. */
export function responsive(draw) {
  const box = h('div', { class: 'chart' }); let lastW = 0; const state = { key: null };
  const go = () => {
    const w = Math.floor(box.clientWidth); if (!(w > 0 && w !== lastW)) return;
    lastW = w; const hadFocus = box.contains(document.activeElement); const el = draw(w); box.replaceChildren(el);
    const svgs = el.tagName === 'svg' || el.tagName === 'SVG' ? [el] : [...el.querySelectorAll('svg')]; svgs.forEach(sv => rove(sv, state, hadFocus));
  };
  new ResizeObserver(go).observe(box);
  return { el: box, redraw() { lastW = 0; go(); } };
}

/** A data table inside a box that scrolls sideways on a narrow screen, so the page itself never does. */
export function table(headers, rows, caption) {
  return h('div', { class: 'scroll-x' }, h('table', { class: 'data' }, h('caption', { class: 'sr' }, caption),
    h('thead', {}, h('tr', {}, headers.map((x, i) => h('th', { scope: 'col', class: i ? 'num' : '' }, x)))),
    h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => (i ? h('td', { class: 'num' }, c) : h('th', { scope: 'row' }, c))))))));
}
/** A figure card: title, a Table toggle, a note, then the chart or its table. */
export function figure({ title, note, chartEl, tableFn, cls = '' }) {
  const body = h('div', {}, chartEl);
  const tbtn = h('button', { type: 'button', class: 'linkbtn', 'aria-pressed': 'false' }, 'Table');
  tbtn.addEventListener('click', () => { const on = tbtn.getAttribute('aria-pressed') !== 'true'; tbtn.setAttribute('aria-pressed', String(on)); tbtn.textContent = on ? 'Chart' : 'Table'; body.replaceChildren(on ? tableFn() : chartEl); });
  return h('figure', { class: `card fig ${cls}` }, h('figcaption', { class: 'fig-h' }, h('span', { class: 'fig-title' }, title), tbtn), note ? h('p', { class: 'fig-note' }, note) : null, body);
}

// ---- stacked bar: parts of all land -----------------------------------------------------------------------------------
export function stackedBar(segments, width) {
  const rows = segments.filter(x => x.value > 0); const sum = rows.reduce((a, x) => a + x.value, 0) || 1;
  const H = 56, gap = 2; const svg = s('svg', { width, height: H, viewBox: `0 0 ${width} ${H}`, role: 'img', 'aria-label': `Land by use: ${rows.map(r => `${r.label} ${fmt0(r.value / sum * 100)}%`).join(', ')}` });
  let x = 0;
  rows.forEach((r, i) => {
    const w = r.value / sum * width - (i < rows.length - 1 ? gap : 0); const pct = r.value / sum * 100;
    const g = s('g', { class: 'row', tabindex: -1, 'data-key': r.label, 'aria-label': `${r.label}: ${fmt1(pct)}% of all land, ${fmt0(r.value)} square kilometres` },
      s('rect', { x: x.toFixed(1), y: 0, width: Math.max(0, w).toFixed(1), height: H, rx: 4, fill: r.color, class: 'seg' }),
      w >= 40 ? s('text', { x: (x + w / 2).toFixed(1), y: H / 2 + 5, 'text-anchor': 'middle', class: 'inbar', fill: r.ink }, `${fmt0(pct)}%`) : null);
    bindTip(g, () => [`${fmt1(pct)}% of all land`, `${r.label}: ${fmt0(r.value)} km²`]);
    svg.append(g); x += w + gap;
  });
  return svg;
}
export const legend = items => h('ul', { class: 'legend' }, items.map(i => h('li', {}, h('i', { style: `background:${i.color}` }), h('span', {}, i.label), i.value ? h('b', {}, i.value) : null)));
/** A share as shown on a chart: whole percent, or "under 1%" for a small share that would round to 0%. */
export const pctLabel = v => (v > 0 && v < 0.5 ? 'under 1%' : `${fmt0(v)}%`);

// ---- ranked bars: one series, share of a whole -----------------------------------------------------------------------
export function rankedBars(rows, width, { color = 'var(--s1)', ink = 'var(--s1-ink)', unit = '%', labelW = 150 }) {
  const rowH = 26, barH = 18, top = 4, axisH = 22; const n = rows.length; const H = top + n * rowH + axisH;
  const max = Math.max(...rows.map(r => r.value), 1); const plotW = width - labelW - 14;
  const step = [5, 10, 20, 25, 50].find(st => plotW / (Math.ceil(max / st)) >= 48) || 50; const m = Math.ceil(max / step) * step; const xOf = v => labelW + v / m * plotW;
  const svg = s('svg', { width, height: H, viewBox: `0 0 ${width} ${H}`, role: 'img', 'aria-label': rows.map(r => `${r.label} ${fmt0(r.value)}${unit}`).join(', ') });
  for (let v = 0; v <= m + 1e-9; v += step) {
    svg.append(s('line', { x1: xOf(v), x2: xOf(v), y1: top, y2: top + n * rowH, class: v === 0 ? 'axis' : 'grid' }),
      s('text', { x: xOf(v), y: H - 6, 'text-anchor': v === 0 ? 'start' : v >= m ? 'end' : 'middle' }, `${v}${unit}`));
  }
  rows.forEach((r, i) => {
    const y = top + i * rowH, w = Math.max(r.value > 0 ? 2 : 0, xOf(r.value) - labelW);
    const label = unit === '%' ? pctLabel(r.value) : `${fmt0(r.value)}${unit}`;   // every bar carries its value: inside a long bar, after a short one
    const g = s('g', { class: 'row', tabindex: -1, 'data-key': r.label, 'aria-label': `${r.label}: ${r.aria ?? label}` },
      s('rect', { x: 0, y, width, height: rowH, class: 'hit' }),
      s('text', { x: labelW - 8, y: y + rowH / 2 + 4, 'text-anchor': 'end', class: 'ink' }, r.label),
      bar(labelW, y + (rowH - barH) / 2, w, barH, r.color || color),
      w >= 42 ? s('text', { x: labelW + w - 6, y: y + rowH / 2 + 4, 'text-anchor': 'end', class: 'inbar', fill: r.ink || ink }, label)
        : s('text', { x: labelW + w + 5, y: y + rowH / 2 + 4 }, label));
    bindTip(g, () => r.tip || [label, r.label]);
    svg.append(g);
  });
  return svg;
}

// ---- paired bars: existing land and land used, by type (two series, so a legend) ----------------------------------------
// When a type uses more than exists of it, the text says where the rest comes from, never "48,667 of 40,109 km² used".
const pairedText = (r, narrow) => (narrow ? `${fmt0(r.b)} used` : r.b > r.a ? `${fmt0(r.b)} km² used (${fmt0(r.b - r.a)} from other land)` : `${fmt0(r.b)} of ${fmt0(r.a)} km² used`);
export function pairedBars(rows, width, { a, b }) {
  const rowH = 40, barH = 13, top = 2, labelW = width < 520 ? 112 : 130; const H = top + rows.length * rowH;
  const narrow = width < 520; const m = Math.max(...rows.flatMap(r => [r.a, r.b]), 1); const plotW = width - labelW - (narrow ? 100 : 290); const xOf = v => labelW + v / m * plotW;
  const svg = s('svg', { width, height: H, viewBox: `0 0 ${width} ${H}`, role: 'img', 'aria-label': 'Land by type, existing and used at carrying capacity' });
  svg.append(s('line', { x1: labelW, x2: labelW, y1: top, y2: H, class: 'axis' }));
  rows.forEach((r, i) => {
    const y = top + i * rowH;
    const g = s('g', { class: 'row', tabindex: -1, 'data-key': r.label, 'aria-label': `${r.label}: ${a.name} ${fmt0(r.a)} km², ${b.name} ${fmt0(r.b)} km²${r.b > r.a ? `, of which ${fmt0(r.b - r.a)} km² from other land` : ''}` },
      s('rect', { x: 0, y, width, height: rowH, class: 'hit' }),
      s('text', { x: labelW - 8, y: y + rowH / 2 + 4, 'text-anchor': 'end', class: 'ink' }, r.label),
      bar(labelW, y + 6, Math.max(r.a > 0 ? 2 : 0, xOf(r.a) - labelW), barH, a.color),
      bar(labelW, y + 6 + barH + 2, Math.max(r.b > 0 ? 2 : 0, xOf(r.b) - labelW), barH, b.color),
      s('text', { x: xOf(Math.max(r.a, r.b)) + 6, y: y + rowH / 2 + 4 }, pairedText(r, narrow)));
    bindTip(g, () => [`${fmt0(r.b)} km² used`, `${r.label}: ${fmt0(r.a)} km² existing`].concat(r.b > r.a ? [`${fmt0(r.b - r.a)} km² of it comes from other land`] : []));
    svg.append(g);
  });
  return svg;
}

const TICKS = [1, 10, 100, 1000, 10000];
// ---- all regions: population as a % of capacity, a log scale either side of 100% -----------------------------------------
// Wide: names in a column to the left. Narrow (a phone): each name sits on its own line above its bar, and the grid and the 100% line
// stop short of that line, so a long name never crosses a bar or a line (decision 166). Only a name wider than the whole chart is
// shortened, with the full name in the tooltip.
export function regionsChart(rows, width, { onPick, aria = 'All 53 regions ranked by current population as a percentage of carrying capacity' }) {
  const narrow = width < 560; const labelW = narrow ? 0 : 230; const valW = 58;              // room for the widest value, such as "34,944%"
  const rowH = narrow ? 30 : 17, barH = narrow ? 11 : 13, head = 26, axisH = 22; const n = rows.length; const H = head + n * rowH + axisH;
  const lo = Math.log10(1), hi = Math.log10(40000); const plotX = labelW + (narrow ? 0 : 6) + valW, plotW = width - plotX - valW;
  const xOf = p => plotX + (Math.log10(Math.min(Math.max(p, 1), 40000)) - lo) / (hi - lo) * plotW; const x100 = xOf(100);
  const svg = s('svg', { width, height: H, viewBox: `0 0 ${width} ${H}`, role: 'img', 'aria-label': aria });
  // side headings carry the status in words and an arrow, not colour
  svg.append(s('text', { x: x100 - 8, y: 14, 'text-anchor': 'end', class: 'b' }, narrow ? '\u25C0 Under capacity' : '\u25C0 Under capacity: room to spare'),
    s('text', { x: x100 + 8, y: 14, class: 'b' }, narrow ? 'Over \u25B6' : 'Over capacity: more people than the land supports \u25B6'));
  // narrow: the lines run only beside the bars (from the bar's top to 2 px above the next name), never through a name
  const spans = narrow ? rows.map((_, i) => [head + i * rowH + 15, head + (i + 1) * rowH - 2]) : [[head - 4, head + n * rowH]];
  for (const t of narrow ? [1, 100, 10000] : TICKS.filter(t => t >= 1)) {
    for (const [y1, y2] of spans) svg.append(s('line', { x1: xOf(t), x2: xOf(t), y1, y2, class: t === 100 ? 'ref' : 'grid' }));
    svg.append(s('text', { x: xOf(t), y: H - 6, 'text-anchor': 'middle', class: t === 100 ? 'b' : '' }, `${fmt0(t)}%`));
  }
  const maxChars = Math.floor(width / 6.6);                        // about 6.6 px a character at 12 px
  const fit = name => (narrow && name.length > maxChars ? `${name.slice(0, maxChars - 1).trimEnd()}\u2026` : name);
  rows.forEach((r, i) => {
    const y = head + i * rowH; const p = r.pct; const none = !Number.isFinite(p);
    const xv = none ? x100 : xOf(p); const x = Math.min(xv, x100), w = Math.max(2, Math.abs(xv - x100));
    const over = !(p <= 100); const by = narrow ? y + 15 : y + (rowH - barH) / 2;
    // colour says the side as well as the arrows: blue under, red over, orange the chosen place
    const fill = r.on ? 'var(--accent)' : over ? 'var(--over)' : 'var(--under)';
    const valText = none ? 'no capacity' : `${p >= 10 ? fmt0(p) : fmt1(p)}%`;
    const showVal = r.on || r.label || none;
    const g = s('g', { class: onPick ? 'row pick' : 'row', tabindex: -1, 'data-key': String(r.id), role: onPick ? 'button' : null,
      'aria-label': `${r.name}: ${none ? 'no carrying capacity, so over capacity' : `${valText} of capacity, ${over ? 'over' : 'under'} capacity`}${r.on ? ', chosen' : ''}` },
      s('rect', { x: 0, y, width, height: rowH, class: 'hit' }),
      narrow ? s('text', { x: 0, y: y + 11, class: r.on ? 'b' : 'ink' }, fit(r.name))
        : s('text', { x: labelW, y: y + rowH / 2 + 4, 'text-anchor': 'end', class: r.on ? 'b' : 'ink' }, r.name),
      none ? null : bar(x, by, w, barH, fill),                    // no capacity is not a measure, so it gets no bar (never the longest)
      showVal ? s('text', { x: over ? x + w + 4 : x - 4, y: by + barH / 2 + 4, 'text-anchor': over ? 'start' : 'end', class: r.on || none ? 'b' : '' }, valText) : null);
    bindTip(g, () => [none ? 'No carrying capacity under these settings, so over capacity' : `${valText} of capacity, ${over ? 'over' : 'under'} capacity`, r.name, `Population ${fmt0(r.pop)}, capacity ${fmt0(r.cap)}`]);
    // Enter or Space chooses the place and keeps focus on its bar (the chart redraws and gives focus back); a click also scrolls to the answer
    if (onPick) { g.addEventListener('click', e => onPick(r.id, e.detail === 0)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(r.id, true); } }); }
    svg.append(g);
  });
  return svg;
}
