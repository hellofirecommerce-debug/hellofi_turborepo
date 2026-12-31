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
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
    <FilterField label="Request No">
      <SearchInput
        value={value.reqNo}
        onChange={(v) => onChange({ reqNo: v ?? "" })}
        placeholder="Search by request no..."
      />
    </FilterField>
    <FilterField label="Customer">
      <SearchInput
        value={value.customer}
        onChange={(v) => onChange({ customer: v ?? "" })}
        placeholder="Name, number or email..."
      />
    </FilterField>
    <FilterField label="Product">
      <SearchInput
        value={value.product}
        onChange={(v) => onChange({ product: v ?? "" })}
        placeholder="Product, type or brand..."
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
    <div className="flex flex-wrap items-end gap-3">
      <Button
        type="button"
        variant="outline"
        size="md"
        onClick={onClear}
        className="h-10 px-4 text-sm"
      >
        Clear Filters
      </Button>
      <div className="flex h-10 items-center">
        <OrderDateChip value={value} onChange={onChange} />
      </div>
    </div>
  </div>
);
