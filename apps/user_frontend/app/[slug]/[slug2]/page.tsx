import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductListingPage } from "../../../components/product-listing/pages/ProductListingPage";
import { ModelSelectionPage } from "../../../components/sell/sell-model-selection/ModelSelectionPage";
import { BuyingProductPage } from "../../../components/buy/product-details/pages/BuyingProductPage";
import { getBuyingProductBySlug } from "../../../lib/data/buyingProduct.data";
import { productImage } from "../../../lib/seo/structuredData";
import { pickDefaultVariant } from "../../../lib/utlils/productDetails.utils";
import { getBuyRoute, getSellRoute } from "../../../lib/constants/routes";
import {
  getPageMetadata,
  getPageSeo,
  listingSeoPath,
  type SearchParams,
} from "../../../lib/data/seo.data";

interface Props {
  params: Promise<{ slug: string; slug2: string }>;
  searchParams: Promise<SearchParams>;
}

/** picture of a buy product page, for shared links */
async function getShareImage(slug: string, slug2: string) {
  if (!slug.startsWith("buy-used-") || !slug2.startsWith("old-")) return null;
  const product = await getBuyingProductBySlug(slug2.replace(/^old-/, ""));
  if (!product?.variants.length) return null;
  return productImage(product, pickDefaultVariant(product.variants));
}

export async function generateMetadata({
  params,
  searchParams,
}: Props): Promise<Metadata> {
  const { slug, slug2 } = await params;
  if (!getBuyRoute(slug) && !getSellRoute(slug)) return {};
  return getPageMetadata(
    listingSeoPath(`/${slug}/${slug2}`, await searchParams),
    await getShareImage(slug, slug2),
  );
}

export default async function DynamicSecondLevelRoute({
  params,
  searchParams,
}: Props) {
  const { slug, slug2 } = await params;
  const resolvedSearchParams = await searchParams;
  const loadH1 = async () =>
    (
      await getPageSeo(
        listingSeoPath(`/${slug}/${slug2}`, resolvedSearchParams),
      )
    )?.h1;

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
      return (
        <BuyingProductPage
          productSlug={productSlug}
          sku={sku}
          h1={await loadH1()}
        />
      );
    }

    // otherwise (brand etc.) → product listing
    return (
      <ProductListingPage
        categorySlug={info.category ?? undefined}
        title={(await loadH1()) ?? info.title}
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
        title={(await loadH1()) ?? info.modelTitle}
      />
    );
  }

  notFound();
}
