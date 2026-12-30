// components/category-page/CategoryGrid.tsx
import Image from "next/image";
import Link from "next/link";
import {
  buyListingPath,
  buyProductsHref,
} from "../../../lib/utlils/buyProductUrl";

interface Category {
  title: string;
  image: string;
  /** category seoName */
  slug: string;
}

const CATEGORIES: Category[] = [
  {
    title: "Mobiles",
    image: "/images/buy-category/Mobile.PNG",
    slug: "mobile-phone",
  },
  {
    title: "Laptops",
    image: "/images/buy-category/Laptop.PNG",
    slug: "laptop",
  },
  {
    title: "Tablets",
    image: "/images/buy-category/Tablets.PNG",
    slug: "tablet",
  },
  {
    title: "Smart Watches",
    image: "/images/buy-category/Smartwatch.PNG",
    slug: "smart-watch",
  },
  {
    title: "Others",
    image: "/images/buy-category/Otheraccessories.PNG",
    slug: "other-accessories",
  },
];

interface Props {
  /** category of the page this is shown on */
  activeCategory?: string;
}

export function CategoryGrid({ activeCategory }: Props) {
  // accessories have no landing page; the current category is already open
  const hrefOf = (slug: string) =>
    slug === "other-accessories" || slug === activeCategory
      ? buyProductsHref(slug)
      : buyListingPath(slug);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {CATEGORIES.map(({ title, image, slug }) => (
        <Link
          key={title}
          href={hrefOf(slug)}
          className="relative block aspect-square w-full rounded-2xl overflow-hidden"
        >
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          />
        </Link>
      ))}
    </div>
  );
}
