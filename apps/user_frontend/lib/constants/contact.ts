// lib/constants/contact.ts
// Single source of truth for HelloFi contact + store details.
// Numbers come from .env (digits with country code, e.g. 91XXXXXXXXXX).

const digits = (v: string) => v.replace(/\D/g, "");

export const SUPPORT_PHONE = digits(process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? "");
export const SUPPORT_WHATSAPP = digits(
  process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP ?? "918150835583",
);

/** tel: link, or "#" when no phone is configured */
export function phoneHref() {
  return SUPPORT_PHONE ? `tel:+${SUPPORT_PHONE}` : "#";
}

/** wa.me link with an optional prefilled message, or "#" when not configured */
export function whatsappHref(message?: string) {
  if (!SUPPORT_WHATSAPP) return "#";
  const base = `https://wa.me/${SUPPORT_WHATSAPP}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const INSTAGRAM_URL = "https://instagram.com/hellofi";

export const STORE = {
  name: "Visit HelloFi Store",
  area: "Koramangala, Bengaluru",
  shortAddress: "Near Wipro Park, Koramangala, Bengaluru",
  fullAddress:
    "1st Floor, No 28, 1st Main Rd, near Wipro Park, 1st Block Koramangala, Bengaluru, Karnataka 560034",
  hours: "11 AM – 9 PM",
  days: "Monday – Sunday",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=HelloFi+Koramangala+Bengaluru",
} as const;
