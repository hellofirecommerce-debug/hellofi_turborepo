import React from "react";
import { formatINR } from "../../../../../lib/orders/format";
import type { BuyingOrdersSummary, PaymentFilter } from "../types";

interface Props {
  summary?: BuyingOrdersSummary;
  active: PaymentFilter;
  onSelect: (filter: PaymentFilter) => void;
}

/** counts for the chosen dates and search; a click filters the table */
export const PaymentSummaryCards: React.FC<Props> = ({
  summary,
  active,
  onSelect,
}) => {
  const cards: {
    filter: PaymentFilter;
    label: string;
    count?: number;
    note?: string;
  }[] = [
    { filter: "ALL", label: "All Orders", count: summary?.totalOrders },
    {
      filter: "TO_COLLECT",
      label: "Payment Pending",
      count: summary?.toCollectCount,
      note: summary && `${formatINR(summary.toCollectAmount)} to collect`,
    },
    { filter: "PAID", label: "Fully Paid", count: summary?.paidCount },
    {
      filter: "UNPAID",
      label: "Waiting for Payment",
      count: summary?.unpaidCount,
    },
    { filter: "FAILED", label: "Failed", count: summary?.failedCount },
    {
      filter: "REFUND_PENDING",
      label: "Refund Pending",
      count: summary?.refundPendingCount,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => (
        <button
          key={c.filter}
          type="button"
          onClick={() => onSelect(c.filter)}
          aria-pressed={active === c.filter}
          className={`flex flex-wrap items-baseline justify-between gap-x-2 rounded-lg border px-3 py-2 text-left transition-colors ${
            active === c.filter
              ? "border-[rgb(33,76,123)] bg-blue-50"
              : "border-gray-200 bg-white hover:bg-gray-50"
          }`}
        >
          <span className="text-xs text-gray-500">{c.label}</span>
          <span className="text-base font-semibold text-gray-900">
            {c.count ?? "—"}
          </span>
          {c.note && (
            <span className="w-full text-xs font-medium text-amber-700">
              {c.note}
            </span>
          )}
        </button>
      ))}
    </div>
  );
};
