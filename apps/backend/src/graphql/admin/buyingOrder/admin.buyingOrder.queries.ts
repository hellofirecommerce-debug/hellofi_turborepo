export const queries = `#graphql
  adminBuyingOrders(filter: AdminBuyingOrderFilterInput): AdminBuyingOrdersPage!
  adminBuyingItemTimeline(itemId: ID!): AdminBuyingItemTimeline!
  adminBuyingOrderCities: [String!]!
`;
