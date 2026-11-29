// components/ui/FAQList.tsx
// Accordion list of FAQs (one open at a time), with optional "Load more".
"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { FAQAccordionItem } from "./FAQAccordionItem";
import type { FAQItem } from "../../lib/content/faqs/types";

interface Props {
  faqs: FAQItem[];
  /** show only this many until "Load more" is pressed */
  initialVisible?: number;
}

export function FAQList({ faqs, initialVisible }: Props) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(!initialVisible);

  const limit = initialVisible ?? faqs.length;
  const visible = showAll ? faqs : faqs.slice(0, limit);

  return (
    <>
      <div className="flex flex-col gap-3 sm:gap-4">
        {visible.map((faq, i) => (
          <motion.div
            key={faq.id}
            // first batch renders instantly; items revealed by "Load more" animate in
            initial={i >= limit ? { opacity: 0, y: 12 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: Math.max(0, (i - limit) * 0.05), ease: "easeOut" }}
          >
            <FAQAccordionItem
              question={faq.question}
              answer={faq.answer}
              isOpen={openId === faq.id}
              onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
            />
          </motion.div>
        ))}
      </div>

      {!showAll && faqs.length > limit && (
        <div className="mt-8 flex justify-center sm:mt-10">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-sell-blue bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-sell-blue shadow-sm transition-all duration-300 hover:bg-sell-blue hover:text-white hover:shadow-lg hover:shadow-blue-500/25"
          >
            Load More FAQ
            <ChevronDown
              size={14}
              className="transition-transform duration-300 group-hover:translate-y-0.5"
            />
          </button>
        </div>
      )}
    </>
  );
}
