import { BadgeCheck, Star, Users } from "lucide-react";
import type { BuyingVariantDetail } from "../../../../lib/types/buying/buyingProductDetails.types";
import { CONDITION_META, WARRANTY_META } from "../../../../lib/constants/buying";
import { productHeading } from "../../../../lib/utlils/productHeading";
import { formatINR } from "../../../../lib/utlils/format";
import { calculateDiscount } from "../../../../lib/utlils/calculateDiscount";
import { REVIEW_SUMMARY } from "../../../../lib/content/product-details/productDetails.content";
import { RazorpayAffordabilityWidget } from "./RazorpayAffordabilityWidget";

interface Props {
  productName: string;
  variant: BuyingVariantDetail;
  h1?: string;
}

export function ProductInfoCard({ productName, variant, h1 }: Props) {
  const { savings, discountPercent: percent } = calculateDiscount(variant.mrp, variant.price);
  const condition = CONDITION_META[variant.condition];
  const warranty = WARRANTY_META[variant.warrantyType];

  const title = h1
    ? productHeading(h1, productName, variant)
    : variant.storage
      ? `${productName} / ${variant.storage}`
      : productName;
  const subtitle =
    variant.variantSubtitle ||
    [variant.color, variant.storage, condition?.label].filter(Boolean).join(" • ");

  return (
    <div className="rounded-2xl border border-card-border bg-white p-4 sm:p-5">
      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 sm:text-[11px]">
          <BadgeCheck size={12} /> Certified
        </span>
        {condition && (
          <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[10px] font-medium text-orange-700 sm:text-[11px]">
            Condition: {condition.label}
          </span>
        )}
        {warranty && variant.warrantyType !== "NO_WARRANTY" && (
          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-primary sm:text-[11px]">
            {warranty.label}
          </span>
        )}
        {variant.ram && (
          <span className="rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700 sm:text-[11px]">
            {variant.ram} RAM
          </span>
        )}
      </div>

      <h1 className="mt-3 text-xl font-bold leading-snug text-hf-title sm:text-2xl">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-xs text-gray-500 sm:text-sm">{subtitle}</p>}

      {REVIEW_SUMMARY && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          <span className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={13}
                className={
                  i < Math.round(REVIEW_SUMMARY!.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-gray-300"
                }
              />
            ))}
          </span>
          <span className="font-semibold text-gray-800">{REVIEW_SUMMARY.rating}</span>
          <span className="text-gray-400">({REVIEW_SUMMARY.count} reviews)</span>
        </div>
      )}

      {/* Price */}
      <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="text-2xl font-bold text-hf-title sm:text-3xl">
          {formatINR(variant.price)}
        </span>
        {savings > 0 && (
          <>
            <span className="text-sm text-gray-400 line-through">{formatINR(variant.mrp)}</span>
            <span className="text-sm font-semibold text-success">{percent}% OFF</span>
          </>
        )}
      </div>
      <p className="mt-1 text-[11px] text-gray-500">
        Inclusive of all taxes
        {variant.emiBasePrice ? ` • EMI from ${formatINR(variant.emiBasePrice)}/mo` : ""}
      </p>

      {/* Razorpay EMI / Pay Later offers */}
      <RazorpayAffordabilityWidget amount={variant.price} />

      {savings > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-card-border bg-card-surface px-4 py-3">
          <Users size={16} className="shrink-0 text-sell-blue" />
          <p className="text-xs text-gray-600 sm:text-sm">
            <span className="font-semibold text-sell-blue">
              You save {formatINR(savings)}
            </span>{" "}
            vs. buying new retail
          </p>
        </div>
      )}
    </div>
  );
}
