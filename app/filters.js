// filters.js — one job: turn the raw deal list into the list the page shows.
// Pure functions, no DOM here, so the rules are easy to test in isolation.

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function saveAmount(deal) {
  return Math.round((deal.usual - deal.price) * 100) / 100;
}

export function verdictRank(deal) {
  // New lows first, then strong prices, then modest cuts.
  return { 'new-low': 0, strong: 1, modest: 2 }[deal.verdict] ?? 3;
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== 'All' && deal.category !== state.category) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (discountPct(deal) < state.minDiscount) return false;
    if (state.verdict !== 'All' && deal.verdict !== state.verdict) return false;
    if (q) {
      const hay = `${deal.name} ${deal.category} ${deal.store} ${deal.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function applySort(deals, sort) {
  const list = [...deals];
  switch (sort) {
    case 'discount':
      return list.sort((a, b) => discountPct(b) - discountPct(a) || saveAmount(b) - saveAmount(a));
    case 'saving':
      return list.sort((a, b) => saveAmount(b) - saveAmount(a));
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price);
    case 'verdict':
      return list.sort((a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a));
    default:
      return list;
  }
}

export function readStateFromHash() {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  return {
    query: hash.get('q') ?? '',
    category: hash.get('cat') ?? 'All',
    store: hash.get('store') ?? 'All',
    minDiscount: Number.parseInt(hash.get('off') ?? '0', 10) || 0,
    verdict: hash.get('verdict') ?? 'All',
    sort: hash.get('sort') ?? 'discount',
    deal: hash.get('deal') ?? '',
  };
}

export function writeStateToHash(state) {
  const hash = new URLSearchParams();
  if (state.query) hash.set('q', state.query);
  if (state.category !== 'All') hash.set('cat', state.category);
  if (state.store !== 'All') hash.set('store', state.store);
  if (state.minDiscount) hash.set('off', String(state.minDiscount));
  if (state.verdict !== 'All') hash.set('verdict', state.verdict);
  if (state.sort !== 'discount') hash.set('sort', state.sort);
  if (state.deal) hash.set('deal', state.deal);
  const text = hash.toString();
  const url = text ? `#${text}` : window.location.pathname;
  window.history.replaceState(null, '', url);
}
