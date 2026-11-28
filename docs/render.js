// Rendering: turns deals into HTML. Every value is escaped before it goes
// into the page, and every card carries the same seven facts: product,
// store, sale price, usual price, discount, store link, and check time.

import { percentOff, dollarsOff, verdictLabel, checkedLabel, usd } from "./verdict.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function dealCard(d) {
  const pct = percentOff(d);
  const save = dollarsOff(d);
  return `<article class="card" data-id="${escape(d.id)}">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span><span class="sticker">-${pct}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="save">save ${usd(save)}</span></p>
  <p class="verdict verdict-${escape(d.verdict)}">${escape(verdictLabel(d))} — ${escape(d.evidence)}</p>
  <p class="checked">${escape(checkedLabel(d.checked))}</p>
  <p class="source">Read in: ${escape(d.source)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a><a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
  ${d.ends ? `<p class="ends">${escape(d.ends)}</p>` : ""}
</article>`;
}

export function dealGrid(shown) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>`;
  }
  return `<div class="grid">${shown.map(dealCard).join("")}</div>`;
}

export function dealDetail(d, allDeals) {
  const pct = percentOff(d);
  const save = dollarsOff(d);
  const others = (d.alsoAt || []).map(
    (o) => `<tr><td>${escape(o.store)}</td><td>${usd(o.price)}</td><td>${o.price <= d.price ? "Cheapest here" : usd(o.price - d.price) + " more"}</td></tr>`,
  );
  const compare =
    others.length > 0
      ? `<h2>Same product, other stores</h2><table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead><tbody><tr><td>${escape(d.store)}</td><td>${usd(d.price)}</td><td>This deal</td></tr>${others.join("")}</tbody></table><p class="fine">Prices above come from the same roundups as this deal; check the store before you pay, as prices move by the hour.</p>`
      : `<p class="fine">No other store in our roundups lists this exact item at a Black Friday price.</p>`;
  return `<p><a class="back" href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<p class="detail-line"><span class="store">${escape(d.store)}</span> <span class="cat">${escape(d.category)}</span> <span class="sticker big">-${pct}%</span></p>
<p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="save">save ${usd(save)}</span></p>
<p class="verdict verdict-${escape(d.verdict)}">${escape(verdictLabel(d))} — ${escape(d.evidence)}</p>
<dl class="facts">
<dt>Store</dt><dd>${escape(d.store)}</dd>
<dt>Sale price</dt><dd>${usd(d.price)}</dd>
<dt>Usual price</dt><dd>${usd(d.was)}</dd>
<dt>Discount</dt><dd>${pct}% off (${usd(save)} saved)</dd>
<dt>Checked</dt><dd>${escape(checkedLabel(d.checked))}</dd>
<dt>Read in</dt><dd>${escape(d.source)}</dd>
${d.ends ? `<dt>Sale ends</dt><dd>${escape(d.ends)}</dd>` : ""}
</dl>
<p><a class="buy big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)}</a></p>
${compare}`;
}

export function storeSalesStrip(sales) {
  return `<section class="sales-strip"><h2>Store-wide sales (no single price — shop the sale, not a deal)</h2><ul>${sales
    .map((s) => `<li><strong>${escape(s.store)}</strong> — ${escape(s.note)}</li>`)
    .join("")}</ul></section>`;
}

export function statsBar(allDeals) {
  const totalSave = allDeals.reduce((sum, d) => sum + (d.was - d.price), 0);
  const best = Math.max(...allDeals.map((d) => percentOff(d)));
  const trueLows = allDeals.filter((d) => d.verdict === "true-low").length;
  return `<p class="stats"><span><strong>${allDeals.length}</strong> verified deals</span><span><strong>up to ${best}%</strong> off</span><span><strong>${trueLows}</strong> true lows</span><span><strong>${usd(Math.round(totalSave))}</strong> total savings if you bought one of each</span></p>`;
}
