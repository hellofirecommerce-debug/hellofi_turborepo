export const mutations = `#graphql
  createBlog(input: BlogInput!): Blog!
  updateBlog(id: ID!, input: BlogInput!): Blog!
  deleteBlog(id: ID!): DeleteBlogResponse!
  uploadBlogImage(file: Upload!): BlogImageUpload!

  createBlogCategory(input: BlogCategoryInput!): BlogCategory!
  updateBlogCategory(id: ID!, input: BlogCategoryInput!): BlogCategory!
  deleteBlogCategory(id: ID!): DeleteBlogResponse!
`;
