import { gql } from "@apollo/client";

export const STAFF_USER_FIELDS = gql`
  fragment StaffUserFields on StaffUser {
    id
    fName
    lName
    username
    email
    userType
    status
    designation
    bio
    permissions
    blogCount
    createdAt
  }
`;

export const GET_STAFF_USERS = gql`
  ${STAFF_USER_FIELDS}
  query StaffUsers {
    staffUsers {
      ...StaffUserFields
    }
  }
`;
