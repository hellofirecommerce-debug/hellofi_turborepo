// lib/constants/payments.ts — public payment-gateway ids (set in .env, never fetched from the API)

/** Razorpay key id (rzp_test_… / rzp_live_…) — the SECRET stays only on the backend */
export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID ?? "";

/** Snapmint merchant id, used by the Snapmint EMI widget script */
export const SNAPMINT_MERCHANT_ID = process.env.SNAPMINT_MERCHANT_ID ?? "";
