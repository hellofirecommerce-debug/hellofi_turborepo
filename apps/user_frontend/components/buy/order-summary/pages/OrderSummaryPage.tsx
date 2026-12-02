"use client";
// /order-summary/:orderId — confirmation after a buying order.
// Razorpay sends the customer here after the 10 s popup; Snapmint redirects here
// directly. While the payment is still being confirmed the page re-checks itself.
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@apollo/client/react";
import { ArrowRight, Check, Clock, Download, Lock, MapPin, Package, XCircle } from "lucide-react";
import { useAuthCheck } from "../../../auth/hooks/useAuthCheck";
import { AuthModal } from "../../../auth/AuthModal";
import { GET_BUYING_ORDER_SUMMARY } from "../../../../lib/graphql/queries/buyingOrder.queries";
import type { BuyingOrderSummary } from "../../../../lib/types/buying/order.types";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { CheckoutSteps } from "../../cart/components/CheckoutSteps";
import { FollowUsCards } from "../components/FollowUsCards";

const PAID = ["FULLY_PAID", "COD_ADVANCE_PAID", "ADVANCE_PAID", "CONVENIENCE_PAID", "COD_PENDING", "COD_COLLECTED"];
const POLL_MS = 4000;
const POLL_FOR_MS = 3 * 60_000; // stop re-checking after 3 minutes

type State = "paid" | "pending" | "failed";

function stateOf(o: BuyingOrderSummary): State {
  if (PAID.includes(o.paymentStatus)) return "paid";
  if (o.paymentStatus === "UNPAID" && o.payments[0]?.paymentStatus === "PENDING") return "pending";
  return "failed";
}

function Skeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl animate-pulse px-4 py-10">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-gray-200" />
      <div className="mx-auto mt-5 h-8 w-1/2 rounded bg-gray-200" />
      <div className="mt-8 h-64 rounded-2xl bg-gray-100" />
    </div>
  );
}

const HEADINGS: Record<State, { title: string; text: string }> = {
  paid: {
    title: "Congratulations!",
    text: "Thank you for your purchase. We've received your order and are preparing it for shipment.",
  },
  pending: {
    title: "Confirming your payment…",
    text: "This usually takes a few seconds. Please don't close this page.",
  },
  failed: {
    title: "Payment not completed",
    text: "Your order was not placed. If money was deducted, it will be refunded by your bank in 5–7 working days.",
  },
};

