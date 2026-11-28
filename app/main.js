// main.js — one job: wire the page together. Reads the hash into filter state,
// renders the grid, the hero stats and the showdown table, and keeps the
// hash in sync so a filtered view or a deal detail can be shared and screenshotted.

import { DEALS, SHOWDOWNS, CATEGORIES, STORES, CHECKED_ON } from './deals.js';
import { applyFilters, applySort, readStateFromHash, writeStateToHash } from './filters.js';
import { renderGrid, renderHeroStats, renderDetail, money } from './render.js';
import { renderShowdowns } from './compare.js';

const grid = document.getElementById('grid');
const count = document.getElementById('count');
const stats = document.getElementById('stats');
const detail = document.getElementById('detail');
const showdownsEl = document.getElementById('showdowns');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const discountSelect = document.getElementById('discount');
const verdictSelect = document.getElementById('verdict');
const sortSelect = document.getElementById('sort');
const checkedNote = document.getElementById('checked-note');

let state = readStateFromHash();

function fillSelect(select, values) {
  select.innerHTML = values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

function syncControls() {
  searchInput.value = state.query;
  categorySelect.value = state.category;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  verdictSelect.value = state.verdict;
  sortSelect.value = state.sort;
}

function render() {
  const filtered = applySort(applyFilters(DEALS, state), state.sort);
  renderGrid(filtered, grid, count);
  renderHeroStats(DEALS, stats);
  const deal = state.deal ? DEALS.find((d) => d.id === state.deal) : null;
  renderDetail(deal ?? null, detail);
  if (deal) detail.scrollIntoView({ block: 'start' });
  writeStateToHash(state);
}

function onControlChange() {
  state = {
    ...state,
    query: searchInput.value,
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number.parseInt(discountSelect.value, 10),
    verdict: verdictSelect.value,
    sort: sortSelect.value,
  };
  render();
}

fillSelect(categorySelect, CATEGORIES);
fillSelect(storeSelect, STORES);
showdownsEl.innerHTML = renderShowdowns(SHOWDOWNS, money);
checkedNote.textContent = `All ${DEALS.length} prices were checked on ${CHECKED_ON} at the named store or in a deals source that names the store and the price.`;

searchInput.addEventListener('input', onControlChange);
categorySelect.addEventListener('change', onControlChange);
storeSelect.addEventListener('change', onControlChange);
discountSelect.addEventListener('change', onControlChange);
verdictSelect.addEventListener('change', onControlChange);
sortSelect.addEventListener('change', onControlChange);

grid.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#deal="]');
  if (!link) return;
  event.preventDefault();
  state.deal = link.getAttribute('href').slice('#deal='.length);
  render();
});

detail.addEventListener('click', (event) => {
  if (event.target.closest('.close')) {
    event.preventDefault();
    state.deal = '';
    render();
  }
});

window.addEventListener('hashchange', () => {
  state = readStateFromHash();
  syncControls();
  render();
});

syncControls();
render();
