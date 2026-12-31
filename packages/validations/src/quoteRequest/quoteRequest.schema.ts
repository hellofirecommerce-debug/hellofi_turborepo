// "Sell other gadgets" form of the website.
// The form checks the same rules (QuoteRequestModal.tsx in user_frontend).
import * as z from "zod";
import { contactSchema, pinCodeSchema } from "../auth/user.auth.schema";

const text = (label: string, max = 100) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be less than ${max} characters`);

const optionalText = (label: string, max = 50) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be less than ${max} characters`)
    .nullish()
    .transform((v) => v || null);

export const createQuoteRequestSchema = z.object({
  name: text("Name", 50),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .max(120, "Email is too long")
    .email("Please enter a valid email"),
  phone: contactSchema,
  pinCode: pinCodeSchema,

  productName: text("Product name").min(
    2,
    "Product name must be at least 2 characters",
  ),
  productType: text("Product type"),
  brand: text("Brand"),
  model: text("Model", 500), // often a long shop link
  // a camera or a console has no RAM
  storage: optionalText("Storage"),
  ram: optionalText("RAM"),

  currentMarketValue: z
    .enum(["less_than_12000", "above_12000"], {
      message: "Please select the market value",
    })
    .refine(
      (v) => v !== "less_than_12000",
      "We are unable to process devices with a market value below ₹12,000",
    ),
  age: z.enum(
    [
      "less_than_3_months",
      "3_to_6_months",
      "6_to_12_months",
      "more_than_1_year",
    ],
    { message: "Please select the age of your product" },
  ),
  physicalCondition: z.enum(["excellent", "good", "fair", "poor"], {
    message: "Please select the physical condition",
  }),
  accessories: text("Accessories", 200),
  invoiceAvailability: z
    .enum(["available", "not_available"], {
      message: "Please select invoice availability",
    })
    .refine(
      (v) => v !== "not_available",
      "We are not accepting devices without the original invoice",
    ),
  moreAboutDevice: optionalText("Description", 1000),
});

export type CreateQuoteRequestInput = z.infer<typeof createQuoteRequestSchema>;

/** length of the text staff send as a reply (admin panel + backend) */
export const QUOTE_REPLY_MIN = 20;
export const QUOTE_REPLY_MAX = 5000;