export function OrderSummaryPage({ orderId }: { orderId: string }) {
  const [authOpen, setAuthOpen] = useState(false);
  const { isLoggedIn, loading: authLoading, refetch: refetchAuth } = useAuthCheck();
  const [pollUntil] = useState(() => Date.now() + POLL_FOR_MS);

  const { data, loading, error, startPolling, stopPolling } = useQuery<{
    getBuyingOrderSummary: BuyingOrderSummary;
  }>(GET_BUYING_ORDER_SUMMARY, {
    variables: { orderId },
    skip: !isLoggedIn,
    fetchPolicy: "network-only",
  });
  const order = data?.getBuyingOrderSummary;
  const state = order ? stateOf(order) : null;

  // keep re-checking while the gateway hasn't confirmed yet (Snapmint, slow UPI…)
  useEffect(() => {
    if (state === "pending" && Date.now() < pollUntil) {
      startPolling(POLL_MS);
      const t = setTimeout(stopPolling, pollUntil - Date.now());
      return () => {
        clearTimeout(t);
        stopPolling();
      };
    }
    stopPolling();
  }, [state, pollUntil, startPolling, stopPolling]);

  const shell = (children: React.ReactNode) => (
    <div className="page-bg min-h-dvh">
      {children}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={async () => {
          setAuthOpen(false);
          await refetchAuth();
        }}
      />
    </div>
  );

  if (authLoading) return shell(<Skeleton />);

  if (!isLoggedIn) {
    return shell(
      <div className="mx-auto w-full max-w-xl px-4 py-10">
        <div className="flex flex-col items-center rounded-2xl border border-card-border bg-white p-8 text-center">
          <Lock size={26} className="text-sell-blue" />
          <h2 className="mt-4 text-lg font-bold text-hf-title">Log in to view your order</h2>
          <p className="mt-1 text-sm text-gray-500">Order details are only shown to the account that placed the order.</p>
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="mt-5 cursor-pointer rounded-xl bg-sell-blue px-8 py-3 text-sm font-bold text-white"
          >
            Login / Sign up
          </button>
        </div>
      </div>,
    );
  }

  if (loading && !order) return shell(<Skeleton />);

  if (error || !order || !state) {
    return shell(
      <div className="mx-auto w-full max-w-xl px-4 py-10">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-sm font-semibold text-red-600">
          We couldn&apos;t find this order on your account.
        </div>
      </div>,
    );
  }

  const a = order.shippingAddress;
  const heading = HEADINGS[state];
  const isCod = order.orderType === "COD";
  const invoiceUrl = order.invoiceAvailable ? toImageUrl(order.invoice) : null;

  return shell(
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-12">
      <div className="mx-auto max-w-md">
        <CheckoutSteps
          steps={["Address", "Payment", "Confirmation"]}
          current={state === "paid" ? 3 : state === "pending" ? 2 : 1}
        />
      </div>

      {/* heading */}
      <div className="mt-8 text-center">
        <span
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
            state === "paid"
              ? "bg-blue-50 text-sell-blue"
              : state === "pending"
                ? "bg-amber-50 text-amber-500"
                : "bg-red-50 text-red-500"
          }`}
        >
          {state === "paid" ? (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sell-blue text-white">
              <Check size={18} strokeWidth={3} />
            </span>
          ) : state === "pending" ? (
            <Clock size={28} className="animate-pulse" />
          ) : (
            <XCircle size={28} />
          )}
        </span>
        <h1
          className={`mt-4 text-3xl font-extrabold sm:text-4xl ${
            state === "paid" ? "text-sell-blue" : "text-hf-title"
          }`}
        >
          {heading.title}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">{heading.text}</p>
        {state === "paid" && (
          <p className="mt-3 inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-sell-blue">
            {isCod
              ? `Pay ${formatINR(order.codRemainingAmount)} at delivery · Reaching you in 5–7 days`
              : "Reaching you in 5–7 days"}
          </p>
        )}
      </div>

      {/* order card */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-card-border bg-white">
        <div className="flex items-start justify-between gap-4 bg-blue-50/60 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Order ID</p>
            <p className="text-lg font-bold text-sell-blue">#{order.orderNo}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-500">Total Amount</p>
            <p className="text-lg font-bold text-hf-title">{formatINR(order.pricing.totalAmount)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-sell-blue">
              <Package size={14} /> Items Purchased
            </p>
            <ul className="mt-3 flex flex-col gap-3">
              {order.items.map((i) => {
                const img = toImageUrl(i.image);
                const sub = [i.storage, i.ram, i.color].filter(Boolean).join(", ");
                return (
                  <li key={i.id} className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-card-border bg-card-surface">
                      {img && <Image src={img} alt={i.productName} fill sizes="48px" className="object-contain p-1" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{i.productName}</p>
                      <p className="text-xs text-gray-500">
                        {sub}
                        {i.quantity > 1 && ` · Qty ${i.quantity}`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-sell-blue">
              <MapPin size={14} /> Shipping Address
            </p>
            <div className="mt-3 rounded-xl bg-blue-50/60 p-4 text-xs leading-relaxed text-gray-600">
              <p className="text-sm font-semibold text-gray-900">{a.name}</p>
              <p>{a.address}</p>
              {a.landMark && <p>{a.landMark}</p>}
              <p>
                {a.cityDistrict}, {a.state} – {a.pinCode}
              </p>
              <p className="mt-1">+91 {a.contact}</p>
            </div>
          </div>
        </div>
      </div>

      {state === "paid" && (
        <div className="mt-8">
          <FollowUsCards />
        </div>
      )}

      {/* actions */}
      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
        {state === "failed" ? (
          <Link
            href="/checkout/cart"
            className="flex items-center justify-center gap-2 rounded-lg bg-sell-blue px-6 py-3 text-sm font-semibold text-white"
          >
            Back to Cart <ArrowRight size={15} />
          </Link>
        ) : (
          <Link
            href="/buy-used-gadgets"
            className="flex items-center justify-center gap-2 rounded-lg bg-sell-blue px-6 py-3 text-sm font-semibold text-white"
          >
            Continue Shopping <ArrowRight size={15} />
          </Link>
        )}
        {invoiceUrl && (
          <a
            href={invoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-sell-blue px-6 py-3 text-sm font-semibold text-sell-blue"
          >
            <Download size={15} /> Download Invoice
          </a>
        )}
      </div>
    </div>,
  );
}
