import { gql } from "@apollo/client";

export const GET_MY_BUYING_ORDERS = gql`
  query GetMyBuyingOrders($input: MyOrdersInput) {
    getMyBuyingOrders(input: $input) {
      total
      page
      totalPages
      orders {
        id
        orderNo
        createdAt
        status
        totalAmount
        productName
        productDetails
        image
        itemCount
        invoice
        invoiceAvailable
      }
    }
  }
`;

export const GET_MY_SELLING_ORDERS = gql`
  query GetMySellingOrders($input: MyOrdersInput) {
    getMySellingOrders(input: $input) {
      total
      page
      totalPages
      orders {
        id
        orderNo
        createdAt
        productName
        productImage
        variantName
        totalAmount
        status
        statusLabel
        steps {
          key
          label
          done
          current
          date
        }
        isDropToOffice
        scheduleDate
        scheduleSlot
        canReschedule
        invoiceLink
      }
    }
  }
`;

export const GET_MY_RECENT_ACTIVITY = gql`
  query GetMyRecentActivity {
    getMyRecentActivity {
      id
      type
      title
      amount
      trackingId
      orderId
      sellOrderNo
      createdAt
    }
  }
`;

export const GET_MY_ORDER_DETAILS = gql`
  query GetMyOrderDetails($orderId: ID!) {
    getBuyingOrderSummary(orderId: $orderId) {
      id
      orderNo
      status
      orderType
      paymentStatus
      createdAt
      tracking {
        key
        label
        done
        current
        date
      }
      shippingAddress {
        name
        contact
        address
        pinCode
        landMark
        cityDistrict
        state
      }
      pricing {
        totalMrp
        discountOnMrp
        couponDiscount
        platformFee
        deliveryCharges
        totalAmount
      }
      remainingAmount
      invoice
      invoiceAvailable
      items {
        id
        productName
        productSlug
        categorySeoName
        color
        storage
        ram
        condition
        image
        quantity
        price
        status
        trackingId
      }
      payments {
        id
        amount
        paymentType
        paymentStatus
        paymentChannel
        createdAt
      }
    }
  }
`;
