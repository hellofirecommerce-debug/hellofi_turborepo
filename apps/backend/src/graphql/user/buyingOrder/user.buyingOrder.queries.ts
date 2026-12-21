export const queries = `#graphql
  # COD advance / Snapmint availability for the current cart
  getCheckoutPaymentOptions: CheckoutPaymentOptions!
  # "My Orders" page (paid orders only)
  getMyBuyingOrders(input: MyOrdersInput): MyBuyingOrders!
  getBuyingOrderSummary(orderId: ID!): BuyingOrderSummary!
`;
