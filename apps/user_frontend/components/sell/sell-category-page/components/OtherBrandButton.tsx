"use client";
// Brand not in the list → the customer asks for a price with the quote form.
import { useCallback, useState } from "react";
import { QuoteRequestModal } from "../../../home/QuoteRequestModal";

export function OtherBrandButton() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex cursor-pointer items-center gap-2 h-12 px-6 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#3B82F6] text-white text-sm font-semibold shadow-lg shadow-blue-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/40"
      >
        Click Here to get Price for Other Company device
        <span
          aria-hidden
          className="transition-transform duration-300 group-hover:translate-x-1"
        >
          →
        </span>
      </button>
      <QuoteRequestModal isOpen={open} onClose={close} />
    </>
  );
}
