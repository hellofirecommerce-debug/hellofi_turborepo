"use client";
import React, { useEffect } from "react";
import { useLazyQuery } from "@apollo/client/react";
import { GET_SERIES } from "../../../../../lib/graphql/queries/series.queries";
import { FilterBar } from "../../../../../components/filters/FilterBar";
import { FilterSelect, toOptions } from "../../../../../components/filters/FilterSelect";
import { useCategoryBrandOptions } from "../../../../../components/filters/useCategoryBrandOptions";
import { SellingProductFilter } from "../types";

interface Props {
  filter: SellingProductFilter;
  onChange: (key: keyof SellingProductFilter, value: any) => void;
  onReset: () => void;
}

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

export const SellingProductFilterBar: React.FC<Props> = ({ filter, onChange, onReset }) => {
  const { categoryOptions, brandOptions } = useCategoryBrandOptions(filter.categoryId);
  const [fetchSeries, { data: seriesData }] = useLazyQuery<{
    getSeries: { items: { id: string; seriesName: string }[] };
  }>(GET_SERIES);

  useEffect(() => {
    if (filter.categoryId) {
      fetchSeries({ variables: { filter: { categoryId: filter.categoryId, pageSize: 100 } } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter.categoryId]);

  const seriesOptions = toOptions(seriesData?.getSeries?.items ?? [], (s) => s.id, (s) => s.seriesName);
  const noCategory = !filter.categoryId;

  return (
    <FilterBar
      search={{
        value: filter.search,
        onChange: (v) => onChange("search", v),
        placeholder: "Search by product name...",
      }}
      hasActiveFilters={!!(filter.brandId || filter.categoryId || filter.seriesId || filter.status)}
      onReset={onReset}
      columns="grid-cols-2 sm:grid-cols-4"
      defaultOpen={!!(filter.brandId || filter.categoryId || filter.seriesId || filter.status)}
    >
      <FilterSelect
        label="Category"
        value={filter.categoryId}
        onChange={(v) => {
          onChange("categoryId", v);
          onChange("brandId", undefined);
          onChange("seriesId", undefined);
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
        disabled={noCategory}
        disabledLabel="Select category first"
      />
      <FilterSelect
        label="Series"
        value={filter.seriesId}
        onChange={(v) => onChange("seriesId", v)}
        options={seriesOptions}
        allLabel="All Series"
        disabled={noCategory}
        disabledLabel="Select category first"
      />
      <FilterSelect
        label="Status"
        value={filter.status}
        onChange={(v) => onChange("status", v)}
        options={STATUS_OPTIONS}
        allLabel="All Status"
      />
    </FilterBar>
  );
};
