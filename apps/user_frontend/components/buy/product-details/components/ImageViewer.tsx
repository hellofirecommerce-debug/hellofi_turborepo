"use client";
/* eslint-disable @next/next/no-img-element -- plain <img> so the box matches the
   rendered image exactly (needed for the magnifier and pinch-zoom maths) */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { BuyingProductImageDetail } from "../../../../lib/types/buying/buyingProductDetails.types";
import { largeImage, thumbImage } from "../../../../lib/utlils/productDetails.utils";

interface Props {
  images: BuyingProductImageDetail[];
  index: number;
  productName: string;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

const LENS = 240; // desktop magnifier size (px)
const LENS_ZOOM = 2.5;
const MAX_ZOOM = 4;
const TAP_ZOOM = 2.5;

type Point = { x: number; y: number };
const distance = (a: { clientX: number; clientY: number }, b: { clientX: number; clientY: number }) =>
  Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function ImageViewer({ images, index, productName, onIndexChange, onClose }: Props) {
  const [mounted, setMounted] = useState(false);
  const count = images.length;
  const current = images[index];
  const src = current ? largeImage(current) : null;

  const go = (dir: 1 | -1) => count > 1 && onIndexChange((index + dir + count) % count);

  // portal target + body scroll lock + keyboard
  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} images`}
    >
      <div
        className="relative flex h-full max-h-[860px] w-full max-w-[1350px] flex-col overflow-hidden rounded-2xl bg-white lg:h-[88vh] lg:flex-row lg:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-600 transition hover:bg-gray-100 lg:right-6 lg:top-6"
        >
          <X size={24} />
        </button>

        {/* ── Main image ── */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-3 pt-16 lg:p-12">
          {src && (
            <ZoomableImage
              key={src}
              src={src}
              alt={current?.alt || `${productName} ${index + 1}`}
              onSwipe={go}
            />
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => go(-1)}
                className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white shadow-sm transition hover:bg-gray-50 lg:flex"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => go(1)}
                className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white shadow-sm transition hover:bg-gray-50 lg:flex"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <p className="pointer-events-none absolute bottom-1 left-0 right-0 text-center text-[11px] text-gray-400 lg:hidden">
            Pinch or double-tap to zoom
          </p>
        </div>

        {/* ── Thumbnails: strip on mobile, 2-column grid on desktop ── */}
        {count > 1 && (
          <div className="shrink-0 border-t border-card-border lg:w-[360px] lg:border-l lg:border-t-0 lg:border-gray-800 lg:my-10">
            <div className="scrollbar-hide flex gap-2 overflow-x-auto p-3 lg:grid lg:max-h-full lg:grid-cols-2 lg:content-start lg:gap-3 lg:overflow-y-auto lg:px-10 lg:pt-14">
              {images.map((img, i) => {
                const thumb = thumbImage(img);
                return (
                  <button
                    key={img.id}
                    type="button"
                    aria-label={`Show image ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => onIndexChange(i)}
                    className={`h-20 w-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-white p-1.5 transition lg:h-[126px] lg:w-full ${
                      i === index
                        ? "border-sell-blue"
                        : "border-card-border hover:border-gray-300"
                    }`}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={img.alt || `${productName} ${i + 1}`}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Mouse: a magnifier lens follows the cursor.
 * Touch: pinch / double-tap to zoom, drag to pan, swipe to change image.
 */
