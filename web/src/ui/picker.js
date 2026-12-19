// Place picker: a combobox with type-to-search over Australia, the states and the 53 regions (WAI-ARIA combobox pattern, list autocomplete).
// Each region shows its main towns, and searching a town finds its region. The field holds the place's name; its towns show in the list
// and, on the dashboard, in full under the field (a long name with its towns would not fit in the field).
import { h } from '../lib.js';

const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const caret = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', 'M2 4l4 4 4-4'); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.6'); s.append(p); return s; };

/**
 * @param items  [{ id, label, towns, kind: 'nation'|'state'|'region', group }] in display order
 * @param onPick (id) => void
 */
export function makePicker({ items, onPick, inputId = 'place' }) {
  const listId = `${inputId}-list`;
  const input = h('input', { id: inputId, type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: 'false', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': listId, 'aria-describedby': `${inputId}-hint` });
  const list = h('ul', { id: listId, role: 'listbox', class: 'listbox', 'aria-label': 'Places', hidden: true });
  const btn = h('button', { type: 'button', class: 'combo-caret', tabindex: '-1', 'aria-label': 'Show all places' }, caret());
  let current = null, shown = [], active = -1;
  const text = it => it.towns && it.towns.length ? `${it.label} (${it.towns.join(', ')})` : it.label;

  function highlight(str, q) {
    if (!q) return [str];
    const i = fold(str).indexOf(q); if (i < 0) return [str];
    return [str.slice(0, i), h('mark', {}, str.slice(i, i + q.length)), str.slice(i + q.length)];
  }
  function render(q) {
    const f = fold(q.trim());
    const match = it => !f || fold(it.label).includes(f) || (it.towns || []).some(t => fold(t).includes(f)) || fold(it.group || '').includes(f);
    shown = items.filter(match);
    // rank: label starts with the query, then a word of the label or a town starts with it, then anything containing it
    if (f) {
      const score = it => { const l = fold(it.label); if (l.startsWith(f)) return 0; if (l.split(/[\s-]+/).some(w => w.startsWith(f))) return 1; if ((it.towns || []).some(t => fold(t).startsWith(f))) return 2; return 3; };
      shown = shown.map((it, i) => [score(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    }
    const kids = []; let lastGroup = null;
    shown.forEach((it, i) => {
      if (!f && it.kind === 'region' && it.group !== lastGroup) { kids.push(h('li', { class: 'grp', role: 'presentation' }, `Regions of ${it.group}`)); lastGroup = it.group; }
      const towns = it.towns && it.towns.length ? h('span', { class: 'towns' }, ' (', ...highlight(it.towns.join(', '), f), ')') : null;
      const li = h('li', { id: `${listId}-${it.id}`, role: 'option', class: `opt-${it.kind}`, 'aria-selected': String(it.id === current), dataset: { i: String(i) } }, ...highlight(it.label, f), towns);
      li.addEventListener('pointerdown', e => { e.preventDefault(); choose(it); });
      kids.push(li);
    });
    if (!shown.length) kids.push(h('li', { class: 'empty', role: 'presentation' }, 'No place matches. Try a region, a state or a town.'));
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
  function choose(it) { close(); current = it.id; restore(); onPick(it.id); }
  function restore() { const it = items.find(x => x.id === current); input.value = it ? it.label : ''; input.title = it ? text(it) : ''; }

  input.addEventListener('focus', () => { input.select(); });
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
    h('p', { id: `${inputId}-hint`, class: 'combo-hint' }, 'Type to search: a region, a state or a town.'));
  return { el, input, set(id) { current = id; restore(); }, fullName: id => { const it = items.find(x => x.id === id); return it ? text(it) : ''; } };
}
