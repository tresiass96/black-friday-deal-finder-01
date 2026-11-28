// Verdicts: what each label means, and the arithmetic every card relies on.
// The discount is always computed from the two prices, so a card can never
// show a percentage its prices do not support.

export const verdictMeta = {
  "true-low": { label: "True low", rank: 4, blurb: "Lowest-ever price, or a cut of 55% or more." },
  strong: { label: "Strong price", rank: 3, blurb: "A cut of 30% or more." },
  fair: { label: "Fair price", rank: 2, blurb: "A real cut, but routine for this item." },
  weak: { label: "Weak deal", rank: 1, blurb: "A small cut — buy it for the item, not the discount." },
};

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function dollarsOff(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdictRank(deal) {
  return verdictMeta[deal.verdict].rank;
}

export function verdictLabel(deal) {
  return verdictMeta[deal.verdict].label;
}

// "28 Nov 2026, 18:26 WIB / 11:26 UTC" — both zones, so a shopper anywhere
// can tell exactly when the price was read.
export function checkedLabel(iso) {
  const date = new Date(iso);
  const day = date.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
  const wib = date.toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" });
  const utc = date.toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });
  return `Checked ${day}, ${wib} WIB / ${utc} UTC`;
}

export function usd(amount) {
  return "$" + amount.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 });
}
