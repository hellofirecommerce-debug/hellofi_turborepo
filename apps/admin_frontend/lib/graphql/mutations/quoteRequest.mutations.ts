import { gql } from "@apollo/client";

export const UPDATE_QUOTE_REQUEST_STATUS = gql`
  mutation AdminUpdateQuoteRequestStatus(
    $id: ID!
    $status: AdminQuoteRequestStatus!
  ) {
    adminUpdateQuoteRequestStatus(id: $id, status: $status)
  }
`;

export const SEND_QUOTE_REPLY = gql`
  mutation AdminSendQuoteReply($id: ID!, $message: String!) {
    adminSendQuoteReply(id: $id, message: $message)
  }
`;
