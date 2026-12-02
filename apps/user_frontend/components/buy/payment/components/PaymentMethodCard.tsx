"use client";
import {
  Banknote,
  CalendarClock,
  CreditCard,
  Landmark,
  Smartphone,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { PaymentOption, PaymentOptionId } from "../paymentOptions";

const ICONS: Record<PaymentOptionId, LucideIcon> = {
  CARD: CreditCard,
  UPI: Smartphone,
  NETBANKING: Landmark,
  EMI: CalendarClock,
  WALLET: Wallet,
  SNAPMINT: Banknote,
  COD: Truck,
};

const BADGE_TONE = {
  dark: "bg-hf-navy text-white",
  green: "bg-success text-white",
  blue: "bg-sell-blue text-white",
};

interface Props {
  option: PaymentOption;
  selected: boolean;
  disabled?: boolean;
  /** shown instead of the subtitle when disabled */
  disabledReason?: string | null;
  onSelect: () => void;
  /** extra content under the card (COD split, EMI estimate…) */
  children?: React.ReactNode;
}

export function PaymentMethodCard({ option, selected, disabled, disabledReason, onSelect, children }: Props) {
  const Icon = ICONS[option.id];
  return (
    <div
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onClick={() => !disabled && onSelect()}
      onKeyDown={(e) => !disabled && (e.key === "Enter" || e.key === " ") && onSelect()}
      className={`relative flex flex-col rounded-xl border bg-white p-4 transition ${
        disabled
          ? "cursor-not-allowed border-card-border opacity-55"
          : selected
            ? "cursor-pointer border-sell-blue ring-1 ring-sell-blue"
            : "cursor-pointer border-card-border hover:border-gray-300"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
            selected ? "bg-blue-50 text-sell-blue" : "bg-card-surface text-gray-600"
          }`}
        >
          <Icon size={18} />
        </span>
        <div className="flex items-center gap-2">
          {option.badge && (
            <span
              className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${BADGE_TONE[option.badge.tone]}`}
            >
              {option.badge.label}
            </span>
          )}
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              selected ? "border-sell-blue" : "border-gray-300"
            }`}
          >
            {selected && <span className="h-2 w-2 rounded-full bg-sell-blue" />}
          </span>
        </div>
      </div>

      <p className="mt-3 text-sm font-bold text-hf-title">{option.title}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-gray-500">
        {disabled && disabledReason ? disabledReason : option.subtitle}
      </p>

      {option.brands && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {option.brands.map((b) => (
            <span
              key={b}
              className="rounded border border-card-border bg-card-surface px-1.5 py-0.5 text-[10px] font-semibold text-gray-600"
            >
              {b}
            </span>
          ))}
        </div>
      )}

      {children && <div onClick={(e) => e.stopPropagation()}>{children}</div>}
    </div>
  );
}
