#!/usr/bin/env python3
"""Map and town data for the interface mock-up (brief B157): the 53 regions of the 2011 zones and the state outlines, in longitude and latitude, and the two
main towns of each region.

Usage (from the repository root, after `npm run build:data` in web/ so web/public/data holds the releases):
  python3 -I web/scripts/make-mockup-data.py [SHAPEFILE.shp] [OUT_DIR]
  SHAPEFILE  ABS ASGS 2021 SA2 boundaries; default data/asgs_sa2_2021/extracted/SA2_2021_AUST_GDA2020.shp (data/asgs_sa2_2021/README.md)
  OUT_DIR    default web/src/mockup/data. Not web/public/data/mockup: web/scripts/build-data.mjs empties web/public/data on every build and test,
             and web/public/data is not committed, so the files are kept beside the mock-up's code, which Vite emits as assets.

Method:
  * Each SA2 goes to the zone holding most of its area (data/nrm2011/land_use_by_sa2_nrm2011_piece.csv gives the SA2 by NRM 2011 pieces;
    pipeline/land/zone_to_nrm2011.json maps the NRM regions to the zones). SA2s with no geometry or no piece are left out.
  * Vertices are snapped to a 0.01 degree grid (about 1 km), so boundaries shared by two SA2s stay shared; a zone is the sum of its SA2 rings as
    directed edges, where every inner edge cancels against its twin, and what is left is chained into rings.
  * Rings are cut into arcs where the set of zones touching a vertex changes, and each arc is simplified once (Douglas-Peucker in the map's
    projection, x = longitude times cos(25 degrees), y = latitude), so neighbours share the same simplified border and no slivers open.
  * States are the same arcs, regrouped.
Checks: 53 regions, no empty geometry, the zone codes equal each release's list of regions; prints the region whose area differs most from the release's
total land, and the file sizes. Reads nothing but local files; no network.
"""
import collections, csv, json, math, os, re, struct, sys

ROOT = os.getcwd()
SHP = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'data/asgs_sa2_2021/extracted/SA2_2021_AUST_GDA2020.shp')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'web/src/mockup/data')
PUB = os.path.join(ROOT, 'web/public/data')
GRID = 100            # snap to 1/GRID degree
EPS = 0.045           # simplification tolerance, projected degrees (the locator map is about 6 px a degree, so under a third of a pixel)
MIN_RING = 0.004      # drop rings smaller than this, square projected degrees (about 45 km2): specks, not places
COS = math.cos(math.radians(-25))
rd = lambda p: list(csv.DictReader(open(os.path.join(ROOT, p), newline='')))
fail = lambda msg: sys.exit(f'CHECK FAILED: {msg}')

# ---- releases: the zone list and each region's total land ------------------------------------------------------------------------------------------
if not os.path.exists(os.path.join(PUB, 'releases.json')): fail('web/public/data/releases.json is missing; run `npm run build:data` in web/ first')
manifest = json.load(open(os.path.join(PUB, 'releases.json')))
def zone_list(rel):
    regs = json.load(open(os.path.join(PUB, rel, 'regions.json')))['regions']
    return regs, sorted(int(k) for k, r in regs.items() if r['kind'] == 'region' or (r['kind'] == 'state' and not r['children']))
REGIONS, ZONES = zone_list(manifest['default'])
for r in manifest['releases']:
    if zone_list(r['id'])[1] != ZONES: fail(f"release {r['id']} has a different list of regions")
STATE_OF = {z: (REGIONS[str(z)]['parent'] if REGIONS[str(z)]['kind'] == 'region' else z) for z in ZONES}

