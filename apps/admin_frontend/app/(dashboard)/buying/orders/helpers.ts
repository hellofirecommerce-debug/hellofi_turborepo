import { dateVariables } from "../../../../lib/orders/dateFilter";
import type { BuyingOrderFilterState, PaymentFilter } from "./types";

const CDN = (process.env.NEXT_PUBLIC_CDN_URL ?? "").replace(/\/+$/, "");

export const fileUrl = (path: string) =>
  /^https?:\/\//i.test(path) ? path : `${CDN}/${path.replace(/^\/+/, "")}`;

export const PAYMENT_FILTER_OPTIONS: { value: PaymentFilter; label: string }[] =
  [
    { value: "ALL", label: "All Payments" },
    { value: "TO_COLLECT", label: "Payment Pending (to collect)" },
    { value: "PAID", label: "Fully Paid" },
    { value: "UNPAID", label: "Waiting for Payment" },
    { value: "FAILED", label: "Failed" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "REFUND_PENDING", label: "Refund Pending" },
  ];

export const ITEM_STATUS_OPTIONS = [
  "CREATED",
  "BOOKED",
  "DOORSTEP",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
];

const LABELS: Record<string, string> = {
  UNPAID: "Waiting for Payment",
  COD_ADVANCE_PAID: "COD Advance Paid",
  COD_PENDING: "COD Pending",
  COD_COLLECTED: "COD Collected",
  FULL: "Full Payment",
  COD: "Cash on Delivery",
  COD_ADVANCE: "COD Advance",
  HELLOFI_WARRANTY: "HelloFi Warranty",
  CREATED: "Order Created",
};

/** "OUT_FOR_DELIVERY" → "Out For Delivery" */
export const labelOf = (value?: string | null) =>
  !value
    ? "—"
    : (LABELS[value] ??
      value
        .toLowerCase()
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "));

type BadgeVariant = "success" | "error" | "warning" | "info" | "default";

export const badgeOf = (value: string): BadgeVariant => {
  switch (value) {
    case "FULLY_PAID":
    case "COD_COLLECTED":
    case "SUCCESS":
    case "SUCCESSFUL":
    case "DELIVERED":
      return "success";
    case "FAILED":
    case "FRAUD":
    case "CANCELLED":
    case "REJECTED":
      return "error";
    case "COD_ADVANCE_PAID":
    case "COD_PENDING":
    case "ADVANCE_PAID":
    case "CONVENIENCE_PAID":
    case "PENDING":
    case "UNPAID":
      return "warning";
    case "SHIPPED":
    case "OUT_FOR_DELIVERY":
    case "INITIATED":
    case "APPROVED":
      return "info";
    default:
      return "default";
  }
};

/** same rules as the backend (REFUND_NEXT) */
export const REFUND_NEXT: Record<string, string[]> = {
  PENDING: ["INITIATED", "SUCCESSFUL", "REJECTED"],
  APPROVED: ["INITIATED", "SUCCESSFUL", "REJECTED"],
  INITIATED: ["SUCCESSFUL", "FAILED"],
  FAILED: ["INITIATED", "SUCCESSFUL"],
};

const trim = (v: string) => v.trim() || undefined;

export const buildFilter = (
  f: BuyingOrderFilterState,
  page: number,
  limit: number,
) => ({
  page,
  limit,
  ...dateVariables(f),
  orderNo: trim(f.orderNo),
  productName: trim(f.productName),
  customer: trim(f.customer),
  city: f.city || undefined,
  payment: f.payment,
  itemStatus: f.itemStatus || undefined,
});
