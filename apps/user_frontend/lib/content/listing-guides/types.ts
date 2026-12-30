import type { FAQItem } from "../faqs/types";

export interface GuideSection {
  title: string;
  text: string[];
  /** "Battery: check the …" */
  points: { label: string; text: string }[];
}

/** SEO text of one product list page */
export interface ListingGuide {
  /** short promises in the blue strip under the heading */
  trust: string[];
  intro: string[];
  sections: GuideSection[];
  bestSellers: { title: string; items: string[] };
  faqs: FAQItem[];
  closing: { title: string; text: string[] };
}
