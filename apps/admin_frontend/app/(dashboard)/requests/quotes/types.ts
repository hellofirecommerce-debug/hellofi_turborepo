import {
  DEFAULT_DATE_FILTER,
  type OrderDateFilterState,
} from "../../../../lib/orders/dateFilter";

export type QuoteStatus =
  | "PENDING"
  | "RESPONSE_SENT"
  | "COMPLETED"
  | "CANCELLED";

export type QuoteReplyStatus = "SENDING" | "SENT" | "NOT_SENT" | "FAILED";

export interface QuoteReply {
  id: string;
  message: string; // HTML, already cleaned by the backend
  status: QuoteReplyStatus;
  sentBy?: string | null;
  createdAt: string;
}

export interface QuoteRequest {
  id: string;
  reqNo: string;
  status: QuoteStatus;
  name: string;
  email: string;
  phone: string;
  pinCode: string;
  productName: string;
  productType: string;
  brand: string;
  model: string;
  storage?: string | null;
  ram?: string | null;
  currentMarketValue: string;
  age: string;
  physicalCondition: string;
  invoiceAvailability: string;
  accessories: string;
  moreAboutDevice?: string | null;
  createdAt: string;
  replies: QuoteReply[]; // newest first
}

export interface QuoteFilterState extends OrderDateFilterState {
  reqNo: string;
  customer: string; // name, number or email
  product: string;
  status: QuoteStatus | "";
}

export const DEFAULT_QUOTE_FILTER: QuoteFilterState = {
  reqNo: "",
  customer: "",
  product: "",
  status: "",
  ...DEFAULT_DATE_FILTER,
};
