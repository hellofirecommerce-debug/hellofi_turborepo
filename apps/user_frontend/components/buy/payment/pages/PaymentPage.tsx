"use client";
// /checkout/payment — step 3 of Cart → Address → Payment.
//   Card / UPI / Net Banking / EMI / Wallet → Razorpay (full amount)
//   Cash on Delivery                        → Razorpay (advance only)
//   Snapmint EMI                            → redirect to Snapmint
// After a Razorpay payment the result popup shows for 10 s, then /order-summary/:id.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@apollo/client/react";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAuthCheck } from "../../../auth/hooks/useAuthCheck";
import { AuthModal } from "../../../auth/AuthModal";
import { GET_MY_CART, GET_MY_CART_COUNT } from "../../../../lib/graphql/queries/cart.queries";
import { GET_CHECKOUT_PAYMENT_OPTIONS } from "../../../../lib/graphql/queries/buyingOrder.queries";
import {
  CANCEL_BUYING_PAYMENT,
  CREATE_BUYING_ORDER,
  VERIFY_BUYING_PAYMENT,
} from "../../../../lib/graphql/mutations/buyingOrder.mutations";
import type { Cart } from "../../../../lib/types/buying/cart.types";
import type { Address } from "../../../../lib/types/address.types";
import type {
  CheckoutPaymentOptions,
  CreateBuyingOrderResult,
  VerifyBuyingPaymentResult,
} from "../../../../lib/types/buying/order.types";
import { readCheckoutAddress } from "../../../../lib/utlils/checkoutAddress";
import { formatINR } from "../../../../lib/utlils/format";
import { RAZORPAY_KEY_ID, SNAPMINT_MERCHANT_ID } from "../../../../lib/constants/payments";
import { CheckoutSteps } from "../../cart/components/CheckoutSteps";
import { PAYMENT_OPTIONS, EMI_TENURES, type PaymentOptionId } from "../paymentOptions";
import { PaymentMethodCard } from "../components/PaymentMethodCard";
import { MobilePayBar, PaymentSidebar } from "../components/PaymentSidebar";
import { PaymentResultModal } from "../components/PaymentResultModal";
import { useRazorpayCheckout } from "../hooks/useRazorpayCheckout";
import { paymentError, paymentLog } from "../paymentLog";

function Skeleton() {
  return (
    <div className="grid animate-pulse grid-cols-1 gap-5 lg:grid-cols-[1fr_380px]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-36 rounded-xl bg-gray-100" />
        ))}
      </div>
      <div className="h-[28rem] rounded-xl bg-gray-100" />
    </div>
  );
}

