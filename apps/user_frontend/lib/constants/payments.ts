// lib/constants/payments.ts — public payment-gateway ids (set in .env, never fetched from the API)
//
// ⚠ These MUST start with NEXT_PUBLIC_. Next.js only puts NEXT_PUBLIC_* variables
// into browser code; anything else is undefined on the payment page and the
// Razorpay popup cannot open. The key ID and merchant ID are public by design
// (Razorpay/Snapmint scripts send them in their own requests). The SECRETS stay
// only in the backend .env.

/** Razorpay key id (rzp_test_… / rzp_live_…) */
export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";

/** Snapmint merchant id, used by the Snapmint EMI widget script */
export const SNAPMINT_MERCHANT_ID = process.env.NEXT_PUBLIC_SNAPMINT_MERCHANT_ID ?? "";
