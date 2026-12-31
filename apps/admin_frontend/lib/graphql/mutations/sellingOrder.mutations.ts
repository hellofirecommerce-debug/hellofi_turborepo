import { gql } from "@apollo/client";

export const ADMIN_UPDATE_ORDER_TIMELINE_STATUS = gql`
  mutation AdminUpdateOrderTimelineStatus(
    $orderNo: String!
    $status: String!
    $message: String
    $finalPrice: Float
    $serialOrIMEI: String
  ) {
    adminUpdateOrderTimelineStatus(
      orderNo: $orderNo
      status: $status
      message: $message
      finalPrice: $finalPrice
      serialOrIMEI: $serialOrIMEI
    ) {
      orderNo
      currentStatus
    }
  }
`;
