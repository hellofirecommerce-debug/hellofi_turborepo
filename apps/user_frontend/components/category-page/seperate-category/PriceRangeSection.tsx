// components/category-page/seperate-category/PriceRangeSection.tsx
import { buyProductsHref } from "../../../lib/utlils/buyProductUrl";
import { PriceRangeGrid } from "./PriceRangeGrid";

interface PriceImage {
  image: string;
  /** products up to this price */
  max?: number;
  /** products from this price */
  min?: number;
}

const ROOT = "/images/buy-category";

const PRICE_IMAGES: Record<string, PriceImage[]> = {
  "mobile-phone": [
    { image: `${ROOT}/mobiles/under-15000.png`, max: 15000 },
    { image: `${ROOT}/mobiles/under-30000.png`, max: 30000 },
    { image: `${ROOT}/mobiles/under-50000.png`, max: 50000 },
    { image: `${ROOT}/mobiles/above-50000.png`, min: 50000 },
  ],
  laptop: [
    { image: `${ROOT}/laptops/laptop_under_20000.PNG`, max: 20000 },
    { image: `${ROOT}/laptops/laptop_under_40000.PNG`, max: 40000 },
    { image: `${ROOT}/laptops/laptop_under_70000.PNG`, max: 70000 },
    { image: `${ROOT}/laptops/laptop_over_70000.PNG`, min: 70000 },
  ],
  tablet: [
    { image: `${ROOT}/tablets/Tablets_Under_20000.PNG`, max: 20000 },
    { image: `${ROOT}/tablets/Tablets_Under_40000.PNG`, max: 40000 },
    { image: `${ROOT}/tablets/Tablets_Under-70000.PNG`, max: 70000 },
    { image: `${ROOT}/tablets/Tablets_Above_70000.PNG`, min: 70000 },
  ],
  "smart-watch": [
    {
      image: `${ROOT}/smart-watches/Smart_Watches_Under_10000.PNG`,
      max: 10000,
    },
    {
      image: `${ROOT}/smart-watches/Smart_Watches_Under_20000.PNG`,
      max: 20000,
    },
    {
      image: `${ROOT}/smart-watches/Smart_Watches_Under_30000.PNG`,
      max: 30000,
    },
    {
      image: `${ROOT}/smart-watches/Smart_Watches_Above_30000.PNG`,
      min: 30000,
    },
  ],
};

const label = ({ min, max }: PriceImage) =>
  max
    ? `Under ₹${max.toLocaleString("en-IN")}`
    : `Above ₹${min?.toLocaleString("en-IN")}`;

interface Props {
  categorySlug: string;
}

export function PriceRangeSection({ categorySlug }: Props) {
  const images = PRICE_IMAGES[categorySlug];

  if (!images) return null;

  return (
    <PriceRangeGrid
      tiles={images.map((item) => ({
        image: item.image,
        alt: label(item),
        href: buyProductsHref(categorySlug, {
          price_min: item.min,
          price_max: item.max,
        }),
      }))}
    />
  );
}
