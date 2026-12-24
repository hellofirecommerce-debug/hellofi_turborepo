// lib/data/seo.data.ts — title, description and H1 written in the admin panel
import { cache } from "react";
import type { Metadata } from "next";
import type { DocumentNode } from "graphql";
import { GET_PAGE_SEO, GET_SEO_VERSION } from "../graphql/queries/seo.queries";

export interface PageSeo {
  /** the one address this page has for Google */
  path: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  indexable: boolean;
}

export type SearchParams = Record<string, string | string[] | undefined>;

const GRAPHQL_ENDPOINT = `${process.env.NEXT_PUBLIC_BACKEND_URL}/graphql`;
const ONE_DAY = 24 * 60 * 60;
const FIVE_MINUTES = 5 * 60;
const ONE_MINUTE = 60;

// sorting, sku and tracking parameters are not different pages for Google
const FILTERS = [
  "brand",
  "price_min",
  "price_max",
  "os",
  "storage",
  "ram",
  "battery",
  "screenSize",
  "warranty",
];

async function request<T>(
  query: DocumentNode,
  variables: Record<string, unknown>,
  revalidate: number,
  version = "",
): Promise<T> {
  // the version is part of the address, so it is part of Next's cache key too
  const res = await fetch(
    version ? `${GRAPHQL_ENDPOINT}?v=${version}` : GRAPHQL_ENDPOINT,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: query.loc?.source.body, variables }),
      ...(revalidate
        ? { next: { revalidate } }
        : { cache: "no-store" as const }),
    },
  );
  if (!res.ok) throw new Error(`SEO request failed: HTTP ${res.status}`);
  const json: { data?: T; errors?: { message: string }[] } = await res.json();
  if (json.errors?.length || !json.data) {
    throw new Error(`SEO request failed: ${json.errors?.[0]?.message}`);
  }
  return json.data;
}

/** changes when staff save a text, so an edit shows on the site in a minute */
const getVersion = cache(async (): Promise<string> => {
  const data = await request<{ getSeoVersion: string }>(
    GET_SEO_VERSION,
    {},
    ONE_MINUTE,
  );
  return data.getSeoVersion;
});

const cacheTime = (path: string) => {
  if (path.includes("&")) return 0; // many filters: endless combinations
  if (path.includes("/old-")) return FIVE_MINUTES; // can hold the price
  return ONE_DAY;
};

/** null = no SEO text could be loaded; pages then show their own heading */
export const getPageSeo = cache(
  async (path: string): Promise<PageSeo | null> => {
    try {
      const data = await request<{ getPageSeo: PageSeo | null }>(
        GET_PAGE_SEO,
        { path },
        cacheTime(path),
        await getVersion(),
      );
      return data.getPageSeo;
    } catch (error) {
      console.error(error);
      return null;
    }
  },
);

/** address of a product list including its filters */
export function listingSeoPath(path: string, searchParams: SearchParams) {
  const query = new URLSearchParams();
  for (const key of FILTERS) {
    const value = searchParams[key];
    if (value) query.set(key, Array.isArray(value) ? value.join(",") : value);
  }
  return query.size ? `${path}?${query}` : path;
}

export async function getPageMetadata(path: string): Promise<Metadata> {
  const seo = await getPageSeo(path);
  if (!seo) return {};
  const { metaTitle: title, metaDescription: description } = seo;
  return {
    title,
    description,
    alternates: { canonical: seo.path },
    robots: seo.indexable ? undefined : { index: false, follow: true },
    openGraph: { type: "website", title, description, url: seo.path },
  };
}
