// lib/utlils/checkoutAddress.ts
// The delivery address picked on /checkout/cart, kept for this browser session
// so /checkout/payment can use it.
import type { Address } from "../types/address.types";

const KEY = "hf-cart-address";

export function readCheckoutAddress(): Address | null {
  try {
    const saved = sessionStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as Address) : null;
  } catch {
    return null; // storage unavailable (private mode etc.)
  }
}

export function saveCheckoutAddress(address: Address) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(address));
  } catch {
    /* ignore — the user is just asked again */
  }
}
