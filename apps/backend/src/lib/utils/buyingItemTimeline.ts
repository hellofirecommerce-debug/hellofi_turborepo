// Which status an ordered item may go to. The steps come from the "timelines"
// table; an item only ever moves to the NEXT step, or is cancelled when a
// "… cancelled" timeline allows it from the current step.
import { BuyingOrderItemStatus, Prisma, PrismaClient } from "@prisma/client";
import { throwInputError } from "./error";

type Db = PrismaClient | Prisma.TransactionClient;

/** timeline used when the item has none saved */
const DEFAULT_TIMELINE: Record<string, string> = {
  FULL: "full order",
  COD: "cod",
  CONVENIENCE: "convenience",
  ADVANCE: "booked",
};

const CANCEL_TIMELINES: Record<string, string[]> = {
  "full order": ["full order cancelled"],
  cod: ["cod cancelled"],
  convenience: ["order doorstep and cancelled", "convenience cancelled"],
  booked: ["order booked and cancelled"],
};

const FINAL: BuyingOrderItemStatus[] = ["DELIVERED", "CANCELLED", "FAILED"];
const NOT_PAID = ["UNPAID", "FAILED"];

// timeline steps say "outfordelivery", the item status is OUT_FOR_DELIVERY
const plain = (s: string) => s.replace(/[_\s]/g, "").toLowerCase();
const STATUS_OF = new Map(
  Object.values(BuyingOrderItemStatus).map((s) => [plain(s), s]),
);

interface Item {
  status: BuyingOrderItemStatus;
  orderTimelineName: string | null;
}
interface Order {
  orderType: string | null;
  paymentStatus: string;
}

/** null = the status can be changed */
export function blockedReason(item: Item, order: Order): string | null {
  if (order.paymentStatus === "UNPAID")
    return "Waiting for the customer's payment";
  if (NOT_PAID.includes(order.paymentStatus))
    return "The payment failed, so this order was not placed";
  if (item.status === "DELIVERED") return "This item is already delivered";
  if (FINAL.includes(item.status)) return "This item is closed";
  return null;
}

export async function getItemTimeline(db: Db, item: Item, order: Order) {
  const name =
    item.orderTimelineName ?? DEFAULT_TIMELINE[order.orderType ?? ""] ?? null;
  const timelines = name
    ? await db.timeline.findMany({
        where: { name: { in: [name, ...(CANCEL_TIMELINES[name] ?? [])] } },
        include: { steps: { orderBy: { position: "asc" } } },
      })
    : [];
  const current = plain(item.status);
  const steps = timelines.find((t) => t.name === name)?.steps ?? [];
  const at = steps.findIndex((s) => plain(s.status) === current);
  const blocked = blockedReason(item, order);

  // cancelling is allowed when "cancelled" comes right after the current step
  const cancelTimeline = timelines.find(
    (t) =>
      t.name !== name &&
      t.steps.some(
        (s, i) =>
          plain(s.status) === "cancelled" &&
          i > 0 &&
          plain(t.steps[i - 1]!.status) === current,
      ),
  );

  return {
    name,
    blocked,
    cancelTimelineName: blocked ? null : (cancelTimeline?.name ?? null),
    next: blocked || at === -1 ? null : (steps[at + 1] ?? null),
    steps: steps.map((s, i) => ({
      status: STATUS_OF.get(plain(s.status)) ?? s.status,
      label: s.label,
      position: s.position,
      state:
        at !== -1 && i < at
          ? "DONE"
          : i === at
            ? "CURRENT"
            : at !== -1 && i === at + 1 && !blocked
              ? "NEXT"
              : "LOCKED",
    })),
  };
}

/** throws unless `target` is the next step or an allowed cancellation */
export function checkMove(
  timeline: Awaited<ReturnType<typeof getItemTimeline>>,
  target: string,
) {
  if (timeline.blocked) return throwInputError(timeline.blocked);
  if (!timeline.steps.length)
    return throwInputError(
      `Timeline "${timeline.name ?? "-"}" is not set up, so the status cannot be changed`,
    );

  const status = STATUS_OF.get(plain(target));
  if (status === "CANCELLED") {
    if (!timeline.cancelTimelineName)
      return throwInputError("This item can no longer be cancelled");
    return { status, label: "Order Cancelled" };
  }
  const step = timeline.steps.find((s) => s.status === status);
  if (!status || !step)
    return throwInputError("This status is not part of the item's timeline");
  if (step.state === "CURRENT")
    return throwInputError("The item is already at this status");
  if (step.state === "DONE")
    return throwInputError("You cannot go back to an earlier status");
  if (step.state !== "NEXT")
    return throwInputError(
      `You cannot jump to "${step.label}". The next status is "${timeline.next?.label ?? "-"}"`,
    );
  return { status, label: step.label };
}
