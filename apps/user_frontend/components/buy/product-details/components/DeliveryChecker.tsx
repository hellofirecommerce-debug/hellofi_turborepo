"use client";

import { useState } from "react";
import { CheckCircle2, Truck } from "lucide-react";

// TODO: wire to a serviceable-pincode API once the backend exposes one for buying.
export function DeliveryChecker() {
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState<"idle" | "invalid" | "ok">("idle");

  const check = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(/^[1-9]\d{5}$/.test(pincode) ? "ok" : "invalid");
  };

  return (
    <div className="rounded-2xl border border-card-border bg-white p-4 sm:p-5">
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-800">
        Check Delivery
      </p>
      <form onSubmit={check} className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ""));
            setStatus("idle");
          }}
          placeholder="Enter your pincode"
          aria-label="Pincode"
          className="min-w-0 flex-1 rounded-lg border border-card-border bg-card-surface px-3 py-2.5 text-sm outline-none transition focus:border-sell-blue focus:bg-white"
        />
        <button
          type="submit"
          className="shrink-0 cursor-pointer rounded-lg px-4 text-sm font-semibold text-sell-blue transition hover:bg-blue-50"
        >
          Check
        </button>
      </form>

      {status === "invalid" && (
        <p className="mt-2 text-[11px] text-red-600">Please enter a valid 6-digit pincode.</p>
      )}
      {status === "ok" && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-700">
          <CheckCircle2 size={13} /> Delivery available to {pincode}
        </p>
      )}

      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-gray-500">
        <Truck size={13} className="text-sell-blue" />
        Free delivery • Usually ships in{" "}
        <span className="font-semibold text-gray-800">1–2 business days</span>
      </p>
    </div>
  );
}
