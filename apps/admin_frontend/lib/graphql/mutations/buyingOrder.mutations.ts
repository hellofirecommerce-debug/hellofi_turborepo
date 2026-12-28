import { gql } from "@apollo/client";

export const ADMIN_UPDATE_BUYING_ITEM_STATUS = gql`
  mutation AdminUpdateBuyingItemStatus($input: AdminBuyingItemStatusInput!) {
    adminUpdateBuyingItemStatus(input: $input) {
      itemId
      currentStatus
    }
  }
`;

export const ADMIN_UPDATE_BUYING_ITEM_REFUND = gql`
  mutation AdminUpdateBuyingItemRefund($input: AdminBuyingItemRefundInput!) {
    adminUpdateBuyingItemRefund(input: $input)
  }
`;

export const ADMIN_UPLOAD_BUYING_ORDER_INVOICE = gql`
  mutation AdminUploadBuyingOrderInvoice($orderId: ID!, $file: Upload!) {
    adminUploadBuyingOrderInvoice(orderId: $orderId, file: $file)
  }
`;
