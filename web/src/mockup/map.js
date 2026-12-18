// Locator map: the 53 regions in plain SVG. A chosen region is filled in the accent; a chosen state has its regions tinted and an orange outline;
// Australia has the orange outline only, so the map still locates something. Not the picker: a click on a region selects it,
// but the dropdown does everything the map does. Projection: x = longitude times cos(-25 degrees), y = latitude (flipped), an equal-area-ish view.
const NS = 'http://www.w3.org/2000/svg';
const K = Math.cos(-25 * Math.PI / 180);
const s = (tag, attrs = {}) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v); return el; };

export function makeLocator(geo, { onPick, nameOf }) {
  const zones = geo.zones, states = geo.states;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const z of Object.values(zones)) { x0 = Math.min(x0, z.bbox[0] * K); x1 = Math.max(x1, z.bbox[2] * K); y0 = Math.min(y0, -z.bbox[3]); y1 = Math.max(y1, -z.bbox[1]); }
  const pad = 0.4; const W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad;
  const X = lon => (lon * K - x0 + pad).toFixed(2), Y = lat => (-lat - y0 + pad).toFixed(2);
  const path = rings => rings.map(r => { let d = ''; for (let i = 0; i < r.length; i += 2) d += `${i ? 'L' : 'M'}${X(r[i])} ${Y(r[i + 1])}`; return d + 'Z'; }).join('');
  const svg = s('svg', { viewBox: `0 0 ${W.toFixed(2)} ${H.toFixed(2)}`, role: 'img', preserveAspectRatio: 'xMidYMid meet' });
  const title = s('title'); svg.append(title);
  const paths = {};
  const gz = s('g'), gs = s('g'), gon = s('g');
  for (const [id, z] of Object.entries(zones)) {
    const p = s('path', { d: path(z.rings), class: 'z' });
    const t = s('title'); t.textContent = nameOf(Number(id)); p.append(t);
    p.addEventListener('click', () => onPick(Number(id)));
    paths[id] = p; gz.append(p);
  }
  for (const st of Object.values(states)) gs.append(s('path', { d: path(st.rings), class: 'st' }));
  svg.append(gz, gs, gon);
  const scale = 220 / W;                                         // px per map unit at the desktop size

  // the national outline: the state rings with every shared border cancelled (states share their simplified arcs exactly)
  function outlineOf(ringSets) {
    const key = (r, i) => `${r[i]},${r[i + 1]}`; const count = new Map(); const pt = new Map();
    for (const rings of ringSets) for (const r of rings) {
      const n = r.length / 2;
      for (let i = 0; i < n; i++) {
        const a = key(r, 2 * i), b = key(r, 2 * ((i + 1) % n)); if (a === b) continue;
        pt.set(a, [r[2 * i], r[2 * i + 1]]);
        const back = `${b}>${a}`;
        if ((count.get(back) || 0) > 0) count.set(back, count.get(back) - 1); else count.set(`${a}>${b}`, (count.get(`${a}>${b}`) || 0) + 1);
      }
    }
    const next = new Map();
    for (const [e, c] of count) { if (c <= 0) continue; const [a, b] = e.split('>'); if (!next.has(a)) next.set(a, []); for (let k = 0; k < c; k++) next.get(a).push(b); }
    const out = [];
    for (const start of [...next.keys()]) {
      while (next.get(start)?.length) {
        const ring = []; let cur = start;
        do { ring.push(...pt.get(cur)); cur = next.get(cur).pop(); } while (cur !== start && next.get(cur)?.length);
        if (ring.length >= 6) out.push(ring);
      }
    }
    return out;
  }
  const nation = outlineOf(Object.values(states).map(st => st.rings));

  /** zoneIds: the regions of the choice; mode: 'fill' (a region), 'tint' (a state's regions) or 'outline' (Australia); outline: rings drawn around the choice */
  function show(zoneIds, label, outlineRings, mode = 'fill') {
    const on = new Set(zoneIds.map(String));
    for (const [id, p] of Object.entries(paths)) { p.classList.toggle('on', mode === 'fill' && on.has(id)); p.classList.toggle('tint', mode === 'tint' && on.has(id)); }
    gon.replaceChildren();
    const ring = mode === 'outline' ? nation : outlineRings;
    if (ring) gon.append(s('path', { d: path(ring), class: mode === 'fill' ? 'on-line' : 'area-line' }));
    // a region too small to see gets a ring marker at its centre
    if (zoneIds.length === 1) {
      const z = zones[String(zoneIds[0])]; const w = (z.bbox[2] - z.bbox[0]) * K * scale, hgt = (z.bbox[3] - z.bbox[1]) * scale;
      if (Math.max(w, hgt) < 9) gon.append(s('circle', { cx: X(z.centre[0]), cy: Y(z.centre[1]), r: (5 / scale).toFixed(2), class: 'pin' }));
    }
    title.textContent = `Map of Australia with ${label} highlighted`;
    svg.setAttribute('aria-label', title.textContent);
  }
  return { el: svg, show, zoneRings: id => zones[String(id)]?.rings, stateRings: id => states[String(id)]?.rings };
}
