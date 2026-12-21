export const typeDefs = `#graphql
  enum CheckoutPaymentType {
    FULL
    COD_ADVANCE
    SNAPMINT
  }

  # which methods the Razorpay popup shows
  enum CheckoutPaymentMethod {
    CARD
    UPI
    NETBANKING
    EMI
    WALLET
  }

  input CreateBuyingOrderInput {
    addressId: ID!
    paymentType: CheckoutPaymentType!
    # required for FULL / COD_ADVANCE, ignored for SNAPMINT
    method: CheckoutPaymentMethod
  }

  type RazorpayPrefill {
    name: String
    email: String
    contact: String
  }

  type CreateBuyingOrderResult {
    orderId: ID!
    orderNo: String!
    paymentId: ID!
    # Razorpay only
    razorpayOrderId: String
    # Snapmint only — send the browser here
    redirectUrl: String
    # in paise
    amount: Int!
    currency: String!
    paymentType: CheckoutPaymentType!
    codAdvanceFee: Float!
    codRemainingAmount: Float!
    prefill: RazorpayPrefill!
  }

  input VerifyBuyingPaymentInput {
    paymentId: ID!
    razorpayOrderId: String!
    razorpayPaymentId: String!
    razorpaySignature: String!
  }

  type VerifyBuyingPaymentResult {
    success: Boolean!
    orderId: ID!
    orderNo: String!
    message: String!
  }

  type CheckoutPaymentOptions {
    totalAmount: Float!
    codAvailable: Boolean!
    codAdvanceAmount: Float!
    codRemainingAmount: Float!
    codMessage: String
    snapmintAvailable: Boolean!
    snapmintMessage: String
  }

  type BuyingOrderAddress {
    name: String!
    contact: String!
    alternateContactNo: String
    email: String
    address: String!
    pinCode: String!
    landMark: String
    cityDistrict: String!
    state: String!
    gst: String
    addressType: String
  }

  type BuyingOrderPricing {
    totalMrp: Float!
    discountOnMrp: Float!
    couponDiscount: Float!
    platformFee: Float!
    deliveryCharges: Float!
    totalAmount: Float!
  }

  type BuyingOrderStatusEntry {
    status: String!
    message: String
    description: String
    createdAt: String!
  }

  type BuyingOrderSummaryItem {
    id: ID!
    productName: String!
    productSlug: String
    categorySeoName: String
    brand: String
    color: String
    storage: String
    ram: String
    condition: String
    warrantyType: String
    image: String
    quantity: Int!
    price: Float!
    mrp: Float!
    status: String!
    trackingId: String
    statusHistory: [BuyingOrderStatusEntry!]!
  }

  type BuyingOrderPaymentEntry {
    id: ID!
    amount: Float!
    paymentType: String!
    paymentStatus: String!
    paymentChannel: String
    transactionId: String
    message: String
    createdAt: String!
  }

  # one card on the "My Orders" page
  type MyBuyingOrder {
    id: ID!
    orderNo: String!
    createdAt: String!
    # PROCESSING, SHIPPED, OUT_FOR_DELIVERY, DELIVERED or CANCELLED
    status: String!
    totalAmount: Float!
    # first product; itemCount says how many more there are
    productName: String!
    productDetails: String
    image: String
    itemCount: Int!
    invoice: String
    invoiceAvailable: Boolean!
  }

  type MyBuyingOrders {
    orders: [MyBuyingOrder!]!
    total: Int!
    page: Int!
    totalPages: Int!
  }

  type BuyingOrderSummary {
    id: ID!
    orderNo: String!
    # PAYMENT_PENDING, PAYMENT_FAILED, or a MyBuyingOrder status
    status: String!
    # empty when cancelled or not paid
    tracking: [TrackingStep!]!
    orderType: String
    # UNPAID, FULLY_PAID, COD_ADVANCE_PAID, FAILED, ...
    paymentStatus: String!
    createdAt: String!
    shippingAddress: BuyingOrderAddress!
    pricing: BuyingOrderPricing!
    remainingAmount: Float!
    codAdvanceFee: Float!
    codRemainingAmount: Float!
    codAdvancePaid: Boolean!
    invoice: String
    invoiceAvailable: Boolean!
    items: [BuyingOrderSummaryItem!]!
    payments: [BuyingOrderPaymentEntry!]!
  }
`;
