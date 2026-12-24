import SeoService from "../../../services/common/seo.service";
import { getSeoVersion } from "../../../lib/redis/seoCache";

export const resolvers = {
  Query: {
    getSeoVersion: () => getSeoVersion(),
    getPageSeo: (_: unknown, { path }: { path: string }) =>
      SeoService.getPageSeo(path),
  },
};