function ZoomableImage({
  src,
  alt,
  onSwipe,
}: {
  src: string;
  alt: string;
  onSwipe: (dir: 1 | -1) => void;
}) {
  const imgRef = useRef<HTMLImageElement>(null);

  // ── desktop magnifier ──
  const [lens, setLens] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !imgRef.current) return;
    const r = imgRef.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x < 0 || y < 0 || x > r.width || y > r.height) return setLens(null);
    setLens({ x, y, w: r.width, h: r.height });
  };

  // ── touch zoom / pan ──
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  // no easing while a finger is down, so pan/pinch track the finger exactly
  const [touching, setTouching] = useState(false);
  const gesture = useRef<{
    startDist: number;
    startScale: number;
    startTouch: Point;
    startView: { scale: number; x: number; y: number };
    moved: boolean;
  } | null>(null);
  const lastTap = useRef(0);

  // keep the zoomed image covering its box (no empty edges while panning)
  const bound = (scale: number, x: number, y: number) => {
    const el = imgRef.current;
    if (!el || scale <= 1) return { scale: 1, x: 0, y: 0 };
    const maxX = (el.offsetWidth * (scale - 1)) / 2;
    const maxY = (el.offsetHeight * (scale - 1)) / 2;
    return { scale, x: clamp(x, -maxX, maxX), y: clamp(y, -maxY, maxY) };
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const [a, b] = [e.touches[0], e.touches[1]];
    if (!a) return;
    setTouching(true);
    gesture.current = {
      startDist: b ? distance(a, b) : 0,
      startScale: view.scale,
      startTouch: { x: a.clientX, y: a.clientY },
      startView: view,
      moved: false,
    };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const g = gesture.current;
    const [a, b] = [e.touches[0], e.touches[1]];
    if (!g || !a) return;

    if (b && g.startDist) {
      // pinch
      const scale = clamp(
        (g.startScale * distance(a, b)) / g.startDist,
        1,
        MAX_ZOOM,
      );
      g.moved = true;
      setView((v) => bound(scale, v.x, v.y));
    } else if (g.startView.scale > 1) {
      // pan
      g.moved = true;
      setView(
        bound(
          g.startView.scale,
          g.startView.x + (a.clientX - g.startTouch.x),
          g.startView.y + (a.clientY - g.startTouch.y),
        ),
      );
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const g = gesture.current;
    const t = e.changedTouches[0];
    if (!g || !t || e.touches.length > 0) return;
    gesture.current = null;
    setTouching(false);

    const dx = t.clientX - g.startTouch.x;
    const dy = t.clientY - g.startTouch.y;

    // swipe to change image (only when not zoomed)
    if (g.startView.scale === 1 && view.scale === 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx < 0 ? 1 : -1);
      return;
    }

    // double tap: zoom in on the tapped point, or back out
    if (!g.moved && Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const now = Date.now();
      if (now - lastTap.current < 300 && imgRef.current) {
        lastTap.current = 0;
        if (view.scale > 1) return setView({ scale: 1, x: 0, y: 0 });
        const r = imgRef.current.getBoundingClientRect();
        const px = t.clientX - (r.left + r.width / 2);
        const py = t.clientY - (r.top + r.height / 2);
        setView(bound(TAP_ZOOM, -px * (TAP_ZOOM - 1), -py * (TAP_ZOOM - 1)));
      } else {
        lastTap.current = now;
      }
    }
  };

  // lens placement: centred on the cursor, kept inside the image
  const lensStyle = lens && (() => {
    const cx = clamp(lens.x, LENS / 2, lens.w - LENS / 2);
    const cy = clamp(lens.y, LENS / 2, lens.h - LENS / 2);
    return {
      left: cx - LENS / 2,
      top: cy - LENS / 2,
      width: LENS,
      height: LENS,
      backgroundImage: `url("${src}")`,
      backgroundSize: `${lens.w * LENS_ZOOM}px ${lens.h * LENS_ZOOM}px`,
      backgroundPosition: `${-(lens.x * LENS_ZOOM - LENS / 2)}px ${-(lens.y * LENS_ZOOM - LENS / 2)}px`,
    };
  })();

  return (
    <div
      className="relative flex h-full w-full touch-none select-none items-center justify-center overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="relative inline-flex max-h-full max-w-full">
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          draggable={false}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setLens(null)}
          className={`max-h-[calc(100dvh-220px)] max-w-full rounded-2xl object-contain lg:max-h-[calc(88vh-6rem)] lg:rounded-3xl ${
            touching ? "" : "transition-transform duration-150 ease-out"
          } ${
            lens ? "cursor-none" : "cursor-zoom-in"
          }`}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        />
        {lensStyle && (
          <div
            aria-hidden
            className="pointer-events-none absolute hidden rounded-2xl border border-white/70 bg-no-repeat shadow-2xl lg:block"
            style={lensStyle}
          />
        )}
      </div>
    </div>
  );
}
