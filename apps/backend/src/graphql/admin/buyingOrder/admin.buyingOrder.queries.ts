export const queries = `#graphql
  adminBuyingOrders(filter: AdminBuyingOrderFilterInput): AdminBuyingOrdersPage!
  adminBuyingItemTimeline(itemId: ID!): AdminBuyingItemTimeline!
  "a delivered order, ready for the invoice form"
  adminBuyingOrderInvoiceDraft(orderId: ID!): AdminBuyingInvoiceDraft!
  adminBuyingOrderCities: [String!]!
`;
