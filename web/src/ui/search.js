// The place search behind the picker (brief B166), with no page code so the tests can run it: which places, postcode and towns a typed query
// finds, in order. Matching is free of accents, case and punctuation, and finds the query anywhere in a name.
//   1. Australia, the states and the regions that match: a state's abbreviation (NSW, Vic, Qld, SA, WA, Tas, NT, ACT) finds that state first
//      and its regions next; then a name that starts with the query, then a word of the name or one of the region's main towns that does,
//      then any other match.
//   2. A postcode: all 4 digits (a Northern Territory postcode typed as 3 digits, such as 870, is read as 0870).
//   3. Towns of about 5,000 people or more (src/data/places.json): a name that starts with the query, then a word of it, then any other match,
//      larger towns first, at most MAX_TOWNS; a town already shown as one of its region's main towns is not listed again. A query of two or
//      more words may end with the state ("Maryborough Vic"); a state's abbreviation alone lists the state, not every town in it.
// A postcode or town carries `zone`, the region it opens.
export const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const norm = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();   // "Hunter Central" finds "Hunter - Central Rivers"
export const MAX_TOWNS = 10;                                            // typing more narrows them

/** places.json ({ towns: [[name, region id, population, state], ...], postcodes: { '2300': region id, ... } }) made ready for search(). */
export function preparePlaces(data, hasZone = () => true) {
  return {
    towns: data.towns.filter(t => hasZone(t[1])).map(([name, zone, pop, state], i) => ({ id: `t${i}`, kind: 'town', label: `${name}, ${state}`, name: fold(name), key: norm(`${name} ${state}`), zone, pop })),
    postcodes: data.postcodes,
  };
}

/**
 * @param items  [{ id, label, towns, kind, group, abbr }] Australia, the states and the regions, in display order
 * @param places preparePlaces() output, or null while it loads
 * @returns { shown: the matches in order, note: why nothing matched (or null) }
 */
export function search(items, places, q) {
  const f = fold(q.trim()), n = norm(q);
  if (!f) return { shown: items.slice(), note: null };
  const byId = new Map(items.map(it => [it.id, it]));
  const abbrOf = new Map(items.filter(it => it.abbr).map(it => [it.label, it.abbr.map(fold)]));   // a region's state, by the state's name
  const has = s => fold(s).includes(f) || (n !== '' && norm(s).includes(n));
  const abbrHit = it => (it.abbr || []).some(a => fold(a) === f);
  const groupAbbrHit = it => (abbrOf.get(it.group) || []).includes(f);
  const score = it => { if (abbrHit(it)) return -2; if (groupAbbrHit(it)) return -1; const l = fold(it.label); if (l.startsWith(f)) return 0; if (l.split(/[\s-]+/).some(w => w.startsWith(f))) return 1; if ((it.towns || []).some(t => fold(t).startsWith(f))) return 2; return 3; };
  const shown = items.map((it, i) => [it, i]).filter(([it]) => has(it.label) || (it.towns || []).some(has) || has(it.group || '') || abbrHit(it) || groupAbbrHit(it))
    .map(([it, i]) => [score(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  let note = null;
  const digits = /^\d+$/.test(n) ? n : null;
  if (!places) note = 'Loading towns and postcodes.';
  else if (digits) {
    const code = digits.length === 4 ? digits : /^[89]\d\d$/.test(digits) && places.postcodes[`0${digits}`] != null ? `0${digits}` : null;
    const zone = code ? places.postcodes[code] : null;
    if (zone != null && byId.has(zone)) shown.push({ id: `pc${code}`, kind: 'postcode', label: `Postcode ${code}`, zone });
    else note = digits.length === 4 ? `Postcode ${digits} is not in the list. Try the town's name.` : digits.length > 4 ? 'A postcode has 4 digits.' : 'Type all 4 digits of the postcode.';
  } else {
    const named = new Set(shown.flatMap(it => (it.towns || []).map(t => `${it.id}|${fold(t)}`)));
    const tscore = t => (t.name.startsWith(f) ? 0 : t.name.split(/[\s-]+/).some(w => w.startsWith(f)) ? 1 : 2);
    shown.push(...places.towns.filter(t => (t.name.includes(f) || (n.includes(' ') && t.key.includes(n))) && !named.has(`${t.zone}|${t.name}`))
      .sort((a, b) => tscore(a) - tscore(b) || b.pop - a.pop).slice(0, MAX_TOWNS));
  }
  return { shown, note: shown.length ? null : note || 'No place matches. Try a region, a state, a town or a postcode.' };
}
