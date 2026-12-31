// components/category-page/ProductSections.tsx
// Every "fetch a section → show a carousel" block on the home and buy pages.
// Add a new one by adding a config entry, not a new file.
import { ProductCarousel } from "./ProductCarousel";
import { toProductCard } from "../../lib/utlils/toProductCard";
import { getBuyingProductsBySection } from "../../lib/data/buyingProduct.data";
import { buyProductsHref } from "../../lib/utlils/buyProductUrl";
import type { BuyingProductSection } from "../../lib/types/buying/buyingProduct.types";

interface CarouselCopy {
  title: string;
  /** not set = all products of the section in the category being shown */
  seeAllHref?: string;
  badgeText?: string;
}

interface SectionConfig extends CarouselCopy {
  section: BuyingProductSection;
  /** category used when the caller doesn't pass one */
  defaultCategory?: string;
  /** per-category title / link overrides */
  byCategory?: Record<string, CarouselCopy>;
}

const SECTIONS = {
  trending: {
    section: "TRENDING",
    title: "Trending on HelloFi",
    badgeText: "Featured Products",
  },
  mostLoved: {
    section: "MOST_LOVED",
    title: "Most Loved This Week",
    badgeText: "Best Sellers",
  },
  phonesPeopleLove: {
    section: "PEOPLE_LOVE",
    defaultCategory: "mobile-phone",
    title: "Phones People Are Loving",
    badgeText: "Best Sellers",
  },
  topSellingLaptops: {
    section: "TOP_SELLING",
    defaultCategory: "laptop",
    title: "Top Selling Laptops",
    badgeText: "Hot Deals",
  },
  tablets: {
    section: "MOST_LOVED",
    defaultCategory: "tablet",
    title: "Tablets & iPad",
    badgeText: "New Arrivals",
    seeAllHref: buyProductsHref("tablet"),
  },
  smartwatches: {
    section: "MOST_LOVED",
    defaultCategory: "smart-watch",
    title: "Latest Smartwatches",
    badgeText: "Trending",
    seeAllHref: buyProductsHref("smart-watch"),
  },
  otherGadgets: {
    section: "MOST_LOVED",
    defaultCategory: "other-accessories",
    title: "Other Gadgets & Accessories",
    badgeText: "Popular",
    seeAllHref: buyProductsHref("other-accessories"),
  },
  topSellingApple: {
    section: "TOP_SELLING_APPLE",
    title: "Buy Top Selling Preowned Apple Devices",
    seeAllHref: buyProductsHref(null, { brand: "apple" }),
    byCategory: {
      "mobile-phone": {
        title: "Top Selling Preowned iPhones —Certified, Warranty Included",
        seeAllHref: buyProductsHref("mobile-phone", { os: "ios" }),
      },
      laptop: {
        title: "Buy Used MacBook Online India | Preowned, Never Refurbished",
        seeAllHref: buyProductsHref("laptop", { os: "macos" }),
      },
      tablet: {
        title: "Buy Top Selling Preowned iPads",
        seeAllHref: buyProductsHref("tablet", { os: "ios" }),
      },
      "smart-watch": {
        title: "Buy Top Selling Preowned Apple Watches",
        seeAllHref: buyProductsHref("smart-watch", { brand: "apple" }),
      },
    },
  },
  topSellingNonApple: {
    section: "TOP_SELLING_NON_APPLE",
    title: "Buy Top Selling Preowned Devices",
    seeAllHref: buyProductsHref(null),
    byCategory: {
      "mobile-phone": {
        title: "Buy Top Selling Preowned Android Mobile Phones",
        seeAllHref: buyProductsHref("mobile-phone", { os: "android" }),
      },
      laptop: {
        title:
          "Buy Used Laptops Online India | Dell, HP, Lenovo, Asus – Preowned, Verified ",
        seeAllHref: buyProductsHref("laptop", { os: "windows" }),
      },
      tablet: {
        title: "Buy Top Selling Preowned Android Tablets",
        seeAllHref: buyProductsHref("tablet", { os: "android" }),
      },
      "smart-watch": {
        title: "Buy Top Selling Preowned Samsung Watches",
        seeAllHref: buyProductsHref("smart-watch", { brand: "samsung" }),
      },
    },
  },
} satisfies Record<string, SectionConfig>;

export type ProductSectionId = keyof typeof SECTIONS;

interface Props {
  id: ProductSectionId;
  categorySlug?: string;
}

export async function ProductSection({ id, categorySlug }: Props) {
  const config: SectionConfig = SECTIONS[id];
  const category = categorySlug ?? config.defaultCategory;

  const items = await getBuyingProductsBySection({
    section: config.section,
    categorySlug: category,
  });
  if (!items.length) return null;

  const copy = (category && config.byCategory?.[category]) || config;

  return (
    <ProductCarousel
      title={copy.title}
      badgeText={copy.badgeText}
      seeAllHref={
        copy.seeAllHref ??
        buyProductsHref(category, { section: config.section.toLowerCase() })
      }
      products={items.map(toProductCard)}
    />
  );
}
