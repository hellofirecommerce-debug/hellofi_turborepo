export const mutations = `#graphql
  # no login needed; returns the request number
  createQuoteRequest(input: CreateQuoteRequestInput!): String!
`;
