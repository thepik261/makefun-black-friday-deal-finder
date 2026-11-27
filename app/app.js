import { CHECKED_NOTE, DEALS } from "./deals.js";

const VERDICT_LABELS = {
  "new low": "NEW LOW",
  "strong price": "STRONG PRICE",
  "routine sale": "ROUTINE SALE"
};

const BEST_DEAL = DEALS.reduce((top, deal) =>
  deal.discount > top.discount ? deal : top, DEALS[0]);

const grid = document.getElementById("deal-grid");
const statsEl = document.getElementById("stats");
const resultsEl = document.getElementById("results-count");
const emptyEl = document.getElementById("empty-state");
const searchInput = document.getElementById("search");
const pillsEl = document.getElementById("category-pills");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort-filter");
document.getElementById("methodology").textContent = CHECKED_NOTE;

const state = {
  query: "",
  category: "All",
  store: "",
  minDiscount: 0,
  sort: "discount-desc"
};

function money(value) {
  return "$" + value.toFixed(2).replace(/\.00$/, "");
}

function savingsOf(deal) {
  return deal.usual - deal.sale;
}

function renderStats() {
  const best = DEALS.reduce((top, deal) =>
    deal.discount > top.discount ? deal : top, DEALS[0]);
  const newLows = DEALS.filter((deal) => deal.verdict === "new low").length;
  statsEl.innerHTML =
    "<strong>" + DEALS.length + " verified deals</strong> &middot; up to " +
    best.discount + "% off &middot; " + newLows + " new lows &middot; " +
    "Best deal: " + best.product + " at " + money(best.sale) +
    " (" + best.discount + "% off)";
}

function buildFilters() {
  const counts = new Map();
  for (const deal of DEALS) {
    counts.set(deal.category, (counts.get(deal.category) || 0) + 1);
  }
  const categories = ["All", ...new Set(DEALS.map((deal) => deal.category))];
  for (const category of categories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pill";
    button.dataset.category = category;
    button.textContent = category === "All"
      ? "All (" + DEALS.length + ")"
      : category + " (" + counts.get(category) + ")";
    button.setAttribute("aria-pressed", String(category === state.category));
    button.addEventListener("click", () => {
      state.category = category;
      for (const pill of pillsEl.querySelectorAll(".pill")) {
        pill.setAttribute("aria-pressed",
          String(pill.dataset.category === category));
      }
      render();
    });
    pillsEl.appendChild(button);
  }

  const stores = [...new Set(DEALS.map((deal) => deal.store))].sort();
  for (const store of stores) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

function cardElement(deal) {
  const card = document.createElement("article");
  card.className = "deal-card";
  if (deal === BEST_DEAL) {
    card.classList.add("best-deal");
    const ribbon = document.createElement("p");
    ribbon.className = "best-deal-ribbon";
    ribbon.textContent = "\u2605 BEST DEAL \u2014 " + deal.discount + "% OFF";
    card.appendChild(ribbon);
  }

  const top = document.createElement("div");
  top.className = "card-top";

  const storeBadge = document.createElement("span");
  storeBadge.className = "store-badge";
  storeBadge.textContent = deal.store;

  const categoryLabel = document.createElement("span");
  categoryLabel.className = "category-label";
  categoryLabel.textContent = deal.category;

  top.append(storeBadge, categoryLabel);

  const title = document.createElement("h2");
  title.textContent = deal.product;

  const priceRow = document.createElement("div");
  priceRow.className = "price-row";

  const salePrice = document.createElement("span");
  salePrice.className = "sale-price";
  salePrice.textContent = money(deal.sale);

  const usualPrice = document.createElement("s");
  usualPrice.className = "usual-price";
  usualPrice.textContent = money(deal.usual);

  const discountBadge = document.createElement("span");
  discountBadge.className = "discount-badge";
  discountBadge.textContent = "-" + deal.discount + "%";

  priceRow.append(salePrice, usualPrice, discountBadge);

  const savings = document.createElement("p");
  savings.className = "savings";
  savings.textContent = "You save " + money(savingsOf(deal)) + ".";

  const verdict = document.createElement("div");
  verdict.className = "verdict verdict-" + deal.verdict.replace(" ", "-");

  const verdictLabel = document.createElement("span");
  verdictLabel.className = "verdict-label";
  verdictLabel.textContent = VERDICT_LABELS[deal.verdict] || deal.verdict.toUpperCase();

  const verdictNote = document.createElement("p");
  verdictNote.textContent = deal.verdictNote;

  verdict.append(verdictLabel, verdictNote);

  const checkedLine = document.createElement("p");
  checkedLine.className = "checked-line";
  checkedLine.textContent =
    "Checked " + deal.checked + " \u00b7 Source: " + deal.source;

  const linkWrap = document.createElement("p");
  linkWrap.className = "store-link";

  const link = document.createElement("a");
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + deal.store;

  linkWrap.appendChild(link);
  card.append(top, title, priceRow, savings, verdict, checkedLine, linkWrap);
  return card;
}

function filteredDeals() {
  const query = state.query.trim().toLowerCase();
  const list = DEALS.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (deal.discount < state.minDiscount) return false;
    if (query && !(deal.product.toLowerCase().includes(query) ||
        deal.store.toLowerCase().includes(query))) return false;
    return true;
  });

  if (state.sort === "price-asc") list.sort((a, b) => a.sale - b.sale);
  else if (state.sort === "price-desc") list.sort((a, b) => b.sale - a.sale);
  else if (state.sort === "savings-desc") list.sort((a, b) => savingsOf(b) - savingsOf(a));
  else if (state.sort === "newest") {
    // All 26 deals share one check time, so this falls back to discount.
    list.sort((a, b) => new Date(b.checked) - new Date(a.checked) ||
      b.discount - a.discount);
  } else list.sort((a, b) => b.discount - a.discount || a.sale - b.sale);
  return list;
}

function render() {
  const list = filteredDeals();
  grid.replaceChildren(...list.map(cardElement));
  resultsEl.textContent =
    "Showing " + list.length + " of " + DEALS.length + " deals.";
  emptyEl.hidden = list.length !== 0;
}

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  render();
});

discountSelect.addEventListener("change", () => {
  state.minDiscount = Number(discountSelect.value);
  render();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  render();
});

renderStats();
buildFilters();
render();
