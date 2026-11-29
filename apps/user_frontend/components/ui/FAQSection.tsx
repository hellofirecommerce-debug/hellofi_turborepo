// components/ui/FAQSection.tsx
// "Got Questions? / Frequently Asked Questions" block used on buy pages.
import { FAQList } from "./FAQList";
import type { FAQItem } from "../../lib/content/faqs/types";

interface Props {
  faqs: FAQItem[] | undefined;
}

export function FAQSection({ faqs }: Props) {
  if (!faqs?.length) return null;

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-primary sm:text-xs">
        Got Questions?
      </p>
      <h2 className="mb-6 text-xl font-bold text-black sm:mb-8 sm:text-2xl lg:text-3xl">
        Frequently Asked Questions
      </h2>
      <FAQList faqs={faqs} />
    </section>
  );
}