export function PaymentPage() {
  const router = useRouter();
  const { isLoggedIn, loading: authLoading, refetch: refetchAuth } = useAuthCheck();
  const [authOpen, setAuthOpen] = useState(false);

  const [address, setAddress] = useState<Address | null>(null);
  const [addressChecked, setAddressChecked] = useState(false);
  useEffect(() => {
    setAddress(readCheckoutAddress());
    setAddressChecked(true);
  }, []);

  const { data: cartData, loading: cartLoading } = useQuery<{ getMyCart: Cart }>(GET_MY_CART, {
    skip: !isLoggedIn,
    fetchPolicy: "network-only",
  });
  const cart = cartData?.getMyCart;
  const hasItems = (cart?.summary.selectedCount ?? 0) > 0;

  const { data: optData } = useQuery<{ getCheckoutPaymentOptions: CheckoutPaymentOptions }>(
    GET_CHECKOUT_PAYMENT_OPTIONS,
    { skip: !isLoggedIn || !hasItems, fetchPolicy: "network-only" },
  );
  const options = optData?.getCheckoutPaymentOptions;

  const [selected, setSelected] = useState<PaymentOptionId>("UPI");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ success: boolean; orderId: string; note?: string | null } | null>(
    null,
  );

  const [createOrder] = useMutation<{ createBuyingOrder: CreateBuyingOrderResult }>(CREATE_BUYING_ORDER);
  const [verifyPayment] = useMutation<{ verifyBuyingPayment: VerifyBuyingPaymentResult }>(
    VERIFY_BUYING_PAYMENT,
    { refetchQueries: [{ query: GET_MY_CART_COUNT }] },
  );
  const [cancelPayment] = useMutation(CANCEL_BUYING_PAYMENT);
  const razorpay = useRazorpayCheckout();

  // nothing to pay for / no address → back to the cart
  useEffect(() => {
    if (!addressChecked || authLoading || !isLoggedIn || result) return;
    if (!address) {
      router.replace("/checkout/cart");
      return;
    }
    if (cart && !hasItems) router.replace("/checkout/cart");
  }, [addressChecked, address, authLoading, isLoggedIn, cart, hasItems, result, router]);

  const option = PAYMENT_OPTIONS.find((o) => o.id === selected)!;
  const total = cart?.summary.totalAmount ?? 0;
  const isCod = selected === "COD";
  const payNow = isCod ? (options?.codAdvanceAmount ?? total) : total;
  const optionDisabled = (id: PaymentOptionId) =>
    (id === "COD" && !options?.codAvailable) || (id === "SNAPMINT" && !options?.snapmintAvailable);
  const payLabel =
    selected === "SNAPMINT"
      ? "Continue to Snapmint"
      : isCod
        ? `Pay ${formatINR(payNow)} Advance`
        : `Proceed to Pay ${formatINR(payNow)}`;

  // the Snapmint widget span appears after the data loads → ask its script to render it
  useEffect(() => {
    if (options?.snapmintAvailable) setTimeout(() => window.loadOnPage?.(), 300);
  }, [options?.snapmintAvailable, total]);

  // selected option became unavailable (cart total changed) → fall back to UPI
  useEffect(() => {
    if (options && optionDisabled(selected)) setSelected("UPI");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options]);

  const pay = async () => {
    paymentLog("pay clicked", {
      option: selected,
      paymentType: option.paymentType,
      method: option.method,
      payNow,
      hasAddress: !!address,
      razorpayKeySet: !!RAZORPAY_KEY_ID,
      razorpayScriptReady: razorpay.ready,
    });
    if (!address || busy) return;
    if (option.paymentType !== "SNAPMINT") {
      // check BEFORE creating the order, so no stock is reserved for nothing
      if (!RAZORPAY_KEY_ID) {
        paymentError(
          "NEXT_PUBLIC_RAZORPAY_KEY_ID is empty in this build — add it in Vercel (with the NEXT_PUBLIC_ prefix) and redeploy",
          null,
        );
        toast.error("Online payment is not configured. Please try again later");
        return;
      }
      if (!razorpay.ready) {
        paymentError("Razorpay checkout.js has not loaded yet (blocked or slow network?)", null);
        toast.error("Payment service is still loading. Please try again in a moment");
        return;
      }
    }
    setBusy(true);
    let createdPaymentId: string | null = null;
    try {
      const { data, error } = await createOrder({
        variables: {
          input: {
            addressId: address.id,
            paymentType: option.paymentType,
            ...(option.method && { method: option.method }),
          },
        },
      });
      // errorPolicy "all" → server errors come back here instead of being thrown
      const order = data?.createBuyingOrder;
      // (the GraphQL error keeps .errors[0].extensions.code for the catch below)
      if (!order) throw error ?? new Error("Unable to place the order right now. Please try again");
      createdPaymentId = order.paymentId;
      paymentLog("order created", {
        orderId: order.orderId,
        orderNo: order.orderNo,
        paymentId: order.paymentId,
        razorpayOrderId: order.razorpayOrderId,
        amountPaise: order.amount,
        snapmintRedirect: !!order.redirectUrl,
      });

      // ── Snapmint: its own page takes over, it returns to /order-summary/:id ──
      if (order.redirectUrl) {
        paymentLog("redirecting to Snapmint");
        window.location.href = order.redirectUrl;
        return;
      }

      paymentLog("opening Razorpay popup");
      razorpay.open(order, option.method, {
        onSuccess: async (resp) => {
          paymentLog("Razorpay success → verifying", {
            razorpayOrderId: resp.razorpay_order_id,
            razorpayPaymentId: resp.razorpay_payment_id,
          });
          try {
            const { data: v, error: verifyError } = await verifyPayment({
              variables: {
                input: {
                  paymentId: order.paymentId,
                  razorpayOrderId: resp.razorpay_order_id,
                  razorpayPaymentId: resp.razorpay_payment_id,
                  razorpaySignature: resp.razorpay_signature,
                },
              },
            });
            const r = v?.verifyBuyingPayment;
            if (!r) throw verifyError ?? new Error("verifyBuyingPayment returned no data");
            paymentLog("verify result", { success: r.success, message: r.message });
            setResult({
              success: r.success,
              orderId: order.orderId,
              note: r.success
                ? isCod
                  ? `Advance received. Pay ${formatINR(order.codRemainingAmount)} at delivery.`
                  : null
                : r.message,
            });
          } catch (verifyErr) {
            paymentError("verify request failed (webhook/cron will still settle it)", verifyErr);
            // the webhook still settles it — the order page shows the final state
            setResult({
              success: false,
              orderId: order.orderId,
              note: "We couldn't confirm the payment yet. Your order page will update shortly.",
            });
          } finally {
            setBusy(false);
          }
        },
        onFailed: () => {
          paymentLog("Razorpay payment failed → releasing stock", { paymentId: order.paymentId });
          cancelPayment({ variables: { paymentId: order.paymentId } }).catch(() => {});
          setResult({ success: false, orderId: order.orderId });
          setBusy(false);
        },
        onDismiss: () => {
          paymentLog("Razorpay popup closed without paying → releasing stock", { paymentId: order.paymentId });
          // closed without paying → free the reserved stock right away
          cancelPayment({ variables: { paymentId: order.paymentId } }).catch(() => {});
          toast.info("Payment cancelled. You can try again.");
          setBusy(false);
        },
      });
    } catch (err: any) {
      paymentError(createdPaymentId ? "popup could not open" : "createBuyingOrder failed", {
        message: err?.message,
        code: err?.errors?.[0]?.extensions?.code ?? err?.graphQLErrors?.[0]?.extensions?.code,
      });
      // order was created but the popup couldn't open → release its stock now
      if (createdPaymentId) {
        cancelPayment({ variables: { paymentId: createdPaymentId } }).catch(() => {});
      }
      // STOCK_RESERVED → "… reserved by another customer … try again after 5/10 minutes"
      toast.error(err?.message || "Unable to place the order right now. Please try again", {
        duration: 10_000,
      });
      setBusy(false);
    }
  };

  let body: React.ReactNode;
  if (authLoading || !addressChecked || (isLoggedIn && cartLoading && !cart)) {
    body = <Skeleton />;
  } else if (!isLoggedIn) {
    body = (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-card-border bg-white px-6 py-16 text-center">
        <Lock size={32} className="text-gray-300" />
        <p className="text-base font-semibold text-hf-title">Log in to continue to payment</p>
        <button
          type="button"
          onClick={() => setAuthOpen(true)}
          className="mt-2 cursor-pointer rounded-xl bg-sell-blue px-6 py-2.5 text-sm font-semibold text-white"
        >
          Login / Sign up
        </button>
      </div>
    );
  } else if (!cart || !address || !hasItems) {
    body = <Skeleton />; // redirecting to the cart
  } else {
    body = (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="flex flex-col gap-4">
          <div role="radiogroup" aria-label="Payment method" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PAYMENT_OPTIONS.map((o) => {
              const disabled = optionDisabled(o.id);
              const reason =
                o.id === "COD" ? options?.codMessage : o.id === "SNAPMINT" ? options?.snapmintMessage : null;
              return (
                <PaymentMethodCard
                  key={o.id}
                  option={o}
                  selected={selected === o.id}
                  disabled={disabled}
                  disabledReason={reason}
                  onSelect={() => setSelected(o.id)}
                >
                  {o.id === "EMI" && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {EMI_TENURES.map((m) => (
                        <div
                          key={m}
                          className="rounded-lg border border-card-border px-2 py-1.5 text-center"
                        >
                          <p className="text-xs font-bold text-gray-900">{m} mo</p>
                          <p className="text-[10px] text-gray-500">≈{formatINR(total / m)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {o.id === "COD" && options?.codAvailable && (
                    <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                      Pay <span className="font-bold">{formatINR(options.codAdvanceAmount)}</span> now ·{" "}
                      {formatINR(options.codRemainingAmount)} at delivery
                      <span className="mt-0.5 block text-amber-700">* Advance payment is non-refundable</span>
                    </div>
                  )}
                  {o.id === "SNAPMINT" && options?.snapmintAvailable && (
                    <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-[11px] text-gray-700">
                      {selected === "SNAPMINT" && (
                        <p>You&apos;ll be taken to Snapmint to pick an EMI plan for {formatINR(total)}.</p>
                      )}
                      {/* Snapmint's script (SnapmintLoader) fills this with "EMI from ₹X/month" */}
                      {SNAPMINT_MERCHANT_ID && (
                        <span
                          data-snapmint-price={total}
                          data-snapmint-merchant_id={SNAPMINT_MERCHANT_ID}
                          data-snapmint-page="products_page"
                        />
                      )}
                    </div>
                  )}
                </PaymentMethodCard>
              );
            })}
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-card-border bg-white p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
              <ShieldCheck size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-hf-title">Secure Encrypted Transaction</p>
              <p className="text-[11px] text-gray-500">256-bit SSL encryption · PCI DSS compliant · 3D Secure</p>
            </div>
          </div>
        </div>

        <PaymentSidebar
          cart={cart}
          address={address}
          payNow={payNow}
          payLabel={payLabel}
          disabled={optionDisabled(selected)}
          busy={busy}
          onPay={pay}
        />

        <MobilePayBar
          amount={payNow}
          mrp={cart.summary.totalMrp}
          label={payLabel}
          disabled={optionDisabled(selected)}
          busy={busy}
          onPay={pay}
        />
      </div>
    );
  }

  return (
    <div className="page-bg">
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-28 sm:px-6 lg:pb-12">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Back to cart"
              onClick={() => router.push("/checkout/cart")}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-white"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-hf-title sm:text-2xl">Payment methods</h1>
              <p className="text-xs text-gray-500">Step 3 of 3 — Final step</p>
            </div>
          </div>
          <div className="sm:w-80">
            <CheckoutSteps current={2} />
          </div>
        </div>

        {body}
      </div>

      <PaymentResultModal
        open={!!result}
        success={!!result?.success}
        note={result?.note}
        onDone={() => result && router.push(`/order-summary/${result.orderId}`)}
      />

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
}
