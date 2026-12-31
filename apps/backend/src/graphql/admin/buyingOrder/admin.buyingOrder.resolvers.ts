import AdminBuyingOrderService, {
  type AdminBuyingOrderFilter,
  type BuyingItemRefundInput,
  type BuyingItemStatusInput,
} from "../../../services/admin/admin.buyingOrder.service";
import { GraphQLContext } from "../../../types";

// access is checked in graphql/index.ts: protect(..., "BUYING_ORDERS")
export const resolvers = {
  Query: {
    adminBuyingOrders: (_: any, args: { filter?: AdminBuyingOrderFilter }) =>
      AdminBuyingOrderService.list(args.filter ?? {}),

    adminBuyingItemTimeline: (_: any, args: { itemId: string }) =>
      AdminBuyingOrderService.itemTimeline(args.itemId),

    adminBuyingOrderInvoiceDraft: (_: any, args: { orderId: string }) =>
      AdminBuyingOrderService.invoiceDraft(args.orderId),

    adminBuyingOrderCities: () => AdminBuyingOrderService.cities(),
  },

  Mutation: {
    adminUpdateBuyingItemStatus: (
      _: any,
      args: { input: BuyingItemStatusInput },
    ) => AdminBuyingOrderService.updateItemStatus(args.input),

    adminUpdateBuyingItemRefund: (
      _: any,
      args: { input: BuyingItemRefundInput },
      ctx: GraphQLContext,
    ) =>
      AdminBuyingOrderService.updateItemRefund(args.input, ctx.req.admin?.userId),

    adminUploadBuyingOrderInvoice: async (
      _: any,
      args: { orderId: string; file: any },
    ) => {
      const { createReadStream, filename, mimetype } = await args.file;
      const chunks: Buffer[] = [];
      for await (const chunk of createReadStream()) chunks.push(chunk);
      return AdminBuyingOrderService.uploadInvoice(args.orderId, {
        buffer: Buffer.concat(chunks),
        fileName: filename,
        mimetype,
      });
    },
  },
};
