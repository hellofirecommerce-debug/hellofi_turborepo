import type {
  OrderAnswer,
  PaymentMethod,
  SellOrderSummary,
} from "../../../lib/types/selling/sellOrder.types";

export type { OrderAnswer } from "../../../lib/types/selling/sellOrder.types";

export interface OrderAddress {
  name?: string | null;
  contact?: string | null;
  address?: string | null;
  landMark?: string | null;
  cityDistrict?: string | null;
  state?: string | null;
  pinCode?: string | null;
}

export interface ConfirmedOrder extends SellOrderSummary {
  createdAt: string; // ISO date-time
  totalAmount: number;
  isDropToOffice: boolean;
  pickupISODate?: string | null;
  pickupSlot?: string | null;
  dropToOfficeISODate?: string | null;
  dropToOfficeSlotTimings?: string | null;
  paymentMethod?: PaymentMethod | null;
  address?: OrderAddress | null;
  answers: OrderAnswer[];
}
