import { gql } from "@apollo/client";

// every cart query/mutation returns the same full cart shape
export const CART_FIELDS = gql`
  fragment CartFields on Cart {
    id
    count
    items {
      id
      variantId
      quantity
      isSelected
      isAvailable
      availableQuantity
      exceedsStock
      billableQuantity
      productName
      productSlug
      categorySeoName
      variantSubtitle
      sku
      color
      storage
      ram
      condition
      warrantyType
      image
      price
      mrp
      lineTotal
      lineMrp
    }
    summary {
      selectedCount
      totalMrp
      discountOnMrp
      couponDiscount
      platformFee
      deliveryCharges
      totalAmount
    }
  }
`;

export const GET_MY_CART = gql`
  query GetMyCart {
    getMyCart {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;

export const GET_MY_CART_COUNT = gql`
  query GetMyCartCount {
    getMyCartCount
  }
`;
