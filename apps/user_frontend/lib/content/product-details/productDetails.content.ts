// lib/content/product-details/productDetails.content.ts
// Static copy for the product detail page. Everything here is editable
// marketing content that does not come from the backend yet.
// Contact numbers and store details live in lib/constants/contact.ts.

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
