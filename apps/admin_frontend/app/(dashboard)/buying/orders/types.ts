import {
  DEFAULT_DATE_FILTER,
  type OrderDateFilterState,
} from "../../../../lib/orders/dateFilter";
import type { TimelineStep } from "../../../../components/orders/TimelineSteps";

export type PaymentFilter =
  | "ALL"
  | "TO_COLLECT"
  | "PAID"
  | "UNPAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING";

export interface BuyingOrderFilterState extends OrderDateFilterState {
  orderNo: string;
  productName: string;
  customer: string; // name or number
  city: string;
  payment: PaymentFilter;
  itemStatus: string;
}

export const DEFAULT_BUYING_ORDER_FILTER: BuyingOrderFilterState = {
  orderNo: "",
  productName: "",
  customer: "",
  city: "",
  payment: "ALL",
  itemStatus: "",
  ...DEFAULT_DATE_FILTER,
};

export interface BuyingStatusEntry {
  status: string;
  message?: string | null;
  description?: string | null;
  createdAt: string;
}

export interface BuyingOrderItem {
  id: string;
  productName: string;
  brand?: string | null;
  category?: string | null;
  color?: string | null;
  storage?: string | null;
  ram?: string | null;
  condition?: string | null;
  sku?: string | null;
  warrantyType?: string | null;
  image?: string | null;
  quantity: number;
  price: number;
  status: string;
  trackingId?: string | null;
  cancelReason?: string | null;
  refundStatus: string;
  refundAmount?: number | null;
  refundReason?: string | null;
  refundMethod?: string | null;
  refundMessage?: string | null;
  canUpdate: boolean;
  statusHistory: BuyingStatusEntry[];
}

export interface BuyingPayment {
  id: string;
  amount: number;
  paymentType: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentChannel?: string | null;
  transactionId?: string | null;
  receiptId: string;
  razorpayPaymentId?: string | null;
  snapmintId?: string | null;
  message?: string | null;
  pendingReason?: string | null;
  isRetry: boolean;
  processed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BuyingOrder {
  id: string;
  orderNo: string;
  paymentStatus: string;
  orderType?: string | null;
  totalAmount: number;
  deliveryCharges: number;
  couponDiscount: number;
  couponCode?: string | null;
  pendingAmount: number;
  invoice?: string | null;
  canAddInvoice: boolean;
  canCreateInvoice: boolean;
  createdAt: string;
  customer: { id: string; name?: string | null; phone?: string | null };
  address: {
    name: string;
    contact: string;
    alternateContactNo?: string | null;
    email?: string | null;
    address: string;
    pinCode: string;
    landMark?: string | null;
    cityDistrict: string;
    state: string;
    gst?: string | null;
    addressType?: string | null;
  };
  items: BuyingOrderItem[];
  payments: BuyingPayment[];
}

export interface BuyingOrdersSummary {
  totalOrders: number;
  toCollectCount: number;
  toCollectAmount: number;
  paidCount: number;
  unpaidCount: number;
  failedCount: number;
  refundPendingCount: number;
}

export interface BuyingOrdersPage {
  orders: BuyingOrder[];
  total: number;
  summary: BuyingOrdersSummary;
}

export interface BuyingItemTimeline {
  itemId: string;
  timelineName?: string | null;
  currentStatus: string;
  canCancel: boolean;
  blockedReason?: string | null;
  steps: TimelineStep[];
}