# ---- SA2 to zone, by the larger share of area ----------------------------------------------------------------------------------------------------------
M = {int(z): v for z, v in json.load(open(os.path.join(ROOT, 'pipeline/land/zone_to_nrm2011.json')))['zones'].items()}
if sorted(M) != ZONES: fail(f'pipeline/land/zone_to_nrm2011.json zones {sorted(M)} differ from the releases {ZONES}')
nrm_zone = {n: z for z, ns in M.items() for n in ns}
area = collections.defaultdict(lambda: collections.defaultdict(float))       # sa2 -> zone -> km2
seen = set()
for r in rd('data/nrm2011/land_use_by_sa2_nrm2011_piece.csv'):
    key = (r['zone_name'], r['nrmr_code_2011'])                                 # zone_name holds the SA2 code (see pipeline/land/land_2011_method.py)
    if key in seen: continue                                                    # area_km2 repeats on every land-use class row of a piece
    seen.add(key); z = nrm_zone.get(int(r['nrmr_code_2011']))
    if z is not None: area[r['zone_name']][z] += float(r['area_km2'])
sa2_zone = {s: max(zs, key=zs.get) for s, zs in area.items() if zs}
sa2_area = {s: sum(zs.values()) for s, zs in area.items()}

# ---- shapefile and dbf readers (polygons only) -------------------------------------------------------------------------------------------------------
def read_dbf(path):
    b = open(path, 'rb').read(); n, hl, rl = struct.unpack('<xxxxIHH', b[:12]); fields, i = [], 32
    while b[i] != 0x0D: fields.append((b[i:i + 11].split(b'\0')[0].decode(), b[i + 16])); i += 32
    out = []
    for k in range(n):
        rec, pos, row = b[hl + k * rl: hl + (k + 1) * rl], 1, {}
        for name, ln in fields: row[name] = rec[pos:pos + ln].decode('utf-8', 'replace').strip(); pos += ln
        out.append(row)
    return out
def read_shp(path):
    b = open(path, 'rb').read(); pos, out = 100, []
    while pos < len(b):
        _, ln = struct.unpack('>ii', b[pos:pos + 8]); rec = b[pos + 8: pos + 8 + ln * 2]; pos += 8 + ln * 2
        if struct.unpack('<i', rec[:4])[0] != 5: out.append([]); continue
        nparts, npts = struct.unpack('<ii', rec[36:44]); parts = list(struct.unpack(f'<{nparts}i', rec[44:44 + 4 * nparts])) + [npts]
        xy = struct.unpack(f'<{2 * npts}d', rec[44 + 4 * nparts: 44 + 4 * nparts + 16 * npts])
        out.append([[(xy[2 * j], xy[2 * j + 1]) for j in range(parts[p], parts[p + 1])] for p in range(nparts)])
    return out
attrs, shapes = read_dbf(SHP[:-4] + '.dbf'), read_shp(SHP)
if len(attrs) != len(shapes): fail('the .dbf and .shp disagree on the number of records')

# ---- dissolve: directed edges with inner edges cancelled ------------------------------------------------------------------------------------------------
snap = lambda p: (round(p[0] * GRID), round(p[1] * GRID))
edges = collections.defaultdict(collections.Counter)                          # zone -> (a, b) -> net count
used = collections.Counter()
for a, rings in zip(attrs, shapes):
    z = sa2_zone.get(a['SA2_CODE21'])
    if z is None or not rings: continue
    used[z] += 1; E = edges[z]
    for ring in rings:
        pts = [snap(p) for p in ring]
        for p, q in zip(pts, pts[1:]):
            if p == q: continue
            if E[(q, p)] > 0: E[(q, p)] -= 1                                    # twin edge: an inner border
            else: E[(p, q)] += 1
def chain(E):
    out_of = collections.defaultdict(list)
    for (p, q), n in E.items():
        for _ in range(n): out_of[p].append(q)
    rings = []
    for start in list(out_of):
        while out_of[start]:
            ring, cur = [start], start
            while True:
                nxt = out_of[cur].pop(); ring.append(nxt); cur = nxt
                if cur == start: break
                if not out_of[cur]: fail('an open chain: the boundary did not close')
            rings.append(ring)
    return rings
