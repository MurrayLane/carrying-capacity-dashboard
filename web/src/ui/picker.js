// Place picker: a combobox with type-to-search over Australia, the states and the 53 regions (WAI-ARIA combobox pattern, list autocomplete).
// Each region shows its main towns, and searching a town finds its region. The field holds the place's name; its towns show in the list
// and, on the dashboard, in full under the field (a long name with its towns would not fit in the field).
// Towns and postcodes (decision 172, brief B166): setPlaces() adds every town of about 5,000 people or more and every postcode, from
// src/data/places.json, loaded after the first figures. A town shows as "Town, State: opens Region" and a 4-digit postcode as
// "Postcode 2300: opens Region"; choosing either opens the region. The order is set in search.js: Australia, the states and the regions
// always come first when they match, and a state's abbreviation (NSW, Vic, Qld, SA, WA, Tas, NT, ACT) finds that state first.
import { h } from '../lib.js';
import { fold, search, preparePlaces } from './search.js';

const caret = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M2 4l4 4 4-4'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.6'); s.append(p); return s; };

/**
 * @param items  [{ id, label, towns, kind: 'nation'|'state'|'region', group, abbr }] in display order; abbr: a state's abbreviations
 * @param onPick (id) => void
 * @param onNeedPlaces () => void, called when the field is first used, so the towns and postcodes can load if they have not yet
 */
export function makePicker({ items, onPick, onNeedPlaces, inputId = 'place' }) {
  const listId = `${inputId}-list`;
  const input = h('input', { id: inputId, type: 'text', role: 'combobox', placeholder: 'Region, state, town or postcode', autocomplete: 'off', spellcheck: 'false', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': listId, 'aria-describedby': `${inputId}-hint` });
  const list = h('ul', { id: listId, role: 'listbox', class: 'listbox', 'aria-label': 'Places', hidden: true });
  const btn = h('button', { type: 'button', class: 'combo-caret', tabindex: '-1', 'aria-label': 'Show all places' }, caret());
  let current = null, shown = [], active = -1, places = null;
  const byId = new Map(items.map(it => [it.id, it]));
  const text = it => it.towns && it.towns.length ? `${it.label} (${it.towns.join(', ')})` : it.label;

  function highlight(str, q) {
    if (!q) return [str];
    const i = fold(str).indexOf(q); if (i < 0) return [str];
    return [str.slice(0, i), h('mark', {}, str.slice(i, i + q.length)), str.slice(i + q.length)];
  }
  /** The towns and postcodes: places.json, { towns: [[name, region id, population, state], ...], postcodes: { '2300': region id, ... } }. */
  function setPlaces(data) {
    places = preparePlaces(data, z => byId.has(z));
    if (!list.hidden && input.value && document.activeElement === input) render(input.value);
  }
  const opens = zone => (byId.get(zone) || {}).label || '';
  function render(q) {
    const f = fold(q.trim()); let note;
    ({ shown, note } = search(items, places, q));
    const kids = []; let lastGroup = null;
    shown.forEach((it, i) => {
      if (!f && it.kind === 'region' && it.group !== lastGroup) { kids.push(h('li', { class: 'grp', role: 'presentation' }, `Regions of ${it.group}`)); lastGroup = it.group; }
      const towns = it.towns && it.towns.length ? h('span', { class: 'towns' }, ' (', ...highlight(it.towns.join(', '), f), ')') : null;
      const to = it.zone != null ? h('span', { class: 'opens' }, `: opens ${opens(it.zone)}`) : null;
      const li = h('li', { id: `${listId}-${it.id}`, role: 'option', class: `opt-${it.kind}`, 'aria-selected': String(it.id === current), dataset: { i: String(i) } }, ...highlight(it.label, it.kind === 'postcode' ? '' : f), towns, to);
      li.addEventListener('pointerdown', e => { e.preventDefault(); choose(it); });
      kids.push(li);
    });
    if (note) kids.push(h('li', { class: 'empty', role: 'presentation' }, note));
    list.replaceChildren(...kids);
    setActive(f ? 0 : shown.findIndex(it => it.id === current));
  }
  function setActive(i) {
    active = shown.length ? Math.max(-1, Math.min(i, shown.length - 1)) : -1;
    list.querySelectorAll('li.active').forEach(li => li.classList.remove('active'));
    if (active >= 0) {
      const li = list.querySelector(`#${CSS.escape(`${listId}-${shown[active].id}`)}`);
      li.classList.add('active'); input.setAttribute('aria-activedescendant', li.id);
      const top = li.offsetTop, bottom = top + li.offsetHeight;
      if (top < list.scrollTop) list.scrollTop = top - 24; else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight + 4;
    } else input.removeAttribute('aria-activedescendant');
  }
  const open = () => { list.hidden = false; input.setAttribute('aria-expanded', 'true'); };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  function choose(it) { const id = it.zone ?? it.id; close(); current = id; restore(); onPick(id); }
  function restore() { const it = items.find(x => x.id === current); input.value = it ? it.label : ''; input.title = it ? text(it) : ''; }

  input.addEventListener('focus', () => { input.select(); if (!places && onNeedPlaces) onNeedPlaces(); });
  input.addEventListener('click', () => { if (list.hidden) { render(''); open(); input.select(); } });
  input.addEventListener('input', () => { render(input.value); open(); });
  input.addEventListener('blur', () => { close(); restore(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (list.hidden) { render(''); open(); return; }
      setActive(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      if (!list.hidden && active >= 0) { e.preventDefault(); choose(shown[active]); }
    } else if (e.key === 'Escape') {
      if (!list.hidden) { e.preventDefault(); close(); restore(); input.select(); }
    } else if ((e.key === 'Home' || e.key === 'End') && !list.hidden && e.ctrlKey) {
      e.preventDefault(); setActive(e.key === 'Home' ? 0 : shown.length - 1);
    }
  });
  btn.addEventListener('pointerdown', e => { e.preventDefault(); if (list.hidden) { input.focus(); render(''); open(); } else close(); });

  const el = h('div', { class: 'combo' },
    h('label', { for: inputId }, 'Place'),
    h('div', { class: 'combo-field' }, input, btn, list),
    h('p', { id: `${inputId}-hint`, class: 'combo-hint' }, 'Type to search: a region, a state, a town or a postcode.'));
  return { el, input, setPlaces, set(id) { current = id; restore(); }, fullName: id => { const it = items.find(x => x.id === id); return it ? text(it) : ''; } };
}
