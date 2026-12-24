export const queries = `#graphql
  adminBlogs(filter: BlogFilterInput): BlogsResponse!
  adminBlog(id: ID!): Blog!
  adminBlogCategories: [BlogCategory!]!
`;
