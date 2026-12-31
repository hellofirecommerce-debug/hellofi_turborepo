import { gql } from "@apollo/client";

export const GET_ADMIN_BUYING_ORDERS = gql`
  query AdminBuyingOrders($filter: AdminBuyingOrderFilterInput) {
    adminBuyingOrders(filter: $filter) {
      total
      page
      limit
      totalPages
      summary {
        totalOrders
        toCollectCount
        toCollectAmount
        paidCount
        unpaidCount
        failedCount
        refundPendingCount
      }
      orders {
        id
        orderNo
        paymentStatus
        orderType
        totalAmount
        deliveryCharges
        couponDiscount
        couponCode
        pendingAmount
        invoice
        canAddInvoice
        canCreateInvoice
        createdAt
        customer {
          id
          name
          phone
        }
        address {
          name
          contact
          alternateContactNo
          email
          address
          pinCode
          landMark
          cityDistrict
          state
          gst
          addressType
        }
        items {
          id
          productName
          brand
          category
          color
          storage
          ram
          condition
          sku
          warrantyType
          image
          quantity
          price
          status
          trackingId
          cancelReason
          refundStatus
          refundAmount
          refundReason
          refundMethod
          refundMessage
          canUpdate
          statusHistory {
            status
            message
            description
            createdAt
          }
        }
        payments {
          id
          amount
          paymentType
          paymentMethod
          paymentStatus
          paymentChannel
          transactionId
          receiptId
          razorpayPaymentId
          snapmintId
          message
          pendingReason
          isRetry
          processed
          createdAt
          updatedAt
        }
      }
    }
  }
`;

export const GET_ADMIN_BUYING_ORDER_CITIES = gql`
  query AdminBuyingOrderCities {
    adminBuyingOrderCities
  }
`;

export const GET_ADMIN_BUYING_ITEM_TIMELINE = gql`
  query AdminBuyingItemTimeline($itemId: ID!) {
    adminBuyingItemTimeline(itemId: $itemId) {
      itemId
      timelineName
      currentStatus
      canCancel
      blockedReason
      steps {
        status
        label
        position
        state
      }
    }
  }
`;

export const GET_BUYING_ORDER_INVOICE_DRAFT = gql`
  query AdminBuyingOrderInvoiceDraft($orderId: ID!) {
    adminBuyingOrderInvoiceDraft(orderId: $orderId) {
      orderId
      orderNo
      clientName
      clientAddress
      clientEmail
      clientContact
      clientGstin
      isInsideState
      paidBy
      splitPaymentDetails
      warrantyType
      items {
        inventoryProductId
        product
        serialNumber
        qty
        rate
        discount
      }
    }
  }
`;
