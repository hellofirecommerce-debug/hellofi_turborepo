export const mutations = `#graphql 
    createAddress(input: AddressInput!): Address!
    updateAddress(id: ID!, input: AddressInput!): Address!
    deleteAddress(id: ID!): Boolean!

    placeSellingOrder(orderNo: String!, input: PlaceOrderInput!): SellingOrder!
    # new date and slot, until our staff has left for the pickup
    rescheduleSellingOrder(orderNo: String!, date: String!, slot: String!): Boolean!
`;
