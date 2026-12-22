"use client";
import React, { useState, useRef, useEffect } from "react";
import { X, Calendar } from "lucide-react";
import { Input, Button, Label } from "@repo/ui";
import { FilterBar } from "../../../../components/filters/FilterBar";
import { FilterSelect } from "../../../../components/filters/FilterSelect";
import { useCategoryBrandOptions } from "../../../../components/filters/useCategoryBrandOptions";
import { InventoryFilter } from "../types";
import { STATUS_OPTIONS } from "../status";

interface InventoryFilterBarProps {
  filter: InventoryFilter;
  onChange: (key: keyof InventoryFilter, value: any) => void;
  onReset: () => void;
}

// not a real status: shows every product except the sold ones
const IN_STOCK = "IN_STOCK";
const STATUS_FILTER_OPTIONS = [
  { value: IN_STOCK, label: "In Stock (all except Sold)" },
  ...STATUS_OPTIONS,
];

const DATE_TYPE_OPTIONS = [
  { value: "all", label: "Both" },
  { value: "purchase", label: "Purchase" },
  { value: "selling", label: "Selling" },
] as const;

// local calendar date → "yyyy-mm-dd" (toISOString uses UTC, one day behind in India)
const iso = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

// each quick option returns [from, to]
const QUICK_RANGES: { label: string; range: () => [Date, Date] }[] = [
  { label: "Today", range: () => [new Date(), new Date()] },
  { label: "Yesterday", range: () => [daysAgo(1), daysAgo(1)] },
  { label: "Last 7 days", range: () => [daysAgo(7), new Date()] },
  { label: "Last 30 days", range: () => [daysAgo(30), new Date()] },
  {
    label: "This month",
    range: () => {
      const t = new Date();
      return [new Date(t.getFullYear(), t.getMonth(), 1), t];
    },
  },
  {
    label: "Last month",
    range: () => {
      const t = new Date();
      return [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 0)];
    },
  },
];

const formatDate = (val?: string) =>
  val
    ? new Date(val).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
    : "";

export const InventoryFilterBar: React.FC<InventoryFilterBarProps> = ({
  filter,
  onChange,
  onReset,
}) => {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);
  const { categoryOptions, brandOptions } = useCategoryBrandOptions(filter.categoryId, {
    filterByCategory: false,
  });

  const panelActive = !!(filter.status || filter.inStock || filter.brandId || filter.categoryId);
  const hasDateFilter = !!(filter.dateFrom || filter.dateTo);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(e.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const dateLabel =
    filter.dateFrom && filter.dateTo
      ? `${formatDate(filter.dateFrom)} — ${formatDate(filter.dateTo)}`
      : filter.dateFrom
        ? `From ${formatDate(filter.dateFrom)}`
        : filter.dateTo
          ? `Until ${formatDate(filter.dateTo)}`
          : "Date Range";

  const setDates = (from?: string, to?: string) => {
    onChange("dateFrom", from);
    onChange("dateTo", to);
    setShowDatePicker(false);
  };

  const datePicker = (
    <div className="relative" ref={datePickerRef}>
      <Button
        variant={hasDateFilter ? "default" : "outline"}
        size="md"
        onClick={() => setShowDatePicker((p) => !p)}
        className="gap-2"
      >
        <Calendar size={15} />
        <span className="hidden lg:inline max-w-[180px] truncate">{dateLabel}</span>
        <span className="lg:hidden">Date</span>
        {hasDateFilter && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setDates(undefined, undefined);
            }}
            className="ml-1 hover:opacity-70 transition-opacity"
          >
            <X size={13} />
          </span>
        )}
      </Button>

      {showDatePicker && (
        <div className="absolute top-full mt-2 right-0 z-50 bg-white border border-gray-200 rounded-xl shadow-xl p-4 w-[290px]">
          <div className="flex flex-col gap-2 mb-4">
            <Label>Date Type</Label>
            <div className="flex items-center gap-1">
              {DATE_TYPE_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  size="md"
                  variant={(filter.dateType ?? "all") === opt.value ? "default" : "outline"}
                  onClick={() => onChange("dateType", opt.value)}
                  className="flex-1 text-xs"
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {(["dateFrom", "dateTo"] as const).map((key) => (
            <div key={key} className="flex flex-col gap-1.5 mb-3">
              <Label>{key === "dateFrom" ? "From Date" : "To Date"}</Label>
              <Input
                type="date"
                value={filter[key] ?? ""}
                onChange={(e) => onChange(key, e.target.value || undefined)}
              />
            </div>
          ))}

          <div className="flex flex-col gap-1 mt-1">
            <Label>Quick Select</Label>
            <div className="flex flex-col gap-0.5 mt-1">
              {QUICK_RANGES.map((q) => (
                <Button
                  key={q.label}
                  variant="ghost"
                  size="md"
                  onClick={() => {
                    const [from, to] = q.range();
                    setDates(iso(from), iso(to));
                  }}
                  className="justify-start text-gray-600 hover:bg-gray-50 font-normal"
                >
                  {q.label}
                </Button>
              ))}
            </div>
          </div>

          {hasDateFilter && (
            <Button
              variant="outline"
              size="md"
              onClick={() => setDates(undefined, undefined)}
              className="w-full mt-3 text-red-500 border-red-200 hover:bg-red-50 hover:text-red-500"
            >
              Clear Dates
            </Button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <FilterBar
      search={{
        value: filter.search,
        onChange: (v) => onChange("search", v),
        placeholder: "Search by IMEI, order ID, product, customer...",
      }}
      hasActiveFilters={panelActive || hasDateFilter}
      panelActive={panelActive}
      onReset={onReset}
      actions={datePicker}
      columns="sm:grid-cols-3"
      defaultOpen={panelActive}
    >
      <FilterSelect
        label="Status"
        value={filter.inStock ? IN_STOCK : filter.status}
        onChange={(v) => {
          onChange("inStock", v === IN_STOCK || undefined);
          onChange("status", v === IN_STOCK ? undefined : v);
        }}
        options={STATUS_FILTER_OPTIONS}
        allLabel="All Status"
      />
      <FilterSelect
        label="Brand"
        value={filter.brandId}
        onChange={(v) => onChange("brandId", v)}
        options={brandOptions}
        allLabel="All Brands"
      />
      <FilterSelect
        label="Category"
        value={filter.categoryId}
        onChange={(v) => onChange("categoryId", v)}
        options={categoryOptions}
        allLabel="All Categories"
      />
    </FilterBar>
  );
};
