export type BuyingProductSection =
  | "TOP_SELLING"
  | "TOP_SELLING_APPLE"
  | "TOP_SELLING_NON_APPLE"
  | "GAMING_LAPTOPS"
  | "TRENDING"
  | "MOST_LOVED"
  | "PEOPLE_LOVE"
  | "MEGA_DHAMAKA"
  | "LUXE";

export interface BuyingProductCard {
  id: string;
  productName: string;
  slug: string;
  category?: { seoName: string } | null;
  brand?: { name: string } | null;
  manualBrand?: string | null;
  storage?: string | null;
  condition: string;
  warrantyType: string;
  price: number;
  mrp: number;
  emiBasePrice?: number | null;
  image?: {
    md?: string | null;
    lg?: string | null;
    alt?: string | null;
  } | null;
}

export interface GetBuyingProductsBySectionData {
  getBuyingProductsBySection: BuyingProductCard[];
}

export interface GetBuyingProductsBySectionVars {
  section: BuyingProductSection;
  categorySlug?: string;
}
