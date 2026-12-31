// lib/utlils/productDetails.utils.ts
// Pure helpers for the buy product detail page (variants, stock, specs, images).
import type {
  BuyingConditionValue,
  BuyingProductImageDetail,
  BuyingSpecificationDetail,
  BuyingVariantDetail,
} from "../types/buying/buyingProductDetails.types";
import { CONDITION_ORDER, OS_LABELS } from "../constants/buying";
import { toImageUrl } from "./image";

// ── Images ──
export function largeImage(img: BuyingProductImageDetail) {
  return toImageUrl(img.lg ?? img.md ?? img.sm ?? img.xs);
}

export function thumbImage(img: BuyingProductImageDetail) {
  return toImageUrl(img.sm ?? img.xs ?? img.md ?? img.lg);
}


// ── Stock ──
// Units another customer is paying for right now still count: that payment may
// fail. The backend checks it when this customer pays.
export function availableQty(v: BuyingVariantDetail) {
  return Math.max(0, v.quantity ?? 0);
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