zone_rings = {z: chain(edges[z]) for z in ZONES}
for z in ZONES:
    if not zone_rings[z]: fail(f'zone {z} ({REGIONS[str(z)]["name"]}) has no geometry')

# ---- arcs and simplification shared between neighbours --------------------------------------------------------------------------------------------------
touch = collections.defaultdict(set)
for z, rings in zone_rings.items():
    for ring in rings:
        for p in ring: touch[p].add(z)
proj = lambda p: (p[0] / GRID * COS, p[1] / GRID)
def dp(pts):
    keep = [False] * len(pts); keep[0] = keep[-1] = True; stack = [(0, len(pts) - 1)]
    P = [proj(p) for p in pts]
    while stack:
        i, j = stack.pop()
        if j <= i + 1: continue
        (x1, y1), (x2, y2) = P[i], P[j]; dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy)
        best, bi = -1, -1
        for k in range(i + 1, j):
            x, y = P[k]
            d = abs(dy * (x - x1) - dx * (y - y1)) / L if L > 0 else math.hypot(x - x1, y - y1)
            if d > best: best, bi = d, k
        if best > EPS: keep[bi] = True; stack += [(i, bi), (bi, j)]
    return [p for p, k in zip(pts, keep) if k]
cache = {}
def simplify_arc(arc):
    key, rev = tuple(arc), tuple(reversed(arc))
    if key in cache: return cache[key]
    if rev in cache: return list(reversed(cache[rev]))
    canon = key if key < rev else rev
    s = dp(list(canon)); cache[canon] = s
    return s if canon == key else list(reversed(s))
def simplify_ring(ring):
    pts = ring[:-1]; n = len(pts)
    S = [frozenset(touch[p]) for p in pts]
    cuts = [i for i in range(n) if S[i] != S[i - 1] or S[i] != S[(i + 1) % n]]
    if not cuts:                                                                 # a closed loop with no neighbour change: canonical start and direction
        i0 = min(range(n), key=lambda i: pts[i]); loop = pts[i0:] + pts[:i0]
        fwd, back = loop + [loop[0]], [loop[0]] + list(reversed(loop[1:])) + [loop[0]]
        canon = min(tuple(fwd), tuple(back))
        if canon not in cache:
            c = list(canon); far = max(range(len(c)), key=lambda k: (proj(c[k])[0] - proj(c[0])[0]) ** 2 + (proj(c[k])[1] - proj(c[0])[1]) ** 2)
            cache[canon] = dp(c[:far + 1])[:-1] + dp(c[far:])
        s = cache[canon]
        return s if canon == tuple(fwd) else list(reversed(s))
    out = []
    for a, b in zip(cuts, cuts[1:] + [cuts[0] + n]):
        arc = [pts[k % n] for k in range(a, b + 1)]
        out.extend(simplify_arc(arc)[:-1])
    return out + [out[0]]
def ring_area(r):                                                                # signed, square projected degrees
    P = [proj(p) for p in r]; return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(P, P[1:])) / 2
def km2(r):                                                                      # spherical area of a lon/lat ring, km2
    R = 6371.0088; s = 0.0
    for (l1, p1), (l2, p2) in zip(r, r[1:]): s += math.radians(l2 / GRID - l1 / GRID) * (math.sin(math.radians(p1 / GRID)) + math.sin(math.radians(p2 / GRID))) / 2
    return abs(s) * R * R
def finish(rings):
    out = []
    for r in rings:
        s = simplify_ring(r)
        if len(s) >= 4 and abs(ring_area(s)) >= MIN_RING: out.append(s)
    return out
flat = lambda r: [v for p in r[:-1] for v in (round(p[0] / GRID, 2), round(p[1] / GRID, 2))]

