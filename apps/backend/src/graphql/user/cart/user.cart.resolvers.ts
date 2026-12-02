import UserAuthService from "../../../services/user/user.auth.service";
import UserCartService from "../../../services/user/user.cart.service";

// every cart operation is for the logged-in customer only
const authUser = (ctx: any) => UserAuthService.requireUser(ctx.req);

export const resolvers = {
  Query: {
    getMyCart: async (_: unknown, __: unknown, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.getCart(user.userId);
    },
    getMyCartCount: async (_: unknown, __: unknown, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.getCartCount(user.userId);
    },
  },

  Mutation: {
    addToCart: async (_: unknown, { input }: any, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.addToCart(user.userId, input);
    },
    updateCartItem: async (_: unknown, { input }: any, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.updateCartItem(user.userId, input);
    },
    setAllCartItemsSelected: async (
      _: unknown,
      { selected }: { selected: boolean },
      ctx: any,
    ) => {
      const user = authUser(ctx);
      return UserCartService.setAllCartItemsSelected(user.userId, selected);
    },
    removeCartItem: async (_: unknown, { itemId }: { itemId: string }, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.removeCartItem(user.userId, itemId);
    },
    clearCart: async (_: unknown, __: unknown, ctx: any) => {
      const user = authUser(ctx);
      return UserCartService.clearCart(user.userId);
    },
  },
};
