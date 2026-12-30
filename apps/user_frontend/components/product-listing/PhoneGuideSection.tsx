// components/product-listing/PhoneGuideSection.tsx
// SEO text of the phone price pages, shown under the products.
import Link from "next/link";
import type { ListingGuide } from "../../lib/content/listing-guides/types";
import {
  buyListingPath,
  buyProductsHref,
} from "../../lib/utlils/buyProductUrl";
import { FAQSection } from "../ui/FAQSection";

const phones = (filters: Record<string, string | number>) =>
  buyProductsHref("mobile-phone", filters);

const BUDGETS = [
  {
    label: "Secondhand Phones Under ₹15,000",
    href: phones({ price_max: 15000 }),
  },
  {
    label: "Secondhand Phones Under ₹30,000",
    href: phones({ price_max: 30000 }),
  },
  {
    label: "Secondhand Phones Under ₹50,000",
    href: phones({ price_max: 50000 }),
  },
  {
    label: "Secondhand Phones Above ₹50,000",
    href: phones({ price_min: 50000 }),
  },
];

const BRANDS = [
  { label: "Apple iPhone", href: phones({ brand: "apple" }) },
  { label: "Samsung Galaxy", href: phones({ brand: "samsung" }) },
  { label: "Vivo", href: phones({ brand: "vivo" }) },
  { label: "Oppo", href: phones({ brand: "oppo" }) },
  { label: "Motorola", href: phones({ brand: "motorola" }) },
  { label: "Google Pixel", href: phones({ brand: "google" }) },
  { label: "OnePlus", href: phones({ brand: "oneplus" }) },
  { label: "Xiaomi/Redmi/Poco", href: phones({ brand: "xiaomi,redmi,poco" }) },
  { label: "Realme", href: phones({ brand: "realme" }) },
];

const CATEGORIES = [
  { label: "Used Laptops", href: buyListingPath("laptop") },
  { label: "Used Tablets", href: buyListingPath("tablet") },
  { label: "Used Smartwatches", href: buyListingPath("smart-watch") },
];

const card = "rounded-xl border border-card-border bg-white p-4 sm:p-6";
const heading = "text-base font-bold text-black sm:text-lg";
const body = "text-xs leading-relaxed text-gray-600 sm:text-sm";

function LinkRow({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h2 className={heading}>{title}</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="rounded-full border border-card-border bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:border-primary hover:text-primary sm:text-sm"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

interface Props {
  guide: ListingGuide;
  /** this page itself is left out of "Browse By Budget" */
  priceMin?: number;
  priceMax?: number;
}

export function PhoneGuideSection({ guide, priceMin, priceMax }: Props) {
  const current = phones({
    ...(priceMin && { price_min: priceMin }),
    ...(priceMax && { price_max: priceMax }),
  });

  return (
    <>
      {guide.sections.map((section) => (
        <section key={section.title} className={card}>
          <h2 className={heading}>{section.title}</h2>
          {section.text.map((text) => (
            <p key={text} className={`mt-2 ${body}`}>
              {text}
            </p>
          ))}
          {section.points.length > 0 && (
            <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {section.points.map((point) => (
                <li key={point.label} className={body}>
                  <strong className="font-semibold text-black">
                    {point.label}:
                  </strong>{" "}
                  {point.text}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <section className={card}>
        <h2 className={heading}>{guide.bestSellers.title}</h2>
        <p className={`mt-1 ${body}`}>
          Ranked using recent HelloFi sales/ordering data.
        </p>
        <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {guide.bestSellers.items.map((name, i) => (
            <li
              key={name}
              className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5 text-xs font-medium text-black sm:text-sm"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                {i + 1}
              </span>
              {name}
            </li>
          ))}
        </ol>
      </section>

      <FAQSection faqs={guide.faqs} />

      <section className={card}>
        <h2 className={heading}>{guide.closing.title}</h2>
        {guide.closing.text.map((text) => (
          <p key={text} className={`mt-2 ${body}`}>
            {text}
          </p>
        ))}
      </section>

      <LinkRow
        title="Browse By Budget"
        links={BUDGETS.filter((b) => b.href !== current)}
      />
      <LinkRow title="Popular Mobile Brands" links={BRANDS} />
      <LinkRow title="Explore Other Categories" links={CATEGORIES} />
    </>
  );
}
