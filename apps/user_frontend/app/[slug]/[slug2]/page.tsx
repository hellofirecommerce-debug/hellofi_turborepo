import { notFound } from "next/navigation";
import { ProductListingPage } from "../../../components/product-listing/pages/ProductListingPage";
import { ModelSelectionPage } from "../../../components/sell/sell-model-selection/ModelSelectionPage";
import { BuyingProductPage } from "../../../components/buy/product-details/pages/BuyingProductPage";
import { getBuyRoute, getSellRoute } from "../../../lib/constants/routes";

export default async function DynamicSecondLevelRoute({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; slug2: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug, slug2 } = await params;
  const resolvedSearchParams = await searchParams;

  // ── Buy flow: /buy-used-<category>/<something> ──
  if (slug.startsWith("buy-used-")) {
    const info = getBuyRoute(slug);
    if (!info) notFound();

    // /buy-used-mobile-phones/old-apple-iphone-17e-preowned → product page
    if (slug2.startsWith("old-")) {
      const productSlug = slug2.replace(/^old-/, ""); // apple-iphone-17e-preowned
      const sku =
        typeof resolvedSearchParams.sku === "string"
          ? resolvedSearchParams.sku
          : undefined;
      return <BuyingProductPage productSlug={productSlug} sku={sku} />;
    }

    // otherwise (brand etc.) → product listing
    return (
      <ProductListingPage
        categorySlug={info.category ?? undefined}
        title={info.title}
        searchParams={resolvedSearchParams}
      />
    );
  }

  // ── Sell flow: /sell-old-<category>/<brand> → model selection ──
  if (slug.startsWith("sell-old-")) {
    const info = getSellRoute(slug);
    if (!info) notFound();

    return (
      <ModelSelectionPage
        categorySlug={info.category}
        brandSlug={slug2}
        title={info.modelTitle}
      />
    );
  }

  notFound();
}
