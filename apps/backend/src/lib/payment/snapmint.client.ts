// Snapmint EMI: create a Snapmint cart (customer is redirected to its URL)
// and verify the webhook checksum.
import axios from "axios";
import crypto from "crypto";

// SNAPMINT_ENV=production → live, anything else → sandbox.
// (Deliberately NOT NODE_ENV, so a missing NODE_ENV never sends live customers to sandbox.)
const isLive = () => process.env.NODE_ENV === "production";

const cartUrl = () =>
  isLive()
    ? "https://pay.snapmint.com/api/pub/carts"
    : "https://pay.sandbox.snapmint.com/api/pub/carts";

function creds() {
  const merchantId = process.env.SNAPMINT_MERCHANT_ID;
  const password = process.env.SNAPMINT_PASSWORD;
  const token = process.env.SNAPMINT_MERCHANT_BEARER_TOKEN;
  if (!merchantId || !password || !token) {
    throw new Error(
      "SNAPMINT_MERCHANT_ID / SNAPMINT_PASSWORD / SNAPMINT_MERCHANT_BEARER_TOKEN are not set",
    );
  }
  return { merchantId, password, token };
}

export interface SnapmintAddress {
  addressLine1: string;
  zip: number;
  city: string;
  state: string;
}

export interface SnapmintCartInput {
  merchantOrderId: string;
  orderValue: number;
  ip: string;
  products: {
    sku: string;
    name: string;
    unitPrice: number;
    quantity: number;
    itemUrl: string;
    imageUrl: string;
    udf1: string;
    udf2: string;
    udf3: string;
  }[];
  merchantConfirmationUrl: string;
  merchantFailureUrl: string;
  mobile: string;
  firstName: string;
  lastName: string;
  email: string;
  billingAddress: SnapmintAddress;
  shippingAddress: SnapmintAddress;
}

/** returns the Snapmint page URL the customer must be redirected to */
export async function createSnapmintCart(
  input: SnapmintCartInput,
): Promise<string> {
  const { merchantId, password, token } = creds();
  const withLine2 = (a: SnapmintAddress) => ({ ...a, addressLine2: "" });

  const { data } = await axios.post(
    cartUrl(),
    {
      merchantOrderId: input.merchantOrderId,
      orderValue: input.orderValue.toString(),
      ip: input.ip,
      products: input.products,
      merchantId,
      merchantPassword: password,
      merchantConfirmationUrl: input.merchantConfirmationUrl,
      merchantFailureUrl: input.merchantFailureUrl,
      mobile: input.mobile,
      firstName: input.firstName,
      middleName: "",
      lastName: input.lastName,
      email: input.email,
      gender: null,
      billingAddress: withLine2(input.billingAddress),
      shippingAddress: withLine2(input.shippingAddress),
      otpBypass: false,
      lastOtpTimestamp: null,
      deviceInfo: { id: "", ip: input.ip },
      payload: null,
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      timeout: 20_000,
    },
  );

  if (!data?.url) throw new Error("Snapmint did not return a redirect URL");
  return data.url as string;
}

/**
 * Webhook checksum (SHA-512):
 *   token|status|order_id|order_value|full_name|email|password
 * Sandbox sends an empty full_name in the checksum, live includes it.
 */
export function isValidSnapmintChecksum(body: Record<string, any>) {
  const { checksum_hash, status, order_id, order_value, full_name, email } =
    body ?? {};
  const token = process.env.SNAPMINT_MERCHANT_BEARER_TOKEN;
  const password = process.env.SNAPMINT_PASSWORD;
  if (!checksum_hash || !token || !password) return false;

  const name = isLive() ? full_name || "" : "";
  const data = `${token}|${status}|${order_id}|${order_value}|${name}|${email}|${password}`;
  const expected = crypto.createHash("sha512").update(data).digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(String(checksum_hash));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
