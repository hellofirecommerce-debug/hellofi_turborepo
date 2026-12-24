// components/buy/product-details/pages/BuyingProductPage.tsx
import { notFound } from "next/navigation";
import { getBuyingProductBySlug } from "../../../../lib/data/buyingProduct.data";
import { PageBreadcrumb } from "../../../ui/PageBreadcrumb";
import { JsonLd } from "../../../seo/JsonLd";
import { productData } from "../../../../lib/seo/structuredData";
import { ProductDetailsClient } from "../components/ProductDetailsClient";
import { getCategoryListing } from "../../../../lib/utlils/buyProductUrl";

interface Props {
  productSlug: string;
  sku?: string;
  /** H1 format from the admin panel */
  h1?: string;
}

export async function BuyingProductPage({ productSlug, sku, h1 }: Props) {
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
      <JsonLd
        data={productData(product, `${listing.path}/old-${product.slug}`, sku)}
      />
      {/* pb leaves room for the fixed mobile purchase bar */}
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-28 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
        <PageBreadcrumb items={crumbs} />
        <div className="mt-3 sm:mt-4">
          <ProductDetailsClient product={product} initialSku={sku} h1={h1} />
        </div>
      </div>
    </div>
  );
}
