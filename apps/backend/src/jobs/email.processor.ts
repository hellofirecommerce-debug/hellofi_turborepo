// Runs in its OWN THREAD (started by email.worker.ts): reads the order, builds
// the mail and sends it. If it throws, the queue tries again later.
import type { SandboxedJob } from "bullmq";
import prisma from "@repo/db";
import { ADMIN_EMAIL, sendMail } from "../services/email/email.client";
import {
  loadBuyingItem,
  loadBuyingOrder,
  loadSellingOrder,
  loadSellingStatus,
} from "../services/email/email.data";
import type { EmailJob } from "../services/email/email.queue";
import { fileUrl, type Mail } from "../services/email/layout";
import * as buying from "../services/email/templates/buyingOrder";
import * as selling from "../services/email/templates/sellingOrder";
import * as quote from "../services/email/templates/quote";
import { ensureSellingInvoice } from "../services/invoice/sellingInvoice.service";
import { otpCode } from "../services/email/templates/otp";

/** the customer's address and the mail; null = nothing to send */
async function build(
  job: EmailJob,
): Promise<{ email: string; mail: Mail } | null> {
  const forAdmin = job.to === "admin";

  switch (job.type) {
    case "buyingOrderPlaced": {
      const order = await loadBuyingOrder(job.orderId);
      if (!order) return null;
      const o = order.mail;
      // paid but already sold: staff contact the customer themselves
      if (!forAdmin && o.items.some((i) => i.refundNeeded)) return null;
      return {
        email: o.email,
        mail: forAdmin ? buying.orderPlacedAdmin(o) : buying.orderPlaced(o),
      };
    }
    case "buyingItemStatus": {
      const i = await loadBuyingItem(job.itemId, job.status);
      return i && { email: i.email, mail: buying.itemStatus(i) };
    }
    case "buyingItemCancelled": {
      const i = await loadBuyingItem(job.itemId, "CANCELLED");
      return (
        i && {
          email: i.email,
          mail: forAdmin
            ? buying.itemCancelledAdmin(i)
            : buying.itemCancelled(i),
        }
      );
    }
    case "buyingRefundUpdated": {
      const i = await loadBuyingItem(job.itemId);
      // changed again before this mail was sent → the newer job tells it
      if (!i || i.refundStatus !== job.status) return null;
      return { email: i.email, mail: buying.refundUpdated(i) };
    }
    case "buyingInvoice": {
      const order = await loadBuyingOrder(job.orderId);
      const invoiceUrl = fileUrl(order?.invoice);
      if (!order || !invoiceUrl) return null;
      return {
        email: order.mail.email,
        mail: buying.invoiceReady({ ...order.mail, invoiceUrl }),
      };
    }
    case "sellingOrderPlaced": {
      const o = await loadSellingOrder(job.orderId);
      return (
        o && {
          email: o.email,
          mail: forAdmin
            ? selling.sellOrderPlacedAdmin(o)
            : selling.sellOrderPlaced(o),
        }
      );
    }
    case "sellingOrderStatus": {
      const o = await loadSellingStatus(job.orderId, job.status);
      return o && { email: o.email, mail: selling.sellOrderStatus(o) };
    }
    case "sellingInvoice": {
      // the invoice is made even when the customer gave no email address
      const invoiceUrl = fileUrl(await ensureSellingInvoice(job.orderId));
      const o = invoiceUrl ? await loadSellingOrder(job.orderId) : null;
      if (!o || !invoiceUrl) return null;
      return {
        email: o.email,
        mail: selling.sellInvoiceReady({ ...o, invoiceUrl }),
      };
    }
    case "cancelRequest":
      return { email: "", mail: buying.cancelRequestAdmin(job.data) };
    case "quoteReceived":
      return {
        email: job.data.email,
        mail: forAdmin
          ? quote.quoteReceivedAdmin(job.data)
          : quote.quoteReceived(job.data),
      };
    case "quoteResponse": {
      const reply = await prisma.quoteReply.findUnique({
        where: { id: job.replyId },
        include: { quoteRequest: true },
      });
      if (!reply || reply.status !== "SENDING") return null;
      const { email, name, reqNo, productName } = reply.quoteRequest;
      return {
        email,
        mail: quote.quoteResponse({
          name,
          reqNo,
          productName,
          message: reply.message,
        }),
      };
    }
    case "otp":
      return { email: job.email, mail: otpCode(job.data) };
  }
}

export default async function processEmail(job: SandboxedJob<EmailJob>) {
  const result = await build(job.data);
  if (!result) return "nothing to send";
  const to = job.data.to === "admin" ? ADMIN_EMAIL : result.email.trim();
  if (!to) return "no email address";
  const sent = await sendMail(to, result.mail, job.data.type === "otp");
  // the mail is out: an error here must not start a second try
  if (job.data.type === "quoteResponse")
    await saveReplyResult(job.data.replyId, sent).catch((e) =>
      console.error("❌ [email] reply status not saved:", e.message),
    );
  return sent ? "sent" : "emails are off";
}

/** shown in admin → Quote Requests */
async function saveReplyResult(replyId: string, sent: boolean) {
  const { quoteRequestId } = await prisma.quoteReply.update({
    where: { id: replyId },
    data: { status: sent ? "SENT" : "NOT_SENT" },
  });
  if (sent)
    await prisma.quoteRequest.updateMany({
      where: { id: quoteRequestId, status: "PENDING" },
      data: { status: "RESPONSE_SENT" },
    });
}
