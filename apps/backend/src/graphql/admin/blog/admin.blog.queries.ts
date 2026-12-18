export const queries = `#graphql
  adminBlogs(status: BlogStatus): [Blog!]!
  adminBlog(id: ID!): Blog!
  adminBlogCategories: [BlogCategory!]!
`;
