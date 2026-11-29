// lib/utlils/buyProductUrl.ts
// Category seoName → buy listing path (mirrors BUY_MAP in app/[slug]/[slug2]/page.tsx)

export const BUY_CATEGORY_LISTING: Record<string, { path: string; label: string }> = {
  "mobile-phone": { path: "/buy-used-mobile-phones", label: "Refurbished Phones" },
  laptop: { path: "/buy-used-laptops", label: "Refurbished Laptops" },
  tablet: { path: "/buy-used-tablets", label: "Refurbished Tablets" },
  "smart-watch": { path: "/buy-used-smartwatches", label: "Refurbished Smartwatches" },
};

export const BUY_ALL_PATH = "/buy-used-gadgets";

export function buyListingPath(categorySeoName?: string | null) {
  return (categorySeoName && BUY_CATEGORY_LISTING[categorySeoName]?.path) || BUY_ALL_PATH;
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
    label: name ? `Refurbished ${name}` : "Refurbished Gadgets",
  };
}
