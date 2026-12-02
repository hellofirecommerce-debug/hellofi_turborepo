export const queries = `#graphql
  # advance to pay now / balance on delivery for the current cart
  getCodQuote: CodQuote!
  getBuyingOrderSummary(orderId: ID!): BuyingOrderSummary!
`;
