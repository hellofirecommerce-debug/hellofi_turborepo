import { gql } from "@apollo/client";

export const GET_CHECKOUT_PAYMENT_OPTIONS = gql`
  query GetCheckoutPaymentOptions {
    getCheckoutPaymentOptions {
      totalAmount
      codAvailable
      codAdvanceAmount
      codRemainingAmount
      codMessage
      snapmintAvailable
      snapmintMessage
    }
  }
`;

export const GET_BUYING_ORDER_SUMMARY = gql`
  query GetBuyingOrderSummary($orderId: ID!) {
    getBuyingOrderSummary(orderId: $orderId) {
      id
      orderNo
      orderType
      paymentStatus
      createdAt
      shippingAddress {
        name
        contact
        alternateContactNo
        email
        address
        pinCode
        landMark
        cityDistrict
        state
        addressType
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
      codAdvanceFee
      codRemainingAmount
      codAdvancePaid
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
        mrp
        status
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
