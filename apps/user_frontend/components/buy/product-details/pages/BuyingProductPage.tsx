// components/buy/product-details/pages/BuyingProductPage.tsx
import { notFound } from "next/navigation";
import { getBuyingProductBySlug } from "../../../../lib/data/buyingProduct.data";
import { ProductBreadcrumb } from "../components/ProductBreadcrumb";
import { ProductDetailsClient } from "../components/ProductDetailsClient";
import { getCategoryListing } from "../../../../lib/utlils/productDetails.utils";

interface Props {
  productSlug: string;
  sku?: string;
}

export async function BuyingProductPage({ productSlug, sku }: Props) {
  // cached for 5 minutes (see lib/data/buyingProduct.data.ts)
  const product = await getBuyingProductBySlug(productSlug);
  if (!product || product.variants.length === 0) notFound();

  const listing = getCategoryListing(product.category?.seoName, product.category?.name);
  const brandName = product.brand?.name ?? product.manualBrand ?? null;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: listing.label, href: listing.path },
    ...(brandName
      ? [{ label: brandName, href: `${listing.path}?brand=${encodeURIComponent(brandName)}` }]
      : []),
    { label: product.productName },
  ];

  return (
    <div className="page-bg">
      {/* pb leaves room for the fixed mobile purchase bar */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
        <ProductBreadcrumb items={crumbs} />
        <div className="mt-3 sm:mt-4">
          <ProductDetailsClient product={product} initialSku={sku} />
        </div>
      </div>
    </div>
  );
}
