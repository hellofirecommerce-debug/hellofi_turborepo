import { gql } from "@apollo/client";

export const ADMIN_LAST_EDITS = gql`
  query AdminLastEdits($entity: String!, $ids: [ID!]!) {
    adminLastEdits(entity: $entity, ids: $ids) {
      entityId
      editedByName
      editedByUser
      editedAt
    }
  }
`;
