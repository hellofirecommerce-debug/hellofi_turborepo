// lib/types/address.types.ts — a saved customer address (sell pickup + buy delivery)
export type AddressType = "HOME" | "WORK" | "OTHER";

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
