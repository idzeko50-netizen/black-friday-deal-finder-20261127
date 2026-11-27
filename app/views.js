// HTML for every page, built from the deal data. Every value that comes from
// the data is escaped before it reaches the page; links to stores are plain
// <a href> links, never loads.

import { categories, stores } from './data.js';
import { checkedLabel, escapeHtml, percentOff, saved, signalClass, usd } from './format.js';
import { countsBy } from './filters.js';

function signalChip(deal) {
  return `<span class="signal ${signalClass(deal.signal)}">${escapeHtml(deal.signal)}</span>`;
}

function priceLine(deal) {
  return `<p class="price"><span class="now">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="off">${percentOff(deal)}% off</span></p>`;
}

export function dealCard(deal) {
  return `<li class="card">
  <a class="card-title" href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a>
  <p class="meta"><span class="store">${escapeHtml(deal.store)}</span> · <span class="cat">${escapeHtml(deal.category)}</span></p>
  ${priceLine(deal)}
  <p class="verdict">${signalChip(deal)} <span class="evidence">${escapeHtml(deal.evidence)}</span></p>
  <p class="checked">Checked ${checkedLabel(deal.checked)} · <a href="${escapeHtml(deal.sourceUrl)}" rel="noopener">read in ${escapeHtml(deal.source)}</a></p>
  <p class="actions"><a class="store-link" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} ↗</a></p>
</li>`;
}

function option(value, label, selected) {
  return `<option value="${escapeHtml(value)}"${selected === value ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}

export function toolbar(allDeals, filter) {
  const catCounts = countsBy(allDeals, filter, 'category');
  const storeCounts = countsBy(allDeals, filter, 'store');
  const catOptions = ['all', ...categories]
    .map((c) => option(c, c === 'all' ? `All categories (${allDeals.length})` : `${c} (${catCounts[c] ?? 0})`, filter.category))
    .join('');
  const storeOptions = ['all', ...stores]
    .map((s) => option(s, s === 'all' ? `All stores (${allDeals.length})` : `${s} (${storeCounts[s] ?? 0})`, filter.store))
    .join('');
  const discountOptions = [0, 20, 30, 40, 50]
    .map((n) => option(String(n), n === 0 ? 'Any discount' : `${n}% off or more`, String(filter.minDiscount)))
    .join('');
  const sortOptions = [
    ['best', 'Best deals first'],
    ['discount', 'Biggest % off'],
    ['saving', 'Biggest saving'],
    ['price-low', 'Lowest price'],
    ['price-high', 'Highest price'],
  ]
    .map(([v, label]) => option(v, label, filter.sort))
    .join('');
  return `<form class="toolbar" id="toolbar">
  <label class="search">Search deals <input type="search" name="query" value="${escapeHtml(filter.query)}" placeholder="Try “headphones”, “LEGO”, “TV”…"></label>
  <label>Category <select name="category">${catOptions}</select></label>
  <label>Store <select name="store">${storeOptions}</select></label>
  <label>Discount <select name="minDiscount">${discountOptions}</select></label>
  <label>Sort <select name="sort">${sortOptions}</select></label>
</form>`;
}

export function listPage(allDeals, shown, filter) {
  const best = Math.max(...allDeals.map((d) => percentOff(d)));
  const newLows = allDeals.filter((d) => d.signal === 'NEW LOW').length;
  const totalSaved = allDeals.reduce((sum, d) => sum + saved(d), 0);
  const countLine =
    shown.length === allDeals.length
      ? `${shown.length} deals, checked today`
      : `${shown.length} of ${allDeals.length} deals match`;
  const body =
    shown.length === 0
      ? `<p class="empty">Nothing matches those filters. Loosen the discount, pick another store, or clear the search — every deal on this page was checked today, so the list only shrinks when a filter asks it to.</p>`
      : `<ul class="grid">${shown.map(dealCard).join('')}</ul>`;
  return `<section class="masthead">
  <p class="dateline">Black Friday · Friday 27 November 2026 · Prices checked today, in UTC</p>
  <h1>The Friday Cut</h1>
  <p class="standfirst">Thirty-one Black Friday deals, each one read at its store today — sale price, usual price, the discount that adds up, and an honest call on whether it is really a deal.</p>
  <dl class="stats">
    <div><dt>Deals checked</dt><dd>${allDeals.length}</dd></div>
    <div><dt>New lows</dt><dd>${newLows}</dd></div>
    <div><dt>Biggest cut</dt><dd>${best}%</dd></div>
    <div><dt>Total saving</dt><dd>${usd(totalSaved)}</dd></div>
  </dl>
</section>
${toolbar(allDeals, filter)}
<p class="count" aria-live="polite">${escapeHtml(countLine)}</p>
${body}`;
}

export function dealPage(deal, allDeals) {
  const others = allDeals.filter((d) => d.id !== deal.id && d.category === deal.category).slice(0, 3);
  const more =
    others.length === 0
      ? ''
      : `<section class="more"><h2>More ${escapeHtml(deal.category)}</h2><ul class="grid">${others.map(dealCard).join('')}</ul></section>`;
  return `<p class="back"><a href="#/">&larr; All ${allDeals.length} deals</a></p>
<article class="detail">
  <p class="meta"><span class="store">${escapeHtml(deal.store)}</span> · <span class="cat">${escapeHtml(deal.category)}</span></p>
  <h1>${escapeHtml(deal.title)}</h1>
  ${priceLine(deal)}
  <p class="save-line">You save ${usd(saved(deal))} against the usual ${usd(deal.was)}.</p>
  <p class="verdict big">${signalChip(deal)} <span class="evidence">${escapeHtml(deal.evidence)}</span></p>
  ${deal.note ? `<p class="note">${escapeHtml(deal.note)}</p>` : ''}
  <dl class="facts">
    <div><dt>Store</dt><dd>${escapeHtml(deal.store)}</dd></div>
    <div><dt>Sale price</dt><dd>${usd(deal.price)}</dd></div>
    <div><dt>Usual price</dt><dd>${usd(deal.was)}</dd></div>
    <div><dt>Discount</dt><dd>${percentOff(deal)}% off</dd></div>
    <div><dt>Checked</dt><dd>${checkedLabel(deal.checked)}</dd></div>
    <div><dt>Price read in</dt><dd><a href="${escapeHtml(deal.sourceUrl)}" rel="noopener">${escapeHtml(deal.source)}</a></dd></div>
  </dl>
  <p class="actions"><a class="store-link big" href="${escapeHtml(deal.url)}" rel="noopener">See it at ${escapeHtml(deal.store)} ↗</a></p>
  <p class="fine">The price above is the one the store or the deals source showed when it was checked at ${checkedLabel(deal.checked)}. Prices move — the store page is the final word.</p>
</article>
${more}`;
}

export function missingPage() {
  return `<h1>That deal is not on the list</h1>
<p>There is no deal at this address. <a href="#/">See all the deals</a>.</p>`;
}
