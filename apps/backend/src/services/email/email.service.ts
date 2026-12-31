// The mails the rest of the backend can send. Call these AFTER the change is
// saved. Each call only puts a job into Redis and returns at once.
import { queueEmail } from "./email.queue";
import type { EmailJob } from "./email.queue";

type DataOf<T extends EmailJob["type"]> =
  Extract<EmailJob, { type: T }> extends { data: infer D } ? D : never;

class EmailService {
  /** paid (or COD advance paid): customer + HelloFi team */
  buyingOrderPlaced(orderId: string) {
    queueEmail({ type: "buyingOrderPlaced", to: "customer", orderId }, orderId);
    queueEmail({ type: "buyingOrderPlaced", to: "admin", orderId }, orderId);
  }

  /** one item moved to a new status, or was cancelled */
  buyingItemStatus(itemId: string, status: string) {
    if (status === "CANCELLED") {
      queueEmail(
        { type: "buyingItemCancelled", to: "customer", itemId },
        itemId,
      );
      queueEmail({ type: "buyingItemCancelled", to: "admin", itemId }, itemId);
      return;
    }
    queueEmail(
      { type: "buyingItemStatus", to: "customer", itemId, status },
      `${itemId}-${status}`,
    );
  }

  buyingRefundUpdated(itemId: string, status: string) {
    queueEmail({ type: "buyingRefundUpdated", to: "customer", itemId, status });
  }

  buyingInvoice(orderId: string) {
    queueEmail({ type: "buyingInvoice", to: "customer", orderId });
  }

  /** pickup or store visit booked: customer + HelloFi team */
  sellingOrderPlaced(orderId: string) {
    queueEmail(
      { type: "sellingOrderPlaced", to: "customer", orderId },
      orderId,
    );
    queueEmail({ type: "sellingOrderPlaced", to: "admin", orderId }, orderId);
  }

  /** the order moved to its next step; `paid` also makes and mails the invoice */
  sellingOrderStatus(orderId: string, status: string, paid: boolean) {
    queueEmail(
      { type: "sellingOrderStatus", to: "customer", orderId, status },
      `${orderId}-${status}`,
    );
    if (paid)
      queueEmail({ type: "sellingInvoice", to: "customer", orderId }, orderId);
  }

  /** "sell other gadgets" form: customer + HelloFi team */
  quoteReceived(data: DataOf<"quoteReceived">) {
    queueEmail({ type: "quoteReceived", to: "customer", data }, data.reqNo);
    queueEmail({ type: "quoteReceived", to: "admin", data }, data.reqNo);
  }

  /** staff answered a quote request; false = could not be queued */
  quoteResponse(replyId: string) {
    return queueEmail(
      { type: "quoteResponse", to: "customer", replyId },
      replyId,
    );
  }

  // ── ready, but the new website has no page that uses them yet ──

  cancelRequest(data: DataOf<"cancelRequest">) {
    queueEmail({ type: "cancelRequest", to: "admin", data });
  }

  otp(email: string, data: DataOf<"otp">) {
    queueEmail({ type: "otp", to: "customer", email, data });
  }
}

export default new EmailService();
