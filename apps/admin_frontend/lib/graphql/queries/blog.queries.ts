import { gql } from "@apollo/client";

export const BLOG_CATEGORY_FIELDS = gql`
  fragment BlogCategoryFields on BlogCategory {
    id
    name
    slug
    metaTitle
    metaDescription
    order
    blogCount
  }
`;

export const BLOG_FIELDS = gql`
  fragment BlogFields on Blog {
    id
    title
    slug
    status
    tags
    metaTitle
    metaDescription
    keywords
    readMinutes
    summaryPoints
    categories {
      id
      name
    }
    author {
      fName
      lName
    }
    createdAt
    updatedAt
  }
`;

export const GET_ADMIN_BLOGS = gql`
  ${BLOG_FIELDS}
  query AdminBlogs($filter: BlogFilterInput) {
    adminBlogs(filter: $filter) {
      items {
        ...BlogFields
      }
      total
      totalPages
    }
  }
`;

export const GET_ADMIN_BLOG = gql`
  ${BLOG_FIELDS}
  query AdminBlog($id: ID!) {
    adminBlog(id: $id) {
      ...BlogFields
      rawHtmlContent
    }
  }
`;

export const GET_BLOG_CATEGORIES = gql`
  ${BLOG_CATEGORY_FIELDS}
  query AdminBlogCategories {
    adminBlogCategories {
      ...BlogCategoryFields
    }
  }
`;
