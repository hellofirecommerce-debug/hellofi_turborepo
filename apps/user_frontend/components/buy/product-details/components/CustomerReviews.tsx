"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, MessageSquareText, Star } from "lucide-react";
import type { ProductReview } from "../../../../lib/content/product-details/productDetails.content";

interface Props {
  reviews: ProductReview[];
  summary: { rating: number; count: number } | null;
}

function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-gray-300"}
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function CustomerReviews({ reviews, summary }: Props) {
  const scroller = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <section
      id="customer-reviews"
      className="scroll-mt-24 rounded-2xl border border-card-border bg-white p-4 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-hf-title sm:text-xl">What Customers Say</h2>
          {summary && (
            <div className="mt-1 flex items-center gap-2 text-xs">
              <Stars rating={summary.rating} />
              <span className="font-semibold text-gray-800">{summary.rating} / 5.0</span>
              <span className="text-gray-400">(Based on {summary.count} verified purchases)</span>
            </div>
          )}
        </div>
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-lg border-2 border-sell-blue px-3 py-1.5 text-xs font-semibold text-sell-blue transition hover:bg-blue-50 sm:px-4 sm:text-sm"
        >
          Write a Review
        </button>
      </div>

      {reviews.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-card-border bg-card-surface py-10 text-center">
          <MessageSquareText size={28} className="text-gray-300" />
          <p className="text-sm font-medium text-gray-600">No reviews yet</p>
          <p className="text-xs text-gray-400">Be the first to share your experience.</p>
        </div>
      ) : (
        <div className="relative mt-5">
          <div
            ref={scroller}
            className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto sm:gap-4"
          >
            {reviews.map((r) => (
              <article
                key={r.id}
                className="w-[85%] shrink-0 snap-start rounded-xl border border-card-border bg-card-surface p-4 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-sell-blue">
                      {initials(r.name)}
                    </span>
                    <span className="text-sm font-semibold text-gray-800">{r.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">{r.date}</span>
                </div>
                <div className="mt-2">
                  <Stars rating={r.rating} size={11} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">{r.text}</p>
              </article>
            ))}
          </div>

          {reviews.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous reviews"
                onClick={() => scroll(-1)}
                className="absolute -left-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white shadow-sm sm:flex"
              >
                <ChevronLeft size={16} className="text-sell-blue" />
              </button>
              <button
                type="button"
                aria-label="Next reviews"
                onClick={() => scroll(1)}
                className="absolute -right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white shadow-sm sm:flex"
              >
                <ChevronRight size={16} className="text-sell-blue" />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
