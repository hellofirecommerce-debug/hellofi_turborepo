// The payment choices shown on /checkout/payment.
import type {
  CheckoutPaymentMethod,
  CheckoutPaymentType,
} from "../../../lib/types/buying/order.types";

export type PaymentOptionId = "CARD" | "UPI" | "NETBANKING" | "EMI" | "WALLET" | "COD" | "SNAPMINT";

export interface PaymentOption {
  id: PaymentOptionId;
  title: string;
  subtitle: string;
  badge?: { label: string; tone: "dark" | "green" | "blue" };
  /** small text "logos" shown under the subtitle */
  brands?: string[];
  paymentType: CheckoutPaymentType;
  /** Razorpay method to show (null = all methods) */
  method: CheckoutPaymentMethod | null;
}

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: "CARD",
    title: "Credit / Debit Card",
    subtitle: "All major cards accepted. Instant processing.",
    badge: { label: "SECURE", tone: "dark" },
    brands: ["VISA", "Mastercard", "RuPay", "Amex"],
    paymentType: "FULL",
    method: "CARD",
  },
  {
    id: "UPI",
    title: "UPI",
    subtitle: "Zero transaction fee. Instant bank transfer.",
    badge: { label: "INSTANT", tone: "green" },
    brands: ["GPay", "PhonePe", "Paytm", "BHIM"],
    paymentType: "FULL",
    method: "UPI",
  },
  {
    id: "NETBANKING",
    title: "Net Banking",
    subtitle: "100+ banks supported. Safe & secure redirect.",
    brands: ["SBI", "HDFC", "ICICI", "Axis", "+96 more"],
    paymentType: "FULL",
    method: "NETBANKING",
  },
  {
    id: "EMI",
    title: "EMI Options",
    subtitle: "No-cost EMI on select cards. 3–24 months.",
    badge: { label: "LOW COST EMI", tone: "blue" },
    paymentType: "FULL",
    method: "EMI",
  },
  {
    id: "WALLET",
    title: "Digital Wallet",
    subtitle: "PhonePe, MobiKwik, Amazon Pay & more.",
    brands: ["PhonePe", "Amazon Pay", "MobiKwik"],
    paymentType: "FULL",
    method: "WALLET",
  },
  {
    id: "SNAPMINT",
    title: "Snapmint EMI",
    subtitle: "Easy EMI without a credit card. Plans shown on the next page.",
    badge: { label: "NO CARD NEEDED", tone: "blue" },
    paymentType: "SNAPMINT",
    method: null,
  },
  {
    id: "COD",
    title: "Cash on Delivery",
    subtitle: "Pay a small advance now, the rest when your order arrives.",
    paymentType: "COD_ADVANCE",
    method: null,
  },
];

/** EMI tenures shown as an estimate (the bank's actual plan is picked in Razorpay) */
export const EMI_TENURES = [3, 6, 12];
