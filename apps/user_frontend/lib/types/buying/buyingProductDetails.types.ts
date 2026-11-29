// lib/types/buying/buyingProductDetails.types.ts
// Shape returned by the `getBuyingProductBySlug` query (product detail page).

export type BuyingConditionValue =
  | "UNBOXED"
  | "SUPERB"
  | "GOOD"
  | "FAIR"
  | "PARTIALLY_FAIR"
  | "BRAND_NEW_UNACTIVATED";

export type BuyingWarrantyValue =
  | "HELLOFI_WARRANTY"
  | "BRAND_WARRANTY"
  | "NO_WARRANTY";

export interface BuyingProductImageDetail {
  id: string;
  xs?: string | null;
  sm?: string | null;
  md?: string | null;
  lg?: string | null;
  alt?: string | null;
  priority: number;
  isDefault: boolean;
}

export interface BuyingVariantDetail {
  id: string;
  sku: string;
  variantSubtitle: string;
  liveLink?: string | null;
  color?: string | null;
  colorCode?: string | null;
  storage?: string | null;
  ram?: string | null;
  price: number;
  mrp: number;
  emiBasePrice?: number | null;
  quantity: number;
  reservedQuantity: number;
  productSpec?: string | null;
  condition: BuyingConditionValue;
  availability: "IN_STOCK" | "OUT_OF_STOCK";
  screenSize?: string | null;
  os?: "WINDOWS" | "MACOS" | null;
  processor?: string | null;
  batteryCapacity?: string | null;
  warrantyType: BuyingWarrantyValue;
  warrantyDescription?: string | null;
  whatsInTheBox: string[];
  whatsExtra?: string | null;
  images: BuyingProductImageDetail[];
}

export interface BuyingSpecificationDetail {
  id: string;
  key: string;
  value: string;
  group?: string | null;
  sortOrder: number;
}

export interface BuyingProductDetail {
  id: string;
  productName: string;
  productSubtitle: string;
  slug: string;
  manualBrand?: string | null;
  featuredSection: string;
  brand?: { id: string; name: string; image?: string | null } | null;
  category?: { id: string; name: string; seoName: string } | null;
  variants: BuyingVariantDetail[];
  specifications: BuyingSpecificationDetail[];
}

export interface GetBuyingProductBySlugData {
  getBuyingProductBySlug: BuyingProductDetail | null;
}
