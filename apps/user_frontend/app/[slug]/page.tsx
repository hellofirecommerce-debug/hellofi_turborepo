import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SellCategoryPage } from "../../components/sell/sell-category-page/SellCategoryPage";
import { BuyGadgetsPage } from "../../components/category-page/pages/BuyGadgetsPage";
import { BuyCategoryPage } from "../../components/category-page/pages/BuyCategoryPage";
import { Banner } from "../../components/category-page/shared/Banner";
import { getBuyRoute, getSellRoute } from "../../lib/constants/routes";
import { getPageMetadata, getPageSeo } from "../../lib/data/seo.data";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!getBuyRoute(slug) && !getSellRoute(slug)) return {};
  return getPageMetadata(`/${slug}`);
}

export default async function DynamicPage({ params }: Props) {
  const { slug } = await params;

  // ── /buy-used-<category> ──
  if (slug.startsWith("buy-used-")) {
    const info = getBuyRoute(slug);
    if (!info) notFound();

    const h1 = (await getPageSeo(`/${slug}`))?.h1;

    if (info.category === null) {
      return (
        <BuyGadgetsPage placement={info.placement} categorySlug={undefined} h1={h1} />
      );
    }

    return (
      <BuyCategoryPage placement={info.placement} category={info.category} h1={h1} />
    );
  }

  // ── /sell-old-<category>, /sell-other-accessories ──
  if (slug.startsWith("sell-old-") || slug.startsWith("sell-other-")) {
    const info = getSellRoute(slug);
    if (!info) notFound();

    const h1 = (await getPageSeo(`/${slug}`))?.h1;
    return (
      <SellCategoryPage placement={info.placement} category={info.category} h1={h1} />
    );
  }

  notFound();
}
