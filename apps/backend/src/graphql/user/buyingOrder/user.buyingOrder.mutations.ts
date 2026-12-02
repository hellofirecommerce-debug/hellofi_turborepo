export const mutations = `#graphql
  # reserves stock and starts payment:
  #   FULL / COD_ADVANCE → open Razorpay checkout with the returned razorpay fields
  #   SNAPMINT           → redirect the browser to redirectUrl
  createBuyingOrder(input: CreateBuyingOrderInput!): CreateBuyingOrderResult!
  # Razorpay checkout handler response
  verifyBuyingPayment(input: VerifyBuyingPaymentInput!): VerifyBuyingPaymentResult!
  # Razorpay checkout closed or failed: releases the reserved stock
  cancelBuyingPayment(paymentId: ID!): Boolean!
`;
