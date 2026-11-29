// lib/types/selling/sellOrder.types.ts
// Shapes shared by the sell checkout, offer and order-confirmed pages.

export type PaymentMethod = "UPI" | "BANK" | "CASH";

export interface OrderAnswer {
  conditionId: string;
  question: string;
  answer: string;
}

/** fields every sell-order view shows about the device */
export interface SellOrderSummary {
  orderNo: string;
  orderStatus: string;
  productName: string;
  productImage?: string | null;
  brandName?: string | null;
  variantName?: string | null;
}
