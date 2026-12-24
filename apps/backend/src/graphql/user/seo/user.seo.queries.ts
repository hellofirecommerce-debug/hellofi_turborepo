export const queries = `#graphql
  # changes when any SEO text changes; the website uses it for caching
  getSeoVersion: String!
  # null when the address is not a buy or sell page
  getPageSeo(path: String!): PageSeo
`;
