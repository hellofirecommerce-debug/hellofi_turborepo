// The email queue in Redis. The website and admin only ADD a small job here
// (never wait for it); the worker thread builds and sends the mail.
import { Queue, type RedisOptions } from "bullmq";
import type { QuoteMail } from "./templates/quote";
import type { OtpMail } from "./templates/otp";
import type { cancelRequestAdmin, invoiceReady } from "./templates/buyingOrder";

export const EMAIL_QUEUE = "emails";

export type EmailJob =
  | { type: "buyingOrderPlaced"; to: "customer" | "admin"; orderId: string }
  | { type: "buyingItemStatus"; to: "customer"; itemId: string; status: string }
  | { type: "buyingItemCancelled"; to: "customer" | "admin"; itemId: string }
  | {
      type: "buyingRefundUpdated";
      to: "customer";
      itemId: string;
      status: string;
    }
  | { type: "buyingInvoice"; to: "customer"; orderId: string }
  | { type: "sellingOrderPlaced"; to: "customer" | "admin"; orderId: string }
  | {
      type: "sellingOrderStatus";
      to: "customer";
      orderId: string;
      status: string;
    }
  | { type: "sellingInvoice"; to: "customer"; orderId: string }
  | { type: "quoteResponse"; to: "customer"; replyId: string }
  // these have no saved record to read, so the job holds the text
  | {
      type: "cancelRequest";
      to: "admin";
      data: Parameters<typeof cancelRequestAdmin>[0];
    }
  | { type: "quoteReceived"; to: "customer" | "admin"; data: QuoteMail }
  | { type: "otp"; to: "customer"; email: string; data: OtpMail };

/** own connection: BullMQ must not share the cache connection */
export const queueConnection = (): RedisOptions => ({
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
  password: process.env.REDIS_PASSWORD || undefined,
});

let queue: Queue<EmailJob> | null = null;

function getQueue() {
  if (!queue) {
    queue = new Queue<EmailJob>(EMAIL_QUEUE, {
      // Redis down → fail at once instead of keeping the job in memory
      connection: { ...queueConnection(), enableOfflineQueue: false },
      defaultJobOptions: {
        attempts: 5, // retries after 30s, 1m, 2m, 4m
        backoff: { type: "exponential", delay: 30_000 },
        removeOnComplete: { age: 24 * 60 * 60, count: 1000 },
        removeOnFail: { age: 7 * 24 * 60 * 60 },
      },
    });
    queue.on("error", (e) =>
      console.error("❌ [email queue]", e.message || "Redis is not reachable"),
    );
  }
  return queue;
}

/** opens the connection at server start, so the first mail finds it ready */
export const startEmailQueue = () => void getQueue();

/**
 * Fire and forget: returns at once and never throws, so a mail problem can
 * never break an order. The same `id` is queued only once.
 * The answer (true = queued) is only needed when staff wait for the mail.
 */
export function queueEmail(job: EmailJob, id?: string): Promise<boolean> {
  return getQueue()
    .add(job.type, job, id ? { jobId: `${job.type}-${job.to}-${id}` } : {})
    .then(() => true)
    .catch((e) => {
      console.error(`❌ [email queue] ${job.type} not queued:`, e.message);
      return false;
    });
}
