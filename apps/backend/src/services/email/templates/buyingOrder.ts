// Mails about orders a customer BUYS from us.
import { html } from "../html";
import {
  button,
  details,
  fileUrl,
  formatDate,
  inr,
  layout,
  notice,
  paragraph,
  products,
  siteUrl,
  steps,
  type Row,
} from "../layout";

export interface BuyingOrderMail {
  id: string;
  orderNo: string;
  orderType: string | null;
  name: string;
  contact: string;
  email: string;
  address: string;
  paymentMode: string;
  totalMrp: number;
  discountOnMrp: number;
  couponDiscount: number;
  deliveryCharges: number;
  platformFee: number;
  totalAmount: number;
  advanceFee: number;
  convenienceFee: number;
  codAdvanceFee: number;
  codRemainingAmount: number;
  remainingAmount: number;
  items: {
    name: string;
    image: string | null;
    quantity: number;
    condition: string;
    warranty: string;
    price: number;
    /** paid, but the unit was already sold */
    refundNeeded: boolean;
  }[];
}

export interface BuyingItemMail {
  orderId: string;
  orderNo: string;
  isCod: boolean;
  name: string;
  contact: string;
  email: string;
  productName: string;
  image: string | null;
  statusLabel: string;
  status: string;
  message: string | null;
  description: string | null;
  trackingId: string | null;
  steps: { label: string; done: boolean }[];
  cancelReason: string | null;
  refundStatus: string;
  refundStatusLabel: string;
  refundAmount: number;
  refundMethod: string | null;
  refundMessage: string | null;
  updatedAt: Date;
}

const orderButton = (id: string) =>
  button("View My Order", siteUrl(`/profile/orders/${id}`));

const itemList = (o: BuyingOrderMail) =>
  products(
    o.items.map((i) => ({
      name: i.name,
      image: fileUrl(i.image),
      info: [`Qty: ${i.quantity}`, i.condition, i.warranty],
      price: i.price * i.quantity,
    })),
  );

function orderSummary(o: BuyingOrderMail) {
  const minus = (n: number) => (n > 0 ? `- ${inr(n)}` : null);
  const rows: Row[] = [
    ["Total MRP", inr(o.totalMrp)],
    ["Discount on MRP", minus(o.discountOnMrp)],
    ["Coupon Discount", minus(o.couponDiscount)],
    ["Platform Fee", o.platformFee > 0 ? inr(o.platformFee) : null],
    [
      "Delivery Charges",
      o.deliveryCharges > 0 ? inr(o.deliveryCharges) : "Free",
    ],
    ["Payment Mode", o.paymentMode],
  ];
  const total: Row = ["Total Amount", inr(o.totalAmount)];

  switch (o.orderType) {
    case "COD":
      rows.push(total, ["COD Advance Paid", minus(o.codAdvanceFee)]);
      return details("Order Summary", rows, [
        "Pay on Delivery",
        inr(o.codRemainingAmount),
      ]);
    case "ADVANCE":
      rows.push(total, [
        "Booking Fee Paid (non-refundable)",
        minus(o.advanceFee),
      ]);
      return details("Order Summary", rows, [
        "Still to be Paid",
        inr(o.remainingAmount),
      ]);
    case "CONVENIENCE":
      rows.push(total, [
        "Convenience Fee Paid (non-refundable)",
        minus(o.convenienceFee),
      ]);
      return details("Order Summary", rows, [
        "Still to be Paid",
        inr(o.remainingAmount),
      ]);
    default:
      return details("Order Summary", rows, total);
  }
}

const PLACED_TEXT: Record<string, string> = {
  ADVANCE:
    "We have received your order. The product is ready to be picked up from our office. Please collect it within 48 hours, and tell us if your plans change.",
  CONVENIENCE:
    "We have received your order. Our executive will get in touch with you before leaving for your address.",
};

