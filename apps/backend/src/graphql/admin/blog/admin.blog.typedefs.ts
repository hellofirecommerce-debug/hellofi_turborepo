export const typeDefs = `#graphql
  enum BlogStatus {
    DRAFT
    PUBLISHED
    ARCHIVED
  }

  type BlogAuthor {
    fName: String!
    lName: String!
    designation: String
    bio: String
  }

  type BlogCategory {
    id: ID!
    name: String!
    slug: String!
    metaTitle: String
    metaDescription: String
    order: Int!
    blogCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Blog {
    id: ID!
    title: String!
    slug: String!
    rawHtmlContent: String!
    status: BlogStatus!
    categories: [BlogCategory!]!
    tags: [String!]!
    metaTitle: String
    metaDescription: String
    keywords: [String!]!
    author: BlogAuthor
    imageUrls: [String!]!
    readMinutes: Int
    summaryPoints: [String!]!
    publishedAt: DateTime
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  # one page of the "All Blogs" table
  type BlogsResponse {
    items: [Blog!]!
    total: Int!
    page: Int!
    pageSize: Int!
    totalPages: Int!
  }

  enum BlogSortBy {
    title
    updatedAt
  }

  input BlogFilterInput {
    status: BlogStatus
    # title or slug
    search: String
    page: Int
    pageSize: Int
    sortBy: BlogSortBy
    # "asc" or "desc"
    sortOrder: String
  }

  type BlogImageUpload {
    key: String!
    url: String!
  }

  type DeleteBlogResponse {
    id: ID!
    message: String!
  }

  input BlogInput {
    title: String!
    slug: String!
    rawHtmlContent: String!
    status: BlogStatus
    categoryIds: [ID!]
    tags: [String!]
    metaTitle: String
    metaDescription: String
    keywords: [String!]
    readMinutes: Int
    summaryPoints: [String!]
  }

  input BlogCategoryInput {
    name: String!
    slug: String!
    metaTitle: String
    metaDescription: String
    order: Int
  }
`;
