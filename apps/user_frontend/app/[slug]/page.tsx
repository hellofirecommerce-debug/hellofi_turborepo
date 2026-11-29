import { notFound } from "next/navigation";
import { SellCategoryPage } from "../../components/sell/sell-category-page/SellCategoryPage";
import { BuyGadgetsPage } from "../../components/category-page/pages/BuyGadgetsPage";
import { BuyCategoryPage } from "../../components/category-page/pages/BuyCategoryPage";
import { Banner } from "../../components/category-page/shared/Banner";
import { getBuyRoute, getSellRoute } from "../../lib/constants/routes";

export default async function DynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // ── /buy-used-<category> ──
  if (slug.startsWith("buy-used-")) {
    const info = getBuyRoute(slug);
    if (!info) notFound();

    if (info.category === null) {
      return <BuyGadgetsPage placement={info.placement} categorySlug={undefined} />;
    }

    return <BuyCategoryPage placement={info.placement} category={info.category} />;
  }

  // ── /sell-old-<category>, /sell-other-accessories ──
  if (slug.startsWith("sell-old-") || slug.startsWith("sell-other-")) {
    const info = getSellRoute(slug);
    if (!info) notFound();

    return <SellCategoryPage placement={info.placement} category={info.category} />;
  }

  notFound();
}
