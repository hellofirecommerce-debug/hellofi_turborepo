import { randomInt } from "crypto";
import prisma from "@repo/db";
import {
  createQuoteRequestSchema,
  type CreateQuoteRequestInput,
} from "@repo/validations";
import { handleServiceError, throwInputError } from "../../lib/utils/error";
import { validateOrThrow } from "../../lib/utils/validateOrThrow";
import EmailService from "../email/email.service";

/** the form needs no login and sends mails, so one person can't flood it */
const MAX_PER_DAY = 5;

class UserQuoteRequestService {
  async create(raw: unknown): Promise<string> {
    try {
      const input: CreateQuoteRequestInput = validateOrThrow(
        createQuoteRequestSchema as any,
        raw,
      );

      const today = await prisma.quoteRequest.count({
        where: {
          OR: [{ phone: input.phone }, { email: input.email }],
          createdAt: { gt: new Date(Date.now() - 24 * 60 * 60_000) },
        },
      });
      if (today >= MAX_PER_DAY)
        return throwInputError(
          "You have already sent several requests today. Our team will contact you soon",
        );

      const request = await prisma.quoteRequest.create({
        data: { ...input, reqNo: `QR${randomInt(100_000_000, 1_000_000_000)}` },
      });
      EmailService.quoteReceived(request);
      return request.reqNo;
    } catch (error) {
      return handleServiceError(error);
    }
  }
}

export default new UserQuoteRequestService();
