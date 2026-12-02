import * as z from "zod";

// FULL = pay everything now · COD_ADVANCE = pay a small advance now, rest on delivery
export const CHECKOUT_PAYMENT_TYPES = ["FULL", "COD_ADVANCE"] as const;
// which Razorpay methods to show in the checkout popup
export const CHECKOUT_PAYMENT_METHODS = ["CARD", "UPI", "NETBANKING", "EMI", "WALLET"] as const;

export const createBuyingOrderSchema = z.object({
  addressId: z.string().min(1, "Please choose a delivery address"),
  paymentType: z.enum(CHECKOUT_PAYMENT_TYPES),
  method: z.enum(CHECKOUT_PAYMENT_METHODS),
});

export const verifyBuyingPaymentSchema = z.object({
  paymentId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export type CreateBuyingOrderInput = z.infer<typeof createBuyingOrderSchema>;
export type VerifyBuyingPaymentInput = z.infer<typeof verifyBuyingPaymentSchema>;
