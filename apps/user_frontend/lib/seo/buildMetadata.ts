import type { Metadata } from "next";
import { IS_LIVE_SITE, SITE_NAME } from "./site";

const DEFAULT_IMAGE = "/images/home/hero-phone.jpg";

export interface SeoOptions {
  title: string;
  description?: string | null;
  /** address of the page without the domain; used for canonical and og:url */
  path: string;
  /** picture shown when the link is shared */
  image?: string | null;
  keywords?: string[];
  /** false = hidden from Google */
  index?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  authorName?: string | null;
}

/**
 * All SEO tags of a page: title, description, robots, canonical, Open Graph
 * and Twitter. Return it from `generateMetadata`; Next.js writes the tags.
 * For structured data use <JsonLd />.
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  keywords,
  index = true,
  type = "website",
  publishedTime,
  authorName,
}: SeoOptions): Metadata {
  const text = description ?? undefined;
  const images = [image || DEFAULT_IMAGE];
  const shared = {
    title,
    description: text,
    url: path,
    siteName: SITE_NAME,
    locale: "en_IN",
    images,
  };
  return {
    title,
    description: text,
    keywords: keywords?.length ? keywords : undefined,
    authors: authorName ? { name: authorName } : undefined,
    alternates: { canonical: path },
    robots: IS_LIVE_SITE
      ? { index, follow: true }
      : { index: false, follow: false },
    openGraph:
      type === "article"
        ? { ...shared, type, publishedTime }
        : { ...shared, type },
    twitter: {
      card: "summary_large_image",
      title,
      description: text,
      images,
    },
  };
}
