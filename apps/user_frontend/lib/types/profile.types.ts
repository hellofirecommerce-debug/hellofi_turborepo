// lib/types/profile.types.ts — customer profile pages

export interface ProfileUser {
  id: string;
  fName: string;
  lName: string;
  contact: string;
  email?: string | null;
  contactVerified?: boolean | null;
  pinCode: string;
}

export type MyOrdersFilter = "ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED";

export interface TrackingStep {
  key: string;
  label: string;
  done: boolean;
  current: boolean;
  date?: string | null;
}

export interface Paged<T> {
  orders: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface MyBuyingOrder {
  id: string;
  orderNo: string;
  createdAt: string;
  status: string;
  totalAmount: number;
  productName: string;
  productDetails?: string | null;
  image?: string | null;
  itemCount: number;
  invoice?: string | null;
  invoiceAvailable: boolean;
}

export interface MySellingOrder {
  id: string;
  orderNo: string;
  createdAt: string;
  productName: string;
  productImage?: string | null;
  variantName?: string | null;
  totalAmount: number;
  status: "NOT_CONFIRMED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  statusLabel: string;
  steps: TrackingStep[];
  isDropToOffice: boolean;
  scheduleDate?: string | null;
  scheduleSlot?: string | null;
  canReschedule: boolean;
  invoiceLink?: string | null;
}

export interface ProfileActivity {
  id: string;
  type: "PAYMENT" | "ORDER" | "SELL";
  title: string;
  amount?: number | null;
  trackingId?: string | null;
  orderId?: string | null;
  sellOrderNo?: string | null;
  createdAt: string;
}
