import { gql } from "@apollo/client";

export const CREATE_BUYING_ORDER = gql`
  mutation CreateBuyingOrder($input: CreateBuyingOrderInput!) {
    createBuyingOrder(input: $input) {
      orderId
      orderNo
      paymentId
      razorpayOrderId
      redirectUrl
      amount
      currency
      paymentType
      codAdvanceFee
      codRemainingAmount
      prefill {
        name
        email
        contact
      }
    }
  }
`;

export const VERIFY_BUYING_PAYMENT = gql`
  mutation VerifyBuyingPayment($input: VerifyBuyingPaymentInput!) {
    verifyBuyingPayment(input: $input) {
      success
      orderId
      orderNo
      message
    }
  }
`;

export const CANCEL_BUYING_PAYMENT = gql`
  mutation CancelBuyingPayment($paymentId: ID!) {
    cancelBuyingPayment(paymentId: $paymentId)
  }
`;
