// lib/utlils/productDetails.utils.ts
import type {
  BuyingConditionValue,
  BuyingProductImageDetail,
  BuyingSpecificationDetail,
  BuyingVariantDetail,
  BuyingWarrantyValue,
} from "../types/buying/buyingProductDetails.types";
import {
  BUY_ALL_PATH,
  BUY_CATEGORY_LISTING,
} from "./buyProductUrl";

// ── Formatting ──
export function formatINR(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return "";
  return `₹${Math.round(Number(value)).toLocaleString("en-IN")}`;
}

export function getDiscount(mrp: number, price: number) {
  if (!mrp || mrp <= price) return { savings: 0, percent: 0 };
  const savings = mrp - price;
  return { savings, percent: Math.round((savings / mrp) * 100) };
}

// ── Images (same convention as ProductCard: image key prefixed with the CDN) ──
const CDN = (process.env.NEXT_PUBLIC_CDN_URL ?? "").replace(/\/$/, "");

export function toImageUrl(path?: string | null) {
  if (!path) return null;
  return `${CDN}/${path.replace(/^\//, "")}`;
}

export function largeImage(img: BuyingProductImageDetail) {
  return toImageUrl(img.lg ?? img.md ?? img.sm ?? img.xs);
}

export function thumbImage(img: BuyingProductImageDetail) {
  return toImageUrl(img.sm ?? img.xs ?? img.md ?? img.lg);
}

// ── Enum display metadata ──
export const CONDITION_META: Record<
  BuyingConditionValue,
  { label: string; hint: string }
> = {
  BRAND_NEW_UNACTIVATED: {
    label: "Brand New",
    hint: "Sealed, never activated",
  },
  UNBOXED: { label: "Unboxed", hint: "Opened box, unused" },
  SUPERB: { label: "Like New", hint: "No visible scratches" },
  GOOD: { label: "Good", hint: "Minor micro-wear" },
  FAIR: { label: "Fair", hint: "Visible scratches" },
  PARTIALLY_FAIR: { label: "Partially Fair", hint: "Noticeable wear" },
};

// best → worst, used to order condition chips
export const CONDITION_ORDER: BuyingConditionValue[] = [
  "BRAND_NEW_UNACTIVATED",
  "UNBOXED",
  "SUPERB",
  "GOOD",
  "FAIR",
  "PARTIALLY_FAIR",
];

export const CONDITION_DESCRIPTIONS: Record<BuyingConditionValue, string> = {
  BRAND_NEW_UNACTIVATED:
    "Factory sealed and never activated. Identical to a new device from the store.",
  UNBOXED: "Box opened but the device is unused. No signs of wear at all.",
  SUPERB: "Looks and works like new. No scratches visible from arm's length.",
  GOOD: "Fully functional with light micro-scratches that are hard to notice.",
  FAIR: "Fully functional with visible scratches or scuffs on the body.",
  PARTIALLY_FAIR:
    "Fully functional with noticeable cosmetic wear. Best value for money.",
};

export const WARRANTY_META: Record<
  BuyingWarrantyValue,
  { label: string; short: string }
> = {
  HELLOFI_WARRANTY: { label: "HelloFi Warranty", short: "Seller Warranty" },
  BRAND_WARRANTY: { label: "Brand Warranty", short: "Brand Warranty" },
  NO_WARRANTY: { label: "No Warranty", short: "No Warranty" },
};

export const OS_LABELS: Record<string, string> = {
  WINDOWS: "Windows",
  MACOS: "macOS",
};

// ── Category seoName → buy listing URL segment ──
export function getCategoryListing(seoName?: string | null, name?: string) {
  if (seoName && BUY_CATEGORY_LISTING[seoName]) return BUY_CATEGORY_LISTING[seoName];
  return {
    path: BUY_ALL_PATH,
    label: name ? `Refurbished ${name}` : "Refurbished Gadgets",
  };
}

// ── Stock ──
export function availableQty(v: BuyingVariantDetail) {
  return Math.max(0, (v.quantity ?? 0) - (v.reservedQuantity ?? 0));
}

export function isInStock(v: BuyingVariantDetail) {
  return v.availability === "IN_STOCK" && availableQty(v) > 0;
}

// ── Variant selection ──
export type VariantAttr = "ram" | "storage" | "condition" | "color";
export const VARIANT_ATTRS: VariantAttr[] = [
  "ram",
  "storage",
  "condition",
  "color",
];