export const orderPlaced = (o: BuyingOrderMail) => {
  const shipped = o.orderType === "FULL" || o.orderType === "COD";
  return layout({
    subject: `Order confirmed - ${o.orderNo}`,
    title: "Thank you! We're on it",
    preview: `We have received your order ${o.orderNo}.`,
    tone: "success",
    badge: "Order Confirmed",
    body: [
      paragraph(`Hi ${o.name},`),
      paragraph(
        PLACED_TEXT[o.orderType ?? ""] ??
          "We have received your order. We will send you an update as soon as it is packed and shipped. If you ordered more than one product, they may be shipped separately.",
      ),
      orderButton(o.id),
      itemList(o),
      orderSummary(o),
      details("Delivery Details", [
        ["Order No", o.orderNo],
        ["Estimated Delivery", shipped ? "5-7 business days" : null],
        ["Address", o.address],
      ]),
    ],
  });
};

export const orderPlacedAdmin = (o: BuyingOrderMail) => {
  const refund = o.items.filter((i) => i.refundNeeded);
  return layout({
    subject: `${refund.length ? "Refund needed - " : ""}New order ${o.orderNo} - ${inr(o.totalAmount)}`,
    title: "We just got a new order",
    preview: `${o.name} ordered ${o.items.map((i) => i.name).join(", ")}`,
    badge: "New Order",
    internal: true,
    body: [
      refund.length > 0 &&
        notice(
          "danger",
          "Refund needed",
          `The customer paid, but this product was already sold: ${refund.map((i) => i.name).join(", ")}. The customer did not get a confirmation mail. Please contact them.`,
        ),
      o.orderType === "COD" &&
        notice(
          "warning",
          `Collect ${inr(o.codRemainingAmount)} at delivery`,
          "This is a Cash on Delivery order.",
        ),
      itemList(o),
      orderSummary(o),
      details("Customer", [
        ["Order No", o.orderNo],
        ["Name", o.name],
        ["Phone", o.contact],
        ["Email", o.email],
        ["Address", o.address],
      ]),
    ],
  });
};

const STATUS_TITLE: Record<string, string> = {
  SHIPPED: "Your order has been shipped",
  OUT_FOR_DELIVERY: "Your order is out for delivery",
  DELIVERED: "Your order has been delivered",
};

export const itemStatus = (i: BuyingItemMail) => {
  const delivered = i.status === "DELIVERED";
  const moving = i.status === "SHIPPED" || i.status === "OUT_FOR_DELIVERY";
  const isLink = /^https?:\/\//i.test(i.trackingId ?? "");
  return layout({
    subject: `${i.statusLabel} - Order ${i.orderNo}`,
    title: STATUS_TITLE[i.status] ?? "Your order has an update",
    preview: `${i.productName}: ${i.statusLabel}`,
    tone: delivered ? "success" : "info",
    badge: i.statusLabel,
    body: [
      paragraph(`Hi ${i.name},`),
      // the staff message, unless it only repeats the status
      i.message && i.message !== i.statusLabel && paragraph(i.message),
      i.description && paragraph(i.description),
      steps(i.steps) || null,
      products([
        {
          name: i.productName,
          image: fileUrl(i.image),
          info: [`Order No: ${i.orderNo}`],
        },
      ]),
      moving && i.trackingId && !isLink
        ? details("Track Your Shipment", [["Tracking ID", i.trackingId]])
        : null,
      moving && isLink
        ? button("Track Your Shipment", i.trackingId!)
        : orderButton(i.orderId),
      delivered &&
        paragraph("Thank you for shopping with HelloFi. Enjoy your device!"),
    ],
  });
};

const DEDUCTION_NOTE =
  "A standard deduction of 2-3% is applied to the device value. The remaining amount will be refunded to you.";
const COD_TITLE = "The COD advance is not refundable";
const COD_NOTE =
  "The advance fee paid for a Cash on Delivery order is non-refundable as per our policy, so no refund will be made for this cancellation.";

export const itemCancelled = (i: BuyingItemMail) => {
  const refund = !i.isCod && i.refundStatus !== "NONE";
  return layout({
    subject: `Your order ${i.orderNo} has been cancelled`,
    title: "Your order has been cancelled",
    preview: `${i.productName} was cancelled.`,
    tone: "danger",
    badge: "Cancelled",
    body: [
      paragraph(`Hi ${i.name},`),
      paragraph("Your order has been cancelled. Here are the details:"),
      details("Cancellation Details", [
        ["Order No", i.orderNo],
        ["Product", i.productName],
        ["Reason", i.cancelReason],
        [
          "Refund Status",
          refund && i.refundStatusLabel ? i.refundStatusLabel : null,
        ],
        ["Date", formatDate(i.updatedAt)],
      ]),
      i.isCod && notice("warning", COD_TITLE, COD_NOTE),
      refund && notice("info", "About your refund", DEDUCTION_NOTE),
      orderButton(i.orderId),
    ],
  });
};

