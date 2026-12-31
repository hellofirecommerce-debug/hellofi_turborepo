export const mutations = `#graphql
  adminUpdateOrderTimelineStatus(
    orderNo: String!
    status: String!
    message: String
    "price paid to the customer; required for paymentcompleted"
    finalPrice: Float
    serialOrIMEI: String
  ): AdminOrderTimeline!
`;
