// Admin: "sell other gadgets" requests (Requests → Quote Requests).
import type { Prisma, QuoteRequestStatus } from "@prisma/client";
import prisma from "@repo/db";
import { QUOTE_REPLY_MAX, QUOTE_REPLY_MIN } from "@repo/validations";
import {
  resolveRange,
  type OrderDateFilter,
} from "../../lib/utils/orderDateRange";
import {
  handleServiceError,
  throwInputError,
  throwNotFoundError,
} from "../../lib/utils/error";
import { canSendEmail } from "../email/email.config";
import EmailService from "../email/email.service";
import { cleanHtml, toText } from "../email/html";

export interface AdminQuoteRequestFilter extends OrderDateFilter {
  page?: number | null;
  limit?: number | null;
  reqNo?: string | null;
  product?: string | null;
  customer?: string | null;
  status?: QuoteRequestStatus | null;
}

const has = (text: string) => ({
  contains: text,
  mode: "insensitive" as const,
});

function buildWhere(f: AdminQuoteRequestFilter): Prisma.QuoteRequestWhereInput {
  const and: Prisma.QuoteRequestWhereInput[] = [];

  const range = resolveRange(f);
  if (range) and.push({ createdAt: range });
  if (f.status) and.push({ status: f.status });

  const reqNo = f.reqNo?.trim();
  if (reqNo) and.push({ reqNo: has(reqNo) });

  const product = f.product?.trim();
  if (product)
    and.push({
      OR: [
        { productName: has(product) },
        { productType: has(product) },
        { brand: has(product) },
      ],
    });

  const customer = f.customer?.trim();
  if (customer)
    and.push({
      OR: [
        { name: has(customer) },
        { email: has(customer) },
        // "+91 98765 43210" finds 9876543210
        ...(/^[\d+\s-]+$/.test(customer)
          ? [{ phone: { contains: customer.replace(/\D/g, "").slice(-10) } }]
          : []),
      ],
    });

  return { AND: and };
}

class AdminQuoteRequestService {
  async list(f: AdminQuoteRequestFilter) {
    try {
      const page = Math.max(1, f.page ?? 1);
      const limit = Math.min(100, Math.max(1, f.limit ?? 10));
      const where = buildWhere(f);

      const [rows, total] = await Promise.all([
        prisma.quoteRequest.findMany({
          where,
          include: { replies: { orderBy: { createdAt: "desc" } } },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.quoteRequest.count({ where }),
      ]);

      const names = await this.staffNames(
        rows.flatMap((r) => r.replies.map((x) => x.sentById)),
      );
      return {
        total,
        requests: rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          replies: r.replies.map((x) => ({
            ...x,
            sentBy: x.sentById ? names.get(x.sentById) : null,
            createdAt: x.createdAt.toISOString(),
          })),
        })),
      };
    } catch (error) {
      return handleServiceError(error);
    }
  }

  async updateStatus(id: string, status: QuoteRequestStatus) {
    try {
      const { count } = await prisma.quoteRequest.updateMany({
        where: { id },
        data: { status },
      });
      if (!count) return throwNotFoundError("Quote request not found");
      return true;
    } catch (error) {
      return handleServiceError(error);
    }
  }

  /** saves the reply; the mail queue sends it and then updates its status */
  async reply(id: string, rawMessage: string, adminId?: string) {
    try {
      const message = cleanHtml(rawMessage);
      const length = toText(message).length;
      if (length < QUOTE_REPLY_MIN)
        return throwInputError(
          `Message must be at least ${QUOTE_REPLY_MIN} characters`,
        );
      if (length > QUOTE_REPLY_MAX)
        return throwInputError(
          `Message must be less than ${QUOTE_REPLY_MAX} characters`,
        );

      const request = await prisma.quoteRequest.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!request) return throwNotFoundError("Quote request not found");

      const reply = await prisma.quoteReply.create({
        data: { quoteRequestId: id, message, sentById: adminId },
      });
      if (!(await EmailService.quoteResponse(reply.id))) {
        await prisma.quoteReply.update({
          where: { id: reply.id },
          data: { status: "FAILED" },
        });
        return throwInputError(
          "The email could not be sent. Please try again in a few minutes",
        );
      }
      return canSendEmail();
    } catch (error) {
      return handleServiceError(error);
    }
  }

  private async staffNames(ids: (string | null)[]) {
    const unique = [...new Set(ids.filter((x): x is string => !!x))];
    if (!unique.length) return new Map<string, string>();
    const users = await prisma.user.findMany({
      where: { id: { in: unique } },
      select: { id: true, fName: true, lName: true, username: true },
    });
    return new Map(
      users.map((u) => [
        u.id,
        [u.fName, u.lName].filter(Boolean).join(" ") || u.username || "Staff",
      ]),
    );
  }
}

export default new AdminQuoteRequestService();
