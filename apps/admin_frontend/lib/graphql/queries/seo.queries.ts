import { gql } from "@apollo/client";

export const GET_SEO_TEMPLATES = gql`
  query AdminSeoTemplates {
    adminSeoTemplates {
      pageType
      metaTitle
      metaDescription
      h1
      indexable
      isChanged
    }
  }
`;

export const SEO_PAGE_ROW_FIELDS = gql`
  fragment SeoPageRowFields on SeoPageRow {
    path
    pageType
    label
    unlisted
    words {
      word
      value
    }
    own {
      metaTitle
      metaDescription
      h1
      indexable
    }
  }
`;

export const GET_SEO_PAGES = gql`
  ${SEO_PAGE_ROW_FIELDS}
  query AdminSeoPages($input: SeoPagesInput!) {
    adminSeoPages(input: $input) {
      total
      items {
        ...SeoPageRowFields
      }
    }
  }
`;

export const GET_SEO_PAGE_BY_LINK = gql`
  ${SEO_PAGE_ROW_FIELDS}
  query AdminSeoPageByLink($link: String!) {
    adminSeoPageByLink(link: $link) {
      ...SeoPageRowFields
    }
  }
`;
