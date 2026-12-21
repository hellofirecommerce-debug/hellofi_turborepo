// What a customer sees about a buying order: one status + the 4 tracking steps.
// An order can hold several items; it only reaches a step when ALL its
// (not cancelled) items have reached it.
import { BuyingOrderItemStatus, Prisma } from "@prisma/client";

const CLOSED: BuyingOrderItemStatus[] = ["CANCELLED", "FAILED"];
const FINISHED: BuyingOrderItemStatus[] = ["DELIVERED", ...CLOSED];

/** a checkout that was never paid is not an order for the customer */
export const PLACED_ORDER: Prisma.BuyingOrderWhereInput = {
  paymentStatus: { notIn: ["UNPAID", "FAILED"] },
};

const NOT_CANCELLED: Prisma.BuyingOrderWhereInput = {
  paymentStatus: { not: "CANCELLED" },
};

/** where-clause per tab; every placed order is in exactly one of the three */
export const ORDER_TAB_WHERE: Record<string, Prisma.BuyingOrderWhereInput> = {
  ALL: {},
  ACTIVE: {
    AND: [NOT_CANCELLED, { items: { some: { status: { notIn: FINISHED } } } }],
  },
  COMPLETED: {
    AND: [
      NOT_CANCELLED,
      { items: { every: { status: { in: FINISHED } } } },
      { items: { some: { status: "DELIVERED" } } },
    ],
  },
  CANCELLED: {
    OR: [
      { paymentStatus: "CANCELLED" },
      { items: { every: { status: { in: CLOSED } } } },
    ],
  },
};

const STEPS = [
  { key: "PLACED", label: "Order Placed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

/** item status → index in STEPS (everything before shipping is step 0) */
const stepOf = (status: BuyingOrderItemStatus) => {
  switch (status) {
    case "SHIPPED":
      return 1;
    case "OUT_FOR_DELIVERY":
    case "DOORSTEP":
      return 2;
    case "DELIVERED":
      return 3;
    default:
      return 0;
  }
};

interface TrackedOrder {
  paymentStatus: string;
  createdAt: Date;
  items: {
    status: BuyingOrderItemStatus;
    deliveredAt: Date | null;
    statusHistory: { status: BuyingOrderItemStatus; createdAt: Date }[];
  }[];
}

export function trackOrder(order: TrackedOrder) {
  if (order.paymentStatus === "UNPAID")
    return { status: "PAYMENT_PENDING", steps: [] };
  if (order.paymentStatus === "FAILED")
    return { status: "PAYMENT_FAILED", steps: [] };

  const items = order.items.filter((i) => !CLOSED.includes(i.status));
  if (order.paymentStatus === "CANCELLED" || items.length === 0)
    return { status: "CANCELLED", steps: [] };

  const current = Math.min(...items.map((i) => stepOf(i.status)));

  // an item reaches a step at its first history entry of that step or later;
  // the order reaches it with its slowest item
  const reachedAt = (step: number): Date | null => {
    if (step === 0) return order.createdAt;
    const dates = items.map((i) => {
      const entry = i.statusHistory.find((h) => stepOf(h.status) >= step);
      return entry?.createdAt ?? (step === 3 ? i.deliveredAt : null);
    });
    if (dates.some((d) => !d)) return null;
    return new Date(Math.max(...dates.map((d) => d!.getTime())));
  };

  return {
    status: current === 0 ? "PROCESSING" : STEPS[current]!.key,
    steps: STEPS.map((s, i) => ({
      key: s.key as string,
      label: s.label as string,
      done: i <= current,
      current: i === current,
      date: i <= current ? (reachedAt(i)?.toISOString() ?? null) : null,
    })),
  };
}
