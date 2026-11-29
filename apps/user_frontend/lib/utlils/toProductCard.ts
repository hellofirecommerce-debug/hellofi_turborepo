// lib/utlils/toProductCard.ts
// The one mapper from an API card (BuyingProductCard) to the <ProductCard> props.
import type { BuyingProductCard } from "../types/buying/buyingProduct.types";
import type { BuyingWarrantyValue } from "../types/buying/buyingProductDetails.types";
import type { Product } from "../../components/category-page/ProductCard";
import { WARRANTY_META, conditionLabel } from "../constants/buying";
import { calculateDiscount } from "./calculateDiscount";
import { buyProductUrl } from "./buyProductUrl";

export function toProductCard(c: BuyingProductCard): Product {
  const { discountPercent } = calculateDiscount(c.mrp, c.price);

  return {
    id: c.id,
    brand: c.brand?.name ?? c.manualBrand ?? "",
    name: c.productName,
    image: c.image?.lg ?? c.image?.md ?? undefined,
    storage: c.storage ?? "",
    condition: conditionLabel(c.condition),
    price: c.price,
    originalPrice: c.mrp,
    discountPercent,
    emiFrom: c.emiBasePrice ?? 0,
    badge: WARRANTY_META[c.warrantyType as BuyingWarrantyValue]?.badge ?? undefined,
    href: c.slug ? buyProductUrl(c.slug, c.category?.seoName) : undefined,
  };
}
