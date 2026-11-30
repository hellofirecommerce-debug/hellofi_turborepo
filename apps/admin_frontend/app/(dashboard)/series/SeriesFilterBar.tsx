"use client";
import React from "react";
import { FilterBar } from "../../../components/filters/FilterBar";
import { FilterSelect } from "../../../components/filters/FilterSelect";
import { useCategoryBrandOptions } from "../../../components/filters/useCategoryBrandOptions";

interface SeriesFilter {
  search?: string;
  brandId?: string;
  categoryId?: string;
  page?: number;
  pageSize?: number;
}

interface Props {
  filter: SeriesFilter;
  onChange: (key: keyof SeriesFilter, value: any) => void;
  onReset: () => void;
}

export const SeriesFilterBar: React.FC<Props> = ({ filter, onChange, onReset }) => {
  const { categoryOptions, brandOptions } = useCategoryBrandOptions(filter.categoryId);

  return (
    <FilterBar
      search={{
        value: filter.search,
        onChange: (v) => onChange("search", v),
        placeholder: "Search by series name...",
      }}
      hasActiveFilters={!!(filter.brandId || filter.categoryId)}
      onReset={onReset}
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
    </FilterBar>
  );
};
