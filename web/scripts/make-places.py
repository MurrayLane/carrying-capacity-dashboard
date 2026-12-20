#!/usr/bin/env python3
"""Town and postcode search data for the dashboard (brief B165): which of the 53 regions a town of about 5,000 people or more, or a postcode, lies in.

Usage (from the repository root):  python3 -I web/scripts/make-places.py [RAW_DIR] [OUT_FILE]
  RAW_DIR   default data/abs_places_2021/raw (the four ABS files, one folder each; data/abs_places_2021/README.md lists URLs and sha256)
  OUT_FILE  default web/src/data/places.json
Reads local files only; no network.

Method:
  * Region of an SA2: the larger share of the SA2's area, exactly as web/scripts/make-map-data.py does it (data/nrm2011/land_use_by_sa2_nrm2011_piece.csv
    and pipeline/land/zone_to_nrm2011.json).
  * Population: ABS Census 2021 Mesh Block Counts (Person, place of enumeration), summed to SA1 and to postcode.
  * Town: an ABS Urban Centre and Locality 2021 (SA1 allocation file). Its population is the sum over its SA1s; it goes to the region holding most of that
    population (each SA1 is in one SA2, each SA2 in one region). Towns of 5,000 or more are kept. Each town carries its state (ABS STATE_NAME_2021,
    written NSW, Vic, Qld, SA, WA, Tas, NT, ACT), so " (NSW)" style suffixes are dropped. Display names (brief B166): an ABS town split by a state
    border, "A - B (A Part)", is shown by the part's own name, "A" (so "Gold Coast - Tweed Heads (Tweed Heads Part)" is "Tweed Heads"). Twin-town
    names such as "Kalgoorlie - Boulder" stay whole: ABS counts each as one town, and both halves are found by typing either.
  * Postcode: an ABS Postal Area 2021 (Mesh Block allocation file); the region holding most of the postal area's population, by Mesh Block (each Mesh
    Block is in one SA2). Postal areas with no population are left out.
Prints counts, towns that cross regions, and the spot checks.
"""
import collections, csv, json, os, re, sys, openpyxl

ROOT = os.getcwd()
RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'data/abs_places_2021/raw')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'web/src/data/places.json')
MIN_POP = 5000
fail = lambda m: sys.exit('CHECK FAILED: ' + m)

def rows(path, sheet=None, header_first_col=None):
    """Yield dict rows; the header row is the first row whose first cell is header_first_col (or the first row)."""
    wb = openpyxl.load_workbook(path, read_only=True)
    for ws in ([wb[sheet]] if sheet else wb.worksheets):
        head = None
        for r in ws.iter_rows(values_only=True):
            if head is None:
                if r and (header_first_col is None or r[0] == header_first_col): head = list(r)
                continue
            if r and r[0] is not None: yield dict(zip(head, r))

# ---- SA2 to region (same as make-map-data.py) ----------------------------------------------------------------------------------------------------
zones = json.load(open(os.path.join(ROOT, 'web/src/data/zones.json')))['zones']
ZONES = sorted(int(z) for z in zones)
M = {int(z): v for z, v in json.load(open(os.path.join(ROOT, 'pipeline/land/zone_to_nrm2011.json')))['zones'].items()}
if sorted(M) != ZONES: fail('zone_to_nrm2011.json and zones.json list different regions')
nrm_zone = {n: z for z, ns in M.items() for n in ns}
area = collections.defaultdict(lambda: collections.defaultdict(float)); seen = set()
for r in csv.DictReader(open(os.path.join(ROOT, 'data/nrm2011/land_use_by_sa2_nrm2011_piece.csv'), newline='')):
    key = (r['zone_name'], r['nrmr_code_2011'])
    if key in seen: continue
    seen.add(key); z = nrm_zone.get(int(r['nrmr_code_2011']))
    if z is not None: area[r['zone_name']][z] += float(r['area_km2'])
sa2_zone = {s: max(zs, key=zs.get) for s, zs in area.items() if zs}

