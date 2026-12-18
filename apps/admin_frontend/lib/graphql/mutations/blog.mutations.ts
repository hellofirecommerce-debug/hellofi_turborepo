import { gql } from "@apollo/client";
import { BLOG_CATEGORY_FIELDS, BLOG_FIELDS } from "../queries/blog.queries";

export const CREATE_BLOG = gql`
  ${BLOG_FIELDS}
  mutation CreateBlog($input: BlogInput!) {
    createBlog(input: $input) {
      ...BlogFields
    }
  }
`;

export const UPDATE_BLOG = gql`
  ${BLOG_FIELDS}
  mutation UpdateBlog($id: ID!, $input: BlogInput!) {
    updateBlog(id: $id, input: $input) {
      ...BlogFields
      rawHtmlContent
    }
  }
`;

export const DELETE_BLOG = gql`
  mutation DeleteBlog($id: ID!) {
    deleteBlog(id: $id) {
      id
      message
    }
  }
`;

export const UPLOAD_BLOG_IMAGE = gql`
  mutation UploadBlogImage($file: Upload!) {
    uploadBlogImage(file: $file) {
      key
      url
    }
  }
`;

export const CREATE_BLOG_CATEGORY = gql`
  ${BLOG_CATEGORY_FIELDS}
  mutation CreateBlogCategory($input: BlogCategoryInput!) {
    createBlogCategory(input: $input) {
      ...BlogCategoryFields
    }
  }
`;

export const UPDATE_BLOG_CATEGORY = gql`
  ${BLOG_CATEGORY_FIELDS}
  mutation UpdateBlogCategory($id: ID!, $input: BlogCategoryInput!) {
    updateBlogCategory(id: $id, input: $input) {
      ...BlogCategoryFields
    }
  }
`;

export const DELETE_BLOG_CATEGORY = gql`
  mutation DeleteBlogCategory($id: ID!) {
    deleteBlogCategory(id: $id) {
      id
      message
    }
  }
`;
