export const mutations = `#graphql
  # reserves stock and opens a Razorpay order, then the client opens Razorpay checkout
  createBuyingOrder(input: CreateBuyingOrderInput!): CreateBuyingOrderResult!
  # Razorpay checkout handler response
  verifyBuyingPayment(input: VerifyBuyingPaymentInput!): VerifyBuyingPaymentResult!
  # checkout closed or failed: releases the reserved stock
  cancelBuyingPayment(paymentId: ID!): Boolean!
`;
