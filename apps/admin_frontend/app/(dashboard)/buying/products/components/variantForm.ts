// Shared mapping between a saved variant and the variant form / image state.
// Used by the full product form and the single-variant edit page.
import { CreateBuyingVariantInput } from "@repo/validations";
import { BuyingVariant, VariantImageState } from "../types";

const CDN = process.env.NEXT_PUBLIC_CDN_URL;

/** saved variant → editable form values */
export function toVariantForm(v: BuyingVariant): CreateBuyingVariantInput {
  return {
    variantKey: v.id,
    variantSubtitle: v.variantSubtitle ?? "",
    inventoryProductId: v.inventoryProductId ?? undefined,
    storage: v.storage ?? "",
    ram: v.ram ?? "",
    color: v.color ?? "",
    colorCode: v.colorCode ?? "",
    price: v.price,
    mrp: v.mrp,
    emiBasePrice: v.emiBasePrice ?? undefined,
    quantity: v.quantity,
    condition: v.condition,
    warrantyType: v.warrantyType,
    warrantyDescription: v.warrantyDescription ?? "",
    whatsInTheBox: v.whatsInTheBox ?? [],
    whatsExtra: v.whatsExtra ?? "",
    productSpec: v.productSpec ?? "",
    availability: v.availability,
    screenSize: v.screenSize ?? "",
    os: (v.os ?? "") as any,
    processor: v.processor ?? "",
    batteryCapacity: v.batteryCapacity ?? "",
    liveLink: v.liveLink ?? "",
  };
}

/** saved variant images → image editor state (existing S3 images) */
export function toVariantImageState(v: BuyingVariant): VariantImageState {
  const defaultIndex = v.images.findIndex((img) => img.isDefault);
  return {
    images: v.images.map((img) => ({
      file: null,
      preview: `${CDN}/${img.md}`,
      s3Key: img.md,
      isExisting: true,
    })),
    defaultImageIndex: defaultIndex >= 0 ? defaultIndex : 0,
  };
}

/** empty select values ("") are not valid enums on the API → send undefined */
export function sanitizeVariantInput<T extends Record<string, any>>(v: T): T {
  return {
    ...v,
    os: v.os || undefined,
    condition: v.condition || undefined,
    availability: v.availability || undefined,
    warrantyType: v.warrantyType || undefined,
  };
}

/**
 * image editor state → what the API expects.
 * The API treats images as [...kept existing, ...new uploads], so the default
 * index is re-numbered for that order (the editor may interleave them).
 */
export function splitVariantImages(state: VariantImageState) {
  const existing = state.images.filter((img) => img.isExisting && img.s3Key);
  const fresh = state.images.filter((img) => !img.isExisting && img.file);
  const ordered = [...existing, ...fresh];
  const defaultEntry = state.images[state.defaultImageIndex];
  const defaultImageIndex = Math.max(0, defaultEntry ? ordered.indexOf(defaultEntry) : 0);

  return {
    newFiles: fresh.map((img) => img.file as File),
    existingImageKeys: existing.map((img) => img.s3Key as string),
    defaultImageIndex,
    total: ordered.length,
  };
}
