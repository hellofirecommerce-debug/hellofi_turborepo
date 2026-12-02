import UserAuthService from "../../../services/user/user.auth.service";
import UserBuyingOrderService from "../../../services/user/user.buyingOrder.service";

// every buying-order operation is for the logged-in customer only
const authUser = (ctx: any) => UserAuthService.requireUser(ctx.req);

export const resolvers = {
  Query: {
    getCodQuote: async (_: unknown, __: unknown, ctx: any) =>
      UserBuyingOrderService.getCodQuote(authUser(ctx).userId),
    getBuyingOrderSummary: async (_: unknown, { orderId }: { orderId: string }, ctx: any) =>
      UserBuyingOrderService.getOrderSummary(authUser(ctx).userId, orderId),
  },

  Mutation: {
    createBuyingOrder: async (_: unknown, { input }: any, ctx: any) =>
      UserBuyingOrderService.createOrder(authUser(ctx).userId, input),
    verifyBuyingPayment: async (_: unknown, { input }: any, ctx: any) =>
      UserBuyingOrderService.verifyPayment(authUser(ctx).userId, input),
    cancelBuyingPayment: async (_: unknown, { paymentId }: { paymentId: string }, ctx: any) =>
      UserBuyingOrderService.cancelPayment(authUser(ctx).userId, paymentId),
  },
};
