// HTML builders for FridayFinds. Every value from the deal data is escaped
// before it goes into the page. Discounts are computed from price/was here,
// never stored, so the number on screen always matches the two prices.

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function formatUsd(n) {
  return '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function discountPercent(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }) + ' UTC';
}

const SIGNAL_LABEL = { 'new-low': 'NEW LOW', strong: 'STRONG DEAL', routine: 'ROUTINE SALE' };

export function signalBadge(signal) {
  const label = SIGNAL_LABEL[signal] ?? 'DEAL';
  return `<span class="badge badge-${escapeHtml(signal)}">${escapeHtml(label)}</span>`;
}

export function buyLabel(store) {
  return `Buy at ${store} →`;
}

export function dealCard(d) {
  return `<li class="deal-card">
  ${signalBadge(d.signal)}
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escapeHtml(d.title)}</a></h2>
  <p class="meta">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</p>
  <p class="price-row"><span class="price">${formatUsd(d.price)}</span> <s class="was">${formatUsd(d.was)}</s> <span class="off">${discountPercent(d)}% off</span></p>
  <p class="checked">Checked ${checkedLabel(d.checked)} · via ${escapeHtml(d.source)}</p>
  <a class="buy" href="${escapeHtml(d.url)}" rel="noopener" target="_blank">${escapeHtml(buyLabel(d.store))}</a>
  <a class="details-link" href="#/deal/${encodeURIComponent(d.id)}">Why this is a deal →</a>
</li>`;
}

export function dealCards(shown) {
  if (shown.length === 0) {
    return `<p class="empty">No deals match these filters. Try widening the discount or clearing the search.</p>`;
  }
  return `<ul class="deal-grid">${shown.map(dealCard).join('')}</ul>`;
}

export function homePage(state, shown, totalDeals, totalStores, categories, stores) {
  const catOptions = ['<option value="">All categories</option>'].concat(
    categories.map((c) => `<option value="${escapeHtml(c)}"${c === state.cat ? ' selected' : ''}>${escapeHtml(c)}</option>`),
  ).join('');
  const storeOptions = ['<option value="">All stores</option>'].concat(
    stores.map((s) => `<option value="${escapeHtml(s)}"${s === state.store ? ' selected' : ''}>${escapeHtml(s)}</option>`),
  ).join('');
  const minOptions = [['', 'Any discount'], ['25', '25%+ off'], ['40', '40%+ off'], ['50', '50%+ off']]
    .map(([v, label]) => `<option value="${v}"${state.min === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  const sortOptions = [
    ['best', 'Best deals first'],
    ['discount', 'Biggest discount'],
    ['price', 'Lowest price'],
    ['newlow', 'New lows first'],
    ['az', 'A–Z'],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? ' selected' : ''}>${label}</option>`)
    .join('');
  return `<section class="toolbar">
  <h1>Black Friday deals, checked today</h1>
  <p class="sub">${totalDeals} deals · ${totalStores} stores · every price read 28 Nov 2026</p>
  <div class="search-row">
    <input type="search" id="search" placeholder="Search deals — AirPods, LEGO, vacuum" value="${escapeHtml(state.q)}" aria-label="Search deals">
  </div>
  <div class="filters">
    <label>Category
      <select id="filter-cat">${catOptions}</select>
    </label>
    <label>Store
      <select id="filter-store">${storeOptions}</select>
    </label>
    <label>Min. discount
      <select id="filter-min">${minOptions}</select>
    </label>
    <label>Sort by
      <select id="filter-sort">${sortOptions}</select>
    </label>
  </div>
  <p class="result-count"><strong>${shown.length}</strong> of ${totalDeals} deals shown</p>
</section>
<div id="results">${dealCards(shown)}</div>`;
}

export function dealPage(d) {
  const saved = formatUsd(d.was - d.price);
  return `<a class="back-link" href="#/">&larr; All deals</a>
<article class="detail">
  ${signalBadge(d.signal)}
  <h1>${escapeHtml(d.title)}</h1>
  <p class="meta">${escapeHtml(d.store)} · ${escapeHtml(d.category)}</p>
  <p class="price-row"><span class="price">${formatUsd(d.price)}</span> <s class="was">${formatUsd(d.was)}</s> <span class="off">${discountPercent(d)}% off</span></p>
  <p class="save">You save ${saved} vs the usual price of ${formatUsd(d.was)}.</p>
  <p class="checked">Checked ${checkedLabel(d.checked)} · via ${escapeHtml(d.source)}</p>
  <p><a class="buy" href="${escapeHtml(d.url)}" rel="noopener" target="_blank">${escapeHtml(buyLabel(d.store))}</a></p>
  <section class="why">
    <h2>Why this is a deal</h2>
    <p>${escapeHtml(d.evidence)}</p>
    <p><span class="label">Price read in</span><br>${escapeHtml(d.source)}</p>
    <p><span class="label">Checked</span><br>${checkedLabel(d.checked)}</p>
    <p><span class="label">Signal</span><br>${escapeHtml(SIGNAL_LABEL[d.signal] ?? 'DEAL')} — ${d.signal === 'new-low' ? 'the lowest price the source had seen for this product.' : d.signal === 'strong' ? 'a large, genuine cut on the usual price.' : 'an ordinary seasonal discount, not a standout low.'}</p>
    <p>Prices can change — verify at the store before buying.</p>
  </section>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
