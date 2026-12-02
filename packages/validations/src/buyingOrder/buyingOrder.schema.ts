import * as z from "zod";

// FULL        = pay everything now (Razorpay)
// COD_ADVANCE = pay a small advance now (Razorpay), rest on delivery
// SNAPMINT    = pay everything as EMI on Snapmint's own page (redirect)
export const CHECKOUT_PAYMENT_TYPES = ["FULL", "COD_ADVANCE", "SNAPMINT"] as const;
// which Razorpay methods to show in the checkout popup
export const CHECKOUT_PAYMENT_METHODS = ["CARD", "UPI", "NETBANKING", "EMI", "WALLET"] as const;

export const createBuyingOrderSchema = z
  .object({
    addressId: z.string().min(1, "Please choose a delivery address"),
    paymentType: z.enum(CHECKOUT_PAYMENT_TYPES),
    method: z.enum(CHECKOUT_PAYMENT_METHODS).optional(),
  })
  .refine((d) => d.paymentType === "SNAPMINT" || !!d.method, {
    message: "Please choose a payment method",
    path: ["method"],
  });

export const verifyBuyingPaymentSchema = z.object({
  paymentId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export type CreateBuyingOrderInput = z.infer<typeof createBuyingOrderSchema>;
export type VerifyBuyingPaymentInput = z.infer<typeof verifyBuyingPaymentSchema>;
