import UserStoryService from "../../../services/user/user.story.service";

export const resolvers = {
  Query: {
    getStoriesVersion: () => UserStoryService.getVersion(),
    getStoryCategories: () => UserStoryService.getCategories(),
    getStories: (_: unknown, { input }: any) =>
      UserStoryService.getStories(input ?? {}),
    getStoryBySlug: (_: unknown, { slug }: { slug: string }) =>
      UserStoryService.getStoryBySlug(slug),
  },

  Mutation: {
    subscribeToNewsletter: (_: unknown, { email }: { email: string }) =>
      UserStoryService.subscribe(email),
  },
};
