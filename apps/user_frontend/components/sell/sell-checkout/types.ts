import type {
  OrderAnswer,
  SellOrderSummary,
} from "../../../lib/types/selling/sellOrder.types";

export type {
  OrderAnswer,
  PaymentMethod,
} from "../../../lib/types/selling/sellOrder.types";

// addresses are shared with the buy checkout
export type { Address, AddressType } from "../../../lib/types/address.types";

export type PickupMethod = "DOORSTEP" | "DROP_TO_OFFICE";

export interface CheckoutOrder extends SellOrderSummary {
  totalAmount: number;
  answers: OrderAnswer[];
}

// ---------- checkout draft (kept in the page's useState) ----------

// result of the pincode check made when the address is confirmed
export interface AreaInfo {
  serviceable: boolean;
  isDropToOfficeAvailable: boolean;
  city?: string | null;
}

export interface ScheduleDraft {
  method: PickupMethod;
  date: string; // YYYY-MM-DD
  slot: string;
}

export type PaymentDraft =
  | { method: "UPI"; upiId: string }
  | {
      method: "BANK";
      bankName: string;
      accountHolderName: string;
      bankAccountNumber: string;
      ifscCode: string;
    }
  | { method: "CASH" };
