export const typeDefs = `#graphql
  input UpdateMyProfileInput {
    firstName: String!
    lastName: String!
    email: String
  }

  # tabs of "My Orders" and "My Sell Requests"
  enum MyOrdersFilter {
    ALL
    ACTIVE
    COMPLETED
    CANCELLED
  }

  input MyOrdersInput {
    filter: MyOrdersFilter
    # product name or order number
    search: String
    page: Int
    limit: Int
  }

  # one circle of a progress tracker
  type TrackingStep {
    key: String!
    label: String!
    done: Boolean!
    current: Boolean!
    date: String
  }

  type ProfileActivity {
    id: ID!
    # PAYMENT, ORDER or SELL
    type: String!
    title: String!
    amount: Float
    trackingId: String
    orderId: ID
    sellOrderNo: String
    createdAt: String!
  }
`;
