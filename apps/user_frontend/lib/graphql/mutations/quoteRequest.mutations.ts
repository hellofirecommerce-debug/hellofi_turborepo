import { gql } from "@apollo/client";

export const CREATE_QUOTE_REQUEST = gql`
  mutation CreateQuoteRequest($input: CreateQuoteRequestInput!) {
    createQuoteRequest(input: $input)
  }
`;
