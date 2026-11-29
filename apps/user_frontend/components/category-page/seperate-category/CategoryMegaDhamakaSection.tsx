// components/category-page/seperate-category/CategoryMegaDhamakaSection.tsx
import { MegaDhamakaSection } from "../shared/MegaDhamakaSection";
import type { Product } from "../ProductCard";
import { toProductCard } from "../../../lib/utlils/toProductCard";
import { getBuyingProductsBySection } from "../../../lib/data/buyingProduct.data";

interface Props {
  categorySlug?: string;
}

export async function CategoryMegaDhamakaSection({ categorySlug }: Props) {
  const items = await getBuyingProductsBySection({ section: "MEGA_DHAMAKA", categorySlug });

  if (!items.length) return null;

  const products: Product[] = items.map(toProductCard);

  return (
    <MegaDhamakaSection
      products={products}
      endsAt="2026-07-27T23:59:59Z"
      totalUnits={250}
      unitsRemaining={17}
    />
  );
}
