// Locator map: the 53 regions in plain SVG, the chosen place filled in the accent. Not the picker: a click on a region selects it,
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

  /** zoneIds: the regions to fill (one region, a state's regions, or all); outline: rings to draw around them */
  function show(zoneIds, label, outlineRings) {
    const on = new Set(zoneIds.map(String));
    for (const [id, p] of Object.entries(paths)) p.classList.toggle('on', on.has(id));
    gon.replaceChildren();
    if (outlineRings) gon.append(s('path', { d: path(outlineRings), class: 'on-line' }));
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
