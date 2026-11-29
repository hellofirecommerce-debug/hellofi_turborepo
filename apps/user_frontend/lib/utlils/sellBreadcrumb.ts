// lib/utlils/sellBreadcrumb.ts
// Breadcrumb trail for the sell flow: Home › Sell <Category> › <Brand> › …
import type { BreadcrumbItem } from "@repo/ui";
import { getSellRoute } from "../constants/routes";

/** "apple" → "Apple", "one-plus" → "One Plus" (fallback when no brand name) */
function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function sellBreadcrumb({
  categorySlug,
  brandSlug,
  brandName,
  trail,
}: {
  /** full first segment, e.g. "sell-old-mobile-phone" */
  categorySlug: string;
  brandSlug: string;
  brandName?: string | null;
  /** items after the brand (product, variant, step…) */
  trail: BreadcrumbItem[];
}): BreadcrumbItem[] {
  const category = getSellRoute(categorySlug);

  return [
    { label: "Home", href: "/" },
    { label: category?.label ?? "Sell", href: `/${categorySlug}` },
    {
      label: brandName?.trim() || titleFromSlug(brandSlug),
      href: `/${categorySlug}/${brandSlug}`,
    },
    ...trail,
  ];
}
