// "Sell other gadgets" form. Allowed values: quoteRequest.schema.ts
export const typeDefs = `#graphql
  input CreateQuoteRequestInput {
    name: String!
    email: String!
    phone: String!
    pinCode: String!
    productName: String!
    productType: String!
    brand: String!
    model: String!
    storage: String
    ram: String
    currentMarketValue: String!
    age: String!
    physicalCondition: String!
    accessories: String!
    invoiceAvailability: String!
    moreAboutDevice: String
  }
`;
