import { gql } from "@apollo/client";

export const GET_SEO_VERSION = gql`
  query GetSeoVersion {
    getSeoVersion
  }
`;

export const GET_PAGE_SEO = gql`
  query GetPageSeo($path: String!) {
    getPageSeo(path: $path) {
      path
      metaTitle
      metaDescription
      h1
      indexable
    }
  }
`;
