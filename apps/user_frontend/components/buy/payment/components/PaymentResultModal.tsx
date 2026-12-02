"use client";
// Shown after a Razorpay payment for 10 seconds, then goes to the order summary.
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

const SECONDS = 10;

interface Props {
  open: boolean;
  success: boolean;
  /** extra line, e.g. COD balance or the verification message */
  note?: string | null;
  /** called once: when the countdown ends or the button is pressed */
  onDone: () => void;
}

export function PaymentResultModal({ open, success, note, onDone }: Props) {
  const [left, setLeft] = useState(SECONDS);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current();
  };

  useEffect(() => {
    if (!open) return;
    doneRef.current = false;
    setLeft(SECONDS);
    const t = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="payment-result-title"
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
      >
        <span
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
            success ? "bg-success/10 text-success" : "bg-red-50 text-red-500"
          }`}
        >
          {success ? <CheckCircle2 size={36} /> : <XCircle size={36} />}
        </span>
        <h2 id="payment-result-title" className="mt-4 text-xl font-bold text-hf-title">
          {success ? "Order Confirmed" : "Oops! Payment Failed"}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          {success
            ? "Thanks for shopping with HelloFi. You will receive an email confirmation shortly."
            : "Something went wrong while processing your payment. If money was deducted, it will be refunded by your bank."}
        </p>
        {note && <p className="mt-2 text-xs font-medium text-gray-500">{note}</p>}

        <button
          type="button"
          onClick={finish}
          className="mt-5 w-full cursor-pointer rounded-xl bg-sell-blue py-3 text-sm font-semibold text-white hover:bg-primary-light-hover"
        >
          View order details
        </button>
        <p className="mt-3 text-xs text-gray-400" aria-live="polite">
          Redirecting in {left}s
        </p>
      </div>
    </div>
  );
}
