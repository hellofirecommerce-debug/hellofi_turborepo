import { SELLING_PAID_STATUS } from "../../lib/utils/sellingStatus";
// Reads the order from the database for a mail (runs in the worker thread).
import prisma from "@repo/db";
import { getItemTimeline } from "../../lib/utils/buyingItemTimeline";
import type { BuyingItemMail, BuyingOrderMail } from "./templates/buyingOrder";
import type {
  SellingOrderMail,
  SellingStatusMail,
} from "./templates/sellingOrder";

const num = (d: unknown) => (d == null ? 0 : Number(d));

const LABELS: Record<string, string> = {
  HELLOFI_WARRANTY: "HelloFi Warranty",
  COD_ADVANCE: "COD Advance",
};
const UPPER = new Set(["UPI", "EMI", "COD"]);

/** "OUT_FOR_DELIVERY" → "Out For Delivery" */
const labelOf = (value?: string | null) =>
  !value
    ? ""
    : (LABELS[value] ??
      value
        .split(/[_\s]+/)
        .map((w) =>
          UPPER.has(w.toUpperCase())
            ? w.toUpperCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
        )
        .join(" "));

const fullAddress = (a: {
  address?: string | null;
  landMark?: string | null;
  cityDistrict?: string | null;
  state?: string | null;
  pinCode?: string | null;
}) =>
  [a.address, a.landMark, a.cityDistrict, a.state].filter(Boolean).join(", ") +
  (a.pinCode ? ` - ${a.pinCode}` : "");

export async function loadBuyingOrder(id: string) {
  const o = await prisma.buyingOrder.findUnique({
    where: { id },
    include: {
      items: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
      payments: {
        where: { paymentStatus: "SUCCESS" },
        orderBy: { createdAt: "asc" },
        take: 1,
      },
    },
  });
  if (!o) return null;
  const payment = o.payments[0];
  const mail: BuyingOrderMail = {
    id: o.id,
    orderNo: o.orderNo,
    orderType: o.orderType,
    name: o.shippingName,
    contact: o.shippingContact,
    email: o.shippingEmail,
    address: fullAddress({
      address: o.shippingAddress,
      landMark: o.shippingLandMark,
      cityDistrict: o.shippingCityDistrict,
      state: o.shippingState,
      pinCode: o.shippingPinCode,
    }),
    paymentMode: labelOf(payment?.paymentChannel ?? payment?.paymentMethod),
    totalMrp: num(o.totalMrp),
    discountOnMrp: num(o.discountOnMrp),
    couponDiscount: num(o.couponDiscount),
    deliveryCharges: num(o.deliveryCharges),
    platformFee: num(o.platformFee),
    totalAmount: num(o.totalAmount),
    advanceFee: num(o.advanceFee),
    convenienceFee: num(o.convenienceFee),
    codAdvanceFee: num(o.codAdvanceFee),
    codRemainingAmount: num(o.codRemainingAmount),
    remainingAmount: num(o.remainingAmount),
    items: o.items.map((i) => ({
      name: i.productName,
      image: i.imageSm ?? i.imageXs ?? i.imageMd,
      quantity: i.quantity,
      condition: labelOf(i.condition),
      warranty: labelOf(i.warrantyType),
      price: num(i.price),
      refundNeeded: i.refundStatus !== "NONE",
    })),
  };
  return { mail, invoice: o.invoiceAvailable ? o.invoice : null };
}

/** `status`: the step the mail is about (the item may have moved on since) */
export async function loadBuyingItem(
  id: string,
  status?: string,
): Promise<BuyingItemMail | null> {
  const i = await prisma.buyingOrderItem.findUnique({
    where: { id },
    include: { order: true, statusHistory: { orderBy: { createdAt: "asc" } } },
  });
  if (!i) return null;
  const shown = status ?? i.status;
  const entry = [...i.statusHistory].reverse().find((h) => h.status === shown);
  const timeline = await getItemTimeline(prisma, i, i.order);
  const at = timeline.steps.findIndex((s) => s.status === shown);

  return {
    orderId: i.orderId,
    orderNo: i.order.orderNo,
    isCod: i.order.orderType === "COD",
    name: i.order.shippingName,
    contact: i.order.shippingContact,
    email: i.order.shippingEmail,
    productName: i.productName,
    image: i.imageSm ?? i.imageXs ?? i.imageMd,
    status: shown,
    statusLabel: timeline.steps[at]?.label ?? labelOf(shown),
    message: entry?.message ?? null,
    description: entry?.description ?? null,
    trackingId: i.trackingId,
    steps:
      at === -1
        ? []
        : timeline.steps.map((s, n) => ({ label: s.label, done: n <= at })),
    cancelReason: i.cancelReason,
    refundStatus: i.refundStatus,
    refundStatusLabel:
      i.refundStatus === "NONE"
        ? "No refund"
        : `Refund ${labelOf(i.refundStatus)}`,
    refundAmount: num(i.refundAmount),
    refundMethod: i.refundMethod,
    refundMessage: i.refundMessage,
    updatedAt: i.updatedAt,
  };
}

export async function loadSellingOrder(
  id: string,
): Promise<SellingOrderMail | null> {
  const o = await prisma.sellingOrder.findUnique({
    where: { id },
    include: { user: { select: { fName: true, lName: true, contact: true } } },
  });
  if (!o) return null;
  const a = (o.address ?? {}) as Record<string, string | null | undefined>;
  return {
    orderNo: o.orderNo,
    name: a.name || `${o.user.fName} ${o.user.lName}`.trim() || "Customer",
    contact: a.contact || o.user.contact || "",
    alternateContact: a.alternateContactNo ?? null,
    email: a.email ?? "",
    address: fullAddress(a),
    productName: o.productName,
    brandName: o.brandName,
    variantName: o.variantName?.replace(/^\s*\/\s*/, "") || null,
    image: o.productImage,
    price: o.quotedPrice || o.totalAmount,
    isDropToOffice: o.isDropToOffice,
    scheduleDate: o.isDropToOffice ? o.dropToOfficeDate : o.pickupDate,
    scheduleSlot: o.isDropToOffice ? o.dropToOfficeSlotTimings : o.pickupSlot,
    serialOrIMEI: o.serialOrIMEI,
    additionalNotes: o.additionalNotes,
    createdAt: o.createdAt,
  };
}

/** `status`: the step the mail is about (the order may have moved on since) */
export async function loadSellingStatus(
  id: string,
  status: string,
): Promise<SellingStatusMail | null> {
  const [mail, order] = await Promise.all([
    loadSellingOrder(id),
    prisma.sellingOrder.findUnique({
      where: { id },
      select: {
        timeline: { select: { steps: { orderBy: { position: "asc" } } } },
        timelineEvents: { where: { status }, orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
  ]);
  const event = order?.timelineEvents[0];
  if (!mail || !event) return null;
  const all = order.timeline?.steps ?? [];
  const at = all.findIndex((s) => s.status === status);
  return {
    ...mail,
    statusLabel: event.label,
    message: event.message,
    completed: status === SELLING_PAID_STATUS,
    steps: all.map((s, n) => ({ label: s.label, done: n <= at })),
  };
}
