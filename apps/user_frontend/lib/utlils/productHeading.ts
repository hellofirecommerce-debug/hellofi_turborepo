import type { BuyingVariantDetail } from "../types/buying/buyingProductDetails.types";
import { CONDITION_META } from "../constants/buying";
import { formatINR } from "./format";

/**
 * H1 of a buy product page. The words that depend on the chosen variant, like
 * {storage}, are filled here so the heading follows the customer's choice.
 */
export function productHeading(
  format: string,
  productName: string,
  variant: BuyingVariantDetail,
) {
  const isNew =
    /\((new|unboxed)\)/i.test(productName) ||
    ["BRAND_NEW_UNACTIVATED", "UNBOXED"].includes(variant.condition);
  const words: Record<string, string | null | undefined> = {
    storage: variant.storage,
    ram: variant.ram,
    condition: CONDITION_META[variant.condition]?.label,
    price: formatINR(variant.price),
    used: isNew ? "" : "Used",
  };
  return format
    .replace(/\{(\w+)\}/g, (_, word: string) => words[word] ?? "")
    .replace(/\(\s*\/\s*/g, "(")
    .replace(/\s*\/\s*\)/g, ")")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?)])/g, "$1")
    .replace(/^[\s|,/–-]+|[\s|,/–-]+$/g, "");
}
