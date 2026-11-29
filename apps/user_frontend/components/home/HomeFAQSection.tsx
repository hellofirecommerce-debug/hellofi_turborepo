import { FAQAccordion } from "../ui/FAQAccordion";
import { homeFAQs } from "../../lib/content/faqs/general";

export function HomeFAQSection() {
  return (
    <FAQAccordion
      faqs={homeFAQs}
      eyebrow="Got Questions?"
      title={
        <>
          Frequently
          <br />
          Asked
          <br />
          <span className="text-primary">Questions</span>
        </>
      }
      subtitle={
        <>
          Can&apos;t find the answer you&apos;re looking for?
          <br />
          Reach out to our customer support team.
        </>
      }
      supportHref="/support"
    />
  );
}
