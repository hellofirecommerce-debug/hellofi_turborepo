"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import type {
  BuyingConditionValue,
  BuyingVariantDetail,
} from "../../../../lib/types/buying/buyingProductDetails.types";
import {
  distinctValues,
  exactMatches,
  isInStock,
  pickVariant,
  type VariantAttr,
} from "../../../../lib/utlils/productDetails.utils";
import { CONDITION_META } from "../../../../lib/constants/buying";
import { formatINR } from "../../../../lib/utlils/format";
import { CustomModal } from "../../../ui/CustomModal";

interface Props {
  variants: BuyingVariantDetail[];
  selected: BuyingVariantDetail;
  onSelect: (v: BuyingVariantDetail) => void;
}

const SECTIONS: { attr: VariantAttr; title: string }[] = [
  { attr: "ram", title: "RAM" },
  { attr: "storage", title: "Storage" },
  { attr: "condition", title: "Condition" },
  { attr: "color", title: "Color" },
];

export function VariantSelector({ variants, selected, onSelect }: Props) {
  const [conditionHelpOpen, setConditionHelpOpen] = useState(false);

  const sections = SECTIONS.map((s) => ({
    ...s,
    values: distinctValues(variants, s.attr),
  })).filter((s) => s.values.length > 0);

  if (sections.length === 0) return null;

  const conditionValues = distinctValues(variants, "condition") as BuyingConditionValue[];

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-card-border bg-white p-4 sm:p-5">
      {sections.map(({ attr, title, values }) => (
        <div key={attr}>
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            {title}
          </p>

          <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {values.map((value) => {
              const isSelected = String(selected[attr] ?? "") === value;
              const exact = exactMatches(variants, selected, attr, value);
              const best = exact[0];
              const unavailable = !best || !isInStock(best);

              let sub: string | null = null;
              if (attr === "storage") sub = best ? formatINR(best.price) : "Unavailable";
              if (attr === "condition") {
                sub = CONDITION_META[value as BuyingConditionValue]?.hint ?? null;
              }

              const label =
                attr === "condition"
                  ? (CONDITION_META[value as BuyingConditionValue]?.label ?? value)
                  : value;

              const swatch =
                attr === "color"
                  ? variants.find((v) => v.color === value)?.colorCode
                  : null;

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect(pickVariant(variants, selected, attr, value))}
                  className={`flex min-h-[52px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition ${
                    isSelected
                      ? "border-2 border-variant-selected-border bg-variant-selected-bg"
                      : "border-card-border bg-white hover:border-gray-300"
                  } ${unavailable && !isSelected ? "opacity-50" : ""}`}
                >
                  <span className="flex items-center gap-1.5">
                    {swatch && (
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: swatch }}
                      />
                    )}
                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        isSelected ? "text-sell-blue" : "text-gray-800"
                      }`}
                    >
                      {label}
                    </span>
                  </span>
                  {sub && (
                    <span
                      className={`mt-0.5 text-[10px] leading-tight ${
                        isSelected ? "text-sell-blue/80" : "text-gray-400"
                      }`}
                    >
                      {sub}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {attr === "condition" && (
            <button
              type="button"
              onClick={() => setConditionHelpOpen(true)}
              className="mt-2.5 flex cursor-pointer items-center gap-1.5 text-xs font-medium text-sell-blue hover:underline"
            >
              <Info size={13} /> What do conditions mean?
            </button>
          )}
        </div>
      ))}

      <CustomModal isOpen={conditionHelpOpen} onClose={() => setConditionHelpOpen(false)}>
        <h3 className="pr-8 text-lg font-bold text-hf-title">Condition grades</h3>
        <p className="mt-1 text-xs text-gray-500">
          Every device is fully functional — grades only describe cosmetic wear.
        </p>
        <ul className="mt-4 flex flex-col gap-3">
          {(conditionValues.length ? conditionValues : (Object.keys(CONDITION_META) as BuyingConditionValue[])).map((c) => (
            <li key={c} className="rounded-xl border border-card-border bg-card-surface p-3">
              <p className="text-sm font-semibold text-gray-800">{CONDITION_META[c]?.label ?? c}</p>
              <p className="mt-0.5 text-xs text-gray-500">{CONDITION_META[c]?.description}</p>
            </li>
          ))}
        </ul>
      </CustomModal>
    </div>
  );
}
