// lib/types/buying/order.types.ts — buying checkout + order summary shapes

export type CheckoutPaymentType = "FULL" | "COD_ADVANCE" | "SNAPMINT";
/** which methods the Razorpay popup shows */
export type CheckoutPaymentMethod = "CARD" | "UPI" | "NETBANKING" | "EMI" | "WALLET";

export interface CheckoutPaymentOptions {
  totalAmount: number;
  codAvailable: boolean;
  codAdvanceAmount: number;
  codRemainingAmount: number;
  codMessage?: string | null;
  snapmintAvailable: boolean;
  snapmintMessage?: string | null;
}

export interface CreateBuyingOrderResult {
  orderId: string;
  orderNo: string;
  paymentId: string;
  razorpayOrderId?: string | null;
  redirectUrl?: string | null;
  /** paise */
  amount: number;
  currency: string;
  paymentType: CheckoutPaymentType;
  codAdvanceFee: number;
  codRemainingAmount: number;
  prefill: { name?: string | null; email?: string | null; contact?: string | null };
}

export interface VerifyBuyingPaymentResult {
  success: boolean;
  orderId: string;
  orderNo: string;
  message: string;
}

export type BuyingOrderPaymentStatus =
  | "UNPAID"
  | "CONVENIENCE_PAID"
  | "ADVANCE_PAID"
  | "COD_ADVANCE_PAID"
  | "FULLY_PAID"
  | "FAILED"
  | "COD_PENDING"
  | "COD_COLLECTED"
  | "CANCELLED";

export interface BuyingOrderSummary {
  id: string;
  orderNo: string;
  orderType?: string | null;
  paymentStatus: BuyingOrderPaymentStatus;
  createdAt: string;
  shippingAddress: {
    name: string;
    contact: string;
    alternateContactNo?: string | null;
    email?: string | null;
    address: string;
    pinCode: string;
    landMark?: string | null;
    cityDistrict: string;
    state: string;
    addressType?: string | null;
  };
  pricing: {
    totalMrp: number;
    discountOnMrp: number;
    couponDiscount: number;
    platformFee: number;
    deliveryCharges: number;
    totalAmount: number;
  };
  remainingAmount: number;
  codAdvanceFee: number;
  codRemainingAmount: number;
  codAdvancePaid: boolean;
  invoice?: string | null;
  invoiceAvailable: boolean;
  items: {
    id: string;
    productName: string;
    productSlug?: string | null;
    categorySeoName?: string | null;
    color?: string | null;
    storage?: string | null;
    ram?: string | null;
    condition?: string | null;
    image?: string | null;
    quantity: number;
    price: number;
    mrp: number;
    status: string;
  }[];
  payments: {
    id: string;
    amount: number;
    paymentType: string;
    paymentStatus: "PENDING" | "SUCCESS" | "FAILED" | "FRAUD";
    paymentChannel?: string | null;
    createdAt: string;
  }[];
}
