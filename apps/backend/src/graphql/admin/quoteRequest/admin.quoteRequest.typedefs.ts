// "Sell other gadgets" requests (Requests → Quote Requests).
export const typeDefs = `#graphql
  enum AdminQuoteRequestStatus {
    PENDING
    RESPONSE_SENT
    COMPLETED
    CANCELLED
  }

  "SENDING: waiting in the mail queue, NOT_SENT: emails are off on this server"
  enum AdminQuoteReplyStatus {
    SENDING
    SENT
    NOT_SENT
    FAILED
  }

  input AdminQuoteRequestFilterInput {
    page: Int
    limit: Int
    dateFilter: AdminDateFilter
    startDate: String
    endDate: String
    year: Int
    month: Int
    reqNo: String
    "product name, type or brand"
    product: String
    "name, phone number or email"
    customer: String
    status: AdminQuoteRequestStatus
  }

  type AdminQuoteReply {
    id: ID!
    "safe HTML (bold, italic, underline, lists)"
    message: String!
    status: AdminQuoteReplyStatus!
    sentBy: String
    createdAt: String!
  }

  type AdminQuoteRequest {
    id: ID!
    reqNo: String!
    status: AdminQuoteRequestStatus!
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
    invoiceAvailability: String!
    accessories: String!
    moreAboutDevice: String
    createdAt: String!
    "newest first"
    replies: [AdminQuoteReply!]!
  }

  type AdminQuoteRequestsPage {
    requests: [AdminQuoteRequest!]!
    total: Int!
  }
`;
