// Buying checkout: place an order from the cart, take payment via Razorpay,
// and settle it (success / failure / expiry).
//
// Stock flow
//   createOrder  → reserve stock   (reservedQuantity += qty, atomic in Postgres)
//   success      → sell the stock  (quantity -= qty, reservedQuantity -= qty)
//   failure/expiry → release        (reservedQuantity -= qty)
//
// Success can arrive twice (browser verify + webhook) — every settle step
// "claims" the payment row first, so it only ever runs once.
import prisma from "@repo/db";
import {
  createBuyingOrderSchema,
  verifyBuyingPaymentSchema,
  myOrdersInputSchema,
  CreateBuyingOrderInput,
  MyOrdersInput,
  VerifyBuyingPaymentInput,
} from "@repo/validations";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import { generateRandomString } from "../../lib/utils/generateRandomString";
import {
  createRazorpayOrder,
  fetchRazorpayPayment,
  fetchRazorpayOrderPayments,
  isValidCheckoutSignature,
  toPaise,
} from "../../lib/payment/razorpay.client";
import {
  COD_MAX_TOTAL,
  COD_MIN_TOTAL,
  RESERVATION_MINUTES,
  SNAPMINT_MAX_TOTAL,
  SNAPMINT_MIN_TOTAL,
  SNAPMINT_RESERVATION_MINUTES,
  buyProductPath,
  codAdvanceForUnit,
} from "../../lib/constants/buyingOrder";
import { createSnapmintCart } from "../../lib/payment/snapmint.client";
import UserCartService from "./user.cart.service";
import EmailService from "../email/email.service";
import {
  ORDER_TAB_WHERE,
  PLACED_ORDER,
  trackOrder,
} from "../../lib/utils/buyingOrderTracking";
import {
  giveBackStock,
  resetStock,
  takeStock,
} from "../../lib/redis/stockGate";
import { GraphQLError } from "graphql";
import type { BuyingPayment } from "@prisma/client";

type CheckoutCart = NonNullable<
  Awaited<ReturnType<typeof UserCartService.getCart>>
>;
type CheckoutLine = CheckoutCart["items"][number];
type CheckoutSummary = CheckoutCart["summary"];

/** every free unit is held by a customer who is paying right now */
class StockReservedError extends Error {
  constructor(readonly line: { variantId: string; productName: string }) {
    super("stock reserved");
  }
}

// the client handed to an interactive $transaction callback
type Tx = Omit<
  typeof prisma,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends"
>;

const minutesAgo = (min: number) => new Date(Date.now() - min * 60_000);

/** what settlePending() needs to know about a payment */
const PENDING_SELECT = {
  id: true,
  paymentMethod: true,
  razorpayOrderId: true,
  createdAt: true,
} as const;
type PendingPayment = Pick<
  BuyingPayment,
  "id" | "paymentMethod" | "razorpayOrderId" | "createdAt"
>;

const num = (d: unknown) => (d == null ? 0 : Number(d)); // Prisma Decimal → number
const upperId = (len: number) => generateRandomString(len).toUpperCase();

// ── stock helpers (raw SQL so the check + update is one atomic statement) ──

/** hold `qty` units; returns false if they are no longer available */
async function reserveStock(tx: Tx, variantId: string, qty: number) {
  const n = await tx.$executeRaw`
    UPDATE "BuyingVariant"
    SET "reservedQuantity" = "reservedQuantity" + ${qty}, "updatedAt" = now()
    WHERE "id" = ${variantId}
      AND "availability" = 'IN_STOCK'
      AND "quantity" - "reservedQuantity" >= ${qty}`;
  return n === 1;
}

/** give held units back */
async function releaseStock(tx: Tx, variantId: string, qty: number) {
  await tx.$executeRaw`
    UPDATE "BuyingVariant"
    SET "reservedQuantity" = GREATEST("reservedQuantity" - ${qty}, 0), "updatedAt" = now()
    WHERE "id" = ${variantId}`;
}

/**
 * Turn units into "sold". `fromReserved` = they were held for this order.
 * If the hold had already expired, sell only if the units are still free.
 */
