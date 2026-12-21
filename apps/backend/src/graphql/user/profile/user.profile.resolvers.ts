import UserAuthService from "../../../services/user/user.auth.service";
import UserProfileService from "../../../services/user/user.profile.service";

const authUser = (ctx: any) => UserAuthService.requireUser(ctx.req);

export const resolvers = {
  Query: {
    getMyRecentActivity: async (_: unknown, __: unknown, ctx: any) =>
      UserProfileService.recentActivity(authUser(ctx).userId),
  },

  Mutation: {
    updateMyProfile: async (_: unknown, { input }: any, ctx: any) =>
      UserProfileService.updateProfile(authUser(ctx).userId, input),
    sendContactChangeOTP: async (
      _: unknown,
      { contact }: { contact: string },
      ctx: any,
    ) => UserAuthService.sendContactChangeOTP(authUser(ctx).userId, contact),
    confirmContactChange: async (
      _: unknown,
      { contact, otp }: { contact: string; otp: string },
      ctx: any,
    ) =>
      UserAuthService.confirmContactChange(authUser(ctx).userId, contact, otp),
  },
};
