import type { MetadataRoute } from "next";
import { IS_LIVE_SITE } from "../lib/seo/site";

// /robots.txt: only the live site may be crawled, never test.hellofi.in.
// AdsBot-Google ignores "*", so it is named as well.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: IS_LIVE_SITE
      ? { userAgent: "*", allow: "/" }
      : { userAgent: ["*", "Googlebot", "AdsBot-Google"], disallow: "/" },
  };
}
