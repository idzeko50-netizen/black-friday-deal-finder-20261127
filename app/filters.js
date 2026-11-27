// Filtering and sorting for the deal list. A filter is a plain object:
// { query, category, store, minDiscount, sort }. Every field is optional and
// "all" means no restriction, so an empty filter returns every deal.

import { percentOff } from './format.js';

export function blankFilter() {
  return { query: '', category: 'all', store: 'all', minDiscount: 0, sort: 'best' };
}

export function applyFilter(allDeals, filter) {
  const q = filter.query.trim().toLowerCase();
  const kept = allDeals.filter((d) => {
    if (filter.category !== 'all' && d.category !== filter.category) return false;
    if (filter.store !== 'all' && d.store !== filter.store) return false;
    if (percentOff(d) < filter.minDiscount) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return sortDeals(kept, filter.sort);
}

export function sortDeals(shown, sort) {
  const copy = [...shown];
  if (sort === 'discount') return copy.sort((a, b) => percentOff(b) - percentOff(a));
  if (sort === 'price-low') return copy.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') return copy.sort((a, b) => b.price - a.price);
  if (sort === 'saving') return copy.sort((a, b) => b.was - b.price - (a.was - a.price));
  // "best" puts new lows first, then the biggest discounts.
  const rank = (d) => (d.signal === 'NEW LOW' ? 0 : d.signal === 'STRONG PRICE' ? 1 : 2);
  return copy.sort((a, b) => rank(a) - rank(b) || percentOff(b) - percentOff(a));
}

// How many deals each filter value would show, for the counts beside the
// controls. Computed against the other filters, so the numbers stay honest.
export function countsBy(allDeals, filter, field) {
  const base = { ...filter, [field]: 'all', minDiscount: 0 };
  const pool = applyFilter(allDeals, { ...base, sort: 'best' });
  const counts = {};
  for (const d of pool) counts[d[field]] = (counts[d[field]] ?? 0) + 1;
  return counts;
}
