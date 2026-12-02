// Every 3 minutes: settle buying payments that are still PENDING
// (missed webhooks, closed tabs, abandoned Snapmint journeys) and free their stock.
// Plain setInterval — no extra package. A run never overlaps the previous one.
import UserBuyingOrderService from "../services/user/user.buyingOrder.service";

const EVERY_MS = 3 * 60_000;
let running = false;

async function runOnce() {
  if (running) return; // previous run still busy
  running = true;
  try {
    const r = await UserBuyingOrderService.reconcilePendingPayments();
    if (r.checked > 0) {
      console.log(
        `🔄 [cron] buying payments: checked ${r.checked}, paid ${r.paid}, expired ${r.expired}`,
        new Date().toISOString(),
      );
    }
  } catch (err) {
    console.error("❌ [cron] buying payment reconcile failed:", err);
  } finally {
    running = false;
  }
}

export function startBuyingOrderCron() {
  // set DISABLE_CRON=true on extra server instances so only one runs it
  if (process.env.DISABLE_CRON === "true") return;
  setTimeout(runOnce, 30_000).unref(); // first run shortly after boot
  setInterval(runOnce, EVERY_MS).unref();
  console.log("⏰ [cron] buying payment reconcile scheduled every 3 minutes");
}
