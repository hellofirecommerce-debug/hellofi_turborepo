import type { Metadata } from "next";
import { getPageMetadata, getPageSeo } from "../../lib/data/seo.data";
import { StoriesPage } from "../../components/stories/pages/StoriesPage";

export const generateMetadata = (): Promise<Metadata> =>
  getPageMetadata("/stories");

type Params = Record<string, string | string[] | undefined>;
const text = (value: Params[string], max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) || undefined : undefined;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const [params, seo] = await Promise.all([
    searchParams,
    getPageSeo("/stories"),
  ]);
  return (
    <StoriesPage
      category={text(params.category, 200)}
      search={text(params.search, 60)}
      h1={seo?.h1}
    />
  );
}
