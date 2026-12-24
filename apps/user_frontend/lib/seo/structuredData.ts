// Structured data (JSON-LD) for Google. Only facts that are on the page.
import type {
  BuyingProductDetail,
  BuyingVariantDetail,
} from "../types/buying/buyingProductDetails.types";
import type { StoryDetail } from "../types/story.types";
import { isInStock, pickDefaultVariant } from "../utlils/productDetails.utils";
import { toImageUrl } from "../utlils/image";
import { SITE_NAME, SITE_URL, absoluteUrl } from "./site";

const ORGANIZATION = {
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
};

export const organizationData = () => ({
  "@context": "https://schema.org",
  ...ORGANIZATION,
});

export const articleData = (story: StoryDetail) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: story.title,
  description: story.metaDescription ?? undefined,
  image: story.image ?? undefined,
  datePublished: story.publishedAt,
  author: story.authorName
    ? { "@type": "Person", name: story.authorName }
    : ORGANIZATION,
  publisher: ORGANIZATION,
  mainEntityOfPage: absoluteUrl(`/stories/${story.slug}`),
});

/** picture of the variant, or of any other variant if it has none */
export const productImage = (
  product: BuyingProductDetail,
  variant: BuyingVariantDetail,
) => {
  const image =
    variant.images[0] ?? product.variants.find((v) => v.images[0])?.images[0];
  return toImageUrl(image?.lg ?? image?.md ?? image?.sm);
};

/** the variant the page opens with */
export const productData = (
  product: BuyingProductDetail,
  path: string,
  sku?: string,
) => {
  const variant = pickDefaultVariant(product.variants, sku);
  const brand = product.brand?.name ?? product.manualBrand;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: [product.productName, variant.storage, variant.color]
      .filter(Boolean)
      .join(" "),
    image: productImage(product, variant) ?? undefined,
    sku: variant.sku,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(path),
      priceCurrency: "INR",
      price: variant.price,
      availability: isInStock(variant)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition:
        variant.condition === "BRAND_NEW_UNACTIVATED"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      seller: ORGANIZATION,
    },
  };
};
