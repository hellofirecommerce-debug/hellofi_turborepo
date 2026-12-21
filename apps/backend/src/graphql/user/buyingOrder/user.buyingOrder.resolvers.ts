import UserAuthService from "../../../services/user/user.auth.service";
import UserBuyingOrderService from "../../../services/user/user.buyingOrder.service";

// every buying-order operation is for the logged-in customer only
const authUser = (ctx: any) => UserAuthService.requireUser(ctx.req);

// customer IP (Snapmint asks for it) — first hop of x-forwarded-for behind a proxy
const clientIp = (ctx: any): string => {
  const fwd = ctx.req?.headers?.["x-forwarded-for"];
  const first = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(",")[0]?.trim();
  return first || ctx.req?.ip || ctx.req?.socket?.remoteAddress || "0.0.0.0";
};

export const resolvers = {
  Query: {
    getCheckoutPaymentOptions: async (_: unknown, __: unknown, ctx: any) =>
      UserBuyingOrderService.getPaymentOptions(authUser(ctx).userId),
    getMyBuyingOrders: async (_: unknown, { input }: any, ctx: any) =>
      UserBuyingOrderService.listMyOrders(authUser(ctx).userId, input ?? {}),
    getBuyingOrderSummary: async (_: unknown, { orderId }: { orderId: string }, ctx: any) =>
      UserBuyingOrderService.getOrderSummary(authUser(ctx).userId, orderId),
  },

  Mutation: {
    createBuyingOrder: async (_: unknown, { input }: any, ctx: any) =>
      UserBuyingOrderService.createOrder(authUser(ctx).userId, input, clientIp(ctx)),
    verifyBuyingPayment: async (_: unknown, { input }: any, ctx: any) =>
      UserBuyingOrderService.verifyPayment(authUser(ctx).userId, input),
    cancelBuyingPayment: async (_: unknown, { paymentId }: { paymentId: string }, ctx: any) =>
      UserBuyingOrderService.cancelPayment(authUser(ctx).userId, paymentId),
  },
};
