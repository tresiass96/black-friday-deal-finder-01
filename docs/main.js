// Boot and wiring: reads the hash route, keeps the filter state, and
// re-renders the grid whenever a control changes. No network requests:
// the deals live in deals.js, and the page works from its own files alone.

import { deals, storeSales } from "./deals.js";
import { blankFilters, applyFilters, categories, stores, countByCategory } from "./filters.js";
import { dealGrid, dealDetail, storeSalesStrip, statsBar } from "./render.js";

const app = document.getElementById("app");
const filters = blankFilters();

// Escape for an HTML attribute value (the search box re-renders its content).
const escAttr = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function categoryChips() {
  const counts = countByCategory(deals);
  const all = `<button type="button" data-cat="All" class="chip${filters.category === "All" ? " on" : ""}">All (${deals.length})</button>`;
  return (
    all +
    categories
      .map(
        (c) =>
          `<button type="button" data-cat="${c}" class="chip${filters.category === c ? " on" : ""}">${c} (${counts[c] || 0})</button>`,
      )
      .join("")
  );
}

function hashForFilters() {
  const params = new URLSearchParams();
  if (filters.category !== "All") params.set("category", filters.category);
  if (filters.store !== "All") params.set("store", filters.store);
  if (filters.minOff !== 0) params.set("minoff", String(filters.minOff));
  if (filters.verdict !== "All") params.set("verdict", filters.verdict);
  if (filters.sort !== "discount") params.set("sort", filters.sort);
  if (filters.query !== "") params.set("q", filters.query);
  const query = params.toString();
  return query === "" ? "#/" : `#/?${query}`;
}

function listView() {
  const shown = applyFilters(deals, filters);
  app.innerHTML = `<section class="hero">
  <h1>Black Friday 2026, <span>checked deal by deal.</span></h1>
  <p class="lede">Fifty real Black Friday and Cyber Monday deals, each read at its store or in a deals roundup that names the store on 28 November 2026 — with the sale price, the usual price, the discount, and an honest verdict on whether it is really a deal.</p>
  ${statsBar(deals)}
  <p class="method">How we check: every price was read by the agent that built this page, from the store page or a named deals source, and stamped with the time it was read. A discount is always computed from the two prices shown — never typed in. <a href="#/how">How the verdicts work</a></p>
</section>
<section class="filters" aria-label="Find a deal">
  <label>Search <input id="q" type="search" placeholder="Try “dyson”, “lego”, “tv”…" value="${escAttr(filters.query)}"></label>
  <label>Store <select id="store"><option value="All">All stores</option>${stores.map((s) => `<option${filters.store === s ? " selected" : ""}>${s}</option>`).join("")}</select></label>
  <label>At least <select id="minoff"><option value="0">any discount</option>${[15, 30, 40, 50, 60].map((n) => `<option value="${n}"${filters.minOff === n ? " selected" : ""}>${n}% off</option>`).join("")}</select></label>
  <label>Verdict <select id="verdict"><option value="All">any verdict</option><option value="true-low"${filters.verdict === "true-low" ? " selected" : ""}>True low</option><option value="strong"${filters.verdict === "strong" ? " selected" : ""}>Strong price</option><option value="fair"${filters.verdict === "fair" ? " selected" : ""}>Fair price</option><option value="weak"${filters.verdict === "weak" ? " selected" : ""}>Weak deal</option></select></label>
  <label>Sort <select id="sort"><option value="discount"${filters.sort === "discount" ? " selected" : ""}>Biggest discount</option><option value="saving"${filters.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option><option value="price"${filters.sort === "price" ? " selected" : ""}>Lowest price</option><option value="verdict"${filters.sort === "verdict" ? " selected" : ""}>Best verdict</option></select></label>
</section>
<nav class="chips" aria-label="Categories">${categoryChips()}</nav>
<p class="count" role="status">Showing ${shown.length} of ${deals.length} deals</p>
${dealGrid(shown)}
${storeSalesStrip(storeSales)}
<section class="how" id="how"><h2>How the verdicts work</h2><ul>
<li><strong>True low</strong> — the source calls it a lowest-ever or record-low price, or the cut is 55% or more.</li>
<li><strong>Strong price</strong> — 30% or more off.</li>
<li><strong>Fair price</strong> — a real cut of 15–29%, or the source itself says the price is routine (the Keurig K-Duo sat near $130 all fall).</li>
<li><strong>Weak deal</strong> — under 15% off. Only one deal on this page earns it: the Switch 2 bundle, where the value is the game in the box, not the cut.</li>
</ul><p>Every deal also names where its price was read and when. Prices move by the hour on Black Friday weekend — check the store page before you pay. Cyber Monday is Monday 30 November.</p></section>
<footer><p>Deal Drop — built 28 November 2026. Prices in US dollars, checked 28 Nov 2026 (WIB/UTC stamps on each deal). Store links open the product at its store in a new tab.</p></footer>`;

  document.getElementById("q").addEventListener("input", (e) => {
    filters.query = e.target.value;
    refreshGrid();
  });
  for (const [id, key] of [["store", "store"], ["minoff", "minOff"], ["verdict", "verdict"], ["sort", "sort"]]) {
    document.getElementById(id).addEventListener("change", (e) => {
      filters[key] = key === "minOff" ? Number(e.target.value) : e.target.value;
      refreshGrid();
    });
  }
  app.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      filters.category = chip.dataset.cat;
      // The category lives in the hash, so a filtered view is a link.
      if (location.hash !== hashForFilters()) location.hash = hashForFilters();
      render();
    }),
  );
  window.scrollTo(0, 0);
}

function refreshGrid() {
  const shown = applyFilters(deals, filters);
  const count = app.querySelector(".count");
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  const old = app.querySelector(".grid, .empty");
  if (old) old.outerHTML = dealGrid(shown);
}

function detailView(id) {
  const d = deals.find((x) => x.id === id);
  app.innerHTML = d ? dealDetail(d, deals) : `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
  window.scrollTo(0, 0);
}

// Shareable filtered links: #/?category=TVs&minoff=50&verdict=true-low
// &store=Amazon&sort=saving&q=dyson — the same controls the page shows,
// so a link always opens the view it names.
function readHashFilters() {
  const hash = location.hash || "#/";
  const query = hash.split("?")[1] || "";
  const params = new URLSearchParams(query);
  const next = blankFilters();
  if (params.get("category") && (params.get("category") === "All" || categories.includes(params.get("category")))) next.category = params.get("category");
  if (params.get("store") && (params.get("store") === "All" || stores.includes(params.get("store")))) next.store = params.get("store");
  if (params.get("minoff") && [0, 15, 30, 40, 50, 60].includes(Number(params.get("minoff")))) next.minOff = Number(params.get("minoff"));
  if (params.get("verdict") && ["All", "true-low", "strong", "fair", "weak"].includes(params.get("verdict"))) next.verdict = params.get("verdict");
  if (params.get("sort") && ["discount", "saving", "price", "verdict"].includes(params.get("sort"))) next.sort = params.get("sort");
  if (params.get("q")) next.query = params.get("q");
  return next;
}

function render() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/deal/")) detailView(decodeURIComponent(hash.split("?")[0].slice(7)));
  else if (hash.startsWith("#/how")) {
    listView();
    document.getElementById("how")?.scrollIntoView();
  } else {
    Object.assign(filters, readHashFilters());
    listView();
  }
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
