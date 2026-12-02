"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "../../../../lib/types/buying/cart.types";
import { conditionLabel, WARRANTY_META } from "../../../../lib/constants/buying";
import { formatINR } from "../../../../lib/utlils/format";
import { toImageUrl } from "../../../../lib/utlils/image";
import { buyProductUrl } from "../../../../lib/utlils/buyProductUrl";

interface Props {
  item: CartItem;
  busy: boolean;
  onQuantity: (quantity: number) => void;
  onToggle: (selected: boolean) => void;
  onRemove: () => void;
}

export function CartItemCard({ item, busy, onQuantity, onToggle, onRemove }: Props) {
  const image = toImageUrl(item.image);
  const href = `${buyProductUrl(item.productSlug, item.categorySeoName)}?sku=${encodeURIComponent(item.sku)}`;
  const specs = [item.color, item.storage, item.ram].filter(Boolean).join(" | ");
  const warranty = WARRANTY_META[item.warrantyType]?.label ?? item.warrantyType;
  const maxQty = Math.max(1, item.availableQuantity);
  const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <article
      className={`flex gap-3 rounded-xl border bg-white p-3 transition sm:gap-4 sm:p-4 ${
        item.isAvailable ? "border-card-border" : "border-red-200 bg-red-50/40"
      }`}
    >
      {/* include in checkout */}
      <input
        type="checkbox"
        aria-label={`Include ${item.productName} in checkout`}
        checked={item.isSelected && item.isAvailable}
        disabled={!item.isAvailable || busy}
        onChange={(e) => onToggle(e.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-sell-blue disabled:cursor-not-allowed"
      />

      <Link
        href={href}
        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-card-surface sm:h-28 sm:w-28"
      >
        {image && (
          <Image src={image} alt={item.productName} fill sizes="112px" className="object-contain p-1.5" />
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={href}
            className="line-clamp-2 text-sm font-semibold text-sell-blue hover:underline sm:text-base"
          >
            {item.productName}
          </Link>
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-hf-title sm:text-base">{formatINR(item.price)}</p>
            {off > 0 && (
              <p className="text-[11px] text-gray-400">
                <span className="line-through">{formatINR(item.mrp)}</span>{" "}
                <span className="font-semibold text-success">{off}% off</span>
              </p>
            )}
          </div>
        </div>

        {specs && <p className="mt-1 text-xs text-gray-500">{specs}</p>}
        <p className="mt-0.5 text-xs text-gray-500">
          Condition: {conditionLabel(item.condition)} | Warranty: {warranty}
        </p>

        {!item.isAvailable && (
          <p className="mt-1.5 text-xs font-semibold text-red-600">
            Sold out — remove it to continue
          </p>
        )}
        {item.exceedsStock && (
          <p className="mt-1.5 text-xs font-semibold text-amber-600">
            Only {item.availableQuantity} left — you&apos;ll be billed for {item.availableQuantity}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          {/* quantity */}
          <div className="flex items-center rounded-lg border border-card-border">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={busy || item.quantity <= 1}
              onClick={() => onQuantity(item.quantity - 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={14} />
            </button>
            <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={busy || !item.isAvailable || item.quantity >= maxQty}
              onClick={() => onQuantity(item.quantity + 1)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onRemove}
            className="flex cursor-pointer items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 size={13} />
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}
