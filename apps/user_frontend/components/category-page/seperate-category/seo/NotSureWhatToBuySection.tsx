// components/category-page/shared/NotSureWhatToBuySection.tsx
import Image from "next/image";
import Link from "next/link";
import { buyProductsHref } from "../../../../lib/utlils/buyProductUrl";
import { ArrowRight } from "lucide-react";

interface BuyerGuideCard {
  image: string;
  subtitle: string;
  /** products to show, per category; a card is only drawn where it is set */
  filters: Record<string, Record<string, number>>;
}

const BUYER_GUIDE_CARDS: BuyerGuideCard[] = [
  {
    image: "/images/buy-category/mobiles/Camera.png",
    subtitle: "Pro-grade photography",
    filters: { "mobile-phone": { camera_min: 48 } },
  },
  {
    image: "/images/buy-category/mobiles/Battery.png",
    subtitle: "Long Lasting Battery",
    filters: { "mobile-phone": { battery_min: 5000 } },
  },
  {
    image: "/images/buy-category/mobiles/AI.png",
    subtitle: "Best Experience",
    filters: {
      "mobile-phone": { ram_min: 12 },
      tablet: { ram_min: 8 },
      laptop: { ram_min: 16 },
    },
  },
  {
    image: "/images/buy-category/mobiles/Students.png",
    subtitle: "Budget Friendly",
    filters: {
      "mobile-phone": { price_max: 25000 },
      tablet: { price_max: 25000 },
      laptop: { price_max: 45000 },
    },
  },
];

interface Props {
  categorySlug: string;
}

export function NotSureWhatToBuySection({ categorySlug }: Props) {
  const cards = BUYER_GUIDE_CARDS.flatMap(({ filters, ...card }) => {
    const filter = filters[categorySlug];
    return filter
      ? [{ ...card, href: buyProductsHref(categorySlug, filter) }]
      : [];
  });
  if (!cards.length) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 w-full text-center">
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-black mb-2">
        Not Sure What to Buy?
      </h2>
      <p className="text-xs sm:text-sm text-gray-500 mb-1.5">
        Discover the best devices for your budget and usage needs.
      </p>
      <div
        className="w-10 h-0.5 mx-auto mb-5 sm:mb-6"
        style={{ backgroundColor: "#002F94" }}
      />

      <div
        className={`grid grid-cols-2 gap-2.5 sm:gap-3 ${cards.length > 2 ? "sm:grid-cols-4" : "max-w-sm mx-auto"}`}
      >
        {cards.map(({ image, subtitle, href }) => (
          <Link
            key={subtitle}
            href={href}
            className="group bg-white border border-card-border rounded-xl p-3 sm:p-4 flex flex-col items-center text-center gap-1.5"
          >
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden">
              <Image
                src={image}
                alt={subtitle}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
            <p className="text-[9px] sm:text-[10px] text-gray-400">
              {subtitle}
            </p>
            <span
              className="flex items-center gap-0.5 text-[10px] sm:text-xs font-semibold group-hover:underline mt-0.5"
              style={{ color: "#002F94" }}
            >
              Shop Now
              <ArrowRight size={11} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
