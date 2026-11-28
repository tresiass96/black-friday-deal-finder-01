// Filtering and sorting: pure functions over the deal list, so the same
// rules drive the grid, the counts and the detail-page comparisons.

import { percentOff, verdictRank } from "./verdict.js";

export const categories = ["TVs", "Audio", "Laptops & Tablets", "Phones", "Gaming", "Smart Home", "Kitchen & Home", "Toys", "Fashion"];
export const stores = ["Amazon", "Best Buy", "Walmart", "Target", "Macy's"];

export function blankFilters() {
  return { query: "", category: "All", store: "All", minOff: 0, verdict: "All", sort: "discount" };
}

export function applyFilters(allDeals, f) {
  const q = f.query.trim().toLowerCase();
  let shown = allDeals.filter((d) => {
    if (f.category !== "All" && d.category !== f.category) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (percentOff(d) < f.minOff) return false;
    if (f.verdict !== "All" && d.verdict !== f.verdict) return false;
    if (q !== "" && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || b.was - b.price - (a.was - a.price),
    saving: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => verdictRank(b) - verdictRank(a) || percentOff(b) - percentOff(a),
  };
  return shown.sort(by[f.sort] || by.discount);
}

export function countByCategory(allDeals) {
  const counts = {};
  for (const d of allDeals) counts[d.category] = (counts[d.category] || 0) + 1;
  return counts;
}
