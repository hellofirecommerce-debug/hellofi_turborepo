export const queries = `#graphql
    # "My Sell Requests" page
    getMySellingOrders(input: MyOrdersInput): MySellingOrders!
    getSellingOrder(orderNo: String!): SellingOrder
`;
