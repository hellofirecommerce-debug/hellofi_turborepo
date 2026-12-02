"use client";
// Razorpay Affordability widget ("EMI / Pay Later from ₹X") under the price.
// Re-renders when the amount changes (variant switch).
import { useEffect, useRef } from "react";
import { RAZORPAY_KEY_ID } from "../../../../lib/constants/payments";

const SCRIPT_SRC = "https://cdn.razorpay.com/widgets/affordability/affordability.js";
// Razorpay looks the widget up by this exact id — only one per page
const WIDGET_ID = "razorpay-affordability-widget";

declare global {
  interface Window {
    RazorpayAffordabilitySuite?: new (config: { key: string; amount: number }) => { render: () => void };
  }
}

let scriptPromise: Promise<void> | null = null;
function loadScript() {
  if (window.RazorpayAffordabilitySuite) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        scriptPromise = null; // allow a retry on the next page
        reject(new Error("Razorpay affordability script failed to load"));
      };
      document.body.appendChild(s);
    });
  }
  return scriptPromise;
}

export function RazorpayAffordabilityWidget({ amount }: { amount: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paise = Math.round(Number(amount) * 100);
    if (!RAZORPAY_KEY_ID || !paise || paise <= 0) return;

    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !window.RazorpayAffordabilitySuite || !ref.current) return;
        ref.current.innerHTML = ""; // clear the previous variant's widget
        new window.RazorpayAffordabilitySuite({ key: RAZORPAY_KEY_ID, amount: paise }).render();
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [amount]);

  if (!RAZORPAY_KEY_ID) return null;
  return <div id={WIDGET_ID} ref={ref} className="mt-3 min-h-0" />;
}
