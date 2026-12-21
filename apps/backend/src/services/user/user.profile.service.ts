// Customer profile page: personal details + the "Recent activity" list.
import prisma from "@repo/db";
import { Prisma } from "@prisma/client";
import { updateProfileSchema, UpdateProfileInput } from "@repo/validations";
import { handleServiceError, throwInputError } from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";

const ACTIVITY_LIMIT = 5;

const ITEM_STATUS_TITLE: Record<string, string> = {
  CREATED: "Order placed",
  BOOKED: "Order confirmed",
  PROCESSING: "Order is being prepared",
  CONVENIENCE_PAID: "Convenience fee paid",
  PAYMENT_COMPLETED: "Payment completed",
  INSPECTION_COMPLETED: "Quality inspection passed",
  DOORSTEP: "Reached your doorstep",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

class UserProfileService {
  async updateProfile(userId: string, raw: UpdateProfileInput) {
    try {
      const input = validateOrThrow(updateProfileSchema, raw);
      const user = await prisma.user.findFirstOrThrow({
        where: { id: userId, userType: "USER" },
        select: { email: true, emailVerified: true },
      });

      const updated = await prisma.user.update({
        where: { id: userId },
        data: {
          fName: input.firstName,
          lName: input.lastName,
          email: input.email,
          // a new email has not been verified yet
          emailVerified: user.emailVerified && user.email === input.email,
        },
      });
      return {
        id: updated.id,
        fName: updated.fName,
        lName: updated.lName,
        contact: updated.contact,
        email: updated.email,
        contactVerified: updated.contactVerified,
        pinCode: updated.pincode ?? "",
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return throwInputError("This email is already used by another account");
      }
      return handleServiceError(error);
    }
  }

  /** latest payments, delivery updates and sell-request updates, newest first */
  async recentActivity(userId: string) {
    try {
      const [payments, updates, sellEvents] = await Promise.all([
        prisma.buyingPayment.findMany({
          where: { paymentStatus: "SUCCESS", order: { userId } },
          orderBy: { updatedAt: "desc" },
          take: ACTIVITY_LIMIT,
          include: { order: { select: { id: true, orderNo: true } } },
        }),
        prisma.buyingOrderItemStatusHistory.findMany({
          where: { status: { not: "FAILED" }, item: { order: { userId } } },
          orderBy: { createdAt: "desc" },
          take: ACTIVITY_LIMIT,
          include: {
            item: {
              select: { productName: true, orderId: true, trackingId: true },
            },
          },
        }),
        prisma.orderTimeline.findMany({
          where: { order: { userId } },
          orderBy: { createdAt: "desc" },
          take: ACTIVITY_LIMIT,
          include: { order: { select: { orderNo: true, productName: true } } },
        }),
      ]);

      return [
        ...payments.map((p) => ({
          id: p.id,
          type: "PAYMENT",
          title: `Payment successful - Order #${p.order.orderNo}`,
          amount: Number(p.amount),
          trackingId: null,
          orderId: p.order.id,
          sellOrderNo: null,
          at: p.updatedAt,
        })),
        ...updates.map((u) => ({
          id: u.id,
          type: "ORDER",
          title: `${ITEM_STATUS_TITLE[u.status] ?? u.status} - ${u.item.productName}`,
          amount: null,
          trackingId: ["SHIPPED", "OUT_FOR_DELIVERY"].includes(u.status)
            ? u.item.trackingId
            : null,
          orderId: u.item.orderId,
          sellOrderNo: null,
          at: u.createdAt,
        })),
        ...sellEvents.map((e) => ({
          id: e.id,
          type: "SELL",
          title: `${e.label} - ${e.order.productName}`,
          amount: null,
          trackingId: null,
          orderId: null,
          sellOrderNo: e.order.orderNo,
          at: e.createdAt,
        })),
      ]
        .sort((a, b) => b.at.getTime() - a.at.getTime())
        .slice(0, ACTIVITY_LIMIT)
        .map(({ at, ...a }) => ({ ...a, createdAt: at.toISOString() }));
    } catch (error) {
      return handleServiceError(error);
    }
  }
}

export default new UserProfileService();