# ---- mesh block to SA1, SA2; population ------------------------------------------------------------------------------------------------------------
mb_sa1, mb_sa2, sa2_name = {}, {}, {}
for r in rows(os.path.join(RAW, 'mb/MB_2021_AUST.xlsx')):
    mb_sa1[r['MB_CODE_2021']] = r['SA1_CODE_2021']; mb_sa2[r['MB_CODE_2021']] = r['SA2_CODE_2021']; sa2_name[r['SA2_CODE_2021']] = r['SA2_NAME_2021']
mb_pop = {}
for r in rows(os.path.join(RAW, 'counts/Mesh Block Counts, 2021.xlsx'), header_first_col='MB_CODE_2021'):
    if r['Person'] is not None: mb_pop[str(r['MB_CODE_2021'])] = int(r['Person'])
if sum(mb_pop.values()) < 25e6: fail(f'Mesh Block Counts total {sum(mb_pop.values())} is too small')
print('mesh blocks', len(mb_sa1), 'with counts', len(mb_pop), 'persons', sum(mb_pop.values()))
sa1_sa2_pop = collections.defaultdict(collections.Counter); sa1_pop = collections.Counter(); sa1_zone_pop = collections.defaultdict(collections.Counter)
for mb, p in mb_pop.items():
    s1 = mb_sa1.get(mb)
    if s1 is None: continue
    sa1_pop[s1] += p; sa1_sa2_pop[s1][mb_sa2[mb]] += p
    z = sa2_zone.get(mb_sa2[mb])
    if z is not None: sa1_zone_pop[s1][z] += p

def best(c):
    tot = sum(c.values()); z, v = max(c.items(), key=lambda kv: (kv[1], -kv[0]))
    return z, v / tot

# ---- towns -----------------------------------------------------------------------------------------------------------------------------------------
ucl_sa2, ucl_name, ucl_state, ucl_pop, ucl_zone = collections.defaultdict(collections.Counter), {}, {}, collections.Counter(), collections.defaultdict(collections.Counter)
for r in rows(os.path.join(RAW, 'ucl/UCL_SOSR_SOS_2021_AUST.xlsx')):
    c = r['UCL_CODE_2021']; n = r['UCL_NAME_2021']
    if n.startswith('Not in any') or n.startswith('Migratory') or n.startswith('Remainder'): continue
    ucl_name[c] = n; ucl_state[c] = r['STATE_NAME_2021']
    s1 = r['SA1_CODE_2021']; ucl_pop[c] += sa1_pop.get(s1, 0)
    for z, p in sa1_zone_pop.get(s1, {}).items(): ucl_zone[c][z] += p
    for a, p in sa1_sa2_pop.get(s1, {}).items(): ucl_sa2[c][a] += p
ST = {'New South Wales': 'NSW', 'Victoria': 'Vic', 'Queensland': 'Qld', 'South Australia': 'SA', 'Western Australia': 'WA', 'Tasmania': 'Tas',
      'Northern Territory': 'NT', 'Australian Capital Territory': 'ACT', 'Other Territories': 'OT'}
def clean(n):
    n = re.sub(r'\s*\((NSW|Vic\.|Qld|SA|WA|Tas\.|NT|ACT|OT)\)$', '', n)
    m = re.fullmatch(r'(.+?) - (.+?) \((.+?) Part\)', n)          # a town split by a state border: the part's own name
    return m.group(3) if m else n
kept = [c for c in ucl_name if ucl_pop[c] >= MIN_POP and ucl_zone[c]]
renamed = sorted((ucl_name[c], clean(ucl_name[c])) for c in kept if clean(ucl_name[c]) != ucl_name[c])
dup = collections.Counter((clean(ucl_name[c]), ST[ucl_state[c]]) for c in kept)
if max(dup.values()) > 1: fail(f'two towns share a name and state: {[k for k, v in dup.items() if v > 1]}')
towns, cross, town_sa2 = [], [], {}
for c in kept:
    z, share = best(ucl_zone[c]); nm = clean(ucl_name[c]); stt = ST[ucl_state[c]]
    towns.append([nm, z, ucl_pop[c], stt]); town_sa2[f'{nm}, {stt}'] = [sa2_name[a] for a, _ in ucl_sa2[c].most_common(3)]
    if share < 0.999: cross.append((nm, ucl_pop[c], {zones[str(k)]['name']: round(v / sum(ucl_zone[c].values()), 3) for k, v in ucl_zone[c].most_common()}))
