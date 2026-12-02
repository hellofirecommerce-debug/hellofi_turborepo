"use client";

import { ShoppingBag, Zap } from "lucide-react";
import { formatINR } from "../../../../lib/utlils/format";

interface Props {
  disabled: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
  /** variant already in the cart → "Go to Cart" instead of adding again */
  inCart?: boolean;
}

/** Inline Add to Cart / Buy Now buttons (desktop + in-flow on mobile). */
export function PurchaseActions({ disabled, onAddToCart, onBuyNow, inCart }: Props) {
  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        disabled={disabled}
        onClick={onAddToCart}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sell-blue py-3 text-sm font-semibold text-white transition hover:bg-primary-light-hover disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        <ShoppingBag size={16} /> {inCart ? "Go to Cart" : "Add to Cart"}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onBuyNow}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-hf-dark py-3 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        <Zap size={16} className="fill-sell-blue text-sell-blue" /> Buy Now
      </button>
    </div>
  );
}

interface StickyProps extends Props {
  price: number;
  mrp: number;
}

/** Fixed bottom bar for phones/tablets (BottomNav is hidden on product pages). */
export function MobilePurchaseBar({ price, mrp, disabled, onAddToCart, onBuyNow, inCart }: StickyProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-card-border bg-white/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center gap-3">
        <div className="min-w-0">
          <p className="text-base font-bold leading-tight text-hf-title">{formatINR(price)}</p>
          {mrp > price && (
            <p className="text-[11px] text-gray-400 line-through">{formatINR(mrp)}</p>
          )}
        </div>
        <div className="ml-auto grid flex-1 grid-cols-2 gap-2 sm:max-w-sm">
          <button
            type="button"
            disabled={disabled}
            onClick={onAddToCart}
            className="cursor-pointer rounded-lg border-2 border-sell-blue py-2.5 text-xs font-semibold text-sell-blue transition disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 sm:text-sm"
          >
            {inCart ? "Go to Cart" : "Add to Cart"}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={onBuyNow}
            className="cursor-pointer rounded-lg bg-sell-blue py-2.5 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-300 sm:text-sm"
          >
            {disabled ? "Out of Stock" : "Buy Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
