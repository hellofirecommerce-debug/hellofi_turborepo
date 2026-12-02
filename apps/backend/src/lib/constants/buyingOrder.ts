// ── Buying checkout rules ──

/** COD is offered only when the order total is inside this range (₹) */
export const COD_MIN_TOTAL = 2000;
export const COD_MAX_TOTAL = 70000;

/** an unpaid order holds its stock for this long, then it is released */
export const RESERVATION_MINUTES = 10;

/**
 * Advance to pay online for a COD order, per unit, by category seoName.
 * (Same slabs as the old site.)
 */
export function codAdvanceForUnit(categorySeoName: string | null | undefined, price: number) {
  // iMac / Mac mini / Mac Studio share the laptop slabs
  const slug = categorySeoName?.includes("mac") ? "laptop" : categorySeoName;
  switch (slug) {
    case "mobile-phone":
      return price < 50000 ? 1000 : 1500;
    case "smart-watch":
    case "other-accessories":
      return 500;
    case "laptop":
    case "tablet":
      if (price < 30000) return 1000;
      if (price <= 70000) return 2000;
      return Math.max(Math.round((price * 0.03) / 100) * 100, 500);
    default:
      return 500;
  }
}
