// The words of the answer: the multiple, and the people figures beside it. Kept apart from the page so a test can check every place.
import { fmt0, fmt1 } from './lib.js';

export const people = n => (n >= 1e6 ? `${fmt1(n / 1e6)} million` : fmt0(n));
export const pctText = p => (!Number.isFinite(p) ? 'more than any' : p >= 10 ? `${fmt0(p)}%` : `${fmt1(p)}%`);

/** What the place could support as a multiple of its current population (decision 172). The words always say which side of 1 the place is on, however close. */
export function multiple(cap, pop) {
  const ratio = cap / pop;
  if (ratio >= 1) {
    const t = ratio >= 10 ? fmt0(ratio) : [1, 2, 3].map(d => ratio.toFixed(d)).find(x => Number(x) > 1) || null;
    return t ? { v: `${t} times`, rest: 'its current population' } : { v: 'All', rest: 'of its current population' };
  }
  if (ratio < 0.1) return { v: pctText(ratio * 100), rest: 'of its current population' };
  const t = [1, 2, 3].map(d => ratio.toFixed(d)).find(x => Number(x) < 1);
  return t ? { v: t, rest: 'of its current population' } : { v: 'Just under', rest: 'its current population' };
}

const millions = (n, d) => `${new Intl.NumberFormat('en-AU', { minimumFractionDigits: d, maximumFractionDigits: d }).format(n / 1e6)} million`;
/** The capacity and the population as the sentence prints them. Figures in millions keep a decimal ("3.0 million"), and take more decimals
 *  when the multiple worked out from the printed figures would otherwise differ from the multiple printed (1.02 beside 3.1 and 3.0 million, which a reader divides to 1.03). */
export function sentenceFigures(cap, pop, m) {
  const plain = /^\d+(?:\.\d+)?(?: times)?$/.test(m.v) ? m.v.replace(' times', '') : null;
  let d = 1;
  if (plain && (cap >= 1e6 || pop >= 1e6) && pop > 0) {
    const k = (plain.split('.')[1] || '').length;
    const shown = (n, dd) => (n >= 1e6 ? Number((n / 1e6).toFixed(dd)) * 1e6 : Math.round(n));
    for (d = 1; d < 3; d++) if ((shown(cap, d) / shown(pop, d)).toFixed(k) === plain) break;
  }
  const f = n => (n >= 1e6 ? millions(n, d) : fmt0(n));
  return { cap: f(cap), pop: f(pop) };
}
