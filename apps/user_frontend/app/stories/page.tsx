import type { Metadata } from "next";
import { StoriesPage } from "../../components/stories/pages/StoriesPage";

export const metadata: Metadata = {
  title: "Stories: Buying Guides & Selling Tips | HelloFi",
  description:
    "Guides, tips and real experiences for buying and selling pre-owned phones, laptops and gadgets.",
};

type Params = Record<string, string | string[] | undefined>;
const text = (value: Params[string], max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) || undefined : undefined;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  return (
    <StoriesPage category={text(params.category, 200)} search={text(params.search, 60)} />
  );
}
