"use client";
// Edit ONE variant of a buying product (fields + images) without
// re-submitting the whole product or its other variants.
import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@repo/ui";
import { CreateBuyingVariantInput } from "@repo/validations";
import { PageHeader } from "../../../../../../../../components/ui/PageHeader";
import { GET_BUYING_PRODUCT_BY_ID } from "../../../../../../../../lib/graphql/queries/buyingProduct.queries";
import { UPDATE_BUYING_VARIANT } from "../../../../../../../../lib/graphql/mutations/buyingProduct.mutations";
import { BuyingProductVariantCard } from "../../../../components/BuyingProductVariantCard";
import {
  sanitizeVariantInput,
  splitVariantImages,
  toVariantForm,
  toVariantImageState,
} from "../../../../components/variantForm";
import { BuyingProduct, VariantImageState } from "../../../../types";

export default function EditBuyingVariantPage() {
  const router = useRouter();
  const { id, variantId } = useParams<{ id: string; variantId: string }>();

  const { data, loading } = useQuery<{ getBuyingProductById: BuyingProduct }>(
    GET_BUYING_PRODUCT_BY_ID,
    { variables: { id }, fetchPolicy: "cache-and-network" },
  );

  const product = data?.getBuyingProductById;
  const index = product?.variants.findIndex((v) => v.id === variantId) ?? -1;
  const saved = index >= 0 ? product!.variants[index] : undefined;

  const [form, setForm] = useState<CreateBuyingVariantInput | null>(null);
  const [images, setImages] = useState<VariantImageState>({ images: [], defaultImageIndex: 0 });

  // load the saved variant into the form once
  useEffect(() => {
    if (saved && !form) {
      setForm(toVariantForm(saved));
      setImages(toVariantImageState(saved));
    }
  }, [saved, form]);

  const [updateVariant, { loading: saving }] = useMutation(UPDATE_BUYING_VARIANT, {
    refetchQueries: [{ query: GET_BUYING_PRODUCT_BY_ID, variables: { id } }],
    onCompleted() {
      toast.success("Variant updated. New images are processed in the background.");
      router.push("/buying/products");
    },
    onError(err) {
      toast.error(err.message || "Failed to update variant");
    },
  });

  const handleSave = async () => {
    if (!form) return;
    if (!form.variantSubtitle?.trim()) {
      toast.error("Variant subtitle is required");
      return;
    }

    const { newFiles, existingImageKeys, defaultImageIndex, total } = splitVariantImages(images);
    if (total === 0) {
      toast.error("A variant must have at least one image");
      return;
    }

    await updateVariant({
      variables: {
        variantId,
        input: sanitizeVariantInput({ ...form, variantKey: variantId }),
        images: newFiles,
        existingImageKeys,
        defaultImageIndex,
      },
    });
  };

  if (loading && !product) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="w-6 h-6 border-2 border-gray-200 border-t-[rgb(33,76,123)] rounded-full animate-spin" />
      </div>
    );
  }

  if (!product || !saved) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-400 text-sm">
        Variant not found.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        lastUpdated={{ entity: "BUYING_PRODUCT", id }}
        title={`Edit Variant ${index + 1}`}
        breadcrumbs={[
          { label: "Buying" },
          { label: "All Products", href: "/buying/products" },
          { label: product.productName, href: `/buying/products/edit/${id}` },
          { label: `Variant ${index + 1}` },
        ]}
      />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm">
        <span className="font-semibold text-gray-900">{product.productName}</span>
        <span className="text-gray-500">
          SKU <span className="font-mono text-gray-700">{saved.sku}</span>
        </span>
        <span className="text-gray-500">
          {product.variants.length} variant(s) — only this one is changed
        </span>
      </div>

      {form && (
        <BuyingProductVariantCard
          variant={form}
          index={index}
          isExpanded
          showRemove={false}
          imgState={images}
          onToggle={() => {}}
          onRemove={() => {}}
          onUpdate={(key, value) => setForm((prev) => (prev ? { ...prev, [key]: value } : prev))}
          onImagesChange={(list) => setImages((prev) => ({ ...prev, images: list }))}
          onDefaultChange={(defaultImageIndex) =>
            setImages((prev) => ({ ...prev, defaultImageIndex }))
          }
        />
      )}

      <div className="flex justify-end gap-3 pb-6">
        <Button variant="outline" size="md" onClick={() => router.push("/buying/products")}>
          Cancel
        </Button>
        <Button size="md" onClick={handleSave} disabled={saving || !form} className="min-w-40">
          {saving ? "Saving..." : "Update Variant"}
        </Button>
      </div>
    </div>
  );
}
