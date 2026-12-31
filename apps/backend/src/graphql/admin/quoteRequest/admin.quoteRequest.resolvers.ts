import type { QuoteRequestStatus } from "@prisma/client";
import AdminQuoteRequestService, {
  type AdminQuoteRequestFilter,
} from "../../../services/admin/admin.quoteRequest.service";
import { GraphQLContext } from "../../../types";

// access is checked in graphql/index.ts: protect(..., "QUOTE_REQUESTS")
export const resolvers = {
  Query: {
    adminQuoteRequests: (_: any, args: { filter?: AdminQuoteRequestFilter }) =>
      AdminQuoteRequestService.list(args.filter ?? {}),
  },

  Mutation: {
    adminUpdateQuoteRequestStatus: (
      _: any,
      args: { id: string; status: QuoteRequestStatus },
    ) => AdminQuoteRequestService.updateStatus(args.id, args.status),

    adminSendQuoteReply: (
      _: any,
      args: { id: string; message: string },
      ctx: GraphQLContext,
    ) =>
      AdminQuoteRequestService.reply(
        args.id,
        args.message,
        ctx.req.admin?.userId,
      ),
  },
};