async function sellStock(
  tx: Tx,
  variantId: string,
  qty: number,
  fromReserved: boolean,
) {
  const n = fromReserved
    ? await tx.$executeRaw`
        UPDATE "BuyingVariant"
        SET "quantity" = GREATEST("quantity" - ${qty}, 0),
            "reservedQuantity" = GREATEST("reservedQuantity" - ${qty}, 0),
            "availability" = CASE WHEN "quantity" - ${qty} <= 0
                               THEN 'OUT_OF_STOCK'::"BuyingAvailability" ELSE "availability" END,
            "updatedAt" = now()
        WHERE "id" = ${variantId}`
    : await tx.$executeRaw`
        UPDATE "BuyingVariant"
        SET "quantity" = "quantity" - ${qty},
            "availability" = CASE WHEN "quantity" - ${qty} <= 0
                               THEN 'OUT_OF_STOCK'::"BuyingAvailability" ELSE "availability" END,
            "updatedAt" = now()
        WHERE "id" = ${variantId} AND "quantity" - "reservedQuantity" >= ${qty}`;
  return n === 1;
}

class UserBuyingOrderService {
  // ── billable cart lines + totals (the cart service already prices them live) ──
  private async checkoutCart(userId: string) {
    const cart = await UserCartService.getCart(userId);
    const selected = (cart?.items ?? []).filter((i) => i.isSelected);
    const lines = selected.filter((i) => i.billableQuantity > 0);
    if (!cart || selected.length === 0)
      return throwInputError("No items selected for checkout");
    if (lines.length === 0) {
      return throwInputError(
        "The items in your cart are out of stock. Please remove them to continue",
      );
    }
    return { lines, summary: cart.summary };
  }

  /**
   * A customer starting checkout again releases their OWN earlier unpaid
   * Razorpay attempts first (closed tab, popup that never opened…), so their
   * own hold never blocks them. Snapmint attempts are left alone — the
   * customer may still be finishing the EMI on Snapmint's page.
   */
  private async releaseOwnPendingAttempts(userId: string) {
    const pending = await prisma.buyingPayment.findMany({
      where: {
        paymentStatus: "PENDING",
        paymentMethod: { not: "SNAPMINT" },
        order: { userId },
      },
      select: { id: true },
    });
    for (const p of pending) {
      await this.markPaymentFailed(p.id, {
        message: "Replaced by a new checkout attempt",
      });
    }
  }

  /**
   * Holds of these products whose 5 / 10 minutes are over are released now, not
   * at the next cron run, so "try again after 5 minutes" is really true.
   */
  private async releaseExpiredHolds(variantIds: string[]) {
    const pending = await prisma.buyingPayment.findMany({
      where: {
        paymentStatus: "PENDING",
        createdAt: { lt: minutesAgo(RESERVATION_MINUTES) },
        order: { items: { some: { variantId: { in: variantIds } } } },
      },
      select: PENDING_SELECT,
    });
    for (const p of pending) {
      await this.settlePending(p).catch((err) =>
        console.error("release expired hold failed:", p.id, err),
      );
    }
  }

  /** tells the customer how long the other payment can hold the product */
  private async throwStockReserved(
    userId: string,
    line: StockReservedError["line"],
  ): Promise<never> {
    const [variant, holds] = await Promise.all([
      prisma.buyingVariant.findUnique({
        where: { id: line.variantId },
        select: { quantity: true, availability: true },
      }),
      prisma.buyingPayment.findMany({
        where: {
          paymentStatus: "PENDING",
          order: { items: { some: { variantId: line.variantId } } },
        },
        select: { paymentMethod: true, order: { select: { userId: true } } },
      }),
    ]);
    // the other payment went through in the meantime
    if (!variant || variant.availability !== "IN_STOCK" || variant.quantity < 1)
      return throwInputError(`${line.productName} has just been sold`);

    const onlySnapmint =
      holds.length > 0 && holds.every((h) => h.paymentMethod === "SNAPMINT");
    const wait = `Please try again after ${onlySnapmint ? SNAPMINT_RESERVATION_MINUTES : RESERVATION_MINUTES} minutes`;
    // their own Razorpay attempts were released above, so this is Snapmint
    const own = holds.some((h) => h.order.userId === userId);
    throw new GraphQLError(
      own
        ? `You already started a Snapmint payment for ${line.productName}. Please complete it there. If you closed it, ${wait.replace("Please ", "")}`
        : `${line.productName} is reserved by another customer right now. ${wait}`,
      { extensions: { code: "STOCK_RESERVED" } },
    );
  }