function sizeToGB(v: string) {
  const m = v.match(/([\d.]+)\s*(TB|GB|MB)?/i);
  if (!m) return Number.MAX_SAFE_INTEGER;
  const n = parseFloat(m[1] ?? "0");
  const unit = (m[2] ?? "GB").toUpperCase();
  return unit === "TB" ? n * 1024 : unit === "MB" ? n / 1024 : n;
}

export function distinctValues(
  variants: BuyingVariantDetail[],
  attr: VariantAttr,
): string[] {
  const values = Array.from(
    new Set(
      variants
        .map((v) => v[attr])
        .filter((x): x is NonNullable<typeof x> => !!x)
        .map(String),
    ),
  );

  if (attr === "ram" || attr === "storage") {
    return values.sort((a, b) => sizeToGB(a) - sizeToGB(b));
  }
  if (attr === "condition") {
    return values.sort(
      (a, b) =>
        CONDITION_ORDER.indexOf(a as BuyingConditionValue) -
        CONDITION_ORDER.indexOf(b as BuyingConditionValue),
    );
  }
  return values;
}

function rankVariants(a: BuyingVariantDetail, b: BuyingVariantDetail) {
  const stock = Number(isInStock(b)) - Number(isInStock(a));
  if (stock !== 0) return stock;
  return a.price - b.price;
}

/** Variants that share every attribute with `current` except `attr`, which equals `value`. */
export function exactMatches(
  variants: BuyingVariantDetail[],
  current: BuyingVariantDetail,
  attr: VariantAttr,
  value: string,
) {
  return variants
    .filter(
      (v) =>
        String(v[attr] ?? "") === value &&
        VARIANT_ATTRS.every(
          (a) => a === attr || (v[a] ?? null) === (current[a] ?? null),
        ),
    )
    .sort(rankVariants);
}

/** Pick the closest variant when the user taps a chip (keeps as many other choices as possible). */
export function pickVariant(
  variants: BuyingVariantDetail[],
  current: BuyingVariantDetail,
  attr: VariantAttr,
  value: string,
): BuyingVariantDetail {
  const candidates = variants.filter((v) => String(v[attr] ?? "") === value);
  if (candidates.length === 0) return current;

  const score = (v: BuyingVariantDetail) =>
    VARIANT_ATTRS.filter(
      (a) => a !== attr && (v[a] ?? null) === (current[a] ?? null),
    ).length;

  return [...candidates].sort((a, b) => {
    const s = score(b) - score(a);
    return s !== 0 ? s : rankVariants(a, b);
  })[0]!;
}

export function pickDefaultVariant(
  variants: BuyingVariantDetail[],
  sku?: string,
) {
  if (sku) {
    const bySku = variants.find((v) => v.sku === sku);
    if (bySku) return bySku;
  }
  return [...variants].sort(rankVariants)[0]!;
}

// ── Specifications ──
export interface SpecGroup {
  group: string;
  items: { key: string; value: string }[];
}

export function buildSpecGroups(
  specs: BuyingSpecificationDetail[],
  variant: BuyingVariantDetail,
): SpecGroup[] {
  const groups = new Map<string, { key: string; value: string }[]>();

  // variant-level specs first so they reflect the current selection
  // [label, value, aliases a product-level spec might already use]
  const variantSpecs: [string, string | null | undefined, string[]][] = [
    ["RAM", variant.ram, ["ram", "memory"]],
    ["Storage", variant.storage, ["storage", "internal storage", "rom"]],
    ["Color", variant.color, ["color", "colour"]],
    ["Processor", variant.processor, ["processor", "chip", "chipset", "cpu"]],
    ["Display", variant.screenSize, ["display", "screen size", "screen"]],
    ["Battery", variant.batteryCapacity, ["battery", "battery capacity"]],
    [
      "OS",
      variant.os ? (OS_LABELS[variant.os] ?? variant.os) : null,
      ["os", "operating system"],
    ],
  ];
  const keys = new Set(specs.map((s) => s.key.trim().toLowerCase()));
  const variantItems = variantSpecs
    .filter(([, v, aliases]) => !!v && !aliases.some((a) => keys.has(a)))
    .map(([key, value]) => ({ key, value: String(value) }));
  if (variantItems.length) groups.set("Variant", variantItems);

  for (const s of specs) {
    const g = s.group?.trim() || "General";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push({ key: s.key, value: s.value });
  }

  return Array.from(groups, ([group, items]) => ({ group, items }));
}
