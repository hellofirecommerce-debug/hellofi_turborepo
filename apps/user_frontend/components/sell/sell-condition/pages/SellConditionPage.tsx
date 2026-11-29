import { StepperHeader } from "../../sell-product-pages/components/StepperHeader";
import { PageBreadcrumb } from "../../../ui/PageBreadcrumb";
import { sellBreadcrumb } from "../../../../lib/utlils/sellBreadcrumb";
import { ConditionClient } from "../components/ConditionClient";
import { toImageUrl } from "../../../../lib/utlils/image";

interface Props {
  categorySlug: string;
  brandSlug: string;
  variantSlug: string;
  product: any;
  variant: any;
}

export function SellConditionPage({
  categorySlug,
  brandSlug,
  variantSlug,
  product,
  variant,
}: Props) {
  const ram = variant.ram ?? (product.isConstantRam ? product.ram : null);
  const spec = [variant.storage, ram].filter(Boolean).join(" / ");
  const deviceName = `${product.productName}${spec ? ` · ${spec}` : ""}`;

  // 👇 Remove the 'sell-old-' prefix
  const cleanCategorySlug = categorySlug.replace(/^sell-old-/, "");

  return (
    <div className="min-h-dvh bg-[#F8FAFF]">
      <StepperHeader currentStep={3} />
      <div className="mx-auto w-full max-w-5xl px-4 py-6">
        <PageBreadcrumb
          animate
          className="mb-3 sm:mb-6"
          items={sellBreadcrumb({
            categorySlug,
            brandSlug,
            brandName: product.brand?.name,
            trail: [
              {
                label: deviceName,
                href: `/${categorySlug}/${brandSlug}/${variantSlug}`,
              },
              { label: "Device Condition" },
            ],
          })}
        />
        <ConditionClient
          productId={product.id}
          variantId={variant.id}
          categorySlug={cleanCategorySlug} // 👈 Pass the clean slug to the Client
          brandSlug={brandSlug}
          productSlug={variantSlug}
          deviceName={deviceName}
          image={toImageUrl(product.image) ?? ""}
          changeHref={`/${categorySlug}/${brandSlug}/${product.productSeoName}`}
        />
      </div>
    </div>
  );
}
