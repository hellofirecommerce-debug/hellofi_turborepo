// Admin: customer purchases (Buying → Orders).
// Every item has its own status and moves one timeline step at a time.
import {
  BuyingOrderItemStatus,
  BuyingOrderPaymentStatus,
  BuyingRefundStatus,
  Prisma,
} from "@prisma/client";
import prisma from "@repo/db";
import {
  resolveRange,
  type OrderDateFilter,
} from "../../lib/utils/orderDateRange";
import {
  blockedReason,
  checkMove,
  getItemTimeline,
} from "../../lib/utils/buyingItemTimeline";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { resetStock } from "../../lib/redis/stockGate";
import S3Service from "../common/s3.service";
import EmailService from "../email/email.service";
import type { UploadedFile } from "../../lib/utils/originalBill";

type Tx = Prisma.TransactionClient;
type PaymentFilter =
  | "ALL"
  | "TO_COLLECT"
  | "PAID"
  | "UNPAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_PENDING";

export interface AdminBuyingOrderFilter extends OrderDateFilter {
  page?: number | null;
  limit?: number | null;
  orderNo?: string | null;
  productName?: string | null;
  customer?: string | null;
  city?: string | null;
  payment?: PaymentFilter | null;
  itemStatus?: string | null;
}

export interface BuyingItemStatusInput {
  itemId: string;
  status: string;
  message?: string | null;
  description?: string | null;
  trackingId?: string | null;
}

export interface BuyingItemRefundInput {
  itemId: string;
  status: string;
  amount?: number | null;
  method?: string | null;
  message?: string | null;
}

/** part of the money is paid, the rest is collected later */
const TO_COLLECT: BuyingOrderPaymentStatus[] = [
  "COD_ADVANCE_PAID",
  "COD_PENDING",
  "CONVENIENCE_PAID",
  "ADVANCE_PAID",
];
const PAID: BuyingOrderPaymentStatus[] = ["FULLY_PAID", "COD_COLLECTED"];
const CLOSED: BuyingOrderItemStatus[] = ["CANCELLED", "FAILED"];

const PAYMENT_WHERE: Record<PaymentFilter, Prisma.BuyingOrderWhereInput> = {
  ALL: {},
  TO_COLLECT: {
    paymentStatus: { in: TO_COLLECT },
    remainingAmount: { gt: 0 },
  },
  PAID: { paymentStatus: { in: PAID } },
  UNPAID: { paymentStatus: "UNPAID" },
  FAILED: { paymentStatus: "FAILED" },
  CANCELLED: { paymentStatus: "CANCELLED" },
  REFUND_PENDING: {
    items: {
      some: { refundStatus: { in: ["PENDING", "APPROVED", "INITIATED"] } },
    },
  },
};

const REFUND_NEXT: Partial<Record<BuyingRefundStatus, BuyingRefundStatus[]>> = {
  PENDING: ["INITIATED", "SUCCESSFUL", "REJECTED"],
  APPROVED: ["INITIATED", "SUCCESSFUL", "REJECTED"],
  INITIATED: ["SUCCESSFUL", "FAILED"],
  FAILED: ["INITIATED", "SUCCESSFUL"],
};

const MAX_INVOICE_BYTES = 5 * 1024 * 1024;

const num = (d: unknown) => (d == null ? 0 : Number(d));
const clean = (v?: string | null) => v?.trim() || undefined;
const has = (text: string) => ({
  contains: text,
  mode: "insensitive" as const,
});
const itemValue = (i: { price: unknown; quantity: number }) =>
  num(i.price) * i.quantity;

/** at least one item, and none is still on the way (cancelled ones don't count) */
const allDelivered = (items: { status: BuyingOrderItemStatus }[]) => {
  const active = items.filter((i) => !CLOSED.includes(i.status));
  return active.length > 0 && active.every((i) => i.status === "DELIVERED");
};

