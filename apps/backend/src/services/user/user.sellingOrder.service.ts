import prisma from "@repo/db";
import { Prisma } from "@prisma/client";
import { myOrdersInputSchema, MyOrdersInput } from "@repo/validations";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import UserPricingService, { SelectedAnswer } from "./user.pricing.service";

// Columns we try, in order, to find the display text of a condition / option.
// If your Studio columns use a different name, add it here.
const LABEL_KEYS = ["label", "name", "title", "question", "text", "value"];

function labelOf(row: unknown): string | null {
  const r = row as Record<string, unknown>;
  for (const key of LABEL_KEYS) {
    const v = r[key];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

// "My Sell Requests" tabs. Staff mark an order finished with isFullFilled, and
// cancelled orders follow a timeline named "… cancelled".
const IS_CANCELLED: Prisma.SellingOrderWhereInput = {
  OR: [
    { orderStatus: "CANCELLED" },
    { orderTimelineName: { endsWith: "cancelled", mode: "insensitive" } },
  ],
};
const ON_NORMAL_TIMELINE: Prisma.SellingOrderWhereInput = {
  OR: [
    { orderTimelineName: null },
    {
      NOT: {
        orderTimelineName: { endsWith: "cancelled", mode: "insensitive" },
      },
    },
  ],
};
const IS_FINISHED: Prisma.SellingOrderWhereInput = {
  OR: [{ orderStatus: "COMPLETED" }, { isFullFilled: true }],
};
// only sell requests with a pickup / store visit booked; the rest are people who
// just checked the price
const IS_BOOKED: Prisma.SellingOrderWhereInput = {
  OR: [{ orderStatus: { not: "AWAITING_ADDRESS" } }, { isFullFilled: true }],
};
const TAB_WHERE: Record<string, Prisma.SellingOrderWhereInput> = {
  ALL: {},
  ACTIVE: {
    AND: [
      { orderStatus: { notIn: ["CANCELLED", "COMPLETED"] } },
      { isFullFilled: false },
      ON_NORMAL_TIMELINE,
    ],
  },
  COMPLETED: {
    AND: [
      IS_FINISHED,
      { orderStatus: { not: "CANCELLED" } },
      ON_NORMAL_TIMELINE,
    ],
  },
  CANCELLED: IS_CANCELLED,
};

// older orders without RAM were saved as "/ 256GB"
const cleanVariant = (name: string | null) =>
  name?.replace(/^\s*\/\s*/, "") || null;

type StoredAnswer = {
  stepId?: string;
  conditionId?: string;
  optionId?: string;
};

class UserSellingOrderService {
  private generateOrderNo(): string {
    return `HF${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }

  async createSellingOrder(input: {
    userId: string;
    productId: string;
    variantId?: string | null;
    answers: SelectedAnswer[];
  }) {
    const { userId, productId, variantId, answers } = input;

    // 1. Calculate price securely on backend
    const quote = await UserPricingService.evaluateQuote({
      productId,
      variantId,
      answers,
    });

    // 2. Get product snapshot details
    const product = await prisma.sellingProduct.findUniqueOrThrow({
      where: { id: productId },
      include: { brand: true, category: true },
    });

    let variantName: string | null = null;
    if (variantId) {
      const v = await prisma.sellingVariant.findUnique({
        where: { id: variantId },
      });
      if (v) variantName = [v.ram, v.storage].filter(Boolean).join(" / ");
    }

    // 3. Save to Database
    const order = await prisma.sellingOrder.create({
      data: {
        orderNo: this.generateOrderNo(),
        userId: userId,
        sellingProductId: productId,
        variantId: variantId ?? null,
        categoryId: product.categoryId,
        brandId: product.brandId,

        productName: product.productName,
        productImage: product.image,
        brandName: product.brand.name,
        categoryName: product.category.name,
        variantName,

        basePrice: quote.basePrice,
        quotedPriceBySystem: quote.finalQuote,
        pickupCharges: 0,
        processingFee: 0,
        totalAmount: quote.finalQuote,

        selectedAnswers: answers as any,
        orderStatus: "AWAITING_ADDRESS",
        currentStep: 1,
      },
    });

    return {
      orderId: order.id,
      orderNo: order.orderNo,
      orderLink: `/sell/quote/details?orderId=${order.orderNo}`,
      quote,
      status: order.orderStatus,
    };
  }

  // ── "My Sell Requests" page: tab + search + paging ──
  async listMyOrders(userId: string, raw: MyOrdersInput) {
    const { filter, search, page, limit } = validateOrThrow(
      myOrdersInputSchema,
      raw,
    );
    const text = search.replace(/^#/, "");
    const where: Prisma.SellingOrderWhereInput = {
      AND: [
        { userId },
        IS_BOOKED,
        TAB_WHERE[filter]!,
        text
          ? {
              OR: [
                { orderNo: { contains: text, mode: "insensitive" } },
                { productName: { contains: text, mode: "insensitive" } },
              ],
            }
          : {},
      ],
    };

    const [total, orders] = await Promise.all([
      prisma.sellingOrder.count({ where }),
      prisma.sellingOrder.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          timeline: { include: { steps: { orderBy: { position: "asc" } } } },
          timelineEvents: { orderBy: { createdAt: "asc" } },
        },
      }),
    ]);

    return {
      total,
      page,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      orders: orders.map((o) => {
        const events = o.timelineEvents;
        const last = events[events.length - 1];
        const template = o.timeline?.steps ?? [];
        const current = last
          ? template.findIndex((s) => s.status === last.status)
          : -1;

        const cancelled =
          o.orderStatus === "CANCELLED" ||
          !!o.orderTimelineName?.toLowerCase().endsWith("cancelled");
        const finished = o.orderStatus === "COMPLETED" || o.isFullFilled;
        const status = cancelled
          ? "CANCELLED"
          : finished
            ? "COMPLETED"
            : "ACTIVE";

        return {
          id: o.id,
          orderNo: o.orderNo,
          createdAt: o.createdAt.toISOString(),
          productName: o.productName,
          productImage: o.productImage,
          variantName: cleanVariant(o.variantName),
          totalAmount: o.totalAmount,
          status,
          statusLabel: cancelled
            ? "Cancelled"
            : (last?.label ?? (finished ? "Completed" : "Confirmed")),
          steps: template.map((s, i) => ({
            key: s.status,
            label: s.label,
            done: finished || i <= current,
            current: finished ? i === template.length - 1 : i === current,
            date:
              events
                .find((e) => e.status === s.status)
                ?.createdAt.toISOString() ?? null,
          })),
          isDropToOffice: o.isDropToOffice,
          scheduleDate: o.isDropToOffice
            ? o.dropToOfficeISODate
            : o.pickupISODate,
          scheduleSlot: o.isDropToOffice
            ? o.dropToOfficeSlotTimings
            : o.pickupSlot,
          // same rule as reschedulePickup: nothing has happened yet
          canReschedule:
            status === "ACTIVE" &&
            o.orderStatus === "AWAITING_PICKUP" &&
            current === 0,
          invoiceLink: o.invoiceLink,
        };
      }),
    };
  }

  async getOrderByNo(orderNo: string, userId: string) {
    const order = await prisma.sellingOrder.findFirst({
      where: {
        orderNo,
        userId,
      },
      include: {
        sellingProduct: true,
        variant: true,
        brand: true,
        category: true,
      },
    });

    if (!order) return null;

    return {
      ...order,
      variantName: cleanVariant(order.variantName),
      answers: await this.buildAnswers(order.selectedAnswers),
      createdAt: order.createdAt.toISOString(),
    };
  }

  // [{stepId, conditionId, optionId}] → [{conditionId, question, answer}]
  private async buildAnswers(raw: unknown) {
    const stored: StoredAnswer[] = Array.isArray(raw)
      ? (raw as StoredAnswer[])
      : [];
    if (stored.length === 0) return [];

    const conditionIds = [
      ...new Set(
        stored.map((a) => a.conditionId).filter((x): x is string => !!x),
      ),
    ];
    const optionIds = [
      ...new Set(stored.map((a) => a.optionId).filter((x): x is string => !!x)),
    ];

    const [conditions, options] = await Promise.all([
      prisma.sellingCondition.findMany({
        where: { id: { in: conditionIds } },
      }),
      prisma.sellingOption.findMany({
        where: { id: { in: optionIds } },
      }),
    ]);

    const conditionLabel = new Map(
      conditions.map((c) => [c.id, labelOf(c)] as const),
    );
    const optionLabel = new Map(
      options.map((o) => [o.id, labelOf(o)] as const),
    );

    // one row per condition; multi-select answers are joined with ", "
    const grouped = new Map<string, string[]>();
    for (const a of stored) {
      if (!a.conditionId) continue;
      const list = grouped.get(a.conditionId) ?? [];
      const label = a.optionId ? optionLabel.get(a.optionId) : null;
      if (label && !list.includes(label)) list.push(label);
      grouped.set(a.conditionId, list);
    }

    return [...grouped.entries()].map(([conditionId, labels]) => ({
      conditionId,
      question: conditionLabel.get(conditionId) ?? "Condition",
      answer: labels.length > 0 ? labels.join(", ") : "—",
    }));
  }
}

export default new UserSellingOrderService();
