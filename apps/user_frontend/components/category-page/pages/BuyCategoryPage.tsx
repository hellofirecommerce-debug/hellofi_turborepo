import { Banner } from "../shared/Banner";
import { ProductSection } from "../ProductSections";
import { ShopByBrand } from "../ShopByBrand";
import { QualityGradeSection } from "../QualityGradeSection";
import { CertificationProcessSection } from "../CertificationProcessSection";
import { EMIOptionsSection } from "../EMIOptionsSection";
import { CustomerReviewsSection } from "../CustomerReviewsSection";
import { BlogSection } from "../BlogSection";
import { ServiceHighlightsBar } from "../seperate-category/ServiceHighlightsBar";
import { CategoryGrid } from "../shared/CategoryGrid";
import { BestSellingPlatformBanner } from "../seperate-category/BestSellingPlatformBanner";
import { PriceRangeSection } from "../seperate-category/PriceRangeSection";
import { NotSureWhatToBuySection } from "../seperate-category/seo/NotSureWhatToBuySection";
import { InstagramChatBanner } from "../seperate-category/InstagramChatBanner";

import { CategoryMegaDhamakaSection } from "../seperate-category/CategoryMegaDhamakaSection";
import { ChoosingYourPathSection } from "../seperate-category/seo/ChoosingYourPathSection";
import { HowToChooseSection } from "../shared/HowToChooseSection";
import { VisitStoreSection } from "../shared/VisitStoreSection";
import { PreownedIntroSection } from "../seperate-category/seo/PreownedIntroSection";
import { WhyBuyPreownedGrid } from "../seperate-category/seo/WhyBuyPreownedGrid";
import { PreownedQuoteBanner } from "../seperate-category/seo/PreownedQuoteBanner";
import { PreownedComparisonTable } from "../seperate-category/seo/PreownedComparisonTable";
import { FAQSection } from "../../ui/FAQSection";
import { buyingFAQs } from "../../../lib/content/faqs/buying";
import { CategorySeoContentSection } from "../seperate-category/seo/CategorySeoContentSection";
import { BuyingGuideSection } from "../seperate-category/seo/BuyingGuideSection";
import { StatsSection } from "../seperate-category/seo/StatsSection";
import { PlatformComparisonSection } from "../seperate-category/seo/PlatformComparisonSection";

interface Props {
  placement: string;
  category: string; // e.g. "mobile", "laptop", "tablet", "smartwatch"
  h1?: string;
}

export function BuyCategoryPage({ placement, category, h1 }: Props) {
  return (
    <div className="min-h-dvh flex flex-col gap-6 py-10">
      <div className="max-w-7xl mx-auto px-4 w-full">
        <Banner placement={placement} />
      </div>

      <ServiceHighlightsBar />

      <div className="max-w-7xl mx-auto px-4 w-full">
        <CategoryGrid activeCategory={category} />
      </div>

      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="mostLoved" categorySlug={category} />
      </div>

      <BestSellingPlatformBanner categorySlug={category} />

      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="topSellingApple" categorySlug={category} />
      </div>

      <PriceRangeSection categorySlug={category} />

      <div className="max-w-7xl mx-auto px-4 w-full">
        <ProductSection id="topSellingNonApple" categorySlug={category} />
      </div>

      <div className="max-w-7xl mx-auto px-4 w-full">
        <ShopByBrand categorySlug={category} />
      </div>

      <NotSureWhatToBuySection categorySlug={category} />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <InstagramChatBanner />
      </div>

      <CategoryMegaDhamakaSection categorySlug={category} />
      <div className="max-w-7xl mx-auto px-4 w-full">
        <QualityGradeSection />
      </div>

      <ChoosingYourPathSection />

      <div className="max-w-7xl mx-auto px-4 w-full">
        <CertificationProcessSection />
      </div>

      <EMIOptionsSection categorySlug={category} />

      <HowToChooseSection />

      <VisitStoreSection />

      <CustomerReviewsSection />
      <BlogSection />
      <FAQSection faqs={buyingFAQs[category]} />
      <PreownedIntroSection categorySlug={category} h1={h1} />
      <WhyBuyPreownedGrid categorySlug={category} />
      <CategorySeoContentSection categorySlug={category} />
      <BuyingGuideSection categorySlug={category} />
      <StatsSection categorySlug={category} />
      <PlatformComparisonSection categorySlug={category} />
      <PreownedQuoteBanner categorySlug={category} />
      <PreownedComparisonTable categorySlug={category} />
    </div>
  );
}
