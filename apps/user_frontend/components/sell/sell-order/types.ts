import type { SellOrderSummary } from "../../../lib/types/selling/sellOrder.types";

export interface OfferOrder extends SellOrderSummary {
  totalAmount?: number | null;
}
