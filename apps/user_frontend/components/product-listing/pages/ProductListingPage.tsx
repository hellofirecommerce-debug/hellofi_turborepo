// components/product-listing/pages/ProductListingPage.tsx
import {
  getAvailableFilters,
  getFilteredBuyingProducts,
} from "../../../lib/data/buyingProduct.data";

import { ListingHeader } from "../ListingHeader";
import { FilterSidebar } from "../FilterSidebar";
import { MobileFilterBar } from "../MobileFilterBar";
import { ProductGrid } from "../ProductGrid";
import { GradeExplainerSection } from "../GradeExplainerSection";
import { BrandComparisonSection } from "../BrandComparisonSection";
import { PhoneInsightsSection } from "../PhoneInsightsSection";
import { PhoneGuideSection } from "../PhoneGuideSection";
import { FAQSection } from "../../ui/FAQSection";
import { buildListingFilter } from "../../../lib/utlils/listingFilter";
import { getListingGuide } from "../../../lib/content/listing-guides";
import { listingFAQs } from "../../../lib/content/faqs/general";

interface Props {
  categorySlug?: string;
  title: string;
  searchParams: Record<string, string | string[] | undefined>;
}

const SUBTITLE =
  "Looking for reliable and preowned devices at the best prices? HelloFi offers quality checked certified affordable preowned electronics from leading brands including Apple, Samsung, OnePlus, Xiaomi, Vivo, Oppo, Google Pixel, and more.";

export async function ProductListingPage({
  categorySlug,
  title,
  searchParams,
}: Props) {
  const filters = await getAvailableFilters(
    categorySlug ? [categorySlug] : undefined,
  );

  if (!filters) return null;

  const initialFilter = buildListingFilter((key) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value.join(",") : value;
  }, categorySlug);

  const initialData = await getFilteredBuyingProducts(initialFilter);

  // price pages with their own SEO text show it instead of the general one
  const guide = getListingGuide(initialFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-20 sm:pb-6">
      <ListingHeader
        title={title}
        subtitle={guide?.intro ?? [SUBTITLE]}
        trust={guide?.trust}
        totalCount={initialData.total ?? initialData.items.length}
        activeCategory={categorySlug}
      />

      <div className="flex items-start gap-5">
        <div className="hidden sm:block w-[25%] shrink-0 self-stretch">
          <FilterSidebar filters={filters} />
        </div>

        <div className="w-full sm:w-[75%] min-w-0">
          <ProductGrid
            categorySlug={categorySlug}
            initialItems={initialData.items}
            initialNextCursor={initialData.nextCursor}
            initialHasMore={initialData.hasMore}
          />
        </div>
      </div>

      <div className="mt-6 sm:mt-8 flex flex-col gap-6 sm:gap-8">
        {guide ? (
          <PhoneGuideSection
            guide={guide}
            priceMin={initialFilter.priceMin}
            priceMax={initialFilter.priceMax}
          />
        ) : (
          <>
            <GradeExplainerSection />
            <BrandComparisonSection />
            <PhoneInsightsSection />
            <FAQSection faqs={listingFAQs} />
          </>
        )}
      </div>

      <MobileFilterBar filters={filters} />
    </div>
  );
}
