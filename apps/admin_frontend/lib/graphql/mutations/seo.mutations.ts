import { gql } from "@apollo/client";

export const SAVE_SEO_TEMPLATE = gql`
  mutation SaveSeoTemplate($input: SeoTemplateInput!) {
    saveSeoTemplate(input: $input)
  }
`;

export const RESET_SEO_TEMPLATE = gql`
  mutation ResetSeoTemplate($pageType: String!) {
    resetSeoTemplate(pageType: $pageType)
  }
`;

export const SAVE_SEO_PAGE = gql`
  mutation SaveSeoPage($link: String!, $input: SeoPageInput!) {
    saveSeoPage(link: $link, input: $input) {
      path
    }
  }
`;

export const RESET_SEO_PAGE = gql`
  mutation ResetSeoPage($path: String!) {
    resetSeoPage(path: $path)
  }
`;
