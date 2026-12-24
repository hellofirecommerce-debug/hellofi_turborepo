import { Banner } from "../shared/Banner";
import { ProductSection } from "../ProductSections";
import { TrustBadgeStrip } from "../TrustBadgeStrip";
import { CategoryGrid } from "../shared/CategoryGrid";
import { ShopByBudget } from "../ShopByBudget";
import { ShopByBrand } from "../ShopByBrand";
import { LaptopDealsSection } from "../LaptopDealsSection";
import { QualityGradeSection } from "../QualityGradeSection";
import { CertificationProcessSection } from "../CertificationProcessSection";
import { PremiumLuxSection } from "../PremiumLuxSection";
import { EMIOptionsSection } from "../EMIOptionsSection";
import { CustomerReviewsSection } from "../CustomerReviewsSection";
import { BlogSection } from "../BlogSection";
import { FAQSection } from "../../ui/FAQSection";
import { preownedFAQs } from "../../../lib/content/faqs/general";
import { CertifiedPreownedSection } from "../CertifiedPreownedSection";
import { KeyFeaturesSection } from "../KeyFeaturesSection";

interface Props {
  placement: string;
  categorySlug?: string;
  h1?: string;
}

export function BuyGadgetsPage({ placement, categorySlug, h1 }: Props) {
  return (
    <div className="min-h-dvh flex flex-col gap-6 py-10">
      <div className="max-w-7xl mx-auto px-4 w-full">
        <Banner placement={placement} />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <TrustBadgeStrip />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <CategoryGrid />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="mostLoved" categorySlug={categorySlug} />
      </div>
      <ShopByBudget />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="phonesPeopleLove" />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ShopByBrand />
      </div>

      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="topSellingLaptops" />
      </div>
      <LaptopDealsSection />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <QualityGradeSection />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <CertificationProcessSection />
      </div>
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="tablets" />
      </div>
      <PremiumLuxSection />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="smartwatches" />
      </div>
      <EMIOptionsSection />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="otherGadgets" />
      </div>
      <CustomerReviewsSection />
      <BlogSection />
      <FAQSection faqs={preownedFAQs} />
      <CertifiedPreownedSection h1={h1} />
      <KeyFeaturesSection />
    </div>
  );
}
