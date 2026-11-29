// lib/content/product-details/productDetails.content.ts
// Static copy for the product detail page. Everything here is editable
// marketing / store content that does not come from the backend yet.

// digits with country code in .env, e.g. 91XXXXXXXXXX (same vars as HelpCard)
export const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "";
export const SUPPORT_WHATSAPP =
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "918150835583";

export const STORE = {
  name: "Visit HelloFi Store",
  shortAddress: "Near Wipro Park, Koramangala, Bengaluru",
  fullAddress:
    "1st Floor, No 28, 1st Main Rd, near Wipro Park, 1st Block Koramangala, Bengaluru, Karnataka 560034",
  hours: "11 AM – 9 PM",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=HelloFi+Koramangala+Bengaluru",
};

export const POLICIES = [
  {
    id: "warranty",
    title: "Warranty Policy",
    body: [
      "Every device sold by HelloFi is covered by the warranty shown on the product page (Brand Warranty or HelloFi Seller Warranty).",
      "Seller warranty covers manufacturing and functional defects. Physical damage, liquid damage and unauthorised repairs are not covered.",
      "To claim, contact support on WhatsApp or call with your order number.",
    ],
  },
  {
    id: "returns",
    title: "Return & Replacement Policy",
    body: [
      "7-day easy returns from the date of delivery if the device doesn't match its listed condition or has a functional issue.",
      "The device must be returned with all accessories and without any new physical damage.",
      "Refunds are processed to the original payment method within 5–7 business days after inspection.",
    ],
  },
  {
    id: "packaging",
    title: "Packaging Info",
    body: [
      "Devices ship in tamper-proof, shock-resistant packaging.",
      "Accessories listed under “What's Included” are packed alongside the device.",
      "Please record an unboxing video when you receive your order — it helps us resolve any claims faster.",
    ],
  },
] as const;

export const OFFERS = [
  {
    title: "No-Cost EMI",
    description: "Pay in easy monthly instalments on select credit cards.",
  },
  {
    title: "Exchange Bonus",
    description: "Get extra value when you exchange your old device.",
  },
  {
    title: "Prepaid Discount",
    description: "Save more when you pay online at checkout.",
  },
];

export const QUALITY_CHECKS = [
  "Battery",
  "Display",
  "Connectivity",
  "Cameras",
  "Sensors",
  "Body & Frame",
];

// ─────────────────────────────────────────────────────────────────────────
// PLACEHOLDER — there is no reviews API yet. Replace with real data before
// launch; do not ship invented ratings/reviews to customers.
// ─────────────────────────────────────────────────────────────────────────
export interface ProductReview {
  id: string;
  name: string;
  date: string;
  rating: number;
  text: string;
}

export const REVIEW_SUMMARY: { rating: number; count: number } | null = null;

export const PLACEHOLDER_REVIEWS: ProductReview[] = [];
