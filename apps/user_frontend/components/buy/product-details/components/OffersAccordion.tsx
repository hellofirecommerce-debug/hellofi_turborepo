"use client";

import { useState } from "react";
import { ChevronDown, Tag } from "lucide-react";
import { OFFERS } from "../../../../lib/content/product-details/productDetails.content";

export function OffersAccordion() {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-card-border bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left sm:px-5"
      >
        <Tag size={16} className="shrink-0 text-sell-blue" />
        <span className="flex-1">
          <span className="block text-sm font-semibold text-gray-800">Offers Only For You</span>
          <span className="block text-[11px] text-gray-400">
            Tap to see {OFFERS.length} exclusive deals
          </span>
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 text-gray-600 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul className="flex flex-col gap-2 border-t border-card-border px-4 py-3 sm:px-5">
          {OFFERS.map((o) => (
            <li key={o.title} className="rounded-lg bg-card-surface px-3 py-2.5">
              <p className="text-xs font-semibold text-gray-800">{o.title}</p>
              <p className="text-[11px] text-gray-500">{o.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
