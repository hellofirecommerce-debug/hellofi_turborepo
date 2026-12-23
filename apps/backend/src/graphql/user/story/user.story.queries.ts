export const queries = `#graphql
  # changes when any story or category changes; the website uses it for caching
  getStoriesVersion: String!
  getStoryCategories: [StoryCategory!]!
  getStories(input: StoriesInput): StoriesResponse!
  # null when there is no published story with this slug
  getStoryBySlug(slug: String!): Story
`;
