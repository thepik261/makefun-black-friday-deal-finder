// render.js — one job: turn deal objects into HTML strings and keep the
// result count, hero stats and detail panel in sync with the current list.

import { discountPct, saveAmount } from './filters.js';
import { VERDICT_LABELS, CHECKED_ON } from './deals.js';
import { escapeHtml } from './compare.js';

export function money(value) {
  return '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const save = saveAmount(deal);
  const compareLine = deal.also
    ? `<p class="also">Also: ${deal.also.map((a) => `${escapeHtml(a.store)} ${money(a.price)} (${escapeHtml(a.note)})`).join(' · ')}</p>`
    : '';
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="store-badge">${escapeHtml(deal.store)}</span>
      <span class="verdict verdict-${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
    </div>
    <h3><a href="#deal=${deal.id}">${escapeHtml(deal.name)}</a></h3>
    <p class="cat">${escapeHtml(deal.category)}</p>
    <p class="prices"><span class="sale">${money(deal.price)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${pct}%</span></p>
    <p class="save">You save ${money(save)}</p>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    ${compareLine}
    <p class="checked">Checked ${CHECKED_ON} · Source: ${escapeHtml(deal.source)}</p>
    <a class="cta" href="${deal.link}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
  </article>`;
}

export function renderGrid(deals, gridEl, countEl) {
  if (deals.length === 0) {
    gridEl.innerHTML = '<p class="empty">No deals match those filters. Try widening the discount or clearing the search.</p>';
  } else {
    gridEl.innerHTML = deals.map(dealCard).join('');
  }
  countEl.textContent = `${deals.length} deal${deals.length === 1 ? '' : 's'} shown`;
}

export function renderHeroStats(deals, statsEl) {
  const totalSave = deals.reduce((sum, d) => sum + saveAmount(d), 0);
  const bestPct = deals.length ? Math.max(...deals.map(discountPct)) : 0;
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  statsEl.innerHTML = `<span><strong>${deals.length}</strong> verified deals</span>
    <span><strong>${newLows}</strong> new all-time lows</span>
    <span><strong>up to ${bestPct}% off</strong></span>
    <span><strong>${money(totalSave)}</strong> total savings if you bought one of each</span>`;
}

export function renderDetail(deal, detailEl) {
  if (!deal) {
    detailEl.innerHTML = '';
    detailEl.hidden = true;
    return;
  }
  const pct = discountPct(deal);
  const save = saveAmount(deal);
  const alsoRows = deal.also
    ? `<h4>Same product elsewhere</h4><ul>${deal.also.map((a) => `<li>${escapeHtml(a.store)}: <strong>${money(a.price)}</strong> — ${escapeHtml(a.note)}</li>`).join('')}</ul>`
    : '';
  detailEl.innerHTML = `<div class="detail-inner">
    <a class="close" href="#">✕ Close</a>
    <span class="store-badge">${escapeHtml(deal.store)}</span>
    <span class="verdict verdict-${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>
    <h2>${escapeHtml(deal.name)}</h2>
    <p class="cat">${escapeHtml(deal.category)}</p>
    <p class="prices big"><span class="sale">${money(deal.price)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="pct">−${pct}%</span></p>
    <p class="save">You save ${money(save)} (${pct}% off the usual price).</p>
    <p class="evidence"><strong>Is it really a deal?</strong> ${escapeHtml(deal.evidence)}</p>
    ${alsoRows}
    <p class="checked">Price checked ${CHECKED_ON} at ${escapeHtml(deal.store)}. Source: ${escapeHtml(deal.source)}.
      Prices change fast on Black Friday — confirm the price in your cart before you pay.</p>
    <a class="cta big" href="${deal.link}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
  </div>`;
  detailEl.hidden = false;
}
