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
import type { BuyingOrderFilterState, PaymentFilter } from "../types";
import {
  ITEM_STATUS_OPTIONS,
  PAYMENT_FILTER_OPTIONS,
  labelOf,
} from "../helpers";

interface Props {
  value: BuyingOrderFilterState;
  cities: string[];
  onChange: (patch: Partial<BuyingOrderFilterState>) => void;
  onClear: () => void;
}

export const BuyingOrderFilterBar: React.FC<Props> = ({
  value,
  cities,
  onChange,
  onClear,
}) => (
  <div className="flex flex-col gap-3">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <FilterField label="Order No">
        <SearchInput
          value={value.orderNo}
          onChange={(v) => onChange({ orderNo: v ?? "" })}
          placeholder="Search by order no..."
        />
      </FilterField>
      <FilterField label="Product">
        <SearchInput
          value={value.productName}
          onChange={(v) => onChange({ productName: v ?? "" })}
          placeholder="Product name or SKU..."
        />
      </FilterField>
      <FilterField label="Customer">
        <SearchInput
          value={value.customer}
          onChange={(v) => onChange({ customer: v ?? "" })}
          placeholder="Name or number..."
        />
      </FilterField>
      <FilterField label="Order Status">
        <select
          title="order status"
          value={value.itemStatus}
          onChange={(e) => onChange({ itemStatus: e.target.value })}
          className={selectClass}
        >
          <option value="">All Statuses</option>
          {ITEM_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {labelOf(s)}
            </option>
          ))}
        </select>
      </FilterField>
      <FilterField label="Payment">
        <select
          title="payment"
          value={value.payment}
          onChange={(e) =>
            onChange({ payment: e.target.value as PaymentFilter })
          }
          className={selectClass}
        >
          {PAYMENT_FILTER_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </FilterField>
      <FilterField label="City">
        <select
          title="city"
          value={value.city}
          onChange={(e) => onChange({ city: e.target.value })}
          className={selectClass}
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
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
  </div>
);
