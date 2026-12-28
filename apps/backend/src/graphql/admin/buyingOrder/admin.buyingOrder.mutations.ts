export const mutations = `#graphql
  "moves one item to the NEXT step of its timeline, or cancels it"
  adminUpdateBuyingItemStatus(input: AdminBuyingItemStatusInput!): AdminBuyingItemTimeline!
  "only records the refund, no money is sent"
  adminUpdateBuyingItemRefund(input: AdminBuyingItemRefundInput!): Boolean!
  adminUploadBuyingOrderInvoice(orderId: ID!, file: Upload!): Boolean!
`;