export const itemCancelledAdmin = (i: BuyingItemMail) =>
  layout({
    subject: `Order cancelled - ${i.orderNo}`,
    title: "An order was cancelled",
    preview: `${i.productName} was cancelled.`,
    tone: "danger",
    badge: "Cancelled",
    internal: true,
    body: [
      details("Order", [
        ["Order No", i.orderNo],
        ["Product", i.productName],
        ["Reason", i.cancelReason],
        ["Date", formatDate(i.updatedAt)],
      ]),
      details("Refund", [
        [
          "Status",
          i.isCod ? "Non-refundable (COD advance)" : i.refundStatusLabel,
        ],
        ["Amount", !i.isCod && i.refundAmount > 0 ? inr(i.refundAmount) : null],
      ]),
      details("Customer", [
        ["Name", i.name],
        ["Phone", i.contact],
        ["Email", i.email],
      ]),
    ],
  });

export const refundUpdated = (i: BuyingItemMail) => {
  const done = i.refundStatus === "SUCCESSFUL";
  const closed = done || ["FAILED", "REJECTED"].includes(i.refundStatus);
  return layout({
    subject: `Refund update - Order ${i.orderNo}`,
    title: done ? "Your refund is complete" : "Your refund has an update",
    preview: `${i.refundStatusLabel} for ${i.productName}`,
    tone: done ? "success" : closed ? "danger" : "info",
    badge: i.refundStatusLabel,
    body: [
      paragraph(`Hi ${i.name},`),
      paragraph("Your refund request has been updated. Here are the details:"),
      details(
        "Refund Details",
        [
          ["Order No", i.orderNo],
          ["Product", i.productName],
          ["Refund Status", i.refundStatusLabel],
          ["Refund Method", i.refundMethod],
          ["Updated On", formatDate(i.updatedAt)],
        ],
        done && i.refundAmount > 0
          ? ["Refund Amount", inr(i.refundAmount)]
          : undefined,
      ),
      i.refundMessage &&
        notice("info", "Message from our team", i.refundMessage),
      !closed && notice("info", "Please note", DEDUCTION_NOTE),
      orderButton(i.orderId),
    ],
  });
};

export const invoiceReady = (o: {
  orderNo: string;
  name: string;
  invoiceUrl: string;
}) =>
  layout({
    subject: `Your invoice - Order ${o.orderNo}`,
    title: "Your invoice is ready",
    preview: `Download the invoice of order ${o.orderNo}.`,
    badge: "Invoice",
    body: [
      paragraph(`Hi ${o.name},`),
      paragraph(html`Here is the invoice for your order <b>${o.orderNo}</b>.`),
      button("Download Invoice", o.invoiceUrl),
      paragraph("Thank you for choosing HelloFi!"),
    ],
  });

/** a customer asks to cancel an item (for the HelloFi team) */
export const cancelRequestAdmin = (r: {
  orderNo: string;
  itemId: string;
  productName: string;
  quantity: number;
  condition: string;
  warranty: string;
  name: string;
  contact: string;
  address: string;
}) =>
  layout({
    subject: `Cancellation request - ${r.orderNo}`,
    title: "We got a cancellation request",
    preview: `${r.name} wants to cancel ${r.productName}.`,
    tone: "warning",
    badge: "Cancellation Request",
    internal: true,
    body: [
      products([
        {
          name: r.productName,
          info: [`Qty: ${r.quantity}`, r.condition, r.warranty],
        },
      ]),
      details("Order", [
        ["Order No", r.orderNo],
        ["Item ID", r.itemId],
      ]),
      details("Customer", [
        ["Name", r.name],
        ["Phone", r.contact],
        ["Address", r.address],
      ]),
    ],
  });