zones_out = {}
for z in ZONES:
    rings = finish(zone_rings[z])
    if not rings:                                                               # a region smaller than the speck limit keeps its largest ring
        rings = [max((simplify_ring(r) for r in zone_rings[z]), key=lambda s: abs(ring_area(s)))]
    if not rings or len(rings[0]) < 4: fail(f'zone {z} has empty geometry after simplification')
    big = max(rings, key=lambda s: abs(ring_area(s)))
    xs, ys = [p[0] / GRID for r in rings for p in r], [p[1] / GRID for r in rings for p in r]
    P = [proj(p) for p in big]; A = sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(P, P[1:])) / 2
    cx = sum((x1 + x2) * (x1 * y2 - x2 * y1) for (x1, y1), (x2, y2) in zip(P, P[1:])) / (6 * A)
    cy = sum((y1 + y2) * (x1 * y2 - x2 * y1) for (x1, y1), (x2, y2) in zip(P, P[1:])) / (6 * A)
    zones_out[str(z)] = {'name': REGIONS[str(z)]['name'], 'state': STATE_OF[z], 'sa2s': used[z],
                         'bbox': [round(min(xs), 2), round(min(ys), 2), round(max(xs), 2), round(max(ys), 2)],
                         'centre': [round(cx / COS, 2), round(cy, 2)], 'rings': [flat(r) for r in rings]}

# states: the zone rings regrouped, inner borders cancelled again; the same arcs, so the same simplified lines
states_out = {}
for st in sorted(set(STATE_OF.values())):
    E = collections.Counter()
    for z in ZONES:
        if STATE_OF[z] != st: continue
        for ring in zone_rings[z]:
            for p, q in zip(ring, ring[1:]):
                if E[(q, p)] > 0: E[(q, p)] -= 1
                else: E[(p, q)] += 1
    states_out[str(st)] = {'name': REGIONS[str(st)]['name'], 'rings': [flat(r) for r in finish(chain(E))]}

# ---- towns: the two most populous places of 2025 in each region --------------------------------------------------------------------------------------
# The brief asks for the two most populous SA2s with " - " suffixes trimmed. Ranked one by one, SA2s name growth suburbs (Schofields and Marsden Park
# for Sydney, Gympie Surrounds and Bargara for Burnett Mary), so SA2 populations (ABS ERP 2025) are first summed by place:
#   * inside a Greater Capital City, the SA4 name before " - " (Sydney, Central Coast, Ipswich; the ACT is Canberra), but a region holding less than
#     half of that city's people (an outer fringe) uses the SA2's own name instead, so Avon shows Bullsbrook, not Perth;
#   * elsewhere, the SA3 name before " - " when the SA3 is a town: an SA2 of it is named after it, or it holds 20 people a km2 or more
#     (Bundaberg, Hervey Bay, Townsville);
#   * otherwise the SA2 name before " - ", without "Surrounds" (Roma, Longreach, Karratha), as the brief has it.
# "(Qld)" and similar state tags are dropped. The two largest places are named.
pop = {r['sa2_code']: float(r['2025'] or 0) for r in rd('data/sa2/population_erp.csv')}
trim = lambda n: re.sub(r'\s*\((NSW|Vic\.|Qld|SA|WA|Tas\.|NT|ACT)\)$', '', n.split(' - ')[0]).strip()
info = {a['SA2_CODE21']: a for a in attrs}
sa3_named, sa3_pop, sa3_km2 = collections.defaultdict(bool), collections.Counter(), collections.Counter()
city_pop, city_zone_pop = collections.Counter(), collections.Counter()
city = lambda a: a['GCC_NAME21'][len('Greater '):] if a['GCC_NAME21'].startswith('Greater ') else None
for a in attrs:
    c3 = a['SA3_CODE21']; sa3_named[c3] |= trim(a['SA2_NAME21']).startswith(trim(a['SA3_NAME21']))
    sa3_pop[c3] += pop.get(a['SA2_CODE21'], 0); sa3_km2[c3] += float(a['AREASQKM21'] or 0)
    if city(a) and trim(a['SA4_NAME21']) == city(a):
        city_pop[city(a)] += pop.get(a['SA2_CODE21'], 0)
        if a['SA2_CODE21'] in sa2_zone: city_zone_pop[(city(a), sa2_zone[a['SA2_CODE21']])] += pop.get(a['SA2_CODE21'], 0)
