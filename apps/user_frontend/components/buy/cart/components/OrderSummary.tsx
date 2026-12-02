"use client";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { CartSummary } from "../../../../lib/types/buying/cart.types";
import { formatINR } from "../../../../lib/utlils/format";

interface Props {
  summary: CartSummary;
  onCheckout: () => void;
  disabled: boolean;
  /** button text, e.g. "Proceed to Checkout" / "Continue to Payment" */
  label?: string;
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "green" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className={tone === "green" ? "text-success" : "text-gray-600"}>{label}</span>
      <span className={`font-medium ${tone === "green" ? "text-success" : "text-gray-900"}`}>{value}</span>
    </div>
  );
}

export function OrderSummary({ summary, onCheckout, disabled, label = "Proceed to Checkout" }: Props) {
  return (
    <div className="rounded-xl border border-card-border bg-white p-4 sm:p-5">
      <h2 className="text-base font-bold text-hf-title sm:text-lg">Order Summary</h2>
      <p className="mt-0.5 text-xs text-gray-400">
        {summary.selectedCount} item{summary.selectedCount === 1 ? "" : "s"} selected
      </p>

      <div className="mt-4 flex flex-col gap-2.5">
        <Row label="Total MRP" value={formatINR(summary.totalMrp)} />
        <Row label="Discount on MRP" value={`−${formatINR(summary.discountOnMrp)}`} tone="green" />
        {summary.couponDiscount > 0 && (
          <Row label="Coupon Discount" value={`−${formatINR(summary.couponDiscount)}`} tone="green" />
        )}
        <Row label="Platform Fee" value={formatINR(summary.platformFee)} />
        <Row
          label="Delivery Charges"
          value={summary.deliveryCharges > 0 ? formatINR(summary.deliveryCharges) : "Free"}
          tone={summary.deliveryCharges > 0 ? undefined : "green"}
        />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-card-border pt-4">
        <span className="text-base font-bold text-hf-title">Total</span>
        <span className="text-xl font-bold text-sell-blue">{formatINR(summary.totalAmount)}</span>
      </div>

      {/* desktop button — on mobile the fixed bottom bar is used */}
      <button
        type="button"
        onClick={onCheckout}
        disabled={disabled}
        className="mt-4 hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sell-blue py-3 text-sm font-semibold text-white transition hover:bg-primary-light-hover disabled:cursor-not-allowed disabled:bg-gray-300 lg:flex"
      >
        {label} <ArrowRight size={16} />
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-gray-500">
        <ShieldCheck size={13} className="text-success" />
        Safe and secure checkout
      </p>
    </div>
  );
}

/** fixed bottom bar on phones/tablets with the total and the checkout button */
export function MobileCheckoutBar({ summary, onCheckout, disabled, label = "Proceed to Checkout" }: Props) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-card-border bg-white/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500">Total</p>
          <p className="text-lg font-bold leading-tight text-sell-blue">{formatINR(summary.totalAmount)}</p>
        </div>
        <button
          type="button"
          onClick={onCheckout}
          disabled={disabled}
          className="ml-auto flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sell-blue py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-300 sm:max-w-xs"
        >
          {label} <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