/** everything except the payment filter (the summary counts need it too) */
function buildWhere(f: AdminBuyingOrderFilter): Prisma.BuyingOrderWhereInput {
  const and: Prisma.BuyingOrderWhereInput[] = [];

  const range = resolveRange(f);
  if (range) and.push({ createdAt: range });

  const orderNo = clean(f.orderNo);
  if (orderNo) and.push({ orderNo: has(orderNo.replace(/^#/, "")) });

  const product = clean(f.productName);
  if (product)
    and.push({
      items: {
        some: { OR: [{ productName: has(product) }, { sku: has(product) }] },
      },
    });

  const customer = clean(f.customer);
  if (customer) {
    if (/^[\d+\s-]+$/.test(customer)) {
      const digits = customer.replace(/\D/g, "");
      and.push({
        OR: [
          { user: { contact: { contains: digits } } },
          { shippingContact: { contains: digits } },
          { shippingAlternateContactNo: { contains: digits } },
        ],
      });
    } else {
      // every word must match the first or last name
      const words = customer.split(/\s+/);
      and.push({
        OR: [
          { shippingName: has(customer) },
          { shippingEmail: has(customer) },
          {
            user: {
              AND: words.map((w) => ({
                OR: [{ fName: has(w) }, { lName: has(w) }],
              })),
            },
          },
        ],
      });
    }
  }

  const city = clean(f.city);
  if (city)
    and.push({ shippingCityDistrict: { equals: city, mode: "insensitive" } });

  const status = clean(f.itemStatus);
  if (status) {
    if (!(status in BuyingOrderItemStatus))
      return throwInputError("Invalid order status");
    and.push({ items: { some: { status: status as BuyingOrderItemStatus } } });
  }

  return { AND: and };
}

class AdminBuyingOrderService {
  // ── list: paging, search, filters + the counts above the table ──
  async list(filter: AdminBuyingOrderFilter) {
    try {
      const limit = Math.min(100, Math.max(1, filter.limit ?? 10));
      const page = Math.max(1, filter.page ?? 1);
      const base = buildWhere(filter);
      const only = (p: PaymentFilter) => ({ AND: [base, PAYMENT_WHERE[p]] });
      const where = only(filter.payment ?? "ALL");
      const count = (p: PaymentFilter) =>
        prisma.buyingOrder.count({ where: only(p) });

      const [total, rows, all, toCollect, paid, unpaid, failed, refunds] =
        await Promise.all([
          prisma.buyingOrder.count({ where }),
          prisma.buyingOrder.findMany({
            where,
            orderBy: [{ createdAt: "desc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
            include: {
              user: {
                select: {
                  id: true,
                  fName: true,
                  lName: true,
                  contact: true,
                  pincode: true,
                },
              },
              items: {
                // id too: items saved together share the same time
                orderBy: [{ createdAt: "asc" }, { id: "asc" }],
                include: { statusHistory: { orderBy: { createdAt: "asc" } } },
              },
              payments: { orderBy: { createdAt: "desc" } },
            },
          }),
          count("ALL"),
          prisma.buyingOrder.aggregate({
            where: only("TO_COLLECT"),
            _count: true,
            _sum: { remainingAmount: true },
          }),
          count("PAID"),
          count("UNPAID"),
          count("FAILED"),
          count("REFUND_PENDING"),
        ]);

      return {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        summary: {
          totalOrders: all,
          toCollectCount: toCollect._count,
          toCollectAmount: num(toCollect._sum.remainingAmount),
          paidCount: paid,
          unpaidCount: unpaid,
          failedCount: failed,
          refundPendingCount: refunds,
        },
        orders: rows.map((o) => ({
          id: o.id,
          orderNo: o.orderNo,
          paymentStatus: o.paymentStatus,
          orderType: o.orderType,
          totalAmount: num(o.totalAmount),
          deliveryCharges: num(o.deliveryCharges),
          couponDiscount: num(o.couponDiscount),
          couponCode: o.couponCode,
          pendingAmount: TO_COLLECT.includes(o.paymentStatus)
            ? num(o.remainingAmount)
            : 0,
          invoice: o.invoiceAvailable ? o.invoice : null,
          canAddInvoice: o.items.some((i) => i.status === "DELIVERED"),
          canCreateInvoice: !o.invoiceAvailable && allDelivered(o.items),
          createdAt: o.createdAt.toISOString(),
          customer: {
            id: o.user.id,
            name: `${o.user.fName ?? ""} ${o.user.lName ?? ""}`.trim(),
            phone: o.user.contact,
            pincode: o.user.pincode,
          },
          address: {
            name: o.shippingName,
            contact: o.shippingContact,
            alternateContactNo: o.shippingAlternateContactNo,
            email: o.shippingEmail,
            address: o.shippingAddress,
            pinCode: o.shippingPinCode,
            landMark: o.shippingLandMark,
            cityDistrict: o.shippingCityDistrict,
            state: o.shippingState,
            gst: o.shippingGst,
            addressType: o.shippingAddressType,
          },
          items: o.items.map((i) => ({
            ...i,
            image: i.imageSm ?? i.imageMd ?? i.imageXs ?? i.imageLg,
            price: num(i.price),
            refundAmount: i.refundAmount == null ? null : num(i.refundAmount),
            canUpdate: !blockedReason(i, o),
            statusHistory: i.statusHistory.map((h) => ({
              status: h.status,
              message: h.message,
              description: h.description,
              createdAt: h.createdAt.toISOString(),
            })),
          })),
          payments: o.payments.map((p) => ({
            ...p,
            amount: num(p.amount),
            createdAt: p.createdAt.toISOString(),
            updatedAt: p.updatedAt.toISOString(),
          })),
        })),
      };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── cities for the filter dropdown (only places we have orders from) ──
  async cities() {
    try {
      const rows = await prisma.buyingOrder.findMany({
        select: { shippingCityDistrict: true },
        distinct: ["shippingCityDistrict"],
        orderBy: { shippingCityDistrict: "asc" },
      });
      return rows.map((r) => r.shippingCityDistrict).filter(Boolean);
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── the steps of one item, for the "Update status" popup ──
  async itemTimeline(itemId: string) {
    try {
      const item = await prisma.buyingOrderItem.findUnique({
        where: { id: itemId },
        include: { order: { select: { orderType: true, paymentStatus: true } } },
      });
      if (!item) return throwNotFoundError("Order item not found");
      const t = await getItemTimeline(prisma, item, item.order);
      return {
        itemId,
        timelineName: t.name,
        currentStatus: item.status,
        steps: t.steps,
        canCancel: !!t.cancelTimelineName,
        blockedReason: t.blocked,
      };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── next step or cancel, for one item ──
  async updateItemStatus(input: BuyingItemStatusInput) {
    try {
      const found = await prisma.buyingOrderItem.findUnique({
        where: { id: input.itemId },
        select: { orderId: true },
      });
      if (!found) return throwNotFoundError("Order item not found");

      const { variantId, status } = await prisma.$transaction(
        async (tx) => {
          // one change at a time per order: two admins cannot both move it
          await tx.$queryRaw`SELECT id FROM buying_orders WHERE id = ${found.orderId} FOR UPDATE`;
          const order = await tx.buyingOrder.findUniqueOrThrow({
            where: { id: found.orderId },
            include: {
              items: true,
              payments: { where: { paymentStatus: "SUCCESS" } },
            },
          });
          const item = order.items.find((i) => i.id === input.itemId)!;
          const timeline = await getItemTimeline(tx, item, order);
          const move = checkMove(timeline, input.status);
          const cancelling = move.status === "CANCELLED";
          const message = clean(input.message);
          if (cancelling && !message)
            return throwInputError("Please write the reason for cancelling");

          const now = new Date();
          await tx.buyingOrderItem.update({
            where: { id: item.id },
            data: {
              status: move.status,
              ...(move.status === "SHIPPED" &&
                clean(input.trackingId) && {
                  trackingId: clean(input.trackingId),
                }),
              ...(move.status === "DELIVERED" && { deliveredAt: now }),
              orderTimelineName: cancelling
                ? timeline.cancelTimelineName
                : timeline.name,
              ...(cancelling && { cancelReason: message }),
              statusHistory: {
                create: {
                  status: move.status,
                  message: message ?? move.label,
                  description: clean(input.description) ?? null,
                },
              },
            },
          });
          item.status = move.status;

          const variantId = cancelling
            ? await this.cancelItem(tx, order, item)
            : null;
          await this.settleOrder(tx, order, now);
          return { variantId, status: move.status };
        },
        { timeout: 15_000 },
      );

      EmailService.buyingItemStatus(input.itemId, status);
      if (variantId) {
        // the change is saved; the counter also reloads by itself later
        await resetStock([variantId]).catch((e) =>
          console.error("stock counter reload failed:", e),
        );
      }
      return this.itemTimeline(input.itemId);
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /**
   * Cancelled item: note the refund, lower the amount to collect and put the
   * unit back on the website. Returns the variant whose stock changed.
   */
  private async cancelItem(
    tx: Tx,
    order: Prisma.BuyingOrderGetPayload<{
      include: { items: true; payments: true };
    }>,
    item: { id: string } & Prisma.BuyingOrderItemGetPayload<object>,
  ) {
    const value = itemValue(item);
    const share = (items: typeof order.items) => {
      const sum = items.reduce((s, i) => s + itemValue(i), 0);
      return sum > 0 ? value / sum : 1;
    };

    // what the customer already paid online for this item
    // (the COD advance is not refundable, as shown on the payment page)
    const paid =
      order.orderType === "COD"
        ? 0
        : order.payments.reduce((s, p) => s + num(p.amount), 0);
    const refund = Math.round(paid * share(order.items));
    if (refund > 0 && item.refundStatus === "NONE") {
      await tx.buyingOrderItem.update({
        where: { id: item.id },
        data: {
          refundStatus: "PENDING",
          refundAmount: refund,
          refundReason: "Item cancelled",
        },
      });
    }

    // the part of the pending money that belonged to this item
    const billed = order.items.filter(
      (i) => i.id === item.id || !CLOSED.includes(i.status),
    );
    const left = Math.round(num(order.remainingAmount) * (1 - share(billed)));
    order.remainingAmount = new Prisma.Decimal(left);

    // refundStatus was already set = the unit was never taken from the stock
    if (!item.variantId || item.refundStatus !== "NONE") return null;
    if (item.inventoryProductId) {
      const unit = await tx.inventoryProduct.findUnique({
        where: { id: item.inventoryProductId },
        select: { status: true },
      });
      if (unit?.status === "SOLD") return null; // sold in the shop meanwhile
    }
    await tx.$executeRaw`
      UPDATE "BuyingVariant"
      SET "quantity" = "quantity" + ${item.quantity},
          "availability" = 'IN_STOCK'::"BuyingAvailability",
          "updatedAt" = now()
      WHERE "id" = ${item.variantId}`;
    return item.variantId;
  }

  /** order totals after an item changed: money collected, delivered, cancelled */
  private async settleOrder(
    tx: Tx,
    order: Prisma.BuyingOrderGetPayload<{
      include: { items: true; payments: true };
    }>,
    now: Date,
  ) {
    const active = order.items.filter((i) => !CLOSED.includes(i.status));
    const open = active.filter((i) => i.status !== "DELIVERED");
    const due = num(order.remainingAmount);
    const isCod = order.orderType === "COD";
    const data: Prisma.BuyingOrderUpdateInput = {
      itemsToBeDelivered: open.length,
      remainingAmount: due,
      ...(isCod && { codRemainingAmount: due }),
    };

    if (active.length === 0) {
      Object.assign(data, {
        paymentStatus: "CANCELLED",
        remainingAmount: 0,
        codRemainingAmount: 0,
        remainingAmountPaymentLink: false,
      });
    } else if (open.length === 0) {
      data.deliveredAt = now;
      if (TO_COLLECT.includes(order.paymentStatus)) {
        // everything is delivered → the rest was collected at the door
        Object.assign(data, {
          paymentStatus: isCod ? "COD_COLLECTED" : "FULLY_PAID",
          remainingAmount: 0,
          codRemainingAmount: 0,
          remainingAmountPaymentLink: false,
          ...(isCod && { codCollectedAt: now }),
        });
        if (due > 0) {
          await tx.buyingPayment.create({
            data: {
              orderId: order.id,
              receiptId: `rcpt_cod_${order.orderNo}`,
              transactionId: `TXNCOD${order.orderNo}`,
              amount: due,
              paymentType: isCod ? "COD" : "REMAINING",
              paymentMethod: "COD",
              paymentStatus: "SUCCESS",
              paymentChannel: "cash on delivery",
              message: "Collected at delivery",
              processed: true,
            },
          });
        }
      }
    }
    await tx.buyingOrder.update({ where: { id: order.id }, data });
  }

  // ── refund: only the record. The money is sent from Razorpay / Snapmint. ──
  async updateItemRefund(input: BuyingItemRefundInput, adminId?: string) {
    try {
      const item = await prisma.buyingOrderItem.findUnique({
        where: { id: input.itemId },
      });
      if (!item) return throwNotFoundError("Order item not found");
      const target = input.status as BuyingRefundStatus;
      if (!REFUND_NEXT[item.refundStatus]?.includes(target))
        return throwInputError("This refund status is not allowed now");

      const amount = input.amount ?? num(item.refundAmount);
      if (target !== "REJECTED" && !(amount > 0))
        return throwInputError("Please enter the refund amount");
      // the saved amount can include the paid delivery / platform fee
      if (amount > Math.max(itemValue(item), num(item.refundAmount)))
        return throwInputError("Refund cannot be more than what was paid");

      const now = new Date();
      // the old status in the where: a parallel change is not overwritten
      const { count } = await prisma.buyingOrderItem.updateMany({
        where: { id: item.id, refundStatus: item.refundStatus },
        data: {
          refundStatus: target,
          ...(target !== "REJECTED" && { refundAmount: amount }),
          refundMethod: clean(input.method) ?? item.refundMethod,
          refundMessage: clean(input.message) ?? item.refundMessage,
          refundProcessedBy: adminId ?? null,
          refundProcessedAt: now,
          ...(target === "SUCCESSFUL" && { refundSuccessfulAt: now }),
        },
      });
      if (count === 0)
        return throwInputError(
          "This refund was just changed by someone else. Please refresh",
        );
      EmailService.buyingRefundUpdated(item.id, target);
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── what the "Create Invoice" form is filled with ──
  async invoiceDraft(orderId: string) {
    try {
      const o = await prisma.buyingOrder.findUnique({
        where: { id: orderId },
        include: {
          items: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
          payments: {
            where: { paymentStatus: "SUCCESS" },
            orderBy: { createdAt: "asc" },
          },
        },
      });
      if (!o) return throwNotFoundError("Order not found");
      if (o.invoiceAvailable)
        return throwInputError("This order already has an invoice");
      if (!allDelivered(o.items))
        return throwInputError(
          "The invoice can be created after every item is delivered",
        );

      const items = o.items.filter((i) => i.status === "DELIVERED");
      const unitIds = items.flatMap((i) => i.inventoryProductId ?? []);
      const units = new Map(
        (
          await prisma.inventoryProduct.findMany({
            where: { id: { in: unitIds } },
            select: { id: true, imeiOrSerial: true },
          })
        ).map((u) => [u.id, u.imeiOrSerial]),
      );

      // a cancelled item took its part of the coupon and the fees with it
      const sum = (list: typeof o.items) =>
        list.reduce((s, i) => s + itemValue(i), 0);
      const share = sum(o.items) > 0 ? sum(items) / sum(o.items) : 1;
      const coupon = Math.round(num(o.couponDiscount) * share);
      const charges = Math.round(
        (num(o.deliveryCharges) + num(o.platformFee)) * share,
      );
      let couponLeft = coupon;
      const rows = items.map((i, n) => {
        const discount =
          n === items.length - 1
            ? couponLeft
            : Math.round((coupon * itemValue(i)) / (sum(items) || 1));
        couponLeft -= discount;
        const unit = i.inventoryProductId;
        const size = [i.ram, i.storage].filter(Boolean).join("/");
        const extra = [size, i.color].filter(Boolean).join(", ");
        return {
          inventoryProductId: unit && units.has(unit) ? unit : null,
          product: extra ? `${i.productName} (${extra})` : i.productName,
          serialNumber: (unit && units.get(unit)) || null,
          qty: i.quantity,
          rate: num(i.price),
          discount,
        };
      });
      if (charges > 0)
        rows.push({
          inventoryProductId: null,
          product: "Delivery and platform charges",
          serialNumber: null,
          qty: 1,
          rate: charges,
          discount: 0,
        });

      const paidWith = o.payments.map((p) =>
        p.paymentMethod === "SNAPMINT"
          ? "Snapmint"
          : p.paymentMethod === "COD"
            ? "Cash"
            : "Razorpay",
      );
      const modes = new Set(paidWith);
      return {
        orderId: o.id,
        orderNo: o.orderNo,
        clientName: o.shippingName,
        clientAddress:
          [
            o.shippingAddress,
            o.shippingLandMark,
            o.shippingCityDistrict,
            o.shippingState,
          ]
            .filter(Boolean)
            .join(", ") + ` - ${o.shippingPinCode}`,
        clientEmail: o.shippingEmail,
        clientContact: o.shippingContact,
        clientGstin: o.shippingGst,
        // CGST + SGST inside the company's own state, IGST outside
        isInsideState: /karnataka/i.test(o.shippingState),
        paidBy:
          modes.size > 1 || modes.has("Snapmint")
            ? "SPLIT_PAYMENT"
            : modes.has("Cash")
              ? "CASH"
              : modes.has("Razorpay")
                ? "RAZORPAY"
                : null,
        splitPaymentDetails:
          modes.size > 1 || modes.has("Snapmint")
            ? o.payments
                .map((p, n) =>
                  o.payments.length > 1
                    ? `${paidWith[n]} Rs. ${num(p.amount)}`
                    : paidWith[n],
                )
                .join(", ")
            : null,
        warrantyType: items[0]?.warrantyType ?? null,
        items: rows,
      };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  // ── invoice PDF; the customer can download it from "My Orders" ──
  async uploadInvoice(orderId: string, file: UploadedFile) {
    try {
      const order = await prisma.buyingOrder.findUnique({
        where: { id: orderId },
        select: {
          orderNo: true,
          items: { where: { status: "DELIVERED" }, select: { id: true } },
        },
      });
      if (!order) return throwNotFoundError("Order not found");
      if (order.items.length === 0)
        return throwInputError("Add the invoice after the order is delivered");
      if (
        file.mimetype !== "application/pdf" ||
        file.buffer.subarray(0, 5).toString() !== "%PDF-"
      )
        return throwInputError("The invoice must be a PDF file");
      if (file.buffer.length > MAX_INVOICE_BYTES)
        return throwInputError("The invoice must be 5 MB or smaller");

      const key = await S3Service.uploadRawFile(
        file.buffer,
        `documents/buying-invoices/${orderId}/${order.orderNo}-${Date.now()}.pdf`,
        "application/pdf",
      );
      await prisma.buyingOrder.update({
        where: { id: orderId },
        data: { invoice: key, invoiceAvailable: true },
      });
      EmailService.buyingInvoice(orderId);
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }
}

export default new AdminBuyingOrderService();
