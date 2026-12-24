// pages/SellVariantPage.tsx
import { StepperHeader } from "../components/StepperHeader";
import { PageBreadcrumb } from "../../../ui/PageBreadcrumb";
import { sellBreadcrumb } from "../../../../lib/utlils/sellBreadcrumb";
import { ProductMediaPanel } from "../components/ProductMediaPanel";
import { PriceRangeCard } from "../components/PriceRangeCard";
import { QuickSummarySection } from "../components/seo/QuickSummarySection";
import { OtherVariantsSection } from "../components/seo/OtherVariantsSection";
import { VisitStoreSection } from "../components/seo/VisitStoreSection";
import { sizeToSlug } from "../../../../lib/utlils/sellSlug";
import type {
  SellingProductDetail,
  SellingVariantItem,
} from "../../../../lib/data/sellingProduct.data";
import { MotionProvider, Reveal } from "@repo/ui";

interface Props {
  categorySlug: string;
  brandSlug: string;
  product: SellingProductDetail;
  variant: SellingVariantItem;
  h1?: string;
}

export function SellVariantPage({
  categorySlug,
  brandSlug,
  product,
  variant,
  h1,
}: Props) {
  const needsRam = !product.isConstantRam;
  const ram = variant.ram ?? (product.isConstantRam ? product.ram : null);
  const variantLabel = [ram ? `${ram} RAM` : null, variant.storage]
    .filter(Boolean)
    .join(" / ");
  const title =
    ram || variant.storage
      ? `${product.productName} (${[ram, variant.storage].filter(Boolean).join("/")})`
      : product.productName;
  const heading = h1 ?? `Sell ${title}`;
  const formattedPrice = `₹${Math.round(variant.productPrice).toLocaleString("en-IN")}`;

  const otherVariants = product.variants
    .filter((v) => v.id !== variant.id)
    .map((v) => {
      const ramForSlug = needsRam ? v.ram : product.ram;
      const slugParts = [
        product.productSeoName,
        ramForSlug ? sizeToSlug(ramForSlug) : null,
        sizeToSlug(v.storage),
      ].filter(Boolean);
      const ramLabel = needsRam ? v.ram : product.ram;
      const specLabel = [ramLabel, v.storage].filter(Boolean).join(" / ");
      return {
        label: `${product.productName} ${specLabel}`,
        shortLabel: specLabel,
        href: `/${categorySlug}/${brandSlug}/${slugParts.join("-")}`,
      };
    });

  // URL of the current variant page → the condition step lives under it
  const ramForSlug = needsRam ? variant.ram : product.ram;
  const currentSlugParts = product.hasVariants
    ? [
        product.productSeoName,
        ramForSlug ? sizeToSlug(ramForSlug) : null,
        variant.storage ? sizeToSlug(variant.storage) : null,
      ].filter(Boolean)
    : [product.productSeoName];
  const conditionHref = `/${categorySlug}/${brandSlug}/${currentSlugParts.join("-")}/device-condition`;

  return (
    <MotionProvider>
      <div className="page-bg">
        <StepperHeader currentStep={2} />
        <div className="max-w-7xl mx-auto px-4 w-full py-6">
          <PageBreadcrumb
            animate
            className="mb-3 sm:mb-6"
            items={sellBreadcrumb({
              categorySlug,
              brandSlug,
              brandName: product.brand.name,
              trail: [
                {
                  label: product.productName,
                  href: `/${categorySlug}/${brandSlug}/${product.productSeoName}`,
                },
                { label: title },
              ],
            })}
          />
          <Reveal y={20}>
            <div className="rounded-none md:rounded-2xl border-0 md:border md:border-gray-200 bg-transparent md:bg-white p-0 md:p-5 lg:p-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-4 md:gap-0 lg:gap-4 md:divide-x md:divide-gray-100">
                <div className="md:pr-5 lg:pr-5">
                  <ProductMediaPanel
                    image={product.image}
                    alt={title}
                    heading={heading}
                  />
                </div>

                <div className="md:pl-5 lg:pr-5">
                  <div className="hidden md:block">
                    {/* the H1 is the mobile title in ProductMediaPanel */}
                    <p className="text-2xl font-bold text-gray-900">
                      {heading}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Get {formattedPrice} with Free Doorstep Pickup and Instant
                      Payment.
                    </p>
                  </div>

                  <div className=" mt-0 sm:mt-12">
                    <PriceRangeCard
                      low={variant.productPrice}
                      ctaLabel="Get Your Price"
                      ctaHref={conditionHref}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
          <div className="mt-6 flex flex-col gap-6">
            <QuickSummarySection
              productName={product.productName}
              low={variant.productPrice}
            />
            <OtherVariantsSection
              productName={product.productName}
              variants={otherVariants}
            />
            <VisitStoreSection />
          </div>
        </div>
      </div>
    </MotionProvider>
  );
}
