const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/**
 * Converts a decimal dollar price (e.g. 9.99) into integer cents (999).
 */
export function toCents(price: number): number {
  if (!Number.isFinite(price) || price < 0) return 0;
  return Math.round(price * 100);
}

/**
 * Formats an integer cent amount as USD (e.g. 999 -> "$9.99").
 */
export function formatCents(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return usdFormatter.format(safeCents / 100);
}
