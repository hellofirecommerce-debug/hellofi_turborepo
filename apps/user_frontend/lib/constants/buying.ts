// lib/constants/buying.ts
// Display metadata for buying enums — shared by product cards and the product page.
import type {
  BuyingConditionValue,
  BuyingWarrantyValue,
} from "../types/buying/buyingProductDetails.types";

export const CONDITION_META: Record<
  BuyingConditionValue,
  { label: string; hint: string; description: string }
> = {
  BRAND_NEW_UNACTIVATED: {
    label: "Brand New",
    hint: "Sealed, never activated",
    description:
      "Factory sealed and never activated. Identical to a new device from the store.",
  },
  UNBOXED: {
    label: "Unboxed",
    hint: "Opened box, unused",
    description: "Box opened but the device is unused. No signs of wear at all.",
  },
  SUPERB: {
    label: "Like New",
    hint: "No visible scratches",
    description: "Looks and works like new. No scratches visible from arm's length.",
  },
  GOOD: {
    label: "Good",
    hint: "Minor micro-wear",
    description: "Fully functional with light micro-scratches that are hard to notice.",
  },
  FAIR: {
    label: "Fair",
    hint: "Visible scratches",
    description: "Fully functional with visible scratches or scuffs on the body.",
  },
  PARTIALLY_FAIR: {
    label: "Partially Fair",
    hint: "Noticeable wear",
    description: "Fully functional with noticeable cosmetic wear. Best value for money.",
  },
};

/** best → worst, used to order condition options */
export const CONDITION_ORDER: BuyingConditionValue[] = [
  "BRAND_NEW_UNACTIVATED",
  "UNBOXED",
  "SUPERB",
  "GOOD",
  "FAIR",
  "PARTIALLY_FAIR",
];

export function conditionLabel(condition: string) {
  return CONDITION_META[condition as BuyingConditionValue]?.label ?? condition;
}

export const WARRANTY_META: Record<
  BuyingWarrantyValue,
  { label: string; badge: "Brand Warranty" | "Seller Warranty" | null }
> = {
  HELLOFI_WARRANTY: { label: "HelloFi Warranty", badge: "Seller Warranty" },
  BRAND_WARRANTY: { label: "Brand Warranty", badge: "Brand Warranty" },
  NO_WARRANTY: { label: "No Warranty", badge: null },
};

export const OS_LABELS: Record<string, string> = {
  WINDOWS: "Windows",
  MACOS: "macOS",
};
