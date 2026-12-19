import AdminStaffService from "../../../services/admin/admin.staff.service";
import { GraphQLContext } from "../../../types";

const typeDefs = `#graphql
  type StaffUser {
    id: ID!
    fName: String!
    lName: String!
    username: String
    email: String
    userType: UserType!
    status: UserStatus!
    designation: String
    bio: String
    permissions: [String!]!
    blogCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  input StaffUserInput {
    fName: String!
    lName: String
    username: String!
    email: String
    userType: UserType!
    status: UserStatus
    designation: String
    bio: String
    permissions: [String!]!
    password: String
  }

  type DeleteStaffResponse {
    id: ID!
    message: String!
  }
`;

const queries = `#graphql
  staffUsers: [StaffUser!]!
`;

const mutations = `#graphql
  createStaffUser(input: StaffUserInput!): StaffUser!
  updateStaffUser(id: ID!, input: StaffUserInput!): StaffUser!
  deleteStaffUser(id: ID!): DeleteStaffResponse!
`;

// access (super admin only) is added in graphql/index.ts
const resolvers = {
  Query: {
    staffUsers: () => AdminStaffService.list(),
  },
  Mutation: {
    createStaffUser: (_: unknown, args: { input: any }) =>
      AdminStaffService.create(args.input),
    updateStaffUser: (
      _: unknown,
      args: { id: string; input: any },
      context: GraphQLContext,
    ) =>
      AdminStaffService.update(args.id, args.input, context.req.admin!.userId),
    deleteStaffUser: (
      _: unknown,
      args: { id: string },
      context: GraphQLContext,
    ) => AdminStaffService.remove(args.id, context.req.admin!.userId),
  },
  StaffUser: {
    blogCount: (parent: { _count?: { blogs?: number } }) =>
      parent._count?.blogs ?? 0,
  },
};

export const AdminStaff = { typeDefs, queries, mutations, resolvers };
