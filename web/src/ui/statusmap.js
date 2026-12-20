// The status map of the Since 2011 page: the regions coloured by how their status changed between the 2011 and the 2025 data,
// with an enlarged inset of the south-east coast (Brisbane to Adelaide), where the regions are small.
// Colour is blue for under capacity and red for over, the blue the lighter in both themes (decision 166); a change of status is a hatch of the 2025 colour over a pale
// 2011 colour, at 45 degrees for over to under and 135 degrees for under to over, so the four categories read in greyscale too.
// Projection as the locator map: x = longitude times cos(-25 degrees), y = latitude (flipped).
import { h } from '../lib.js';
import { bindTip } from './charts.js';

const NS = 'http://www.w3.org/2000/svg';
const K = Math.cos(-25 * Math.PI / 180);
const s = (tag, attrs = {}, ...kids) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v); el.append(...kids); return el; };
/** The inset: the south-east coast from Brisbane to Adelaide, in longitude and latitude. */
export const SOUTH_EAST = { west: 137.6, east: 153.9, south: -39.3, north: -26.4 };
export const PATTERNED = { 'over to under': 'o2u', 'under to over': 'u2o' };

/**
 * @param geo   the map data (data/zones.json)
 * @param names (id) => region name, for the map's titles; count: the number of regions, for the map's label
 * @returns { el, main, inset, set(catById, linesById) }: catById maps a zone id to its category; linesById gives each tooltip's lines
 */
export function makeStatusMap(geo, { names, count }) {
  const zones = geo.zones;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const z of Object.values(zones)) { x0 = Math.min(x0, z.bbox[0] * K); x1 = Math.max(x1, z.bbox[2] * K); y0 = Math.min(y0, -z.bbox[3]); y1 = Math.max(y1, -z.bbox[1]); }
  const X = lon => lon * K, Y = lat => -lat;
  const d = rings => rings.map(r => { let p = ''; for (let i = 0; i < r.length; i += 2) p += `${i ? 'L' : 'M'}${X(r[i]).toFixed(2)} ${Y(r[i + 1]).toFixed(2)}`; return `${p}Z`; }).join('');
  const shapes = Object.fromEntries(Object.entries(zones).map(([id, z]) => [id, d(z.rings)]));
  const states = Object.values(geo.states).map(st => d(st.rings));
  const se = { x: X(SOUTH_EAST.west), y: Y(SOUTH_EAST.north), w: (SOUTH_EAST.east - SOUTH_EAST.west) * K, h: SOUTH_EAST.north - SOUTH_EAST.south };

  const paths = { main: {}, inset: {} };
  /** one map: its own viewBox and its own hatch patterns, sized for about `px` pixels across */
  function draw(key, vb, px, label) {
    const u = vb[2] / px;                                            // map units per pixel
    const pat = (id, base, ink, angle) => s('pattern', { id: `sm-${key}-${id}`, patternUnits: 'userSpaceOnUse', width: (6 * u).toFixed(4), height: (6 * u).toFixed(4), patternTransform: `rotate(${angle})` },
      s('rect', { width: (6 * u).toFixed(4), height: (6 * u).toFixed(4), class: base }), s('rect', { width: (2.4 * u).toFixed(4), height: (6 * u).toFixed(4), class: ink }));
    const svg = s('svg', { viewBox: vb.map(v => v.toFixed(2)).join(' '), role: 'img', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet', class: `smap-svg smap-${key}` },
      s('defs', {}, pat('o2u', 'pb-over', 'pi-under', 45), pat('u2o', 'pb-under', 'pi-over', -45)));
    const gz = s('g'), gs = s('g');
    for (const [id, p] of Object.entries(shapes)) {
      const el = s('path', { d: p, class: 'z', 'data-zone': id }, s('title', {}, names(Number(id))));
      paths[key][id] = el; gz.append(el);
    }
    for (const p of states) gs.append(s('path', { d: p, class: 'st' }));
    svg.append(gz, gs);
    return svg;
  }
  const pad = 0.3;
  const main = draw('main', [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad], 560, `Map of Australia: the ${count} regions by change in status between 2011 and 2025`);
  main.append(s('rect', { x: se.x.toFixed(2), y: se.y.toFixed(2), width: se.w.toFixed(2), height: se.h.toFixed(2), class: 'inset-box' }));
  const inset = draw('inset', [se.x, se.y, se.w, se.h], 520, 'The south-east coast from Brisbane to Adelaide, enlarged');

  const el = h('div', { class: 'smap' },
    h('figure', { class: 'smap-fig' }, main, h('figcaption', { class: 'note' }, 'Australia. The box marks the enlarged area.')),
    h('figure', { class: 'smap-fig' }, inset, h('figcaption', { class: 'note' }, 'The south-east coast, Brisbane to Adelaide, enlarged.')));

  function set(catById, linesById) {
    for (const key of ['main', 'inset']) for (const [id, p] of Object.entries(paths[key])) {
      const cat = catById[id] || '';
      p.setAttribute('data-cat', cat);
      p.setAttribute('class', `z c-${cat.replace(/ /g, '-')}${PATTERNED[cat] ? ' chg' : ''}`);
      if (PATTERNED[cat]) p.setAttribute('fill', `url(#sm-${key}-${PATTERNED[cat]})`); else p.removeAttribute('fill');
      if (!p.dataset.tip) { bindTip(p, () => linesById(id)); p.dataset.tip = '1'; }
    }
  }
  return { el, main, inset, set };
}

/** A legend swatch drawn with the same fill as the map, so a hatch reads as a hatch. */
export function swatch(cat) {
  const id = `sw-${cat.replace(/ /g, '-')}`;
  const svg = s('svg', { viewBox: '0 0 18 12', width: 18, height: 12, 'aria-hidden': 'true', class: 'smap-swatch' });
  if (PATTERNED[cat]) {
    svg.append(s('defs', {}, s('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: `rotate(${cat === 'over to under' ? 45 : -45})` },
      s('rect', { width: 6, height: 6, class: cat === 'over to under' ? 'pb-over' : 'pb-under' }), s('rect', { width: 2.4, height: 6, class: cat === 'over to under' ? 'pi-under' : 'pi-over' }))));
    svg.append(s('rect', { x: 0.5, y: 0.5, width: 17, height: 11, rx: 2, fill: `url(#${id})`, class: 'sw chg' }));
  } else svg.append(s('rect', { x: 0.5, y: 0.5, width: 17, height: 11, rx: 2, class: `sw c-${cat.replace(/ /g, '-')}` }));
  return svg;
}
