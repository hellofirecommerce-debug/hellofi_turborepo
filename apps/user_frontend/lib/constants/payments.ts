// lib/constants/payments.ts — public payment-gateway ids (set in .env / Vercel, never fetched from the API)
//
// ⚠ The names MUST start with NEXT_PUBLIC_. Next.js only puts NEXT_PUBLIC_*
// variables into browser code — `process.env.RAZORPAY_KEY_ID` is ALWAYS empty
// on the payment page, and the popup shows "Online payment is not configured".
// They are also baked in at BUILD time → redeploy after changing them.
// The key ID / merchant ID are public by design; the SECRETS stay in the backend .env.

/** Razorpay key id (rzp_test_… / rzp_live_…) — Vercel: NEXT_PUBLIC_RAZORPAY_KEY_ID */
export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";

/** Snapmint merchant id for the EMI widget — Vercel: NEXT_PUBLIC_SNAPMINT_MERCHANT_ID */
export const SNAPMINT_MERCHANT_ID = process.env.NEXT_PUBLIC_SNAPMINT_MERCHANT_ID ?? "";
