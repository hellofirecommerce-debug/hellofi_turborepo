export const queries = `#graphql
  adminSeoTemplates: [SeoTemplate!]!
  adminSeoPages(input: SeoPagesInput!): SeoPagesResponse!
  # the page behind a pasted website link
  adminSeoPageByLink(link: String!): SeoPageRow!
`;
