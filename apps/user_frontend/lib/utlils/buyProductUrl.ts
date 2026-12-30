// lib/utlils/buyProductUrl.ts
// Category seoName → buy listing path (mirrors BUY_MAP in app/[slug]/[slug2]/page.tsx)

export const BUY_CATEGORY_LISTING: Record<string, { path: string; label: string }> = {
  "mobile-phone": { path: "/buy-used-mobile-phones", label: "Preowned Phones" },
  laptop: { path: "/buy-used-laptops", label: "Preowned Laptops" },
  tablet: { path: "/buy-used-tablets", label: "Preowned Tablets" },
  "smart-watch": { path: "/buy-used-smartwatches", label: "Preowned Smartwatches" },
  "other-accessories": { path: "/buy-used-accessories", label: "Preowned Accessories" },
};

export const BUY_ALL_PATH = "/buy-used-gadgets";

export function buyListingPath(categorySeoName?: string | null) {
  return (categorySeoName && BUY_CATEGORY_LISTING[categorySeoName]?.path) || BUY_ALL_PATH;
}

/**
 * /buy-used-<category>/products?… — all products of a category, filtered.
 * Filter names are the ones lib/utlils/listingFilter.ts reads.
 */
export function buyProductsHref(
  categorySeoName?: string | null,
  filters: Record<string, string | number | null | undefined> = {},
) {
  const query = Object.entries(filters)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");
  return `${buyListingPath(categorySeoName)}/products${query ? `?${query}` : ""}`;
}

/** /buy-used-<category>/old-<slug> — the product detail page */
export function buyProductUrl(slug: string, categorySeoName?: string | null) {
  return `${buyListingPath(categorySeoName)}/old-${slug}`;
}

/** Listing path + breadcrumb label for a category (falls back to all gadgets). */
export function getCategoryListing(seoName?: string | null, name?: string) {
  if (seoName && BUY_CATEGORY_LISTING[seoName]) return BUY_CATEGORY_LISTING[seoName];
  return {
    path: BUY_ALL_PATH,
    label: name ? `Preowned ${name}` : "Preowned Gadgets",
  };
}
