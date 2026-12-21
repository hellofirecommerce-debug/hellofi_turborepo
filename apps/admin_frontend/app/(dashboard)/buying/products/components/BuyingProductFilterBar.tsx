"use client";
import React from "react";
import { FilterBar } from "../../../../../components/filters/FilterBar";
import { FilterSelect } from "../../../../../components/filters/FilterSelect";
import { useCategoryBrandOptions } from "../../../../../components/filters/useCategoryBrandOptions";
import { BuyingProductFilter } from "../types";

interface Props {
  filter: BuyingProductFilter;
  onChange: (key: keyof BuyingProductFilter, value: any) => void;
  onReset: () => void;
}

// ── Placements are mutually exclusive: one select value ↔ one filter field ──
const PLACEMENTS: {
  value: string;
  label: string;
  key: keyof BuyingProductFilter;
  set: string | boolean;
}[] = [
  { value: "MOST_LOVED", label: "Most Loved This Week", key: "featuredSection", set: "MOST_LOVED" },
  { value: "PEOPLE_LOVE", label: "Phones People Are Loving", key: "featuredSection", set: "PEOPLE_LOVE" },
  { value: "TOP_SELLING", label: "Top Selling", key: "isTopSelling", set: true },
  { value: "GAMING", label: "Gaming", key: "isGaming", set: true },
  { value: "MEGA_DHAMAKA", label: "Mega Dhamaka", key: "isMegaDhamaka", set: true },
  { value: "LUXE", label: "Luxe", key: "isLuxe", set: true },
];
const PLACEMENT_KEYS = [...new Set(PLACEMENTS.map((p) => p.key))];

const STOCK_OPTIONS = [
  { value: "IN_STOCK", label: "In Stock" },
  { value: "OUT_OF_STOCK", label: "Out of Stock" },
];

export const BuyingProductFilterBar: React.FC<Props> = ({ filter, onChange, onReset }) => {
  const { categoryOptions, brandOptions } = useCategoryBrandOptions(filter.categoryId);

  const placement = PLACEMENTS.find((p) => filter[p.key] === p.set)?.value;

  const setPlacement = (value?: string) => {
    PLACEMENT_KEYS.forEach((k) => onChange(k, undefined));
    const p = PLACEMENTS.find((x) => x.value === value);
    if (p) onChange(p.key, p.set);
  };

  return (
    <FilterBar
      search={{
        value: filter.search,
        onChange: (v) => onChange("search", v),
        placeholder: "Search by product name or slug...",
      }}
      hasActiveFilters={
        !!(filter.brandId || filter.categoryId || placement || filter.availability !== undefined)
      }
      onReset={onReset}
      columns="sm:grid-cols-2 lg:grid-cols-4"
      defaultOpen={
        !!(filter.brandId || filter.categoryId || placement || filter.availability !== undefined)
      }
    >
      <FilterSelect
        label="Category"
        value={filter.categoryId}
        onChange={(v) => {
          onChange("categoryId", v);
          onChange("brandId", undefined);
        }}
        options={categoryOptions}
        allLabel="All Categories"
      />
      <FilterSelect
        label="Brand"
        value={filter.brandId}
        onChange={(v) => onChange("brandId", v)}
        options={brandOptions}
        allLabel="All Brands"
        disabled={!filter.categoryId}
        disabledLabel="Select category first"
      />
      <FilterSelect
        label="Placement"
        value={placement}
        onChange={setPlacement}
        options={PLACEMENTS}
        allLabel="All"
      />
      <FilterSelect
        label="Stock"
        value={filter.availability}
        onChange={(v) => onChange("availability", v)}
        options={STOCK_OPTIONS}
        allLabel="All"
      />
    </FilterBar>
  );
};
