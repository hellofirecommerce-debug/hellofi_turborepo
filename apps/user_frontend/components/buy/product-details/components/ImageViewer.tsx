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

// desktop magnifier: 200px rounded lens showing the image at 500%,
// free to reach every edge of the image (half the lens may overhang)
const LENS = 200;
const LENS_BG_SIZE = "500%";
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

  // keep the active thumbnail in view (mobile strip / desktop list)
  const thumbsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    thumbsRef.current?.children[index]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [index]);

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 lg:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} images`}
    >
      {/* full screen on mobile; centred max-w-6xl card on desktop */}
      <div
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-white lg:h-[90vh] lg:max-h-[800px] lg:max-w-6xl lg:flex-row lg:rounded-2xl lg:p-8"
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

        {/* ── Main image: 65% on desktop, divider on the right ── */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-3 pt-14 lg:w-[65%] lg:flex-none lg:border-r lg:border-black lg:py-2 lg:pl-2 lg:pr-8">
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

        {/* ── Thumbnails: strip on mobile, wrapping list on desktop (35%) ── */}
        {count > 1 && (
          <div className="shrink-0 border-t border-card-border lg:flex lg:w-[35%] lg:min-h-0 lg:flex-col lg:border-t-0 lg:pl-8 lg:pt-14">
            <div
              ref={thumbsRef}
              className="scrollbar-hide flex gap-2 overflow-x-auto p-2 lg:flex-wrap lg:content-start lg:overflow-y-auto lg:overflow-x-hidden lg:p-0 lg:pb-2"
            >
              {images.map((img, i) => {
                const thumb = thumbImage(img);
                return (
                  <button
                    key={img.id}
                    type="button"
                    aria-label={`Show image ${i + 1}`}
                    aria-current={i === index}
                    onClick={() => onIndexChange(i)}
                    className={`h-[94px] w-[94px] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-white p-1.5 transition ${
                      i === index
                        ? "border-2 border-sell-blue"
                        : "border-[1.5px] border-gray-300 hover:border-gray-400"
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
  // bg = cursor position in % of the image; left/top = lens box, centred on the
  // cursor and allowed to overhang by half so every edge can be magnified
  const [lens, setLens] = useState<{ bg: string; left: number; top: number } | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !imgRef.current) return;
    const { left, top, width, height } = imgRef.current.getBoundingClientRect();
    const mx = e.clientX - left;
    const my = e.clientY - top;
    if (mx < 0 || my < 0 || mx > width || my > height) return setLens(null);

    setLens({
      bg: `${(mx / width) * 100}% ${(my / height) * 100}%`,
      left: clamp(mx - LENS / 2, -LENS / 2, width - LENS / 2),
      top: clamp(my - LENS / 2, -LENS / 2, height - LENS / 2),
    });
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
          className={`max-h-[calc(100dvh-190px)] max-w-full cursor-crosshair rounded-2xl object-contain lg:max-h-[70vh] ${
            touching ? "" : "transition-transform duration-150 ease-out"
          }`}
          style={{
            transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
          }}
        />
        {lens && (
          <div
            aria-hidden
            className="pointer-events-none absolute hidden rounded-2xl bg-no-repeat shadow-xl lg:block"
            style={{
              width: LENS,
              height: LENS,
              left: lens.left,
              top: lens.top,
              backgroundImage: `url("${src}")`,
              backgroundSize: LENS_BG_SIZE,
              backgroundPosition: lens.bg,
            }}
          />
        )}
      </div>
    </div>
  );
}
