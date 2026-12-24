export const mutations = `#graphql
  saveSeoTemplate(input: SeoTemplateInput!): Boolean!
  resetSeoTemplate(pageType: String!): Boolean!
  saveSeoPage(link: String!, input: SeoPageInput!): SeoPageRow!
  resetSeoPage(path: String!): Boolean!
`;
