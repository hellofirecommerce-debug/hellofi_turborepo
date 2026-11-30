"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Heart, Maximize2 } from "lucide-react";
import { ImageViewer } from "./ImageViewer";
import type { BuyingProductImageDetail } from "../../../../lib/types/buying/buyingProductDetails.types";
import { largeImage, thumbImage } from "../../../../lib/utlils/productDetails.utils";
import { formatINR } from "../../../../lib/utlils/format";

interface Props {
  images: BuyingProductImageDetail[];
  productName: string;
  savings: number;
  liveLink?: string | null;
}

export function ProductGallery({ images, productName, savings, liveLink }: Props) {
  const [active, setActive] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = images.length;
  const current = images[active] ?? images[0];
  const mainSrc = current ? largeImage(current) : null;

  const go = (dir: 1 | -1) => {
    if (count < 2) return;
    setActive((i) => (i + dir + count) % count);
  };

  return (
    <div className="rounded-2xl border border-card-border bg-white p-3 sm:p-4">
      {/* Main image */}
      <div
        className="group relative aspect-square sm:aspect-[4/3] w-full overflow-hidden rounded-xl bg-card-surface"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchStartX.current = null;
        }}
      >
        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          <span className="rounded-full bg-sell-blue px-2.5 py-1 text-[10px] font-semibold text-white sm:text-[11px]">
            Certified Pre-Owned
          </span>
          {savings > 0 && (
            <span className="rounded-full bg-hf-dark px-2.5 py-1 text-[10px] font-semibold text-white sm:text-[11px]">
              Save {formatINR(savings)}
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3 z-10 flex flex-col items-end gap-2">
          <button
            type="button"
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            onClick={() => setWishlisted((w) => !w)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:bg-white"
          >
            <Heart
              size={18}
              className={wishlisted ? "fill-red-600 text-red-600" : "text-gray-500"}
            />
          </button>
          {liveLink ? (
            <a
              href={liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-md border border-orange-300 bg-white px-2 py-1 text-[10px] font-medium text-gray-700 sm:text-[11px]"
            >
              <Camera size={12} className="text-orange-500" />
              Actual Images
            </a>
          ) : (
            <span className="flex items-center gap-1.5 rounded-md border border-orange-300 bg-white px-2 py-1 text-[10px] font-medium text-gray-700 sm:text-[11px]">
              <Camera size={12} className="text-orange-500" />
              Actual Images
            </span>
          )}
        </div>

        {mainSrc ? (
          <button
            type="button"
            aria-label="Open image viewer"
            onClick={() => setViewerOpen(true)}
            className="absolute inset-0 cursor-zoom-in"
          >
            <span className="absolute inset-0 m-auto block h-[78%] w-[78%]">
              <Image
                key={mainSrc}
                src={mainSrc}
                alt={current?.alt || productName}
                fill
                priority
                className="object-contain"
                sizes="(max-width: 1024px) 90vw, 50vw"
              />
            </span>
            <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm">
              <Maximize2 size={15} />
            </span>
          </button>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            {productName}
          </div>
        )}

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight size={18} />
            </button>
            {/* Dots (mobile) */}
            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:hidden">
              {images.map((img, i) => (
                <span
                  key={img.id}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? "w-4 bg-sell-blue" : "w-1.5 bg-gray-300"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="scrollbar-hide mt-3 flex gap-2 overflow-x-auto sm:gap-3">
          {images.map((img, i) => {
            const src = thumbImage(img);
            return (
              <button
                key={img.id}
                type="button"
                aria-label={`Show image ${i + 1}`}
                onClick={() => setActive(i)}
                className={`relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-card-surface transition sm:h-[72px] sm:w-[72px] ${
                  i === active
                    ? "border-sell-blue"
                    : "border-card-border hover:border-gray-300"
                }`}
              >
                {src && (
                  <Image
                    src={src}
                    alt={img.alt || `${productName} ${i + 1}`}
                    fill
                    className="object-contain p-1"
                    sizes="72px"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {viewerOpen && count > 0 && (
        <ImageViewer
          images={images}
          index={active}
          productName={productName}
          onIndexChange={setActive}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </div>
  );
}
