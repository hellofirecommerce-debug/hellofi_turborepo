"use client";
import React from "react";
import { Button } from "@repo/ui";
import { SearchInput } from "../../../../../components/filters/SearchInput";
import {
  FilterField,
  OrderDateChip,
  OrderDateFields,
  selectClass,
} from "../../../../../components/filters/OrderDateFilter";
import type { QuoteFilterState } from "../types";
import { STATUS, STATUS_KEYS } from "../helpers";

/** search boxes as tall as the dropdowns next to them */
const searchClass = "[&_input]:h-10 [&_input]:border-gray-200";

interface Props {
  value: QuoteFilterState;
  onChange: (patch: Partial<QuoteFilterState>) => void;
  onClear: () => void;
}

export const QuoteFilterBar: React.FC<Props> = ({
  value,
  onChange,
  onClear,
}) => (
  <div className="flex flex-col gap-4">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      <FilterField label="Request No">
        <SearchInput
          className={searchClass}
          value={value.reqNo}
          onChange={(v) => onChange({ reqNo: v ?? "" })}
          placeholder="Request no..."
        />
      </FilterField>
      <FilterField label="Customer">
        <SearchInput
          className={searchClass}
          value={value.customer}
          onChange={(v) => onChange({ customer: v ?? "" })}
          placeholder="Name, number, email"
        />
      </FilterField>
      <FilterField label="Product">
        <SearchInput
          className={searchClass}
          value={value.product}
          onChange={(v) => onChange({ product: v ?? "" })}
          placeholder="Name, type, brand"
        />
      </FilterField>
      <FilterField label="Status">
        <select
          title="status"
          value={value.status}
          onChange={(e) =>
            onChange({ status: e.target.value as QuoteFilterState["status"] })
          }
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {STATUS_KEYS.map((s) => (
            <option key={s} value={s}>
              {STATUS[s].label}
            </option>
          ))}
        </select>
      </FilterField>
      <OrderDateFields value={value} onChange={onChange} />
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3">
      <OrderDateChip value={value} onChange={onChange} />
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onClear}
        className="ml-auto h-9 px-4 text-sm"
      >
        Clear Filters
      </Button>
    </div>
  </div>
);
