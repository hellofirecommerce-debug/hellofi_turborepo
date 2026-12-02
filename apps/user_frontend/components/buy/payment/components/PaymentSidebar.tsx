"use client";
// Right column on /checkout/payment: items, delivery address, price details, pay button.
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Lock, MapPin, Phone, Truck } from "lucide-react";
import type { Cart } from "../../../../lib/types/buying/cart.types";
import type { Address } from "../../../../lib/types/address.types";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";

interface Props {
  cart: Cart;
  address: Address;
  /** amount charged now (COD advance or full total) */
  payNow: number;
  payLabel: string;
  disabled: boolean;
  busy: boolean;
  onPay: () => void;
}

function Row({ label, value, green }: { label: string; value: string; green?: boolean }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-gray-600">{label}</span>
      <span className={`font-semibold ${green ? "text-success" : "text-gray-900"}`}>{value}</span>
    </div>
  );
}

export function PaymentSidebar({ cart, address, payNow, payLabel, disabled, busy, onPay }: Props) {
  const items = cart.items.filter((i) => i.isSelected && i.billableQuantity > 0);
  const s = cart.summary;
  const typeLabel = address.addressType === "WORK" ? "OFFICE" : address.addressType;

  return (
    <aside className="overflow-hidden rounded-xl border border-card-border bg-white">
      <div className="flex items-center justify-between bg-hf-navy px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">HelloFi</p>
          <p className="text-sm font-bold">Product Information &amp; Review</p>
        </div>
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/10">
          <Lock size={14} />
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {/* items */}
        <section>
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Cart</p>
            <Link href="/checkout/cart" className="text-[11px] font-semibold text-sell-blue hover:underline">
              {s.selectedCount} item{s.selectedCount === 1 ? "" : "s"} · Edit cart
            </Link>
          </div>
          <ul className="mt-2 flex flex-col gap-3">
            {items.map((i) => {
              const img = toImageUrl(i.image);
              return (
                <li key={i.id} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-card-border bg-card-surface">
                    {img && <Image src={img} alt={i.productName} fill sizes="56px" className="object-contain p-1" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-xs font-semibold text-gray-900">{i.productName}</p>
                      <p className="shrink-0 text-xs font-bold text-gray-900">{formatINR(i.lineTotal)}</p>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-gray-500">{i.variantSubtitle}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {i.color && (
                        <span className="rounded bg-card-surface px-1.5 py-0.5 text-[10px] text-gray-600">{i.color}</span>
                      )}
                      <span className="rounded bg-card-surface px-1.5 py-0.5 text-[10px] text-gray-600">
                        Qty: {i.billableQuantity}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* address */}
        <section className="border-t border-card-border pt-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Delivering to</p>
            <Link href="/checkout/cart" className="text-[11px] font-semibold text-sell-blue hover:underline">
              Change
            </Link>
          </div>
          <div className="mt-2 flex gap-3 rounded-lg bg-card-surface p-3">
            <MapPin size={16} className="mt-0.5 shrink-0 text-sell-blue" />
            <div className="min-w-0 text-xs text-gray-600">
              <p className="flex items-center gap-2 font-semibold text-gray-900">
                {address.name}
                <span className="rounded bg-success/10 px-1.5 py-0.5 text-[9px] font-bold text-success">{typeLabel}</span>
              </p>
              <p className="mt-0.5 leading-relaxed">
                {[address.address, address.landMark, address.cityDistrict, address.state].filter(Boolean).join(", ")} –{" "}
                {address.pinCode}
              </p>
              <p className="mt-1 flex items-center gap-1">
                <Phone size={11} /> +91 {address.contact}
              </p>
            </div>
          </div>
          {s.deliveryCharges === 0 && (
            <p className="mt-2 flex items-center gap-1.5 rounded-lg bg-success/10 px-3 py-2 text-[11px] font-semibold text-success">
              <Truck size={13} /> Free Delivery
            </p>
          )}
        </section>

        {/* price */}
        <section className="border-t border-card-border pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Price details</p>
          <div className="mt-2 flex flex-col gap-2">
            <Row label="Total MRP" value={formatINR(s.totalMrp)} />
            <Row label="Discount on MRP" value={`−${formatINR(s.discountOnMrp)}`} green />
            {s.couponDiscount > 0 && <Row label="Coupon Discount" value={`−${formatINR(s.couponDiscount)}`} green />}
            <Row label="Platform fee" value={formatINR(s.platformFee)} />
            <Row label="Delivery Fee" value={s.deliveryCharges > 0 ? formatINR(s.deliveryCharges) : "FREE"} green={s.deliveryCharges === 0} />
          </div>
          <div className="mt-3 flex items-end justify-between border-t border-card-border pt-3">
            <div>
              <p className="text-sm font-bold text-hf-title">Total Payable</p>
              {s.discountOnMrp > 0 && (
                <p className="text-[11px] font-semibold text-success">
                  You save {formatINR(s.discountOnMrp)} on this order!
                </p>
              )}
            </div>
            <p className="text-xl font-bold text-hf-title">{formatINR(s.totalAmount)}</p>
          </div>
          {payNow < s.totalAmount && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              Pay <span className="font-bold">{formatINR(payNow)}</span> now ·{" "}
              {formatINR(s.totalAmount - payNow)} on delivery
            </p>
          )}
        </section>

        {/* desktop button — mobile uses the fixed bar */}
        <button
          type="button"
          onClick={onPay}
          disabled={disabled || busy}
          className="hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-hf-navy py-3 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-300 lg:flex"
        >
          <Lock size={14} /> {busy ? "Please wait..." : payLabel} {!busy && <ArrowRight size={15} />}
        </button>
        <p className="text-center text-[10px] leading-relaxed text-gray-400">
          By placing the order, you agree to HelloFi&apos;s Terms of Service and Privacy Policy
        </p>
      </div>
    </aside>
  );
}

/** fixed bottom bar on phones/tablets */
export function MobilePayBar({
  amount,
  mrp,
  label,
  disabled,
  busy,
  onPay,
}: {
  amount: number;
  mrp: number;
  label: string;
  disabled: boolean;
  busy: boolean;
  onPay: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-card-border bg-white/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight text-hf-title">{formatINR(amount)}</p>
          {mrp > amount && <p className="text-[11px] text-gray-400 line-through">{formatINR(mrp)}</p>}
        </div>
        <button
          type="button"
          onClick={onPay}
          disabled={disabled || busy}
          className="ml-auto flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-hf-navy py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-300 sm:max-w-xs"
        >
          <Lock size={14} /> {busy ? "Please wait..." : label}
        </button>
      </div>
    </div>
  );
}
