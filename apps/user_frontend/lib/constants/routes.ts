// lib/constants/routes.ts
// URL → category config for the dynamic [slug] routes. Single source of truth
// for the buy (/buy-used-<key>) and sell (/sell-old-<key>) URL segments.

export interface BuyRouteInfo {
  title: string;
  /** category seoName, null = all categories */
  category: string | null;
  placement: string;
}

export interface SellRouteInfo {
  /** H1 on the sell category page (/sell-old-<key>) */
  title: string;
  /** H1 on the brand / model selection page (/sell-old-<key>/<brand>) */
  modelTitle: string;
  /** short label used in breadcrumbs */
  label: string;
  category: string;
  placement: string;
}

export const BUY_ROUTES: Record<string, BuyRouteInfo> = {
  gadgets: { title: "Buy Used Gadgets", category: null, placement: "BUY_ALL" },
  "mobile-phones": {
    title: "Buy Used Mobile Phones",
    category: "mobile-phone",
    placement: "BUY_MOBILE",
  },
  laptops: { title: "Buy Used Laptops", category: "laptop", placement: "BUY_LAPTOP" },
  tablets: { title: "Buy Used Tablets", category: "tablet", placement: "BUY_TABLET" },
  smartwatches: {
    title: "Buy Used Smartwatches",
    category: "smart-watch",
    placement: "BUY_SMARTWATCH",
  },
  // no landing page: /buy-used-accessories opens its product list (next.config.js)
  accessories: {
    title: "Buy Used Accessories",
    category: "other-accessories",
    placement: "BUY_ACCESSORIES",
  },
};

export const SELL_ROUTES: Record<string, SellRouteInfo> = {
  "mobile-phone": {
    title: "Sell Old Mobile Phone",
    modelTitle: "Sell Mobile Phone",
    label: "Sell Mobile Phone",
    category: "mobile-phone",
    placement: "SELL_MOBILE",
  },
  laptop: {
    title: "Sell Old Laptop",
    modelTitle: "Sell Laptop",
    label: "Sell Laptop",
    category: "laptop",
    placement: "SELL_LAPTOP",
  },
  tablet: {
    title: "Sell Old Tablet",
    modelTitle: "Sell Tablet",
    label: "Sell Tablet",
    category: "tablet",
    placement: "SELL_TABLET",
  },
  "smart-watch": {
    title: "Sell Old Smart Watch",
    modelTitle: "Sell Smartwatch",
    label: "Sell Smartwatch",
    category: "smart-watch",
    placement: "SELL_SMARTWATCH",
  },
  accessories: {
    title: "Sell Other Accessories",
    modelTitle: "Sell Accessories",
    label: "Sell Accessories",
    category: "accessories",
    placement: "SELL_ACCESSORIES",
  },
};

/** "buy-used-mobile-phones" → BUY_ROUTES["mobile-phones"] */
export function getBuyRoute(slug: string): BuyRouteInfo | undefined {
  if (!slug.startsWith("buy-used-")) return undefined;
  return BUY_ROUTES[slug.slice("buy-used-".length)];
}

/** "sell-old-mobile-phone" / "sell-other-accessories" → SELL_ROUTES[...] */
export function getSellRoute(slug: string): SellRouteInfo | undefined {
  const key = slug.replace(/^sell-(old|other)-/, "");
  if (key === slug) return undefined;
  return SELL_ROUTES[key];
}
