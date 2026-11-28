// compare.js — one job: the cross-store showdown table.
// Same product, every store that sells it, cheapest first.

export function renderShowdowns(showdowns, money) {
  const rows = showdowns.map((show) => {
    const best = Math.min(...show.prices.map((p) => p.price));
    const cells = show.prices
      .map((p) => {
        const tag = p.price === best ? '<span class="best-tag">cheapest</span>' : '';
        return `<tr><td>${escapeHtml(p.store)}</td><td class="num">${money(p.price)}</td><td>${tag}</td></tr>`;
      })
      .join('');
    return `<article class="showdown">
      <h3>${escapeHtml(show.product)}</h3>
      <table><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>${cells}</tbody></table>
      <p class="show-note">${escapeHtml(show.note)}</p>
    </article>`;
  });
  return rows.join('');
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
