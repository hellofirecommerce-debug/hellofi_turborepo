import type {
  OrderAnswer,
  SellOrderSummary,
} from "../../../lib/types/selling/sellOrder.types";

export type {
  OrderAnswer,
  PaymentMethod,
} from "../../../lib/types/selling/sellOrder.types";

export type AddressType = "HOME" | "WORK" | "OTHER";
export type PickupMethod = "DOORSTEP" | "DROP_TO_OFFICE";

export interface Address {
  id: string;
  name: string;
  contact: string;
  alternateContactNo?: string | null;
  email: string;
  address: string;
  pinCode: string;
  landMark?: string | null;
  cityDistrict: string;
  state: string;
  gst?: string | null;
  addressType: AddressType;
  isDefault: boolean;
}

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
