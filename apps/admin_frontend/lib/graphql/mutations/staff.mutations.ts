import { gql } from "@apollo/client";
import { STAFF_USER_FIELDS } from "../queries/staff.queries";

export const CREATE_STAFF_USER = gql`
  ${STAFF_USER_FIELDS}
  mutation CreateStaffUser($input: StaffUserInput!) {
    createStaffUser(input: $input) {
      ...StaffUserFields
    }
  }
`;

export const UPDATE_STAFF_USER = gql`
  ${STAFF_USER_FIELDS}
  mutation UpdateStaffUser($id: ID!, $input: StaffUserInput!) {
    updateStaffUser(id: $id, input: $input) {
      ...StaffUserFields
    }
  }
`;

export const DELETE_STAFF_USER = gql`
  mutation DeleteStaffUser($id: ID!) {
    deleteStaffUser(id: $id) {
      id
      message
    }
  }
`;
