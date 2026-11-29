// components/sell/sell-category-page/components/SellFAQSection.tsx
import { FAQList } from "../../../ui/FAQList";
import { sellingFAQs } from "../../../../lib/content/faqs/selling";

interface Props {
  categorySlug: string;
}

export function SellFAQSection({ categorySlug }: Props) {
  const faqs = sellingFAQs[categorySlug];
  if (!faqs?.length) return null;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:py-16">
      <p className="inline-flex rounded-full bg-sell-blue/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-sell-blue sm:text-xs">
        Got Questions?
      </p>
      <h2 className="mt-3 text-2xl font-extrabold text-black sm:text-3xl lg:text-4xl">
        Frequently Asked Questions
      </h2>
      <span className="mt-4 mb-8 block h-1 w-16 rounded-full bg-gradient-to-r from-sell-blue to-[#38BDF8]" />

      <FAQList faqs={faqs} initialVisible={5} />
    </section>
  );
}
