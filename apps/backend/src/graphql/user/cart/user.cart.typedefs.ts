export const typeDefs = `#graphql
  # One line in the cart. Price, stock and product details are read live
  # from the variant on every request (nothing is copied into the cart).
  type CartItem {
    id: ID!
    variantId: ID!
    quantity: Int!
    # ticked for checkout — unticked lines stay in the cart but are not billed
    isSelected: Boolean!
    isAvailable: Boolean!
    availableQuantity: Int!
    # stock dropped below the quantity in the cart
    exceedsStock: Boolean!
    billableQuantity: Int!

    productName: String!
    productSlug: String!
    categorySeoName: String
    variantSubtitle: String!
    sku: String!
    color: String
    storage: String
    ram: String
    condition: BuyingCondition!
    warrantyType: BuyingWarrantyType!
    # S3 key (prefix with the CDN on the client)
    image: String

    price: Float!
    mrp: Float!
    lineTotal: Float!
    lineMrp: Float!
  }

  type CartSummary {
    # units that will be billed (ticked + in stock)
    selectedCount: Int!
    totalMrp: Float!
    discountOnMrp: Float!
    couponDiscount: Float!
    platformFee: Float!
    deliveryCharges: Float!
    totalAmount: Float!
  }

  type Cart {
    id: ID!
    items: [CartItem!]!
    # total units in the cart (header badge)
    count: Int!
    summary: CartSummary!
  }

  input AddToCartInput {
    variantId: ID!
    quantity: Int
  }

  input UpdateCartItemInput {
    itemId: ID!
    quantity: Int
    isSelected: Boolean
  }
`;
