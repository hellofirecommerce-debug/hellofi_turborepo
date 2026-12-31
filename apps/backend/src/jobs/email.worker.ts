// Takes jobs from the Redis email queue and gives them to email.processor.js
// in a separate thread, so mails never slow down the website or the admin.
import path from "path";
import { pathToFileURL } from "url";
import { Worker } from "bullmq";
import prisma from "@repo/db";
import { canSendEmail } from "../services/email/email.config";
import {
  EMAIL_QUEUE,
  queueConnection,
  startEmailQueue,
  type EmailJob,
} from "../services/email/email.queue";

export function startEmailWorker() {
  startEmailQueue();

  const worker = new Worker<EmailJob>(
    EMAIL_QUEUE,
    pathToFileURL(path.join(__dirname, "email.processor.js")),
    {
      connection: { ...queueConnection(), maxRetriesPerRequest: null },
      useWorkerThreads: true,
      concurrency: 2,
      limiter: { max: 10, duration: 1000 }, // stay below the SES sending limit
    },
  );
  worker.on("failed", (job, e) => {
    console.error(
      `❌ [email] ${job?.name} try ${job?.attemptsMade}/${job?.opts.attempts} failed:`,
      e.message,
    );
    // no more tries: staff see "Failed" and can send the reply again
    if (
      job?.data.type === "quoteResponse" &&
      job.attemptsMade >= (job.opts.attempts ?? 1)
    )
      prisma.quoteReply
        .updateMany({
          where: { id: job.data.replyId, status: "SENDING" },
          data: { status: "FAILED" },
        })
        .catch((err) => console.error("❌ [email]", err.message));
  });
  worker.on("error", (e) =>
    console.error("❌ [email worker]", e.message || "Redis is not reachable"),
  );

  // pm2 restart: finish the mail being sent, then stop
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => {
      worker.close().finally(() => process.exit(0));
    });
  }
  console.log(
    `📧 [email] worker started, sending is ${canSendEmail() ? "ON" : "OFF (needs NODE_ENV=production and EMAIL_ENABLED=true)"}`,
  );
}
