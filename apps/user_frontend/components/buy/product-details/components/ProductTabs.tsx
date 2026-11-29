"use client";

import { useState } from "react";
import { PackageCheck } from "lucide-react";
import type { SpecGroup } from "../../../../lib/utlils/productDetails.utils";
import { RichText } from "../../../ui/RichText";

interface Props {
  description: string;
  productSpec?: string | null;
  whatsExtra?: string | null;
  warrantyDescription?: string | null;
  specGroups: SpecGroup[];
  whatsInTheBox: string[];
  reviewCount: number;
}

type TabId = "description" | "specs" | "included" | "reviews";

export function ProductTabs({
  description,
  productSpec,
  whatsExtra,
  warrantyDescription,
  specGroups,
  whatsInTheBox,
  reviewCount,
}: Props) {
  const [tab, setTab] = useState<TabId>(specGroups.length ? "specs" : "description");

  const tabs: { id: TabId; label: string }[] = [
    { id: "description", label: "Product Description" },
    { id: "specs", label: "Specifications" },
    { id: "included", label: "What's Included" },
    { id: "reviews", label: `Reviews (${reviewCount})` },
  ];

  const onTab = (id: TabId) => {
    if (id === "reviews") {
      document.getElementById("customer-reviews")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setTab(id);
  };

  return (
    <div className="rounded-2xl border border-card-border bg-white">
      <div
        role="tablist"
        className="scrollbar-hide flex overflow-x-auto border-b border-card-border px-2 sm:justify-around"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => onTab(t.id)}
            className={`shrink-0 cursor-pointer whitespace-nowrap border-b-2 px-3 py-3 text-xs font-medium transition sm:px-4 sm:text-sm ${
              tab === t.id
                ? "border-sell-blue text-sell-blue"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-6">
        {tab === "description" && (
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-gray-600">
            <p>{description}</p>
            <RichText content={productSpec} />
            {whatsExtra && (
              <p>
                <span className="font-semibold text-gray-800">Extra: </span>
                {whatsExtra}
              </p>
            )}
            {warrantyDescription && (
              <p>
                <span className="font-semibold text-gray-800">Warranty: </span>
                {warrantyDescription}
              </p>
            )}
          </div>
        )}

        {tab === "specs" &&
          (specGroups.length ? (
            <div className="flex flex-col gap-5">
              {specGroups.map((g) => (
                <div key={g.group}>
                  {specGroups.length > 1 && (
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      {g.group}
                    </p>
                  )}
                  <dl className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                    {g.items.map((s) => (
                      <div
                        key={`${g.group}-${s.key}`}
                        className="flex items-start justify-between gap-4 border-b border-dashed border-card-border py-2.5 text-xs sm:text-[13px]"
                      >
                        <dt className="text-gray-500">{s.key}</dt>
                        <dd className="text-right font-medium text-gray-800">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Specifications coming soon.</p>
          ))}

        {tab === "included" &&
          (whatsInTheBox.length ? (
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {whatsInTheBox.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2.5 rounded-lg bg-card-surface px-3 py-2.5 text-sm text-gray-700"
                >
                  <PackageCheck size={16} className="shrink-0 text-sell-blue" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">Device only.</p>
          ))}
      </div>
    </div>
  );
}
