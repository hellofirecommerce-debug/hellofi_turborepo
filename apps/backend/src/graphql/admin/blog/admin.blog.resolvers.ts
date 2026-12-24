import AdminBlogService, {
  BlogFilter,
} from "../../../services/admin/admin.blog.service";
import AdminAuthService from "../../../services/auth/admin/admin.auth.service";
import { GraphQLContext } from "../../../types";
import { streamToBuffer } from "../../../lib/utils/streamToBuffer";

type Ctx = GraphQLContext;

export const resolvers = {
  Query: {
    adminBlogs: (_: unknown, args: { filter?: BlogFilter }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.getBlogs(args.filter);
    },
    adminBlog: (_: unknown, args: { id: string }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.getBlogById(args.id);
    },
    adminBlogCategories: (_: unknown, __: unknown, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.getCategories();
    },
  },

  Mutation: {
    createBlog: (_: unknown, args: { input: any }, context: Ctx) => {
      const admin = AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.createBlog(args.input, admin?.userId);
    },
    updateBlog: (
      _: unknown,
      args: { id: string; input: any },
      context: Ctx,
    ) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.updateBlog(args.id, args.input);
    },
    deleteBlog: (_: unknown, args: { id: string }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.deleteBlog(args.id);
    },
    uploadBlogImage: async (_: unknown, args: { file: any }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      const { createReadStream, filename } = await args.file;
      const buffer = await streamToBuffer(createReadStream());
      return AdminBlogService.uploadBlogImage(buffer, filename);
    },

    createBlogCategory: (_: unknown, args: { input: any }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.saveCategory(args.input);
    },
    updateBlogCategory: (
      _: unknown,
      args: { id: string; input: any },
      context: Ctx,
    ) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.saveCategory(args.input, args.id);
    },
    deleteBlogCategory: (_: unknown, args: { id: string }, context: Ctx) => {
      AdminAuthService.requireAdmin(context.req);
      return AdminBlogService.deleteCategory(args.id);
    },
  },

  BlogCategory: {
    blogCount: (parent: { _count?: { blogs?: number } }) =>
      parent._count?.blogs ?? 0,
  },
};
