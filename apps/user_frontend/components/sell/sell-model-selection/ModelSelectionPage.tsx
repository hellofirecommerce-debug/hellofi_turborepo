import { TrustBadgeStrip } from "./components/TrustBadgeStrip";
import { ModelSelectionClient } from "./components/ModelSelectionClient";
import { getSeriesByBrandSeoName } from "../../../lib/data/series.data";
import { getSellingProductsByBrand } from "../../../lib/data/sellingProduct.data";
import { MotionProvider, Reveal } from "@repo/ui";

interface Props {
  categorySlug: string;
  brandSlug: string;
  /** H1 */
  title: string;
}

export async function ModelSelectionPage({
  categorySlug,
  brandSlug,
  title,
}: Props) {
  const [series, firstPage] = await Promise.all([
    getSeriesByBrandSeoName(brandSlug, categorySlug),
    getSellingProductsByBrand(brandSlug, categorySlug, 0, 10),
  ]);

  return (
    <MotionProvider>
      <div className="page-bg flex flex-col">
        <div className="max-w-7xl mx-auto px-4 w-full py-6 lg:pt-10">
          <Reveal y={8}>
            <nav className="text-xs text-gray-500 mb-2">
              Home &gt; Sell {categorySlug} &gt; {brandSlug} &gt; Select Model
            </nav>
          </Reveal>

          <Reveal y={8} delay={0.06}>
            <h1 className="text-xl sm:text-2xl font-bold text-primary mb-6">
              {title}
            </h1>
          </Reveal>

          <TrustBadgeStrip />

          <ModelSelectionClient
            brandSlug={brandSlug}
            categorySlug={categorySlug}
            series={series}
            initialItems={firstPage.items}
            initialHasMore={firstPage.hasMore}
          />
        </div>
      </div>
    </MotionProvider>
  );
}
