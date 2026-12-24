import type { MetadataRoute } from "next";

// /robots.txt: the admin panel is never for search engines, also when live.
// AdsBot-Google ignores "*", so it is named as well.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: ["*", "Googlebot", "AdsBot-Google"],
      disallow: "/",
    },
  };
}