  private codQuoteFor(
    lines: {
      categorySeoName: string | null;
      price: number;
      billableQuantity: number;
    }[],
    total: number,
  ) {
    if (total <= COD_MIN_TOTAL || total >= COD_MAX_TOTAL) {
      return {
        available: false,
        advanceAmount: 0,
        remainingAmount: 0,
        message: `Cash on Delivery is available for orders between ₹${COD_MIN_TOTAL.toLocaleString("en-IN")} and ₹${COD_MAX_TOTAL.toLocaleString("en-IN")}`,
      };
    }
    const advance = Math.min(
      total,
      lines.reduce(
        (s, l) =>
          s +
          codAdvanceForUnit(l.categorySeoName, l.price) * l.billableQuantity,
        0,
      ),
    );
    return {
      available: true,
      advanceAmount: advance,
      remainingAmount: total - advance,
      message: null as string | null,
    };
  }

  // ── which payment options the current cart can use (COD advance, Snapmint) ──
  async getPaymentOptions(userId: string) {
    try {
      const { lines, summary } = await this.checkoutCart(userId);
      const total = summary.totalAmount;
      const cod = this.codQuoteFor(lines, total);
      const snapmintOk =
        total >= SNAPMINT_MIN_TOTAL && total <= SNAPMINT_MAX_TOTAL;
      return {
        totalAmount: total,
        codAvailable: cod.available,
        codAdvanceAmount: cod.advanceAmount,
        codRemainingAmount: cod.remainingAmount,
        codMessage: cod.message,
        snapmintAvailable: snapmintOk,
        snapmintMessage: snapmintOk
          ? null
          : `Snapmint EMI is available for orders between ₹${SNAPMINT_MIN_TOTAL.toLocaleString("en-IN")} and ₹${SNAPMINT_MAX_TOTAL.toLocaleString("en-IN")}`,
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── place the order, hold the stock, open Razorpay / Snapmint ──
  async createOrder(
    userId: string,
    raw: CreateBuyingOrderInput,
    clientIp = "0.0.0.0",
  ) {
    try {
      const input = validateOrThrow(createBuyingOrderSchema, raw);

      const [address, user] = await Promise.all([
        prisma.address.findFirst({ where: { id: input.addressId, userId } }),
        prisma.user.findUnique({
          where: { id: userId },
          select: { email: true, fName: true, lName: true, contact: true },
        }),
      ]);
      if (!address)
        return throwInputError(
          "Selected address not found. Please choose another address",
        );

      await this.releaseOwnPendingAttempts(userId);
      const { lines, summary } = await this.checkoutCart(userId);
      const total = summary.totalAmount;
      const isCod = input.paymentType === "COD_ADVANCE";

      if (
        input.paymentType === "SNAPMINT" &&
        (total < SNAPMINT_MIN_TOTAL || total > SNAPMINT_MAX_TOTAL)
      ) {
        return throwInputError(
          `Snapmint EMI is available for orders between ₹${SNAPMINT_MIN_TOTAL.toLocaleString("en-IN")} and ₹${SNAPMINT_MAX_TOTAL.toLocaleString("en-IN")}`,
        );
      }

      let payNow = total;
      let codAdvance = 0;
      let codRemaining = 0;
      if (isCod) {
        const quote = this.codQuoteFor(lines, total);
        if (!quote.available) return throwInputError(quote.message!);
        payNow = codAdvance = quote.advanceAmount;
        codRemaining = quote.remainingAmount;
      }

      await this.releaseExpiredHolds(lines.map((l) => l.variantId));

      // ── 1. Redis gate: everyone after the last free unit stops HERE ──
      const gateLines = lines.map((l) => ({
        variantId: l.variantId,
        qty: l.billableQuantity,
      }));
      const gate = await takeStock(gateLines);
      if (!gate.ok)
        return await this.throwStockReserved(userId, lines[gate.lineIndex]!);

      try {
        return await this.placeOrder(
          userId,
          input,
          address,
          {
            email: user?.email ?? null,
            fName: user?.fName ?? "",
            lName: user?.lName ?? "",
            contact: user?.contact ?? null,
            ip: clientIp,
          },
          lines,
          summary,
          { payNow, codAdvance, codRemaining },
        );
      } catch (error) {
        // order not placed → hand the units back to the gate
        if (gate.gated) await giveBackStock(gateLines);
        if (error instanceof StockReservedError)
          return await this.throwStockReserved(userId, error.line);
        throw error;
      }
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── 2. (gate passed) gateway order + order rows + Postgres reservation ──
  private async placeOrder(
    userId: string,
    input: CreateBuyingOrderInput,
    address: NonNullable<Awaited<ReturnType<typeof prisma.address.findFirst>>>,
    customer: {
      email: string | null;
      fName: string;
      lName: string;
      contact: string | null;
      ip: string;
    },
    lines: CheckoutLine[],
    summary: CheckoutSummary,
    amounts: { payNow: number; codAdvance: number; codRemaining: number },
  ) {
    const { payNow, codAdvance, codRemaining } = amounts;
    const isCod = input.paymentType === "COD_ADVANCE";
    const isSnapmint = input.paymentType === "SNAPMINT";
    const userEmail = customer.email;
    const total = summary.totalAmount;
    {
      // product details for the snapshot
      const variants = await prisma.buyingVariant.findMany({
        where: { id: { in: lines.map((l) => l.variantId) } },
        include: {
          // the default image; the first one only when no default is set
          images: {
            orderBy: [{ isDefault: "desc" }, { priority: "asc" }],
            take: 1,
          },
          product: {
            select: {
              id: true,
              productName: true,
              slug: true,
              manualBrand: true,
              brand: { select: { name: true, seoName: true } },
              category: { select: { name: true, seoName: true } },
            },
          },
        },
      });
      const byId = new Map(variants.map((v) => [v.id, v]));

      const orderNo = `ORD${Date.now().toString().slice(-8)}${upperId(4)}`;
      const receiptId = `rcpt_${orderNo}`;

      // Razorpay first: if anything below fails, an unpaid Razorpay order is harmless.
      // (Snapmint needs the saved order for its redirect URLs, so it is called after.)
      const rzp = isSnapmint
        ? null
        : await createRazorpayOrder(payNow, receiptId).catch((err) => {
            console.error(
              "Razorpay order create failed:",
              err?.response?.data ?? err,
            );
            return throwInputError(
              "Payment service is unavailable right now. Please try again",
            );
          });

      const { order, payment } = await prisma.$transaction(
        async (tx) => {
          const order = await tx.buyingOrder.create({
            data: {
              orderNo,
              userId,
              paymentStatus: "UNPAID",
              orderType: isCod ? "COD" : "FULL",
              addressId: address.id,
              shippingName: address.name,
              shippingContact: address.contact,
              shippingAlternateContactNo: address.alternateContactNo,
              shippingEmail: address.email || userEmail || "",
              shippingAddress: address.address,
              shippingPinCode: address.pinCode,
              shippingLandMark: address.landMark,
              shippingCityDistrict: address.cityDistrict,
              shippingState: address.state,
              shippingGst: address.gst,
              shippingAddressType: address.addressType,

              totalAmount: total,
              totalMrp: summary.totalMrp,
              discountOnMrp: summary.discountOnMrp,
              platformFee: summary.platformFee,
              couponDiscount: summary.couponDiscount,
              deliveryCharges: summary.deliveryCharges,

              remainingAmount: total,
              codAdvanceFee: codAdvance,
              codRemainingAmount: codRemaining,
              itemsToBeDelivered: lines.length,

              items: {
                create: lines.map((l) => {
                  const v = byId.get(l.variantId)!;
                  const img = v.images[0];
                  return {
                    productId: v.product.id,
                    variantId: v.id,
                    inventoryProductId: v.inventoryProductId,
                    productName: v.product.productName,
                    productSlug: v.product.slug,
                    brand: v.product.brand?.name ?? v.product.manualBrand,
                    brandSeoName: v.product.brand?.seoName,
                    category: v.product.category?.name,
                    categorySeoName: v.product.category?.seoName,
                    color: v.color,
                    colorCode: v.colorCode,
                    storage: v.storage,
                    ram: v.ram,
                    condition: v.condition,
                    sku: v.sku,
                    screenSize: v.screenSize,
                    processor: v.processor,
                    batteryCapacity: v.batteryCapacity,
                    os: v.os,
                    warrantyType: v.warrantyType,
                    imageXs: img?.xs,
                    imageSm: img?.sm,
                    imageMd: img?.md,
                    imageLg: img?.lg,
                    imageAlt: img?.alt,
                    quantity: l.billableQuantity,
                    price: l.price,
                    mrp: l.mrp,
                  };
                }),
              },
            },
          });

          const payment = await tx.buyingPayment.create({
            data: {
              orderId: order.id,
              receiptId,
              transactionId: `TXN${Date.now()}${upperId(6)}`,
              amount: payNow,
              razorpayOrderId: rzp?.id ?? null,
              paymentType: isCod ? "COD_ADVANCE" : "FULL",
              paymentMethod: isSnapmint
                ? "SNAPMINT"
                : isCod
                  ? "COD_ADVANCE"
                  : "RAZORPAY",
              paymentChannel: isSnapmint
                ? "Snapmint EMI"
                : input.method!.toLowerCase(),
              message: isSnapmint
                ? "Snapmint EMI payment initiated. Waiting for confirmation"
                : "Waiting for the payment confirmation",
              pendingReason: isSnapmint
                ? "Payment not yet confirmed by Snapmint"
                : "Payment not yet confirmed by the bank",
            },
          });

          // Postgres is the final check. Done LAST so the variant row is
          // locked for the shortest possible time.
          for (const line of lines) {
            const ok = await reserveStock(
              tx,
              line.variantId,
              line.billableQuantity,
            );
            if (!ok) throw new StockReservedError(line);
          }

          return { order, payment };
        },
        { timeout: 15_000 },
      );

      // ── Snapmint: create its cart now that the order exists ──
      let redirectUrl: string | null = null;
      if (isSnapmint) {
        const api = (process.env.BACKEND_URL ?? "").replace(/\/$/, "");
        const site = (process.env.FRONTEND_URL ?? "").replace(/\/$/, "");
        const cdn = (process.env.CDN_URL ?? "").replace(/\/$/, "");
        const addr = {
          addressLine1: address.address,
          zip: parseInt(address.pinCode, 10),
          city: address.cityDistrict,
          state: address.state,
        };
        try {
          redirectUrl = await createSnapmintCart({
            merchantOrderId: order.orderNo,
            orderValue: payNow,
            ip: customer.ip,
            products: lines.map((l) => {
              const v = byId.get(l.variantId)!;
              const img = v.images[0];
              return {
                sku: v.sku,
                name: v.product.productName,
                unitPrice: l.price,
                quantity: l.billableQuantity,
                itemUrl: `${site}${buyProductPath(v.product.slug, v.product.category?.seoName)}`,
                imageUrl: img?.md ? `${cdn}/${img.md}` : "",
                udf1: v.product.category?.name ?? "",
                udf2: v.product.brand?.name ?? v.product.manualBrand ?? "",
                udf3: v.condition,
              };
            }),
            merchantConfirmationUrl: `${api}/api/snapmint/success/${order.id}`,
            merchantFailureUrl: `${api}/api/snapmint/failure/${order.id}`,
            // the account number (verified by OTP), not the delivery contact
            mobile: customer.contact || address.contact,
            firstName: customer.fName,
            lastName: customer.lName,
            email: address.email || userEmail || "",
            billingAddress: addr,
            shippingAddress: addr,
          });
        } catch (err: any) {
          console.error(
            "Snapmint cart create failed:",
            err?.response?.data ?? err,
          );
          // release the stock held by this order (also gives it back to the Redis gate)
          // (createOrder's catch gives the units back to the Redis gate)
          await this.markPaymentFailed(payment.id, {
            message: "Could not start Snapmint EMI",
            skipGate: true,
          });
          throwInputError(
            "Snapmint EMI is unavailable right now. Please try another payment method",
          );
        }
      }

      return {
        orderId: order.id,
        orderNo: order.orderNo,
        paymentId: payment.id,
        razorpayOrderId: rzp?.id ?? null,
        redirectUrl,
        amount: toPaise(payNow),
        currency: "INR",
        paymentType: input.paymentType,
        codAdvanceFee: codAdvance,
        codRemainingAmount: codRemaining,
        prefill: {
          name: address.name,
          email: address.email,
          contact: address.contact,
        },
      };
    }
  }

  // ── browser handler after a successful checkout ──
  async verifyPayment(userId: string, raw: VerifyBuyingPaymentInput) {
    try {
      const input = validateOrThrow(verifyBuyingPaymentSchema, raw);
      const payment = await prisma.buyingPayment.findFirst({
        where: { id: input.paymentId, order: { userId } },
        include: { order: { select: { id: true, orderNo: true } } },
      });
      if (!payment) return throwNotFoundError("Payment not found");

      const genuine =
        payment.razorpayOrderId === input.razorpayOrderId &&
        isValidCheckoutSignature(
          input.razorpayOrderId,
          input.razorpayPaymentId,
          input.razorpaySignature,
        );

      if (!genuine) {
        // don't fail the order — the webhook will settle it from Razorpay's side
        return {
          success: false,
          orderId: payment.order.id,
          orderNo: payment.order.orderNo,
          message:
            "We could not verify this payment. If money was deducted, it will be confirmed shortly.",
        };
      }

      await this.markPaymentSuccess(payment.id, {
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignature: input.razorpaySignature,
      });
      return {
        success: true,
        orderId: payment.order.id,
        orderNo: payment.order.orderNo,
        message: "Payment successful",
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── checkout popup closed / payment failed in the browser ──
  async cancelPayment(userId: string, paymentId: string) {
    try {
      const payment = await prisma.buyingPayment.findFirst({
        where: { id: paymentId, order: { userId } },
        select: { id: true },
      });
      if (!payment) return throwNotFoundError("Payment not found");
      await this.markPaymentFailed(payment.id, {
        message: "Payment was cancelled",
      });
      return true;
    } catch (error) {
      handleServiceError(error);
    }
  }

  /**
   * Payment confirmed (browser verify or webhook). Runs once per payment.
   * If the hold had already been released (cancelled/expired) but the money
   * still came in, the units are sold if still free, else flagged for refund.
   */
  async markPaymentSuccess(
    paymentId: string,
    info: {
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      snapmintId?: string;
      channel?: string;
    },
  ) {
    // read the channel (upi/card/…) outside the transaction — best effort
    let channel = info.channel;
    if (!channel && info.razorpayPaymentId) {
      channel = await fetchRazorpayPayment(info.razorpayPaymentId)
        .then((p) => p.method)
        .catch(() => undefined);
    }

    const settled = await prisma.$transaction(
      async (tx) => {
        const before = await tx.buyingPayment.findUnique({
          where: { id: paymentId },
          select: { paymentStatus: true },
        });
        if (!before || before.paymentStatus === "SUCCESS") return false;
        const holdWasReleased = before.paymentStatus === "FAILED";

        // claim — a parallel call that loses this race stops here
        const claimed = await tx.buyingPayment.updateMany({
          where: { id: paymentId, paymentStatus: { not: "SUCCESS" } },
          data: {
            paymentStatus: "SUCCESS",
            processed: true,
            ...(info.razorpayPaymentId && {
              razorpayPaymentId: info.razorpayPaymentId,
            }),
            ...(info.snapmintId && { snapmintId: info.snapmintId }),
            ...(info.razorpaySignature && {
              razorpaySignature: info.razorpaySignature,
            }),
            ...(channel && { paymentChannel: channel }),
            message: "Payment successful",
            pendingReason: null,
          },
        });
        if (claimed.count === 0) return false;

        const payment = await tx.buyingPayment.findUniqueOrThrow({
          where: { id: paymentId },
          include: { order: { include: { items: true } } },
        });
        const order = payment.order;
        const isCod = payment.paymentType === "COD_ADVANCE";
        const timeline = isCod ? "cod" : "full order";

        for (const item of order.items) {
          let note: string | null = null;
          if (item.variantId) {
            const sold = await sellStock(
              tx,
              item.variantId,
              item.quantity,
              !holdWasReleased,
            );
            if (!sold)
              note =
                "Paid after the reservation expired and the unit was sold — refund needed";
          }
          await tx.buyingOrderItem.update({
            where: { id: item.id },
            data: {
              status: "CREATED",
              orderTimelineName: timeline,
              ...(note && { refundStatus: "PENDING", refundReason: note }),
              statusHistory: {
                create: {
                  status: "CREATED",
                  message: "Your order has been placed",
                  description:
                    note ??
                    (isCod
                      ? "COD advance payment confirmed"
                      : "Payment confirmed"),
                },
              },
            },
          });
        }

        await tx.buyingOrder.update({
          where: { id: order.id },
          data: isCod
            ? {
                paymentStatus: "COD_ADVANCE_PAID",
                codAdvancePaid: true,
                remainingAmount: order.codRemainingAmount,
              }
            : { paymentStatus: "FULLY_PAID", remainingAmount: 0 },
        });

        // the bought items leave the cart
        const variantIds = order.items
          .map((i) => i.variantId)
          .filter((x): x is string => !!x);
        await tx.cartItem.deleteMany({
          where: {
            cart: { userId: order.userId },
            variantId: { in: variantIds },
          },
        });

        // late sale after the hold was released → the gate counters are off, reload them
        return { orderId: order.id, resync: holdWasReleased ? variantIds : [] };
      },
      { timeout: 15_000 },
    );
    if (settled === false) return false;
    EmailService.buyingOrderPlaced(settled.orderId);
    await resetStock(settled.resync);
    return true;
  }

  /** payment failed / cancelled / expired — release the stock. Runs once. */
  async markPaymentFailed(
    paymentId: string,
    info: {
      message: string;
      razorpayPaymentId?: string;
      snapmintId?: string;
      skipGate?: boolean;
    },
  ) {
    const released = await prisma.$transaction(async (tx) => {
      const claimed = await tx.buyingPayment.updateMany({
        where: { id: paymentId, paymentStatus: "PENDING" },
        data: {
          paymentStatus: "FAILED",
          processed: true,
          message: info.message,
          pendingReason: null,
          ...(info.razorpayPaymentId && {
            razorpayPaymentId: info.razorpayPaymentId,
          }),
          ...(info.snapmintId && { snapmintId: info.snapmintId }),
        },
      });
      if (claimed.count === 0) return false;

      const payment = await tx.buyingPayment.findUniqueOrThrow({
        where: { id: paymentId },
        include: { order: { include: { items: true } } },
      });

      for (const item of payment.order.items) {
        if (item.variantId)
          await releaseStock(tx, item.variantId, item.quantity);
        await tx.buyingOrderItem.update({
          where: { id: item.id },
          data: {
            status: "FAILED",
            statusHistory: {
              create: {
                status: "FAILED",
                message: "Order not placed",
                description: info.message,
              },
            },
          },
        });
      }

      await tx.buyingOrder.update({
        where: { id: payment.orderId },
        data: { paymentStatus: "FAILED", codAdvancePaid: false },
      });
      return payment.order.items
        .filter((i) => i.variantId)
        .map((i) => ({ variantId: i.variantId!, qty: i.quantity }));
    });
    if (released === false) return false;
    // the units are free again → put them back in the Redis gate
    if (!info.skipGate) await giveBackStock(released);
    return true;
  }

  /**
   * Cron (every 3 min): settle payments that are still PENDING.
   *  • Razorpay: ask Razorpay — captured → success (a webhook was missed),
   *    otherwise past the hold time → failed + stock released.
   *  • Snapmint: no status API → past its hold time → failed + stock released.
   */
  async reconcilePendingPayments() {
    const pending = await prisma.buyingPayment.findMany({
      where: {
        paymentStatus: "PENDING",
        createdAt: { lt: minutesAgo(2) }, // let fresh checkouts finish on their own
      },
      select: PENDING_SELECT,
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    const result = { checked: pending.length, paid: 0, expired: 0 };
    for (const p of pending) {
      try {
        const outcome = await this.settlePending(p);
        if (outcome) result[outcome]++;
      } catch (err) {
        console.error("reconcile payment failed:", p.id, err);
      }
    }
    return result;
  }

  private async settlePending(
    p: PendingPayment,
  ): Promise<"paid" | "expired" | null> {
    if (p.paymentMethod !== "SNAPMINT" && p.razorpayOrderId) {
      const attempts = await fetchRazorpayOrderPayments(p.razorpayOrderId);
      const captured = attempts.find((a) => a.status === "captured");
      if (captured) {
        const paid = await this.markPaymentSuccess(p.id, {
          razorpayPaymentId: captured.id,
          channel: captured.method,
        });
        return paid ? "paid" : null;
      }
      // money authorised but not captured yet → give it more time
      if (attempts.some((a) => a.status === "authorized")) return null;
    }

    const holdMinutes =
      p.paymentMethod === "SNAPMINT"
        ? SNAPMINT_RESERVATION_MINUTES
        : RESERVATION_MINUTES;
    if (p.createdAt >= minutesAgo(holdMinutes)) return null;
    const expired = await this.markPaymentFailed(p.id, {
      message: "Payment window expired",
    });
    return expired ? "expired" : null;
  }

  // ── "My Orders" page: tab + search + paging ──
  async listMyOrders(userId: string, raw: MyOrdersInput) {
    try {
      const { filter, search, page, limit } = validateOrThrow(
        myOrdersInputSchema,
        raw,
      );
      // customers may type the number as shown on the page: "#HF…"
      const text = search.replace(/^#/, "");
      const where = {
        AND: [
          { userId },
          PLACED_ORDER,
          ORDER_TAB_WHERE[filter]!,
          text
            ? {
                OR: [
                  {
                    orderNo: { contains: text, mode: "insensitive" as const },
                  },
                  {
                    items: {
                      some: {
                        productName: {
                          contains: text,
                          mode: "insensitive" as const,
                        },
                      },
                    },
                  },
                ],
              }
            : {},
        ],
      };

      const [total, orders] = await Promise.all([
        prisma.buyingOrder.count({ where }),
        prisma.buyingOrder.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * limit,
          take: limit,
          include: {
            items: {
              orderBy: { createdAt: "asc" },
              include: { statusHistory: { orderBy: { createdAt: "asc" } } },
            },
          },
        }),
      ]);

      return {
        total,
        page,
        totalPages: Math.max(Math.ceil(total / limit), 1),
        orders: orders.map((o) => {
          const first = o.items[0];
          return {
            id: o.id,
            orderNo: o.orderNo,
            createdAt: o.createdAt.toISOString(),
            status: trackOrder(o).status,
            totalAmount: num(o.totalAmount),
            productName: first?.productName ?? "Order",
            productDetails:
              [first?.storage, first?.ram, first?.color]
                .filter(Boolean)
                .join(", ") || null,
            image: first
              ? (first.imageMd ??
                first.imageLg ??
                first.imageSm ??
                first.imageXs)
              : null,
            itemCount: o.items.length,
            invoice: o.invoice,
            invoiceAvailable: o.invoiceAvailable,
          };
        }),
      };
    } catch (error) {
      handleServiceError(error);
    }
  }

  // ── order summary page ──
  async getOrderSummary(userId: string, orderId: string) {
    try {
      const order = await prisma.buyingOrder.findFirst({
        where: { id: orderId, userId },
        include: {
          items: {
            orderBy: { createdAt: "asc" },
            include: { statusHistory: { orderBy: { createdAt: "asc" } } },
          },
          payments: { orderBy: { createdAt: "desc" } },
        },
      });
      if (!order) return throwNotFoundError("Order not found");
      const tracking = trackOrder(order);

      return {
        id: order.id,
        orderNo: order.orderNo,
        status: tracking.status,
        tracking: tracking.steps,
        orderType: order.orderType,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt.toISOString(),
        shippingAddress: {
          name: order.shippingName,
          contact: order.shippingContact,
          alternateContactNo: order.shippingAlternateContactNo,
          email: order.shippingEmail,
          address: order.shippingAddress,
          pinCode: order.shippingPinCode,
          landMark: order.shippingLandMark,
          cityDistrict: order.shippingCityDistrict,
          state: order.shippingState,
          gst: order.shippingGst,
          addressType: order.shippingAddressType,
        },
        pricing: {
          totalMrp: num(order.totalMrp),
          discountOnMrp: num(order.discountOnMrp),
          couponDiscount: num(order.couponDiscount),
          platformFee: num(order.platformFee),
          deliveryCharges: num(order.deliveryCharges),
          totalAmount: num(order.totalAmount),
        },
        remainingAmount: num(order.remainingAmount),
        codAdvanceFee: num(order.codAdvanceFee),
        codRemainingAmount: num(order.codRemainingAmount),
        codAdvancePaid: order.codAdvancePaid,
        invoice: order.invoice,
        invoiceAvailable: order.invoiceAvailable,
        items: order.items.map((i) => ({
          id: i.id,
          productName: i.productName,
          productSlug: i.productSlug,
          categorySeoName: i.categorySeoName,
          brand: i.brand,
          color: i.color,
          storage: i.storage,
          ram: i.ram,
          condition: i.condition,
          warrantyType: i.warrantyType,
          image: i.imageMd ?? i.imageLg ?? i.imageSm ?? i.imageXs,
          quantity: i.quantity,
          price: num(i.price),
          mrp: num(i.mrp),
          status: i.status,
          trackingId: i.trackingId,
          statusHistory: i.statusHistory.map((h) => ({
            status: h.status,
            message: h.message,
            description: h.description,
            createdAt: h.createdAt.toISOString(),
          })),
        })),
        payments: order.payments.map((p) => ({
          id: p.id,
          amount: num(p.amount),
          paymentType: p.paymentType,
          paymentStatus: p.paymentStatus,
          paymentChannel: p.paymentChannel,
          transactionId: p.transactionId,
          message: p.message,
          createdAt: p.createdAt.toISOString(),
        })),
      };
    } catch (error) {
      handleServiceError(error);
    }
  }
}

export default new UserBuyingOrderService();
