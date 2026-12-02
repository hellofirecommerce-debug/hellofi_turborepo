// POST /razorpay-webhook — Razorpay calls this for every payment event.
// Mounted with express.raw() BEFORE express.json(): the signature is an HMAC
// of the exact raw body, so the body must not be re-serialised.
// Razorpay dashboard → Webhooks → URL https://<api-host>/razorpay-webhook,
// events: payment.captured, payment.failed, secret = RAZORPAY_WEBHOOK_SECRET.
import { Router, Request, Response } from "express";
import prisma from "@repo/db";
import { isValidWebhookSignature } from "../lib/payment/razorpay.client";
import UserBuyingOrderService from "../services/user/user.buyingOrder.service";

const router = Router();

router.post("/", async (req: Request, res: Response) => {
  const raw = req.body as Buffer;
  const signature = req.header("x-razorpay-signature") ?? "";

  if (!Buffer.isBuffer(raw) || !isValidWebhookSignature(raw, signature)) {
    return res.status(400).json({ message: "Invalid signature" });
  }

  try {
    const body = JSON.parse(raw.toString("utf8"));
    const entity = body?.payload?.payment?.entity;
    if (!entity?.order_id) return res.json({ status: "ignored" });

    const payment = await prisma.buyingPayment.findUnique({
      where: { razorpayOrderId: entity.order_id },
      select: { id: true },
    });
    // not a buying order (some other Razorpay flow) — acknowledge and stop
    if (!payment) return res.json({ status: "ignored" });

    await prisma.buyingPayment.update({
      where: { id: payment.id },
      data: { webhookVerified: true },
    });

    switch (body.event) {
      case "payment.captured":
        await UserBuyingOrderService.markPaymentSuccess(payment.id, {
          razorpayPaymentId: entity.id,
          channel: entity.method,
        });
        break;
      case "payment.failed":
        await UserBuyingOrderService.markPaymentFailed(payment.id, {
          razorpayPaymentId: entity.id,
          message: "Payment not successful. Please contact your bank for any money deducted",
        });
        break;
    }
    return res.json({ status: "ok" });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    // 500 → Razorpay retries later; settling is idempotent so retries are safe
    return res.status(500).json({ message: "Webhook processing failed" });
  }
});

export default router;
