import { dateVariables } from "../../../../lib/orders/dateFilter";
import type { QuoteFilterState, QuoteReplyStatus, QuoteStatus } from "./types";

type BadgeVariant = "success" | "error" | "warning" | "info" | "default";
type Look = { label: string; badge: BadgeVariant };

export const STATUS: Record<QuoteStatus, Look> = {
  PENDING: { label: "Pending", badge: "warning" },
  RESPONSE_SENT: { label: "Response Mail Sent", badge: "info" },
  COMPLETED: { label: "Completed", badge: "success" },
  CANCELLED: { label: "Cancelled", badge: "error" },
};
export const STATUS_KEYS = Object.keys(STATUS) as QuoteStatus[];

export const REPLY_STATUS: Record<QuoteReplyStatus, Look> = {
  SENDING: { label: "Sending", badge: "info" },
  SENT: { label: "Sent", badge: "success" },
  NOT_SENT: { label: "Not Sent (emails are off)", badge: "warning" },
  FAILED: { label: "Failed", badge: "error" },
};

// values of the website form (quoteRequest.schema.ts)
const FORM_LABELS: Record<string, string> = {
  less_than_12000: "Less than ₹12,000",
  above_12000: "Above ₹12,000",
  less_than_3_months: "Less than 3 months",
  "3_to_6_months": "3-6 months",
  "6_to_12_months": "6-12 months",
  more_than_1_year: "More than 1 year",
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  poor: "Poor",
  available: "Available",
  not_available: "Not Available",
};
export const formLabel = (value: string) => FORM_LABELS[value] ?? value;

const trim = (v: string) => v.trim() || undefined;

export const buildFilter = (
  f: QuoteFilterState,
  page: number,
  limit: number,
) => ({
  page,
  limit,
  ...dateVariables(f),
  reqNo: trim(f.reqNo),
  customer: trim(f.customer),
  product: trim(f.product),
  status: f.status || undefined,
});
