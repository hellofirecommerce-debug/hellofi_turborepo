export const typeDefs = `#graphql
enum InventoryStatus {
  NOT_LISTED
  OUT_FOR_LISTING
  LISTED
  ADVANCE_PAID
  UNDER_CLAIM
  NEED_TO_REPAIR
  OFFICE_USE
  SOLD
}

  enum InventoryCupboard {
    CUPBOARD_1
    CUPBOARD_2
    CUPBOARD_3
    CUPBOARD_4
  } 

  enum PaymentMode {
    CASH
    UPI
    CREDIT_CARD
    DEBIT_CARD
    SPLIT_PAYMENT
    RAZORPAY
  }

  type OriginalBill {
    id: ID!
    fileKey: String!
    fileName: String!
    mimeType: String!
    size: Int!
    createdAt: DateTime!
  }

  type InventoryProduct {
    id: ID!
    imeiOrSerial: String!
    orderId: String!
    brandId: String
    # typed brand name when the brand is not in the Brand table
    manualBrand: String
    categoryId: String!
    purchaseDate: DateTime!
    productName: String!
    ram: String
    storage: String
    # prices are null when hidden from this staff account
    costPrice: Float
    otherCharges: Float
    sellingOtherCharges: Float
    expectedListingPrice: Float
    customerName: String!
    customerEmail: String
    customerPhone: String!
    customerAddress: String!
    status: InventoryStatus!
    cupboard: InventoryCupboard
    purchasePaymentMode: PaymentMode
    productLocation: String
    sellingDate: DateTime
    sellingPrice: Float
    invoice: String
    sellingCustomerName: String
    sellingCustomerEmail: String
    sellingCustomerPhone: String
    sellingCustomerAddress: String
    paymentMode: PaymentMode
    receivedInBank: Float
    splitPaymentDetails: String
    tat: Int
    grossProfit: Float
    isActive: Boolean!
    notes: String
    screenCondition: String!
    bodyCondition: String!
    deviceIssues: String
    hasBox: Boolean!
    hasCharger: Boolean!
    hasOriginalBill: Boolean!
    originalBills: [OriginalBill!]
    warrantyType: String!
    warrantyPurchaseDate: DateTime
    createdAt: String!
    updatedAt: String!
    brand: Brand
    category: Category
  }

  input InventoryFilterInput {
    search: String
    status: InventoryStatus
    inStock: Boolean        # ← true = every status except SOLD
    brandId: ID
    categoryId: ID
    dateFrom: DateTime      # ← single date range covers both purchase and selling
    dateTo: DateTime
    dateType: String        # ← "purchase" or "selling" or "all"
    page: Int
    pageSize: Int
    sortBy: String
    sortOrder: String
  }

  type BulkDeleteSkipped {
    id: ID!
    orderId: String
    reason: String!
  }

  type BulkDeleteInventoryResponse {
    deletedCount: Int!
    skippedCount: Int!
    skipped: [BulkDeleteSkipped!]!
    message: String!
  }

  type InventoryProductsResponse {
    items: [InventoryProduct!]!
    total: Int!
    page: Int!
    pageSize: Int!
    totalPages: Int!
  }

  input CreateInventoryProductInput {
    imeiOrSerial: String!
    brandId: String
    manualBrand: String
    categoryId: String!
    purchaseDate: DateTime!
    productName: String!
    ram: String
    storage: String
    costPrice: Float!
    otherCharges: Float
    expectedListingPrice: Float
    customerName: String!
    customerEmail: String
    customerPhone: String!
    customerAddress: String!
    status: InventoryStatus
    cupboard: InventoryCupboard
    purchasePaymentMode: PaymentMode
    productLocation: String
    notes: String
    screenCondition: String
    bodyCondition: String
    deviceIssues: String
    hasBox: Boolean
    hasCharger: Boolean
    hasOriginalBill: Boolean
    warrantyType: String
    warrantyPurchaseDate: DateTime
  }

  input UpdateInventoryProductInput {
  id: ID!
  imeiOrSerial: String!
  brandId: String
  manualBrand: String
  categoryId: String!
  purchaseDate: DateTime!
  productName: String!
  ram: String
  storage:String
  # required, unless the buying price is hidden from this account
  costPrice: Float
  otherCharges: Float
  expectedListingPrice: Float
  customerName: String!
  customerEmail: String
  customerPhone: String!
  customerAddress: String!
  status: InventoryStatus!
  cupboard: InventoryCupboard
  purchasePaymentMode: PaymentMode
  productLocation: String
  notes: String
  # ← add all new fields
  screenCondition: String
  bodyCondition: String
  deviceIssues: String
  hasBox: Boolean
  hasCharger: Boolean
  hasOriginalBill: Boolean
  warrantyType: String
  warrantyPurchaseDate: DateTime
}

input MarkAsSoldInput {
  id: ID!
  sellingDate: DateTime!
  sellingPrice: Float!
  sellingCustomerName: String!
  sellingCustomerEmail: String
  sellingCustomerPhone: String!
  sellingCustomerAddress: String!
  paymentMode: PaymentMode!
  receivedInBank: Float!        # ← required now
  sellingOtherCharges: Float    # ← new
  splitPaymentDetails: String
}

type ProductNameSearchResult {
  names: [String!]!
  hasMore: Boolean!
}


type AvailableForInvoiceResponse {
  items: [InventoryProduct!]!
  total: Int!
  page: Int!
  pageSize: Int!
  totalPages: Int!
}

# ── Returned when admin scans IMEI to add invoice item ──
type InventoryProductForInvoice {
  id: ID!
  productName: String!
  imeiOrSerial: String!
  orderId: String!
  ram: String
  storage: String
  costPrice: Float
  otherCharges: Float
  brandId: String
  manualBrand: String
  categoryId: String!
  brand: Brand
  category: Category
  status: String!
  isEligible: Boolean!
  ineligibleReason: String
}
`;
