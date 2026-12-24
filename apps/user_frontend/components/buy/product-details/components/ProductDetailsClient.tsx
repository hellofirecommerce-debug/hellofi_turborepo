"use client";

import { useCallback, useMemo, useState } from "react";
import { useAddToCart } from "../../cart/hooks/useAddToCart";
import type {
  BuyingProductDetail,
  BuyingVariantDetail,
} from "../../../../lib/types/buying/buyingProductDetails.types";
import {
  availableQty,
  buildSpecGroups,
  isInStock,
  pickDefaultVariant,
} from "../../../../lib/utlils/productDetails.utils";
import { WARRANTY_META } from "../../../../lib/constants/buying";
import { calculateDiscount } from "../../../../lib/utlils/calculateDiscount";
import {
  PLACEHOLDER_REVIEWS,
  REVIEW_SUMMARY,
} from "../../../../lib/content/product-details/productDetails.content";
import { ProductGallery } from "./ProductGallery";
import { TrustBadges } from "./TrustBadges";
import { ProductInfoCard } from "./ProductInfoCard";
import { StockAlert } from "./StockAlert";
import { VariantSelector } from "./VariantSelector";
import { QualityCertificate } from "./QualityCertificate";
import { ProductTabs } from "./ProductTabs";
import { PolicyLinks } from "./PolicyLinks";
import { CheckBeforeYouBuy } from "./CheckBeforeYouBuy";
import { DeliveryChecker } from "./DeliveryChecker";
import { OffersAccordion } from "./OffersAccordion";
import { ExchangeBanner } from "./ExchangeBanner";
import { MobilePurchaseBar, PurchaseActions } from "./PurchaseActions";
import { CustomerReviews } from "./CustomerReviews";

interface Props {
  product: BuyingProductDetail;
  initialSku?: string;
  h1?: string;
}

export function ProductDetailsClient({ product, initialSku, h1 }: Props) {
  const [variant, setVariant] = useState<BuyingVariantDetail>(() =>
    pickDefaultVariant(product.variants, initialSku),
  );

  // keep ?sku= in the URL so a selection is shareable, without a server round-trip
  const selectVariant = useCallback((v: BuyingVariantDetail) => {
    setVariant(v);
    const url = new URL(window.location.href);
    url.searchParams.set("sku", v.sku);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const inStock = isInStock(variant);
  const available = availableQty(variant);
  const { savings } = calculateDiscount(variant.mrp, variant.price);
  const title = variant.storage
    ? `${product.productName} (${variant.storage})`
    : product.productName;

  // fall back to any variant's images if the selected one has none
  const images = useMemo(() => {
    if (variant.images.length) return variant.images;
    return product.variants.find((v) => v.images.length)?.images ?? [];
  }, [variant, product.variants]);

  const specGroups = useMemo(
    () => buildSpecGroups(product.specifications, variant),
    [product.specifications, variant],
  );

  // logged out → AuthModal first, item is added right after login
  const { addToCart, adding, authModal, isInCart } = useAddToCart();
  const inCart = isInCart(variant.id);
  const onAddToCart = () => addToCart(variant.id);
  const onBuyNow = () => addToCart(variant.id, { goToCart: true });

  const warranty = WARRANTY_META[variant.warrantyType];
  const warrantyLabel = warranty?.badge ?? warranty?.label ?? "Warranty";

  return (
    <>
      {/*
        Mobile/tablet: one column, children reordered with `order-*`
        (column wrappers use `display: contents` below lg).
        Desktop (lg+): 7 / 5 two-column grid.
      */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        {/* ── Left column ── */}
        <div className="contents lg:col-span-7 lg:flex lg:flex-col lg:gap-5">
          <div className="order-1 lg:order-none">
            <ProductGallery
              key={variant.id}
              images={images}
              productName={product.productName}
              savings={savings}
              liveLink={variant.liveLink}
            />
          </div>
          <div className="order-6 lg:order-none">
            <TrustBadges warrantyLabel={warrantyLabel} />
          </div>
          <div className="order-11 lg:order-none">
            <ProductTabs
              description={product.productSubtitle}
              productSpec={variant.productSpec}
              whatsExtra={variant.whatsExtra}
              warrantyDescription={variant.warrantyDescription}
              specGroups={specGroups}
              whatsInTheBox={variant.whatsInTheBox}
              reviewCount={REVIEW_SUMMARY?.count ?? PLACEHOLDER_REVIEWS.length}
            />
          </div>
          <div className="order-12 lg:order-none">
            <PolicyLinks />
          </div>
          <div className="order-13 lg:order-none">
            <CheckBeforeYouBuy productTitle={title} />
          </div>
        </div>

        {/* ── Right column ── */}
        <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-4">
          <div className="order-2 lg:order-none">
            <ProductInfoCard productName={product.productName} variant={variant} h1={h1} />
          </div>
          <div className="order-3 lg:order-none">
            <StockAlert inStock={inStock} available={available} />
          </div>
          <div className="order-4 lg:order-none">
            <VariantSelector
              variants={product.variants}
              selected={variant}
              onSelect={selectVariant}
            />
          </div>
          <div className="order-7 lg:order-none">
            <QualityCertificate batteryCapacity={variant.batteryCapacity} />
          </div>
          <div className="order-8 lg:order-none">
            <DeliveryChecker />
          </div>
          <div className="order-9 lg:order-none">
            <OffersAccordion />
          </div>
          <div className="order-10 lg:order-none">
            <ExchangeBanner />
          </div>
          <div className="hidden lg:block">
            <PurchaseActions
              disabled={!inStock || adding}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
              inCart={inCart}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 sm:mt-8">
        <CustomerReviews reviews={PLACEHOLDER_REVIEWS} summary={REVIEW_SUMMARY} />
      </div>

      <MobilePurchaseBar
        price={variant.price}
        mrp={variant.mrp}
        disabled={!inStock || adding}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        inCart={inCart}
      />
      {authModal}
    </>
  );
}
