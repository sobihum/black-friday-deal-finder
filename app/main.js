// FridayFinds routing, filtering and sorting. The deal list lives at #/ with
// its filter state in the hash query (e.g. #/?cat=Audio&min=40), so a filtered
// view can be linked or screenshotted again exactly. One deal lives at
// #/deal/<id>. No network is used: everything comes from data.js.
//
//   #/                       the list, default sort: new lows, then biggest discount
//   #/?q=airpods&cat=Audio   the list, filtered
//   #/deal/<id>              one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { dealCards, dealPage, homePage, missingPage } from './views.js';

const app = document.getElementById('app');
const TOTAL_DEALS = deals.length;
const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();

const DEFAULT_STATE = { q: '', cat: '', store: '', min: '', sort: 'best' };

function readHashState() {
  const state = { ...DEFAULT_STATE };
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query ?? '');
  if (path.startsWith('deal/')) {
    return { route: 'deal', id: decodeURIComponent(path.slice(5)), state };
  }
  state.q = params.get('q') ?? '';
  state.cat = CATEGORIES.includes(params.get('cat') ?? '') ? params.get('cat') : '';
  state.store = STORES.includes(params.get('store') ?? '') ? params.get('store') : '';
  state.min = ['25', '40', '50'].includes(params.get('min') ?? '') ? params.get('min') : '';
  state.sort = ['best', 'discount', 'price', 'newlow', 'az'].includes(params.get('sort') ?? '')
    ? params.get('sort')
    : 'best';
  return { route: 'list', id: null, state };
}

function writeHashState(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min) params.set('min', state.min);
  if (state.sort !== 'best') params.set('sort', state.sort);
  const query = params.toString();
  const next = '#/' + (query ? `?${query}` : '');
  if (location.hash !== next) history.replaceState(null, '', next);
}

function matchesSearch(d, q) {
  const needle = q.trim().toLowerCase();
  if (!needle) return true;
  return `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(needle);
}

function discountOf(d) {
  return (1 - d.price / d.was) * 100;
}

function applyFilters(all, state) {
  return all.filter(
    (d) =>
      matchesSearch(d, state.q) &&
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      (state.min === '' || discountOf(d) >= Number(state.min)),
  );
}

const SIGNAL_RANK = { 'new-low': 0, strong: 1, routine: 2 };

function sortDeals(shown, sort) {
  const byDiscount = (a, b) => discountOf(b) - discountOf(a);
  const sorted = [...shown];
  if (sort === 'price') sorted.sort((a, b) => a.price - b.price || byDiscount(a, b));
  else if (sort === 'newlow') sorted.sort((a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || byDiscount(a, b));
  else if (sort === 'az') sorted.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'discount') sorted.sort(byDiscount);
  else sorted.sort((a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || byDiscount(a, b));
  return sorted;
}

function renderList(state) {
  const shown = sortDeals(applyFilters(deals, state), state.sort);
  app.innerHTML = homePage(state, shown, TOTAL_DEALS, STORES.length, CATEGORIES, STORES);
  document.title = 'FridayFinds — Black Friday deal finder';
  const search = app.querySelector('#search');
  const results = app.querySelector('#results');
  let searchTimer = null;
  search.addEventListener('input', () => {
    state.q = search.value;
    const fresh = sortDeals(applyFilters(deals, state), state.sort);
    results.innerHTML = dealCards(fresh);
    const count = app.querySelector('.result-count');
    if (count) count.innerHTML = `<strong>${fresh.length}</strong> of ${TOTAL_DEALS} deals shown`;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => writeHashState(state), 500);
  });
  for (const [id, key] of [['#filter-cat', 'cat'], ['#filter-store', 'store'], ['#filter-min', 'min'], ['#filter-sort', 'sort']]) {
    app.querySelector(id).addEventListener('change', (event) => {
      state[key] = event.target.value;
      writeHashState(state);
      render();
    });
  }
}

function render() {
  window.__shotReady = false;
  const { route, id, state } = readHashState();
  if (route === 'deal') {
    const found = deals.find((d) => d.id === id);
    document.title = `${found ? found.title : 'Not found'} | FridayFinds`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
