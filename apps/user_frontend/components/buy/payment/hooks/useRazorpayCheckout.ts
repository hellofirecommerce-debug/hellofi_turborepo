"use client";
// Loads Razorpay checkout.js once and opens the popup for an order from createBuyingOrder.
import { useCallback, useEffect, useState } from "react";
import type {
  CheckoutPaymentMethod,
  CreateBuyingOrderResult,
} from "../../../../lib/types/buying/order.types";
import { RAZORPAY_KEY_ID } from "../../../../lib/constants/payments";

const SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

export interface RazorpaySuccess {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", cb: (resp: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

// only the chosen method is shown inside the Razorpay popup
const METHOD_FLAGS: Record<CheckoutPaymentMethod, Record<string, boolean>> = {
  CARD: { card: true },
  UPI: { upi: true },
  NETBANKING: { netbanking: true },
  EMI: { emi: true, cardless_emi: true },
  WALLET: { wallet: true },
};
const ALL_OFF = { card: false, upi: false, netbanking: false, emi: false, wallet: false, paylater: false, cardless_emi: false };

export function useRazorpayCheckout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.Razorpay) {
      setReady(true);
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_SRC;
      script.async = true;
      document.body.appendChild(script);
    }
    const onLoad = () => {
      console.info("[payment] Razorpay checkout.js loaded");
      setReady(true);
    };
    const onError = () =>
      console.error("[payment] Razorpay checkout.js failed to load (ad-blocker / network / CSP?)");
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    return () => {
      script?.removeEventListener("load", onLoad);
      script?.removeEventListener("error", onError);
    };
  }, []);

  /** opens the popup; exactly one of the three callbacks fires */
  const open = useCallback(
    (
      order: CreateBuyingOrderResult,
      method: CheckoutPaymentMethod | null, // null → show every method (COD advance)
      handlers: {
        onSuccess: (resp: RazorpaySuccess) => void;
        onFailed: () => void;
        onDismiss: () => void;
      },
    ) => {
      if (!window.Razorpay) throw new Error("Payment service is still loading. Please try again");
      if (!RAZORPAY_KEY_ID) throw new Error("Online payment is not configured. Please try again later");

      let settled = false; // payment.failed is followed by a dismiss — report only once
      const rzp = new window.Razorpay({
        key: RAZORPAY_KEY_ID,
        order_id: order.razorpayOrderId,
        amount: order.amount,
        currency: order.currency,
        name: "HelloFi Recommerce",
        description: `Order ${order.orderNo}`,
        timeout: 300, // 5 minutes, then the popup closes
        retry: { enabled: false },
        prefill: {
          name: order.prefill.name ?? "",
          email: order.prefill.email ?? "",
          contact: order.prefill.contact ?? "",
        },
        ...(method && { method: { ...ALL_OFF, ...METHOD_FLAGS[method] } }),
        theme: { color: "#0066ff" },
        handler: (resp: RazorpaySuccess) => {
          settled = true;
          handlers.onSuccess(resp);
        },
        modal: {
          ondismiss: () => {
            if (!settled) {
              settled = true;
              handlers.onDismiss();
            }
          },
        },
      });
      rzp.on("payment.failed", () => {
        if (!settled) {
          settled = true;
          handlers.onFailed();
        }
      });
      rzp.open();
    },
    [],
  );

  return { ready, open };
}
