import { InventoryProduct } from "./types";

type InventoryStatus = InventoryProduct["status"];

/** Every inventory status: its label and badge colour, in dropdown order. */
const STATUSES: Record<
  InventoryStatus,
  { label: string; variant: "success" | "warning" | "error" | "default" }
> = {
  NOT_LISTED: { label: "Not Listed", variant: "warning" },
  OUT_FOR_LISTING: { label: "Out for Listing", variant: "default" },
  LISTED: { label: "Listed", variant: "success" },
  SOLD: { label: "Sold", variant: "error" },
  ADVANCE_PAID: { label: "Advance Paid", variant: "default" },
  UNDER_CLAIM: { label: "Under Claim", variant: "warning" },
  NEED_TO_REPAIR: { label: "Need To Repair", variant: "error" },
  OFFICE_USE: { label: "Office Use", variant: "default" },
};

export const statusInfo = (status: InventoryStatus) => STATUSES[status];

export const STATUS_OPTIONS = Object.entries(STATUSES).map(
  ([value, { label }]) => ({ value, label }),
);
