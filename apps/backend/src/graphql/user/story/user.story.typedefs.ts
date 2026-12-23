// "Stories" on the website = published blogs from the admin panel
export const typeDefs = `#graphql
  type StoryCategory {
    id: ID!
    name: String!
    slug: String!
  }

  input StoriesInput {
    # category slug
    category: String
    search: String
    offset: Int
    limit: Int
  }

  type StoryCard {
    id: ID!
    title: String!
    slug: String!
    # first image of the story
    image: String
    readMinutes: Int!
    publishedAt: String!
    # null = HelloFi Team
    authorName: String
    categories: [StoryCategory!]!
  }

  type StoriesResponse {
    total: Int!
    stories: [StoryCard!]!
  }

  type Story {
    id: ID!
    title: String!
    slug: String!
    image: String
    readMinutes: Int!
    publishedAt: String!
    authorName: String
    categories: [StoryCategory!]!
    # e.g. "Quality & Ops"
    authorDesignation: String
    content: String!
    summaryPoints: [String!]!
    metaTitle: String
    metaDescription: String
    keywords: [String!]!
  }
`;
