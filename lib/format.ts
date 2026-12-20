const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Formats an integer rupee amount using Indian numbering (e.g. ₹1,299, ₹12,499).
 */
export function formatINR(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  return inrFormatter.format(safeAmount);
}

/**
 * Computes rounded discount percentage from MRP and selling price.
 */
export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