def town(s):
    a = info.get(s)
    if not a: return None
    if a['GCC_NAME21'] == 'Australian Capital Territory': return 'Canberra'
    if city(a):
        t = trim(a['SA4_NAME21'])
        if t != city(a) or city_zone_pop[(t, sa2_zone[s])] >= city_pop[t] / 2: return t
    elif sa3_named[a['SA3_CODE21']] or sa3_pop[a['SA3_CODE21']] >= 20 * sa3_km2[a['SA3_CODE21']]: return trim(a['SA3_NAME21'])
    return re.sub(r'\s+Surrounds$', '', trim(a['SA2_NAME21']))
towns_out = {}
for z in ZONES:
    tally = collections.Counter()
    for s, zz in sa2_zone.items():
        t = town(s) if zz == z else None
        if t: tally[t] += pop.get(s, 0)
    towns_out[str(z)] = [t for t, n in tally.most_common(2) if n > 0]

# ---- checks and output -------------------------------------------------------------------------------------------------------------------------------------
if len(zones_out) != 53: fail(f'{len(zones_out)} regions, expected 53')
if sorted(int(k) for k in zones_out) != ZONES: fail('zone codes differ from the releases')
for k, v in zones_out.items():
    if not v['rings'] or any(len(r) < 6 for r in v['rings']): fail(f'zone {k} has an empty or degenerate ring')
    if len(towns_out[k]) < 1: fail(f'zone {k} has no town')
diffs = []
for z in ZONES:
    reg = REGIONS[str(z)]; total = sum(reg['land'].values())
    geo = sum(km2(r) * (1 if ring_area(r) > 0 else -1) for r in zone_rings[z])
    geo = abs(geo); sa2 = sum(sa2_area[s] for s, zz in sa2_zone.items() if zz == z)
    diffs.append((abs(geo - total) / total, z, reg['name'], total, geo, sa2))
os.makedirs(OUT, exist_ok=True)
doc = {'note': 'Generated by web/scripts/make-mockup-data.py from ABS ASGS 2021 SA2 boundaries (CC BY 4.0). Each SA2 is given to the zone holding most of its area, so borders follow SA2s, not the 2011 NRM lines exactly. Rings are flat [lon, lat, lon, lat, ...], closed implicitly; draw with x = lon * cos(25 deg), y = lat.',
       'zones': zones_out, 'states': states_out}
zp, tp = os.path.join(OUT, 'zones.json'), os.path.join(OUT, 'towns.json')
json.dump(doc, open(zp, 'w'), separators=(',', ':'))
json.dump({'note': 'The two most populous SA2s of each region in 2025 (ABS ERP), named by the part before " - ". Generated by web/scripts/make-mockup-data.py.', 'towns': towns_out}, open(tp, 'w'), separators=(',', ':'), ensure_ascii=False)
sz, st_ = os.path.getsize(zp), os.path.getsize(tp)
if sz + st_ > 250_000: fail(f'map and towns are {sz + st_:,} bytes, over 250 KB')
pts = sum(len(r) // 2 for v in zones_out.values() for r in v['rings'])
print(f'ok: 53 regions from {sum(used.values())} SA2s, {pts:,} points, {sum(len(v["rings"]) for v in zones_out.values())} rings; zone codes match all {len(manifest["releases"])} releases')
d = max(diffs)
print(f'largest area difference against the release total land: {d[2]} (zone {d[1]}): release {d[3]:,.0f} km2, dissolved SA2 geometry {d[4]:,.0f} km2 ({d[0] * 100:+.1f}% off), SA2 areas assigned {d[5]:,.0f} km2')
print('median area difference: {:.1f}%'.format(sorted(x[0] for x in diffs)[26] * 100))
print(f'files: {zp} {sz:,} bytes; {tp} {st_:,} bytes; total {sz + st_:,} bytes')
