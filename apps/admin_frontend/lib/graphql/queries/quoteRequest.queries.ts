import { gql } from "@apollo/client";

export const GET_ADMIN_QUOTE_REQUESTS = gql`
  query AdminQuoteRequests($filter: AdminQuoteRequestFilterInput) {
    adminQuoteRequests(filter: $filter) {
      total
      requests {
        id
        reqNo
        status
        name
        email
        phone
        pinCode
        productName
        productType
        brand
        model
        storage
        ram
        currentMarketValue
        age
        physicalCondition
        invoiceAvailability
        accessories
        moreAboutDevice
        createdAt
        replies {
          id
          message
          status
          sentBy
          createdAt
        }
      }
    }
  }
`;