towns.sort(key=lambda t: (t[0].lower(), t[3], t[1]))

# ---- postcodes -------------------------------------------------------------------------------------------------------------------------------------
poa_zone = collections.defaultdict(collections.Counter); poa_sa2 = collections.defaultdict(collections.Counter); poa_all = set()
for r in rows(os.path.join(RAW, 'poa/POA_2021_AUST.xlsx')):
    code = str(r['POA_CODE_2021']); mb = str(r['MB_CODE_2021'])
    if not re.fullmatch(r'\d{4}', code): continue
    poa_all.add(code); z = sa2_zone.get(mb_sa2.get(mb)); p = mb_pop.get(mb, 0)
    if z is not None and p: poa_zone[code][z] += p; poa_sa2[code][mb_sa2[mb]] += p
postcodes = {c: best(zs)[0] for c, zs in sorted(poa_zone.items())}
poa_cross = [(c, {zones[str(k)]['name']: round(v / sum(zs.values()), 2) for k, v in zs.most_common(3)}) for c, zs in poa_zone.items() if best(zs)[1] < 0.8]

out = {'note': 'Towns: ABS Urban Centres and Localities 2021 of 5,000 people or more, with Census 2021 population (sum of Mesh Block counts over the SA1s allocated to the town); '
       'each goes to the region holding most of that population. Postcodes: ABS Postal Areas 2021, each to the region holding most of the postal area\'s Census 2021 population. '
       'A Mesh Block or SA1 sits in one SA2, and an SA2 in the region holding most of its area (the same assignment as the map). Source: ABS ASGS Edition 3 allocation files and '
       'Census 2021 Mesh Block Counts, CC BY 4.0. Each town is [name, region, population, state]. Names are ABS names without the state tag; a town split by a state border '
       'is named by its part ("Tweed Heads" for "Gold Coast - Tweed Heads (Tweed Heads Part)"); twin-town names such as "Kalgoorlie - Boulder" stay whole.',
       'towns': towns, 'postcodes': postcodes}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(out, open(OUT, 'w'), separators=(',', ':'), ensure_ascii=False)
print(f'towns kept {len(towns)} of {len(ucl_name)} localities; postcodes {len(postcodes)} of {len(poa_all)} postal areas; file {os.path.getsize(OUT)} bytes')
print('display names changed from ABS names:')
for a, b in renamed: print(f'  {a} -> {b}')
print('towns split across regions (<99.9% in one):')
for n, p, d in sorted(cross, key=lambda x: -x[1]): print(f'  {n} ({p}): {d}')
print('postcodes under 80% in one region:', len(poa_cross))
reg = lambda z: f'{z} {zones[str(z)]["name"]}'
for q in ['Alice Springs', 'Newcastle', 'Gold Coast', 'Tweed Heads', 'Canberra', 'Maryborough', 'Sunshine Coast', 'Broome', 'Bathurst', 'Lismore', 'Port Macquarie', 'Karratha']:
    print('TOWN', q, [(t[0], t[3], t[2], reg(t[1]), town_sa2[f'{t[0]}, {t[3]}']) for t in towns if q.lower() in t[0].lower()])
for pc in ['0870', '2300', '4217', '6725', '2795', '3000', '6000', '5000', '7000', '2600', '4870', '2480', '3550', '6430']:
    print('POA', pc, reg(postcodes[pc]) if pc in postcodes else None, [sa2_name[a] for a, _ in poa_sa2[pc].most_common(3)] if pc in poa_zone else '')
print('postal areas left out (no population):', sorted(poa_all - set(postcodes)))
