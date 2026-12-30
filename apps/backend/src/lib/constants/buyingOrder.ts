// ── Buying checkout rules ──

/** COD is offered only when the order total is inside this range (₹) */
export const COD_MIN_TOTAL = 2000;
export const COD_MAX_TOTAL = 70000;

/**
 * An unpaid Razorpay order holds its stock for this long, then it is released.
 * Same time as the Razorpay popup (`timeout` in useRazorpayCheckout.ts).
 */
export const RESERVATION_MINUTES = 5;

/**
 * Advance to pay online for a COD order, per unit, by category seoName.
 * (Same slabs as the old site.)
 */
export function codAdvanceForUnit(
  categorySeoName: string | null | undefined,
  price: number,
) {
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

/** Snapmint EMI is offered only inside this range (₹) */
export const SNAPMINT_MIN_TOTAL = 999;
export const SNAPMINT_MAX_TOTAL = 100000;

/**
 * An unpaid Snapmint order holds its stock for this long. If Snapmint approves
 * it later, the unit is sold if still free, else the order is marked for refund.
 */
export const SNAPMINT_RESERVATION_MINUTES = 10;

/** buy listing path per category (mirrors user_frontend lib/utlils/buyProductUrl.ts) */
const BUY_LISTING: Record<string, string> = {
  "mobile-phone": "/buy-used-mobile-phones",
  laptop: "/buy-used-laptops",
  tablet: "/buy-used-tablets",
  "smart-watch": "/buy-used-smartwatches",
};

/** /buy-used-<category>/old-<slug> — product page on the website */
export const buyProductPath = (slug: string, categorySeoName?: string | null) =>
  `${(categorySeoName && BUY_LISTING[categorySeoName]) || "/buy-used-gadgets"}/old-${slug}`;
