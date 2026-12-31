export const typeDefs = `#graphql
  enum AdminBuyingPaymentFilter {
    ALL
    TO_COLLECT
    PAID
    UNPAID
    FAILED
    CANCELLED
    REFUND_PENDING
  }

  input AdminBuyingOrderFilterInput {
    page: Int
    limit: Int
    dateFilter: AdminDateFilter
    startDate: String
    endDate: String
    year: Int
    month: Int
    orderNo: String
    productName: String
    "name or phone number"
    customer: String
    city: String
    payment: AdminBuyingPaymentFilter
    itemStatus: String
  }

  input AdminBuyingItemStatusInput {
    itemId: ID!
    status: String!
    message: String
    description: String
    trackingId: String
  }

  input AdminBuyingItemRefundInput {
    itemId: ID!
    status: String!
    amount: Float
    method: String
    message: String
  }

  type AdminBuyingStatusEntry {
    status: String!
    message: String
    description: String
    createdAt: String!
  }

  type AdminBuyingOrderItem {
    id: ID!
    productName: String!
    brand: String
    category: String
    color: String
    storage: String
    ram: String
    condition: String
    sku: String
    warrantyType: String
    image: String
    quantity: Int!
    price: Float!
    status: String!
    trackingId: String
    cancelReason: String
    refundStatus: String!
    refundAmount: Float
    refundReason: String
    refundMethod: String
    refundMessage: String
    "true while the status can still be changed"
    canUpdate: Boolean!
    statusHistory: [AdminBuyingStatusEntry!]!
  }

  type AdminBuyingPaymentEntry {
    id: ID!
    amount: Float!
    paymentType: String!
    paymentMethod: String!
    paymentStatus: String!
    paymentChannel: String
    transactionId: String
    receiptId: String!
    razorpayPaymentId: String
    snapmintId: String
    message: String
    pendingReason: String
    isRetry: Boolean!
    processed: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type AdminBuyingOrder {
    id: ID!
    orderNo: String!
    paymentStatus: String!
    orderType: String
    totalAmount: Float!
    deliveryCharges: Float!
    couponDiscount: Float!
    couponCode: String
    "money still to be collected from the customer"
    pendingAmount: Float!
    invoice: String
    canAddInvoice: Boolean!
    "everything is delivered and there is no invoice yet"
    canCreateInvoice: Boolean!
    createdAt: String!
    customer: AdminOrderUser!
    address: BuyingOrderAddress!
    items: [AdminBuyingOrderItem!]!
    payments: [AdminBuyingPaymentEntry!]!
  }

  type AdminBuyingInvoiceDraftItem {
    inventoryProductId: ID
    product: String!
    serialNumber: String
    qty: Int!
    rate: Float!
    discount: Float!
  }

  type AdminBuyingInvoiceDraft {
    orderId: ID!
    orderNo: String!
    clientName: String!
    clientAddress: String!
    clientEmail: String!
    clientContact: String!
    clientGstin: String
    isInsideState: Boolean!
    paidBy: String
    splitPaymentDetails: String
    warrantyType: String
    items: [AdminBuyingInvoiceDraftItem!]!
  }

  "counts for the current search and dates (payment filter not applied)"
  type AdminBuyingOrdersSummary {
    totalOrders: Int!
    toCollectCount: Int!
    toCollectAmount: Float!
    paidCount: Int!
    unpaidCount: Int!
    failedCount: Int!
    refundPendingCount: Int!
  }

  type AdminBuyingOrdersPage {
    orders: [AdminBuyingOrder!]!
    total: Int!
    page: Int!
    limit: Int!
    totalPages: Int!
    summary: AdminBuyingOrdersSummary!
  }

  type AdminBuyingItemTimeline {
    itemId: ID!
    timelineName: String
    currentStatus: String!
    steps: [AdminTimelineStep!]!
    canCancel: Boolean!
    "why the status cannot be changed (null = it can)"
    blockedReason: String
  }
`;
