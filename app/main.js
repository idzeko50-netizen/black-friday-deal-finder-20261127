// The deal finder in the browser: hash routes, live filtering, and the
// render loop. The deals live in data.js, so the page needs no network to
// show them; each deal links out to its store.
//
//   #/            the list, with search and filters
//   #/deal/<id>   one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { applyFilter, blankFilter } from './filters.js';
import { dealCard, dealPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');
const filter = blankFilter();

function readToolbar() {
  const form = app.querySelector('#toolbar');
  if (!form) return;
  filter.query = form.query.value;
  filter.category = form.category.value;
  filter.store = form.store.value;
  filter.minDiscount = Number(form.minDiscount.value);
  filter.sort = form.sort.value;
}

// Filtering only swaps the count line and the grid, so the search box keeps
// its focus and caret while you type.
function refreshResults() {
  const shown = applyFilter(deals, filter);
  const count = app.querySelector('.count');
  if (count) {
    count.textContent =
      shown.length === deals.length
        ? `${shown.length} deals, checked today`
        : `${shown.length} of ${deals.length} deals match`;
  }
  const old = app.querySelector('.grid, .empty');
  if (!old) return;
  if (shown.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent =
      'Nothing matches those filters. Loosen the discount, pick another store, or clear the search — every deal on this page was checked today, so the list only shrinks when a filter asks it to.';
    old.replaceWith(empty);
    return;
  }
  const grid = document.createElement('ul');
  grid.className = 'grid';
  grid.innerHTML = shown.map(dealCard).join('');
  old.replaceWith(grid);
}

function renderList() {
  const shown = applyFilter(deals, filter);
  app.innerHTML = listPage(deals, shown, filter);
  const form = app.querySelector('#toolbar');
  form.addEventListener('input', () => {
    readToolbar();
    refreshResults();
  });
  form.addEventListener('submit', (event) => event.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | The Friday Cut`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    document.title = 'The Friday Cut — Black Friday deals, checked today';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
