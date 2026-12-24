import * as z from "zod";
import { contactSchema, nameSchema, otpSchema } from "../auth/user.auth.schema";

export const updateProfileSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  // empty = remove the email
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(120, "Email is too long")
    .refine(
      (v) => v === "" || z.string().email().safeParse(v).success,
      "Enter a valid email",
    )
    .optional()
    .nullable()
    .transform((v) => v || null),
});

export const contactChangeSchema = z.object({ contact: contactSchema });

// OTP of the current number, asked before a new number can be entered
export const currentContactOtpSchema = z.object({ otp: otpSchema });

export const confirmContactChangeSchema = z.object({
  contact: contactSchema,
  otp: otpSchema,
});

// filter + search + paging of "My Orders" and "My Sell Requests"
export const MY_ORDER_FILTERS = [
  "ALL",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
] as const;

export const myOrdersInputSchema = z.object({
  filter: z.enum(MY_ORDER_FILTERS).optional().default("ALL"),
  search: z.string().trim().max(60).optional().default(""),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(20).optional().default(5),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type MyOrdersInput = z.input<typeof myOrdersInputSchema>;
