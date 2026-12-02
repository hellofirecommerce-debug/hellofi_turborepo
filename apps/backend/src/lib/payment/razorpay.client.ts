// Small Razorpay client over the REST API (no SDK needed).
// Docs: https://razorpay.com/docs/api/orders/  ·  signatures: HMAC-SHA256
import axios from "axios";
import crypto from "crypto";

const API = "https://api.razorpay.com/v1";

function keys() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set");
  }
  return { keyId, keySecret };
}

const auth = () => {
  const { keyId, keySecret } = keys();
  return { username: keyId, password: keySecret };
};

/** rupees → paise (Razorpay works in the smallest unit) */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

export async function createRazorpayOrder(amountRupees: number, receipt: string) {
  const { data } = await axios.post(
    `${API}/orders`,
    { amount: toPaise(amountRupees), currency: "INR", receipt, payment_capture: 1 },
    { auth: auth(), timeout: 15_000 },
  );
  return data as { id: string; amount: number; currency: string };
}

/** payment details — used to read the channel (upi / card / netbanking …) */
export async function fetchRazorpayPayment(paymentId: string) {
  const { data } = await axios.get(`${API}/payments/${paymentId}`, {
    auth: auth(),
    timeout: 10_000,
  });
  return data as { id: string; method?: string; status: string; order_id: string };
}

/** every payment attempt made against a Razorpay order (used by the reconcile cron) */
export async function fetchRazorpayOrderPayments(orderId: string) {
  const { data } = await axios.get(`${API}/orders/${orderId}/payments`, {
    auth: auth(),
    timeout: 10_000,
  });
  return (data?.items ?? []) as { id: string; status: string; method?: string }[];
}

const safeEqual =(a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** signature returned to the browser after a checkout payment */
export function isValidCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto
    .createHmac("sha256", keys().keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

/** X-Razorpay-Signature on webhooks — must be checked against the RAW body */
export function isValidWebhookSignature(rawBody: Buffer | string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
