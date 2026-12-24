import AdminSeoService from "../../../services/admin/admin.seo.service";

// access is checked by protect(..., "SEO") in graphql/index.ts
export const resolvers = {
  Query: {
    adminSeoTemplates: () => AdminSeoService.getTemplates(),
    adminSeoPages: (_: unknown, { input }: { input: any }) =>
      AdminSeoService.getPages(input),
    adminSeoPageByLink: (_: unknown, { link }: { link: string }) =>
      AdminSeoService.getPageByLink(link),
  },

  Mutation: {
    saveSeoTemplate: (_: unknown, { input }: { input: any }) =>
      AdminSeoService.saveTemplate(input),
    resetSeoTemplate: (_: unknown, { pageType }: { pageType: string }) =>
      AdminSeoService.resetTemplate(pageType),
    saveSeoPage: (_: unknown, args: { link: string; input: any }) =>
      AdminSeoService.savePage(args.link, args.input),
    resetSeoPage: (_: unknown, { path }: { path: string }) =>
      AdminSeoService.resetPage(path),
  },
};
