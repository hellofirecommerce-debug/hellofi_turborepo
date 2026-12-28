"use client";
import React, { useEffect, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { toast } from "sonner";
import {
  DATE_FILTER_OPTIONS,
  MONTHS,
  dateFilterLabel,
  type OrderDateFilterState,
} from "../../lib/orders/dateFilter";

export const selectClass =
  "w-full h-10 px-3 text-sm border border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-[3px] focus:border-[rgb(33,76,123)] focus:ring-[rgb(33,76,123)]/25";

export const FilterField: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs font-medium text-gray-500">{label}</span>
    {children}
  </div>
);

interface Props {
  value: OrderDateFilterState; // applied filter (lives in the page)
  onChange: (patch: Partial<OrderDateFilterState>) => void;
}

/** "Date Filter" dropdown + its extra fields; put it inside a grid */
export const OrderDateFields: React.FC<Props> = ({ value, onChange }) => {
  const { dateFilter, year, month, startDate, endDate } = value;
  // date fields are held locally until they are complete, then applied
  const [date, setDate] = useState<OrderDateFilterState>({
    dateFilter,
    year,
    month,
    startDate,
    endDate,
  });

  // changed from outside (chip removed, filters cleared) → show it
  useEffect(() => {
    setDate({ dateFilter, year, month, startDate, endDate });
  }, [dateFilter, year, month, startDate, endDate]);

  const updateDate = (patch: Partial<OrderDateFilterState>) => {
    const next = { ...date, ...patch };
    setDate(next);

    // wait until the needed dates are filled in
    if (next.dateFilter === "DAY" && !next.startDate) return;
    if (next.dateFilter === "CUSTOM") {
      if (!next.startDate || !next.endDate) return;
      if (next.endDate < next.startDate) {
        toast.error("End date cannot be before start date");
        return;
      }
    }
    onChange(next);
  };

  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => thisYear - i);

  return (
    <>
      <FilterField label="Date Filter">
        <select
          title="date filter"
          value={date.dateFilter}
          onChange={(e) =>
            updateDate({
              dateFilter: e.target.value as OrderDateFilterState["dateFilter"],
            })
          }
          className={selectClass}
        >
          {DATE_FILTER_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </FilterField>

      {/* date extras: same grid, right after Date Filter */}
      {date.dateFilter === "MONTH_YEAR" && (
        <FilterField label="Month">
          <select
            title="month"
            value={date.month}
            onChange={(e) => updateDate({ month: e.target.value })}
            className={selectClass}
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </FilterField>
      )}

      {(date.dateFilter === "YEAR" || date.dateFilter === "MONTH_YEAR") && (
        <FilterField label="Year">
          <select
            title="year"
            value={date.year}
            onChange={(e) => updateDate({ year: e.target.value })}
            className={selectClass}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </FilterField>
      )}

      {date.dateFilter === "DAY" && (
        <FilterField label="Date">
          <input
            type="date"
            title="day"
            value={date.startDate}
            onChange={(e) => updateDate({ startDate: e.target.value })}
            className={selectClass}
          />
        </FilterField>
      )}

      {date.dateFilter === "CUSTOM" && (
        <>
          <FilterField label="Start Date">
            <input
              type="date"
              title="start date"
              value={date.startDate}
              onChange={(e) => updateDate({ startDate: e.target.value })}
              className={selectClass}
            />
          </FilterField>
          <FilterField label="End Date">
            <input
              type="date"
              title="end date"
              value={date.endDate}
              min={date.startDate || undefined}
              onChange={(e) => updateDate({ endDate: e.target.value })}
              className={selectClass}
            />
          </FilterField>
        </>
      )}
    </>
  );
};

/** the chosen period with an × to remove it */
export const OrderDateChip: React.FC<Props> = ({ value, onChange }) => {
  if (value.dateFilter === "ALL_TIME") return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(33,76,123)] px-3 py-1 text-xs font-medium text-[rgb(33,76,123)]">
      <CalendarDays size={13} />
      {dateFilterLabel(value)}
      <button
        type="button"
        onClick={() => onChange({ dateFilter: "ALL_TIME" })}
        aria-label="Remove date filter"
        className="rounded-full hover:bg-blue-50"
      >
        <X size={13} />
      </button>
    </span>
  );
};
