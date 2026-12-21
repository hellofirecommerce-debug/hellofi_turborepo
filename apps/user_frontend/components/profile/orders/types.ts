import type { BuyingOrderSummary } from "../../../lib/types/buying/order.types";
import type { TrackingStep } from "../../../lib/types/profile.types";

/** GET_MY_ORDER_DETAILS */
export interface MyOrderDetails extends Omit<BuyingOrderSummary, "items"> {
  status: string;
  tracking: TrackingStep[];
  items: (BuyingOrderSummary["items"][number] & {
    trackingId?: string | null;
  })[];
}
