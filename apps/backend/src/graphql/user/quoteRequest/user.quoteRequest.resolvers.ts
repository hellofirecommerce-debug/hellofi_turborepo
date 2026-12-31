import UserQuoteRequestService from "../../../services/user/user.quoteRequest.service";

export const resolvers = {
  Mutation: {
    createQuoteRequest: (_: unknown, { input }: { input: unknown }) =>
      UserQuoteRequestService.create(input),
  },
};
