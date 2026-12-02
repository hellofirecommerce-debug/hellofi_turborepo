// Snapmint EMI routes
//   POST /snapmint-webhook                → payment result (checksum verified)
//   GET|POST /api/snapmint/success/:id    → customer returns from Snapmint
//   GET|POST /api/snapmint/failure/:id    → customer returns from Snapmint
// Snapmint dashboard → webhook URL https://<api-host>/snapmint-webhook
import { Router, Request, Response } from "express";
import prisma from "@repo/db";
import { isValidSnapmintChecksum } from "../lib/payment/snapmint.client";
import UserBuyingOrderService from "../services/user/user.buyingOrder.service";

// ── webhook ──
export const snapmintWebhook = Router();

snapmintWebhook.post("/", async (req: Request, res: Response) => {
  // always 200 — Snapmint retries otherwise, and every outcome here is final
  try {
    const body = req.body ?? {};
    const orderNo: string | undefined = body.order_id;
    if (!orderNo) return res.status(200).json({ message: "No order_id provided" });

    if (!isValidSnapmintChecksum(body)) {
      console.warn("Snapmint webhook: invalid checksum for", orderNo);
      return res.status(200).json({ message: "Invalid checksum" });
    }

    const payment = await prisma.buyingPayment.findFirst({
      where: { paymentMethod: "SNAPMINT", order: { orderNo } },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    });
    if (!payment) return res.status(200).json({ message: "Payment not found" });

    await prisma.buyingPayment.update({
      where: { id: payment.id },
      data: { webhookVerified: true },
    });

    const snapmintId = body.snapmint_id ? String(body.snapmint_id) : undefined;
    switch (String(body.status ?? "").toLowerCase()) {
      case "success":
      case "approved":
        await UserBuyingOrderService.markPaymentSuccess(payment.id, {
          snapmintId,
          channel: "Snapmint EMI",
        });
        break;
      case "failed":
      case "rejected":
      case "cancelled":
        await UserBuyingOrderService.markPaymentFailed(payment.id, {
          snapmintId,
          message: "Payment not confirmed via Snapmint EMI",
        });
        break;
      default:
        // "pending" or unknown → wait for the next update
        break;
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Snapmint webhook error:", error);
    return res.status(200).json({ success: false });
  }
});

// ── customer comes back from Snapmint → send them to the order summary.
//    These URLs are not trusted for the result; the webhook decides it. ──
export const snapmintRedirects = Router();

const toOrderSummary = (req: Request, res: Response) => {
  const site = (process.env.FRONTEND_URL ?? "").replace(/\/$/, "");
  const orderId = encodeURIComponent(String(req.params.orderId ?? ""));
  return res.redirect(302, `${site}/order-summary/${orderId}`);
};

snapmintRedirects.all("/success/:orderId", toOrderSummary);
snapmintRedirects.all("/failure/:orderId", toOrderSummary);
