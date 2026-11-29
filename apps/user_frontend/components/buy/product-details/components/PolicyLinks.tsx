"use client";

import { useState } from "react";
import { ChevronRight, Package, RefreshCw, ShieldCheck } from "lucide-react";
import { CustomModal } from "../../../ui/CustomModal";
import { POLICIES } from "../../../../lib/content/product-details/productDetails.content";

const ICONS = {
  warranty: <ShieldCheck size={15} className="text-success" />,
  returns: <RefreshCw size={15} className="text-success" />,
  packaging: <Package size={15} className="text-sell-blue" />,
} as const;

export function PolicyLinks() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = POLICIES.find((p) => p.id === openId);

  return (
    <>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        {POLICIES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpenId(p.id)}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-card-border bg-white px-3.5 py-3 text-left transition hover:border-primary-light/50"
          >
            <span className="flex items-center gap-2 text-xs font-medium text-gray-700">
              {ICONS[p.id]}
              {p.title}
            </span>
            <ChevronRight size={15} className="shrink-0 text-sell-blue" />
          </button>
        ))}
      </div>

      <CustomModal isOpen={!!open} onClose={() => setOpenId(null)}>
        {open && (
          <>
            <h3 className="pr-8 text-lg font-bold text-hf-title">{open.title}</h3>
            <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm text-gray-600">
              {open.body.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        )}
      </CustomModal>
    </>
  );
}
