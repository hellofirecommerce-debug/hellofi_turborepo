export const queries = `#graphql
  # COD advance / Snapmint availability for the current cart
  getCheckoutPaymentOptions: CheckoutPaymentOptions!
  getBuyingOrderSummary(orderId: ID!): BuyingOrderSummary!
`;
