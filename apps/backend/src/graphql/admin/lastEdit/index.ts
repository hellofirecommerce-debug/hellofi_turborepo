import AdminLastEditService from "../../../services/admin/admin.lastEdit.service";
import { throwAuthError } from "../../../lib/utils/error";
import { GraphQLContext } from "../../../types";

const typeDefs = `#graphql
  type LastEdit {
    entityId: ID!
    editedByName: String!
    "login of the account (username or email)"
    editedByUser: String
    editedAt: DateTime!
  }
`;

// a separate admin-only query: types like Brand are shared with the customer
// website, so staff names must never be a field on them
const queries = `#graphql
  adminLastEdits(entity: String!, ids: [ID!]!): [LastEdit!]!
`;

const resolvers = {
  Query: {
    adminLastEdits: (
      _: unknown,
      args: { entity: string; ids: string[] },
      context: GraphQLContext,
    ) => {
      const admin = context.req?.admin;
      if (!admin) return throwAuthError("Unauthorized. Admins only.");
      return AdminLastEditService.find(args.entity, args.ids, admin);
    },
  },
};

export const AdminLastEdit = { typeDefs, queries, resolvers };
